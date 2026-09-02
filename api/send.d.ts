export function processSend(
  raw: unknown,
  apiKey: string | undefined,
): Promise<{
  ok: boolean
  error?: string
  status?: number
  owner?: unknown
  client?: unknown
}>
