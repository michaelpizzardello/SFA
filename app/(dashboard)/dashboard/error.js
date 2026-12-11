'use client'

export default function DashboardError({ reset }) {
  return (
    <section className="dash-panel">
      <h1 className="page-head__title">This page could not be loaded</h1>
      <div><button type="button" className="btn btn--outline" onClick={reset}>Try again</button></div>
    </section>
  )
}
