import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  processSend,
  resetRateLimit,
  resolvePackage,
} from '../api/send.js'

const validBooking = {
  type: 'booking',
  booking: {
    scheduling: {
      primaryDate: '2026-12-31',
      primaryTime: '9:00 PM',
    },
    package: {
      id: 'recap',
      rateId: 'friday',
      price: 1,
      name: 'Hacked',
    },
    venue: { name: 'The Moon', isCustom: false, customText: '' },
    contact: { phone: '8505701415', email: 'client@example.com' },
    payment: { method: 'app', paid: true, claim: 'submitted_unverified' },
  },
}

afterEach(() => {
  resetRateLimit()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('send API validation', () => {
  it('computes package pricing on the server', () => {
    expect(resolvePackage('recap', 'friday')?.price).toBe(500)
    expect(resolvePackage('recap', 'weeknight')?.price).toBe(350)
  })

  it('rejects a missing API key without claiming success', async () => {
    const result = await processSend(validBooking, undefined, { ip: 'test-missing-key' })
    expect(result.ok).toBe(false)
    expect(result.status).toBe(500)
  })

  it('rejects an incomplete booking', async () => {
    const result = await processSend(
      { type: 'booking', booking: { contact: { phone: '123' } } },
      'test-key',
      { ip: 'test-invalid' },
    )
    expect(result.ok).toBe(false)
    expect(result.status).toBe(400)
  })

  it('ignores client price and paid flags and reports delivery honestly', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      text: async () => '',
    }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await processSend(validBooking, 'test-key', { ip: 'test-success' })
    expect(result.ok).toBe(true)
    expect(result.ownerEmailSent).toBe(true)
    expect(result.clientEmailSent).toBe(true)
    expect(result.quotedPrice).toBe(500)
    expect(result.paymentStatus).toBe('payment_submitted_unverified')
    expect(result.requestStatus).toBe('request_received')
    expect(result.availabilityStatus).toBe('pending')

    const bodies = fetchMock.mock.calls.map((call) => JSON.parse(String(call[1]?.body)))
    expect(bodies[0].html).toContain('$500')
    expect(bodies[0].html).not.toContain('Hacked')
    expect(bodies[0].html).toContain('unverified')
    expect(bodies[0].subject).toContain('New request')
    expect(bodies[1].subject).toBe('AmpCut request received')
    expect(bodies[1].html).toContain('not a confirmed booking')
  })

  it('returns ok false when a required client email fails', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, text: async () => '' })
      .mockResolvedValueOnce({ ok: false, status: 500, text: async () => 'nope' })
    vi.stubGlobal('fetch', fetchMock)

    const result = await processSend(validBooking, 'test-key', { ip: 'test-client-fail' })
    expect(result.ok).toBe(false)
    expect(result.ownerEmailSent).toBe(true)
    expect(result.clientEmailSent).toBe(false)
    expect(result.status).toBe(502)
  })

  it('rate-limits repeated posts from the same address', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, text: async () => '' })),
    )
    let last = { ok: true, status: 200 }
    for (let i = 0; i < 9; i += 1) {
      last = await processSend(validBooking, 'test-key', { ip: 'rate-ip' })
    }
    expect(last.ok).toBe(false)
    expect(last.status).toBe(429)
  })
})
