'use client'

import { Field, Form } from '@/components/form'
import { authClient } from '@/lib/auth-client'

export function ResetPasswordForm({ token }: { token: string }) {
  return (
    <Form
      submit="Save new password"
      action={async ({ password }) => {
        const { error } = await authClient.resetPassword({ newPassword: password, token })
        if (error) return 'This link has expired or was already used. Ask for a new one.'
        window.location.assign('/sign-in')
      }}
    >
      <Field
        label="New password"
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
