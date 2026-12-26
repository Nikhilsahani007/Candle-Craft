'use client'

import { useState } from 'react'

import { Field, Form } from '@/components/form'
import { authClient } from '@/lib/auth-client'

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false)
  if (sent) {
    return <p role="status">If that email has an account, a reset link is on its way.</p>
  }
  return (
    <Form
      submit="Send reset link"
      action={async ({ email }) => {
        const { error } = await authClient.requestPasswordReset({
          email,
          redirectTo: '/reset-password',
        })
        if (error?.status === 429) return 'Too many tries. Wait a minute, then try again.'
        if (error) return 'We could not send that email. Try again.'
        setSent(true)
      }}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
    </Form>
  )
}
