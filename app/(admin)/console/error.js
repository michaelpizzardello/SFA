'use client'

export default function ConsoleError({ reset }) {
  return (
    <section className="con-panel">
      <h1 className="page-head__title">The console could not load</h1>
      <div><button className="btn btn--outline" type="button" onClick={reset}>Try again</button></div>
    </section>
  )
}
