'use client'

import QRCode from 'qrcode'
import { useState } from 'react'

import { Field, Form } from '@/components/form'
import { authClient } from '@/lib/auth-client'

type Setup = { qr: string; secret: string; backupCodes: string[] }

export function TwoStepSetup({ next }: { next: string }) {
  const [setup, setSetup] = useState<Setup>()

  if (!setup) {
    return (
      <Form
        submit="Start setup"
        action={async ({ password }) => {
          const { data, error } = await authClient.twoFactor.enable({ password })
          if (error || !('totpURI' in data)) {
            return 'That password is not right. If you joined with Google, set one with "Forgot your password?" first.'
          }
          setSetup({
            qr: await QRCode.toDataURL(data.totpURI, { margin: 2, width: 220 }),
            secret: new URL(data.totpURI).searchParams.get('secret') ?? '',
            backupCodes: data.backupCodes,
          })
        }}
      >
        <Field
          label="Your password"
          name="password"
          type="password"
          autoComplete="current-password"
        />
      </Form>
    )
  }

  return (
    <>
      <h2>1. Scan this in your authenticator app</h2>
      {/* eslint-disable-next-line @next/next/no-img-element -- made in the browser */}
      <img src={setup.qr} alt="QR code for your authenticator app" width={220} height={220} />
      <p>
        Or type this key: <code data-testid="totp-secret">{setup.secret}</code>
      </p>
      <h2>2. Save these backup codes</h2>
      <p>Each one works once if you lose your phone. They are only shown now.</p>
      <ul className="codes">
        {setup.backupCodes.map((code) => (
          <li key={code}>
            <code>{code}</code>
          </li>
        ))}
      </ul>
      <h2>3. Enter the code from the app</h2>
      <Form
        submit="Turn on two-step login"
        action={async ({ code }) => {
          const { error } = await authClient.twoFactor.verifyTotp({ code: code.replace(/\s/g, '') })
          if (error) return 'That code did not work. Wait for the next one and try again.'
          window.location.assign(next)
        }}
      >
        <Field label="Code" name="code" inputMode="numeric" autoComplete="one-time-code" />
      </Form>
    </>
  )
}
