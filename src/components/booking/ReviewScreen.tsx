import { useState } from 'react'
import { motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import { packageDisplayName, packagePriceLabel } from '../../booking/constants.ts'
import { sendConfirmation } from '../../booking/send.ts'
import { PHONE_DISPLAY } from '../../contact.ts'
import type { StepId } from '../../booking/types.ts'
import HoneypotField from '../HoneypotField.tsx'
import { fadeUp, stagger } from './motion.ts'

function ReviewRow({
  label,
  value,
  sub,
  onEdit,
}: {
  label: string
  value: string
  sub?: string
  onEdit: () => void
}) {
  return (
    <motion.div
      variants={fadeUp}
      className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-bg px-5 py-4"
    >
      <div className="min-w-0 flex-1">
        <p className="kicker mb-1 text-muted">{label}</p>
        <p className="font-semibold text-ink">{value}</p>
        {sub && <p className="text-[14px] text-muted">{sub}</p>}
      </div>
      <button type="button" onClick={onEdit} className="btn btn-line min-h-[40px] px-3 py-2 text-[12px]">
        Edit
      </button>
    </motion.div>
  )
}

export default function ReviewScreen() {
  const { state, dispatch, goToStep } = useBooking()
  const booking = state.booking
  const [honeypot, setHoneypot] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const edit = (step: StepId) => {
    dispatch({ type: 'SET_PHASE', payload: 'flow' })
    goToStep(step)
  }

  const methodLabels: Record<string, string> = {
    app: 'App (Cash App / Venmo / PayPal)',
    'in-person': 'At the night',
  }

  const venueValue = booking.venue.isCustom
    ? booking.venue.customText || 'Custom (not entered)'
    : booking.venue.name || 'Not selected'

  const paymentSub =
    booking.payment.claim === 'submitted_unverified'
      ? 'Payment claimed — awaiting owner verification'
      : 'Unverified · due at the night or after quote'

  const submit = async () => {
    if (sending) return
    setSending(true)
    setError(null)
    try {
      const result = await sendConfirmation({
        type: 'booking',
        company: honeypot,
        booking: {
          scheduling: booking.scheduling,
          package: {
            id: booking.package.id,
            rateId: booking.package.rateId,
          },
          venue: booking.venue,
          contact: booking.contact,
          payment: {
            method: booking.payment.method,
            claim: booking.payment.claim,
          },
        },
      })
      dispatch({
        type: 'SET_DELIVERY',
        payload: {
          ownerEmailSent: Boolean(result.ownerEmailSent),
          clientEmailSent: Boolean(result.clientEmailSent),
          clientEmailProvided: Boolean(booking.contact.email.trim()),
        },
      })
      dispatch({ type: 'SET_PHASE', payload: 'thankyou' })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Couldn’t send the request. Try again, or text ${PHONE_DISPLAY}.`,
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="relative space-y-8">
      <HoneypotField value={honeypot} onChange={setHoneypot} />
      <motion.header {...fadeUp} transition={{ duration: 0.5 }}>
        <p className="kicker">Almost done</p>
        <h2 className="display text-[clamp(2rem,5vw,2.8rem)]">Review your request</h2>
        <p className="lead mt-2">
          Double-check everything before sending. This is a request, not a confirmed booking.
        </p>
      </motion.header>

      <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-3">
        <ReviewRow
          label="Date & Time"
          value={
            booking.scheduling.primaryDate && booking.scheduling.primaryTime
              ? `${booking.scheduling.primaryDate} at ${booking.scheduling.primaryTime}`
              : 'Not set'
          }
          sub={
            booking.scheduling.backupDate
              ? `Backup: ${booking.scheduling.backupDate} at ${booking.scheduling.backupTime ?? ''}`
              : undefined
          }
          onEdit={() => edit('scheduling')}
        />
        <ReviewRow
          label="Package"
          value={packageDisplayName(booking.package.name, booking.package.rateLabel) || 'Not selected'}
          sub={packagePriceLabel(booking.package.price, booking.package.rateLabel)}
          onEdit={() => edit('prices')}
        />
        <ReviewRow label="Venue" value={venueValue} onEdit={() => edit('venue')} />
        <ReviewRow
          label="Contact"
          value={booking.contact.phone || '—'}
          sub={booking.contact.email || undefined}
          onEdit={() => edit('contact')}
        />
        <ReviewRow
          label="Payment"
          value={
            booking.payment.method
              ? (methodLabels[booking.payment.method] ?? booking.payment.method)
              : 'Not selected'
          }
          sub={paymentSub}
          onEdit={() => edit('payment')}
        />

        <motion.div
          variants={fadeUp}
          className="rounded-2xl border border-orange/25 bg-orange/10 px-5 py-4"
        >
          <p className="kicker mb-2 text-muted">Quoted total</p>
          <div className="flex justify-between text-[17px] font-bold">
            <span className="text-ink">Total</span>
            <span className="text-orange">
              {packagePriceLabel(booking.package.price, booking.package.rateLabel)}
            </span>
          </div>
        </motion.div>
      </motion.div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-orange/40 bg-orange/10 px-5 py-4 text-left"
        >
          <p className="font-semibold text-ink">The request did not send.</p>
          <p className="mt-1 text-[14px] text-muted">{error}</p>
          <p className="mt-2 text-[14px] text-muted">
            Nothing was marked booked or paid.
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button type="button" onClick={() => edit('payment')} className="btn btn-line">
          ← Back to payment
        </button>
        <motion.button
          type="button"
          onClick={() => void submit()}
          disabled={sending}
          whileHover={sending ? undefined : { scale: 1.02 }}
          whileTap={sending ? undefined : { scale: 0.97 }}
          className="btn btn-fill px-7 disabled:opacity-50"
        >
          {sending ? 'Sending…' : error ? 'Retry request' : 'Send request'}
        </motion.button>
      </div>
    </div>
  )
}
