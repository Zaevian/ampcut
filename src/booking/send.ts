export type SendResult = {
  ok?: boolean
  error?: string
  ownerEmailSent?: boolean
  clientEmailSent?: boolean
  requestStatus?: string
  paymentStatus?: string
  availabilityStatus?: string
  confirmationEmailStatus?: string
}

export async function sendConfirmation(payload: Record<string, unknown>) {
  const res = await fetch('/api/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = (await res.json().catch(() => ({}))) as SendResult
  if (!res.ok || !data.ok) {
    const fallback =
      res.status === 404
        ? 'The send endpoint is unavailable. Try again, or text 850-570-1415.'
        : res.status === 429
          ? 'Too many requests. Wait a few minutes, or text 850-570-1415.'
          : res.status >= 500
            ? 'Email delivery is not configured or failed. Try again, or text 850-570-1415.'
            : data.error || `Send failed (${res.status})`
    const error = new Error(
      res.status >= 500 ? fallback : data.error || fallback,
    ) as Error & {
      result?: SendResult
    }
    error.result = data
    throw error
  }
  return data
}
