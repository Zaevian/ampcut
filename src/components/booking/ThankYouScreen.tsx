import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import { formatMoney, packageDisplayName } from '../../booking/constants.ts'
import { PHONE_DISPLAY, PHONE_E164 } from '../../contact.ts'
import { sendConfirmation } from '../../booking/send.ts'
import { go } from '../../nav.ts'
import SentMark from './SentMark.tsx'
import { fadeUp, stagger } from './motion.ts'

export default function ThankYouScreen() {
  const { state } = useBooking()
  const booking = state.booking
  const firedRef = useRef(false)

  useEffect(() => {
    if (firedRef.current) return
    firedRef.current = true
    void sendConfirmation({ type: 'booking', booking }).catch(() => {})
  }, [booking])

  const venue = booking.venue.isCustom ? booking.venue.customText : booking.venue.name

  return (
    <motion.div
      variants={stagger}
      initial="initial"
      animate="animate"
      className="space-y-8 text-center"
    >
      <motion.div variants={fadeUp} className="space-y-4">
        <SentMark />
        <div>
          <p className="kicker">Booking received</p>
          <h2 className="display mt-2 text-[clamp(2.2rem,6vw,3.2rem)]">You’re all set!</h2>
          <p className="mx-auto mt-3 max-w-md text-[16px] text-muted">
            I’ll reach out to you within 24 hours. If you have any immediate questions, text me at{' '}
            <a
              href={`sms:${PHONE_E164}`}
              className="font-semibold text-orange underline-offset-2 hover:underline"
            >
              {PHONE_DISPLAY}
            </a>
            .
          </p>
          <p className="mt-2 text-[13px] text-muted">
            A confirmation email will be sent to {booking.contact.email?.trim() || 'your email'}.
          </p>
        </div>
      </motion.div>

      <motion.div
        variants={fadeUp}
        className="mx-auto max-w-sm space-y-3 rounded-2xl border border-line bg-bg p-6 text-left"
      >
        <p className="kicker mb-1 text-muted">Booking summary</p>
        {booking.scheduling.primaryDate && (
          <div className="flex justify-between gap-3 text-[14px]">
            <span className="text-muted">Date & time</span>
            <span className="font-medium text-ink">
              {booking.scheduling.primaryDate} · {booking.scheduling.primaryTime}
            </span>
          </div>
        )}
        {booking.package.name && (
          <div className="flex justify-between gap-3 text-[14px]">
            <span className="text-muted">Package</span>
            <span className="font-medium text-ink">
              {packageDisplayName(booking.package.name, booking.package.rateLabel)}
              {booking.package.price > 0 ? ` — ${formatMoney(booking.package.price)}` : ''}
            </span>
          </div>
        )}
        {venue && (
          <div className="flex justify-between gap-3 text-[14px]">
            <span className="text-muted">Venue</span>
            <span className="font-medium text-ink">{venue}</span>
          </div>
        )}
        <div className="flex justify-between gap-3 text-[14px]">
          <span className="text-muted">Payment</span>
          <span className={booking.payment.paid ? 'font-semibold text-teal' : 'font-semibold text-orange'}>
            {booking.payment.paid ? 'Paid' : 'Due at the night'}
          </span>
        </div>
      </motion.div>

      <motion.div variants={fadeUp}>
        <button type="button" onClick={() => go('/')} className="btn btn-line">
          ← Back to home
        </button>
      </motion.div>
    </motion.div>
  )
}
