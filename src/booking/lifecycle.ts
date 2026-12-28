export const BOOKING_STAGES = [
  'request_received',
  'availability_confirmed',
  'payment_verified',
  'confirmation_email_delivered',
] as const

export type BookingStage = (typeof BOOKING_STAGES)[number]

export type StageState = 'pending' | 'complete' | 'failed' | 'blocked'

export type PaymentClaim = 'none' | 'submitted_unverified'

export type BookingLifecycle = {
  request_received: StageState
  availability_confirmed: StageState
  payment_verified: StageState
  confirmation_email_delivered: StageState
  payment_claim: PaymentClaim
  failed: boolean
  failureReason: string | null
}

export function createDraftLifecycle(
  paymentClaim: PaymentClaim = 'none',
): BookingLifecycle {
  return {
    request_received: 'pending',
    availability_confirmed: 'pending',
    payment_verified: 'pending',
    confirmation_email_delivered: 'pending',
    payment_claim: paymentClaim,
    failed: false,
    failureReason: null,
  }
}

export function lifecycleAfterSend(input: {
  ownerEmailSent: boolean
  clientEmailSent: boolean
  clientEmailProvided: boolean
  paymentClaim: PaymentClaim
  error?: string | null
}): BookingLifecycle {
  if (!input.ownerEmailSent) {
    return {
      request_received: 'failed',
      availability_confirmed: 'blocked',
      payment_verified: 'blocked',
      confirmation_email_delivered: 'blocked',
      payment_claim: input.paymentClaim,
      failed: true,
      failureReason: input.error ?? 'The request email did not send.',
    }
  }

  const clientRequired = input.clientEmailProvided
  const clientDelivered = clientRequired ? input.clientEmailSent : false

  return {
    request_received: 'complete',
    availability_confirmed: 'pending',
    payment_verified: 'pending',
    confirmation_email_delivered: clientRequired
      ? clientDelivered
        ? 'complete'
        : 'failed'
      : 'pending',
    payment_claim: input.paymentClaim,
    failed: clientRequired && !clientDelivered,
    failureReason:
      clientRequired && !clientDelivered
        ? (input.error ?? 'The request reached AmpCut, but the email copy did not send.')
        : null,
  }
}

export function stageLabel(stage: BookingStage): string {
  switch (stage) {
    case 'request_received':
      return 'Request received'
    case 'availability_confirmed':
      return 'Availability confirmed'
    case 'payment_verified':
      return 'Payment verified'
    case 'confirmation_email_delivered':
      return 'Confirmation email delivered'
  }
}

export function stageHint(
  stage: BookingStage,
  lifecycle: BookingLifecycle,
): string {
  const state = lifecycle[stage]
  if (stage === 'request_received') {
    if (state === 'complete') return 'AmpCut has the request. This is not a confirmed booking.'
    if (state === 'failed') return 'The request did not send.'
    return 'Waiting to send the request.'
  }
  if (stage === 'availability_confirmed') {
    return 'Owner confirms the date is open. Not done yet.'
  }
  if (stage === 'payment_verified') {
    if (lifecycle.payment_claim === 'submitted_unverified') {
      return 'Payment claimed. Waiting for owner verification.'
    }
    return 'Payment is unverified until the owner checks it.'
  }
  if (state === 'complete') return 'A request-received email was delivered.'
  if (state === 'failed') return 'The email copy did not send.'
  return 'Sends only after the request is accepted for delivery. This is not a booking confirmation.'
}
