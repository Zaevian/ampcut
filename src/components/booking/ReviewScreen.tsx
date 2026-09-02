import { motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import { formatMoney, packageDisplayName } from '../../booking/constants.ts'
import type { StepId } from '../../booking/types.ts'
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

  return (
    <div className="space-y-8">
      <motion.header {...fadeUp} transition={{ duration: 0.5 }}>
        <p className="kicker">Almost done</p>
        <h2 className="display text-[clamp(2rem,5vw,2.8rem)]">Review your night</h2>
        <p className="lead mt-2">Double-check everything before confirming.</p>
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
          sub={booking.package.price > 0 ? formatMoney(booking.package.price) : booking.package.rateLabel || undefined}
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
          sub={booking.payment.paid ? 'Paid' : 'Pending at the night'}
          onEdit={() => edit('payment')}
        />

        <motion.div
          variants={fadeUp}
          className="rounded-2xl border border-orange/25 bg-orange/10 px-5 py-4"
        >
          <p className="kicker mb-2 text-muted">Total due</p>
          <div className="flex justify-between text-[17px] font-bold">
            <span className="text-ink">Total</span>
            <span className="text-orange">{formatMoney(booking.package.price)}</span>
          </div>
        </motion.div>
      </motion.div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button type="button" onClick={() => edit('payment')} className="btn btn-line">
          ← Back to payment
        </button>
        <motion.button
          type="button"
          onClick={() => dispatch({ type: 'SET_PHASE', payload: 'thankyou' })}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="btn btn-fill px-7"
        >
          Confirm booking
        </motion.button>
      </div>
    </div>
  )
}
