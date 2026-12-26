'use client'

import { useState } from 'react'

import { Field, Form } from '@/components/form'
import { authClient } from '@/lib/auth-client'

export function SignUpForm({ next }: { next: string }) {
  const [sentTo, setSentTo] = useState<string>()
  if (sentTo) {
    return (
      <p role="status">
        Check <strong>{sentTo}</strong> for a link to confirm your email. If you already have an
        account, sign in instead.
      </p>
    )
  }
  return (
    <Form
      submit="Create account"
      action={async ({ name, email, password }) => {
        const { error } = await authClient.signUp.email({
          name,
          email,
          password,
          callbackURL: next,
        })
        if (error?.status === 429) return 'Too many tries. Wait a minute, then try again.'
        if (error) return error.message || 'We could not create that account. Try again.'
        setSentTo(email)
      }}
    >
      <Field label="Name" name="name" autoComplete="name" maxLength={100} />
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={10}
        maxLength={128}
        hint="At least 10 characters"
      />
    </Form>
  )
}
