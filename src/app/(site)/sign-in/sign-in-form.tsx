'use client'

import { useState } from 'react'

import { Field, Form } from '@/components/form'
import { authClient } from '@/lib/auth-client'

export function SignInForm({ next }: { next: string }) {
  const [step, setStep] = useState<'password' | 'code' | 'backup'>('password')
  const done = () => window.location.assign(next)

  if (step === 'password') {
    return (
      <Form
        key={step}
        submit="Sign in"
        action={async ({ email, password }) => {
          const { data, error } = await authClient.signIn.email({
            email,
            password,
            callbackURL: next,
          })
          if (error?.code === 'EMAIL_NOT_VERIFIED') {
            return 'Confirm your email first. We have just sent you a new link.'
          }
          if (error?.status === 429) return 'Too many tries. Wait a minute, then try again.'
          if (error) return 'That email and password do not match.'
          if (data && 'twoFactorRedirect' in data) setStep('code')
          else done()
        }}
      >
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
      </Form>
    )
  }

  const backup = step === 'backup'
  return (
    <>
      <Form
        key={step}
        submit="Continue"
        action={async ({ code }) => {
          const { error } = backup
            ? await authClient.twoFactor.verifyBackupCode({ code: code.trim() })
            : await authClient.twoFactor.verifyTotp({ code: code.replace(/\s/g, '') })
          if (error?.status === 429) return 'Too many tries. Wait a minute, then try again.'
          if (error) return 'That code did not work. Check it, or sign in again for a new try.'
          done()
        }}
      >
        <Field
          label={backup ? 'Backup code' : 'Code from your authenticator app'}
          name="code"
          autoComplete="one-time-code"
          inputMode={backup ? 'text' : 'numeric'}
          autoFocus
        />
      </Form>
      <button type="button" className="link" onClick={() => setStep(backup ? 'code' : 'backup')}>
        {backup ? 'Use your authenticator app' : 'Use a backup code'}
      </button>
    </>
  )
}
