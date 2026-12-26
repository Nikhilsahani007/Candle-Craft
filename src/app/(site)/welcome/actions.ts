'use server'

import config from '@payload-config'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { safeRedirect } from '@/lib/safe-redirect'
import { currentViewer } from '@/lib/viewer'

export async function acceptTerms(form: FormData) {
  const viewer = await currentViewer()
  if (!viewer) redirect('/sign-in')
  const next = safeRedirect(form.get('next'))
  if (form.get('adult') !== 'on' || form.get('terms') !== 'on') {
    redirect(`/welcome?next=${encodeURIComponent(next)}`)
  }
  if (!viewer.member.termsAcceptedAt) {
    const payload = await getPayload({ config })
    await payload.update({
      collection: 'users',
      id: viewer.member.id,
      data: { termsAcceptedAt: new Date().toISOString() },
    })
  }
  redirect(next)
}
