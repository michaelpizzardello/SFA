'use client'

import { useActionState } from 'react'
import { togglePublishAction } from '@/lib/actions/exhibitions'

export default function PublishExhibitionButton({ id, published, title }) {
  const [state, action, pending] = useActionState(togglePublishAction, {})
  const label = published ? 'Unpublish' : 'Publish'
  return (
    <form action={action} className="dash-extable__publish">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="published" value={String(!published)} />
      <button className="btn btn--text" type="submit" disabled={pending} aria-label={`${label} ${title}`}>
        {pending ? 'Saving…' : label}
      </button>
      {state?.error && <span role="alert" className="field-error">{state.error}</span>}
    </form>
  )
}
