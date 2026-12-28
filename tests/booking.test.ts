import { describe, expect, it } from 'vitest'
import {
  bookingReducer,
  createInitialState,
} from '../src/booking/reducer.ts'
import {
  createDraftLifecycle,
  lifecycleAfterSend,
} from '../src/booking/lifecycle.ts'
import { resolvePackagePrice } from '../src/booking/pricing.ts'

describe('booking payment honesty', () => {
  it('does not verify payment when a package is selected', () => {
    let state = createInitialState('prices', 'recap')
    state = bookingReducer(state, { type: 'PICK_RECAP_RATE', payload: 'friday' })
    expect(state.booking.package.price).toBe(500)
    expect(state.booking.payment.claim).toBe('none')
  })

  it('records I paid as an unverified claim', () => {
    let state = createInitialState('payment')
    state = bookingReducer(state, { type: 'SET_PAYMENT_METHOD', payload: 'app' })
    state = bookingReducer(state, { type: 'CLAIM_PAYMENT' })
    expect(state.booking.payment.claim).toBe('submitted_unverified')
    expect(state.booking.payment).not.toHaveProperty('paid')
  })

  it('clears a payment claim when switching to pay at the night', () => {
    let state = createInitialState('payment')
    state = bookingReducer(state, { type: 'CLAIM_PAYMENT' })
    state = bookingReducer(state, {
      type: 'SET_PAYMENT_METHOD',
      payload: 'in-person',
    })
    expect(state.booking.payment.claim).toBe('none')
  })
})

describe('booking lifecycle', () => {
  it('keeps availability and payment pending after a request is received', () => {
    const lifecycle = lifecycleAfterSend({
      ownerEmailSent: true,
      clientEmailSent: true,
      clientEmailProvided: true,
      paymentClaim: 'submitted_unverified',
    })
    expect(lifecycle.request_received).toBe('complete')
    expect(lifecycle.availability_confirmed).toBe('pending')
    expect(lifecycle.payment_verified).toBe('pending')
    expect(lifecycle.confirmation_email_delivered).toBe('complete')
    expect(lifecycle.payment_claim).toBe('submitted_unverified')
  })

  it('fails the request when the owner email does not send', () => {
    const lifecycle = lifecycleAfterSend({
      ownerEmailSent: false,
      clientEmailSent: false,
      clientEmailProvided: true,
      paymentClaim: 'none',
      error: 'RESEND_API_KEY not set',
    })
    expect(lifecycle.failed).toBe(true)
    expect(lifecycle.request_received).toBe('failed')
    expect(lifecycle.confirmation_email_delivered).toBe('blocked')
  })

  it('starts from a draft with every stage pending', () => {
    const draft = createDraftLifecycle()
    expect(draft.request_received).toBe('pending')
    expect(draft.payment_verified).toBe('pending')
  })
})

describe('server-side package pricing', () => {
  it('computes recap rates without trusting a client price', () => {
    expect(resolvePackagePrice('recap', 'weeknight').price).toBe(350)
    expect(resolvePackagePrice('recap', 'friday').price).toBe(500)
    expect(resolvePackagePrice('film', null).price).toBe(700)
    expect(resolvePackagePrice('mv', null).price).toBe(0)
    expect(resolvePackagePrice('recap', 'nope').valid).toBe(false)
  })
})
