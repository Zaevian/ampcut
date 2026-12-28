export function processSend(
  raw: unknown,
  apiKey: string | undefined,
  options?: { ip?: string; now?: number },
): Promise<{
  ok: boolean
  error?: string
  status?: number
  ownerEmailSent?: boolean
  clientEmailSent?: boolean
  owner?: unknown
  client?: unknown
  requestStatus?: string
  paymentStatus?: string
  availabilityStatus?: string
  confirmationEmailStatus?: string
  quotedPrice?: number
  paymentClaim?: string
}>

export function resetRateLimit(): void
export function checkRateLimit(ip?: string, now?: number): boolean
export function resolvePackage(
  packageId: string,
  rateId: string,
): {
  id: string
  rateId: string | null
  name: string
  rateLabel: string
  price: number
} | null
