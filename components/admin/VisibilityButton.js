'use client'

import { useFormStatus } from 'react-dom'

export default function VisibilityButton({ hidden, name }) {
  const { pending } = useFormStatus()
  const verb = hidden ? 'Unhide' : 'Hide'
  return (
    <button className={'btn ' + (hidden ? 'btn--text' : 'btn--danger-text')} type="submit"
      aria-label={verb + ' ' + name} disabled={pending}>
      {pending ? 'Saving…' : verb}
    </button>
  )
}
