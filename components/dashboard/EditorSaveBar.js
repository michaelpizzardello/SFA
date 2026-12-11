'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'

// React resets uncontrolled fields after a resolved form action, including a returned validation
// error. These editors keep the draft in the DOM until the user leaves the route.
export function useEditorForm(action) {
  const [state, formAction, pending] = useActionState(action, {})
  const [uploading, setUploading] = useState(false)
  const [showFeedback, setShowFeedback] = useState(true)
  return {
    formProps: {
      action: formAction,
      onReset: (event) => event.preventDefault(),
      onChange: () => setShowFeedback(false),
      onSubmit: (event) => {
        if (uploading || pending) event.preventDefault()
        else setShowFeedback(true)
      }
    },
    onUploadBusyChange: setUploading,
    barProps: { state: showFeedback && !pending ? state : {}, pending, uploading }
  }
}

export default function EditorSaveBar({ state, pending, uploading, label, href, linkText }) {
  return (
    <div className="dash-form-bar">
      <div className="dash-form-bar__status" role="status" aria-live="polite">
        {state?.error && <p className="field-error">{state.error}</p>}
        {state?.ok && <p className="dash-ok">{state.message}</p>}
      </div>
      <button className="btn btn--primary" type="submit" disabled={pending || uploading}>
        {pending ? 'Saving…' : label}
      </button>
      <Link className="btn btn--text" href={href}>{linkText}</Link>
    </div>
  )
}
