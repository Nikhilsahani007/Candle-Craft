'use client'

import { Field, Form } from '@/components/form'
import { authClient } from '@/lib/auth-client'

export function DeleteAccount() {
  return (
    <details>
      <summary>Delete your account</summary>
      <p>
        This removes your account and everything saved in it straight away. It cannot be undone. If
        you joined with Google, sign out and in again first, then leave the password empty.
      </p>
      <Form
        danger
        submit="Delete my account"
        action={async ({ password }) => {
          const { error } = await authClient.deleteUser(password ? { password } : {})
          if (error) return 'We could not confirm it is you. Check your password and try again.'
          window.location.assign('/')
        }}
      >
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required={false}
        />
      </Form>
    </details>
  )
}
