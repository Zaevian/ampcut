export async function sendConfirmation(payload: Record<string, unknown>) {
  const res = await fetch('/api/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean
    error?: string
  }
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Send failed (${res.status})`)
  }
  return data
}
