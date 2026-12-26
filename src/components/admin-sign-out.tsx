'use client'

import { authClient } from '@/lib/auth-client'

export function AdminSignOut() {
  return (
    <button
      type="button"
      className="btn btn--style-secondary btn--size-small"
      onClick={async () => {
        await authClient.signOut()
        window.location.assign('/')
      }}
    >
      Sign out
    </button>
  )
}
