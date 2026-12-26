'use client'

import { useState } from 'react'

type Props = {
  children: React.ReactNode
  submit: string
  /** Return a message to show if the action did not work. */
  action: (values: Record<string, string>) => Promise<string | void>
  danger?: boolean
}

export function Form({ children, submit, action, danger }: Props) {
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const values = Object.fromEntries(
          [...data].map(([key, value]) => [key, typeof value === 'string' ? value : '']),
        )
        setBusy(true)
        setError(undefined)
        try {
          const problem = await action(values)
          if (problem) setError(problem)
        } catch {
          setError('Something went wrong on our side. Check your connection and try again.')
        } finally {
          setBusy(false)
        }
      }}
    >
      {children}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className={danger ? 'button danger' : 'button'} disabled={busy}>
        {busy ? 'Please wait…' : submit}
      </button>
    </form>
  )
}

type FieldProps = { label: string; hint?: string } & React.ComponentProps<'input'>

export function Field({ label, hint, name, ...input }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} required {...input} />
      {hint && <small>{hint}</small>}
    </label>
  )
}
