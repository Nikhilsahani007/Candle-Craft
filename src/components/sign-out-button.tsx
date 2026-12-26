'use client'

import { authClient } from '@/lib/auth-client'

export function SignOutButton({ children = 'Sign out' }: { children?: React.ReactNode }) {
  return (
    <button
      type="button"
      className="button quiet"
      onClick={async () => {
        await authClient.signOut()
        window.location.assign('/')
      }}
    >
      {children}
    </button>
  )
}
