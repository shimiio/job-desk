import { A } from '@solidjs/router'

export function NotFoundPage() {
  return (
    <div>
      <h1 class="text-3xl font-semibold">Nothing here</h1>
      <p class="mt-2 mb-5 text-muted">This page does not exist, or the application was deleted.</p>
      <A href="/" class="btn">Back to applications</A>
    </div>
  )
}
