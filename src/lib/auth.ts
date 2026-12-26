import { betterAuth, type BetterAuthOptions } from 'better-auth'
import { APIError } from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { twoFactor } from 'better-auth/plugins'
import { Pool } from 'pg'

import { databasePoolConfig, env } from './env'
import { sendMail } from './mail'

/**
 * Accounts, passwords and sessions live in the auth_* tables.
 * Roles and plans live in Payload's `users` collection (see members.ts).
 */
const MFA_PATHS = ['/two-factor/verify-totp', '/two-factor/verify-backup-code']

const createOptions = () =>
  ({
    appName: 'CandleCraft',
    baseURL: env.siteUrl,
    basePath: '/auth-api',
    secret: env.authSecret,
    database: new Pool(databasePoolConfig()),
    telemetry: { enabled: false },
    user: {
      modelName: 'auth_users',
      deleteUser: {
        enabled: true,
        beforeDelete: async (user) => {
          const { findMember } = await import('./members')
          const member = await findMember(user.id)
          if (member && member.role !== 'member') {
            throw new APIError('FORBIDDEN', {
              message: 'Staff accounts cannot be deleted here. Ask an admin to remove your role.',
            })
          }
        },
        afterDelete: async (user) => {
          const { deleteMember } = await import('./members')
          await deleteMember(user.id)
        },
      },
    },
    session: {
      modelName: 'auth_sessions',
      additionalFields: {
        // True only when this session was opened with a second step.
        // Google sign-in skips the second step, so it never opens the admin panel.
        mfaVerified: { type: 'boolean', required: true, defaultValue: false, input: false },
      },
    },
    account: { modelName: 'auth_accounts' },
    verification: { modelName: 'auth_verifications' },
    // Shared by all servers, so limits hold on serverless hosting.
    rateLimit: { storage: 'database', modelName: 'auth_rate_limits' },
    databaseHooks: {
      session: {
        create: {
          before: async (session, context) => ({
            data: { ...session, mfaVerified: MFA_PATHS.includes(context?.path ?? '') },
          }),
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 10,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) =>
        sendMail({
          to: user.email,
          subject: 'Reset your CandleCraft password',
          text: `Open this link to choose a new password:\n\n${url}\n\nIf you did not ask for this, you can ignore this email.`,
        }),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) =>
        sendMail({
          to: user.email,
          subject: 'Confirm your email for CandleCraft',
          text: `Welcome to CandleCraft. Open this link to confirm your email:\n\n${url}`,
        }),
    },
    socialProviders: env.google ? { google: env.google } : {},
    plugins: [
      twoFactor({ issuer: 'CandleCraft', twoFactorTable: 'auth_two_factors' }),
      nextCookies(),
    ],
  }) satisfies BetterAuthOptions

const createAuth = () => betterAuth(createOptions())

let instance: ReturnType<typeof createAuth> | undefined

/** Created on first use so that `next build` needs no database. */
export const getAuth = () => (instance ??= createAuth())
