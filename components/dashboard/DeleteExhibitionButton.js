'use client'

import { useActionState } from 'react'
import { deleteExhibitionAction } from '@/lib/actions/exhibitions'

// Destructive: confirm before firing, and render in danger (not a neutral button).
export default function DeleteExhibitionButton({ id }) {
  const [state, action, pending] = useActionState(deleteExhibitionAction, {})
  return (
    <form
      action={action}
      className="dash-delete"
      onSubmit={(e) => {
        if (!window.confirm('Delete this exhibition? This cannot be undone.')) e.preventDefault()
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn btn--danger-text" type="submit" disabled={pending}>
        {pending ? 'Deleting…' : 'Delete exhibition'}
      </button>
      {state?.error && <p role="alert" className="field-error">{state.error}</p>}
    </form>
  )
}
