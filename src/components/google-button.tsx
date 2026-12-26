'use client'

import { useState } from 'react'

import { authClient } from '@/lib/auth-client'

export function GoogleButton({ next }: { next: string }) {
  const [error, setError] = useState(false)
  return (
    <>
      <button
        type="button"
        className="button quiet"
        onClick={async () => {
          const { error } = await authClient.signIn.social({
            provider: 'google',
            callbackURL: next,
          })
          setError(Boolean(error))
        }}
      >
        Continue with Google
      </button>
      {error && (
        <p className="error" role="alert">
          Google sign-in is not working right now. Use your email instead.
        </p>
      )}
    </>
  )
}
