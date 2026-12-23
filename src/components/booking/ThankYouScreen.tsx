import { motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import { formatMoney, packageDisplayName } from '../../booking/constants.ts'
import {
  BOOKING_STAGES,
  lifecycleAfterSend,
  stageHint,
  stageLabel,
} from '../../booking/lifecycle.ts'
import { PHONE_DISPLAY, PHONE_E164 } from '../../contact.ts'
import { go } from '../../nav.ts'
import SentMark from './SentMark.tsx'
import { fadeUp, stagger } from './motion.ts'

export default function ThankYouScreen() {
  const { state } = useBooking()
  const booking = state.booking
  const delivery = state.delivery
  const venue = booking.venue.isCustom ? booking.venue.customText : booking.venue.name

  const lifecycle = lifecycleAfterSend({
    ownerEmailSent: Boolean(delivery?.ownerEmailSent),
    clientEmailSent: Boolean(delivery?.clientEmailSent),
    clientEmailProvided: Boolean(delivery?.clientEmailProvided),
    paymentClaim: booking.payment.claim,
  })

  if (!delivery?.ownerEmailSent) {
    return (
      <div className="space-y-6 text-center">
        <p className="kicker">Request not sent</p>
        <h2 className="display mt-2 text-[clamp(2.2rem,6vw,3.2rem)]">Nothing was booked.</h2>
        <p className="mx-auto max-w-md text-[16px] text-muted">
          The request email did not go through. Retry from review, or text {PHONE_DISPLAY}.
        </p>
        <button type="button" onClick={() => go('/')} className="btn btn-line">
          ← Back to home
        </button>
      </div>
    )
  }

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
          <p className="kicker">Request received</p>
          <h2 className="display mt-2 text-[clamp(2.2rem,6vw,3.2rem)]">Request sent.</h2>
          <p className="mx-auto mt-3 max-w-md text-[16px] text-muted">
            This is not a confirmed booking. I’ll check availability and reach out within 24
            hours. If you have any immediate questions, text me at{' '}
            <a
              href={`sms:${PHONE_E164}`}
              className="font-semibold text-orange underline-offset-2 hover:underline"
            >
              {PHONE_DISPLAY}
            </a>
            .
          </p>
          <p className="mt-2 text-[13px] text-muted">
            {delivery.clientEmailProvided
              ? delivery.clientEmailSent
                ? `A request-received email went to ${booking.contact.email.trim()}.`
                : `The request reached AmpCut, but the email copy to ${booking.contact.email.trim()} did not send.`
              : 'No email copy was requested.'}
          </p>
        </div>
      </motion.div>

      <motion.ol
        variants={fadeUp}
        className="mx-auto max-w-md space-y-3 rounded-2xl border border-line bg-bg p-6 text-left"
      >
        {BOOKING_STAGES.map((stage) => {
          const status = lifecycle[stage]
          return (
            <li key={stage} className="border-b border-line pb-3 last:border-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-ink">{stageLabel(stage)}</p>
                <span
                  className={`font-display text-[12px] font-bold uppercase tracking-[0.12em] ${
                    status === 'complete'
                      ? 'text-teal'
                      : status === 'failed'
                        ? 'text-orange'
                        : 'text-muted'
                  }`}
                >
                  {status}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-muted">{stageHint(stage, lifecycle)}</p>
            </li>
          )
        })}
      </motion.ol>

      <motion.div
        variants={fadeUp}
        className="mx-auto max-w-sm space-y-3 rounded-2xl border border-line bg-bg p-6 text-left"
      >
        <p className="kicker mb-1 text-muted">Request summary</p>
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
          <span className="font-semibold text-orange">
            {booking.payment.claim === 'submitted_unverified'
              ? 'Claimed · unverified'
              : 'Unverified'}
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
