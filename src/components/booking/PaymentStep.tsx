import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import { APP_HANDLES, formatMoney } from '../../booking/constants.ts'
import FlowNav from './FlowNav.tsx'
import { fadeUp } from './motion.ts'

export default function PaymentStep() {
  const { state, dispatch, nextStep, prevStep } = useBooking()
  const [methodError, setMethodError] = useState<string | null>(null)
  const selectedPackage = state.booking.package
  const paymentMethod = state.booking.payment.method
  const hasQuote = selectedPackage.price > 0
  const totalAmount = selectedPackage.price

  const proceedWithMethod = (claim: boolean) => {
    if (!paymentMethod) {
      setMethodError('Pick a payment method to continue.')
      return
    }
    setMethodError(null)
    if (claim) {
      dispatch({ type: 'CLAIM_PAYMENT' })
    } else {
      dispatch({
        type: 'UPDATE_PAYMENT',
        payload: { method: paymentMethod, claim: 'none' },
      })
    }
    nextStep()
  }

  const methodOptions = [
    { id: 'app' as const, label: 'Pay by App', sub: 'Cash App · Venmo · PayPal' },
    { id: 'in-person' as const, label: 'Pay at the night', sub: 'Request the date, pay when I show up' },
  ]

  return (
    <div className="space-y-7">
      <motion.header {...fadeUp} transition={{ duration: 0.5 }}>
        <h2 className="display text-[clamp(2rem,5vw,2.8rem)]">How do you want to pay?</h2>
        <p className="lead mt-2">
          {selectedPackage.name
            ? `${selectedPackage.name}${selectedPackage.rateLabel ? ` · ${selectedPackage.rateLabel}` : ''}`
            : 'No package selected'}
        </p>
      </motion.header>

      <motion.div
        {...fadeUp}
        transition={{ duration: 0.45, delay: 0.05 }}
        className="rounded-2xl border border-line bg-bg p-4"
      >
        <p className="kicker mb-2 text-muted">Order summary</p>
        <div className="flex justify-between text-[15px]">
          <span className="text-muted">
            {selectedPackage.name || 'Package'}
            {selectedPackage.rateLabel ? ` · ${selectedPackage.rateLabel}` : ''}
          </span>
          <span className="font-semibold text-ink">
            {selectedPackage.rateLabel === 'from $700' || selectedPackage.rateLabel === 'Ask'
              ? selectedPackage.rateLabel
              : formatMoney(totalAmount)}
          </span>
        </div>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2">
        {methodOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              setMethodError(null)
              dispatch({ type: 'SET_PAYMENT_METHOD', payload: opt.id })
            }}
            className={`relative rounded-2xl border p-4 text-left transition-colors ${
              paymentMethod === opt.id
                ? 'border-orange bg-orange/10 shadow-[0_0_0_2px_rgba(232,92,42,0.22)]'
                : 'border-line bg-bg hover:border-teal/40'
            }`}
          >
            <p className="font-display text-[1.1rem] font-bold uppercase tracking-[0.06em] text-ink">
              {opt.label}
            </p>
            <p className="mt-1 text-[13px] text-muted">{opt.sub}</p>
            {paymentMethod === opt.id && (
              <span className="absolute right-3 top-3 h-5 w-5 rounded-full bg-orange" />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {paymentMethod && (
          <motion.div
            key={paymentMethod}
            initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="rounded-2xl border border-line bg-bg p-5"
          >
            {paymentMethod === 'app' && (
              <div className="space-y-5">
                <p className="text-[15px] text-ink">
                  {hasQuote ? (
                    <>
                      {selectedPackage.rateLabel === 'from $700' ? (
                        <>
                          The starting quote is <span className="font-semibold">from $700</span>.
                          Send that amount to one of the handles below, then tap I’ve paid.
                        </>
                      ) : (
                        <>
                          Send <span className="font-semibold">{formatMoney(totalAmount)}</span> to one
                          of the handles below, then tap I’ve paid.
                        </>
                      )}{' '}
                      That records a payment claim only. AmpCut still has to verify it.
                    </>
                  ) : (
                    <>We’ll quote after we talk. A deposit is optional and stays unverified until I check it.</>
                  )}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {APP_HANDLES.map((h) => (
                    <div key={h.app} className="rounded-2xl border border-line bg-bg-2 p-4 text-center">
                      <p className="kicker mb-1 text-muted">{h.app}</p>
                      <p className="font-display text-[1.15rem] font-extrabold text-orange">
                        {h.handle}
                      </p>
                    </div>
                  ))}
                </div>
                <motion.button
                  type="button"
                  onClick={() => proceedWithMethod(hasQuote)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn btn-fill w-full"
                >
                  {hasQuote ? 'I’ve paid →' : 'Continue →'}
                </motion.button>
              </div>
            )}

            {paymentMethod === 'in-person' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-line bg-bg-2 p-4">
                  <p className="font-display text-[1.05rem] font-bold uppercase tracking-[0.04em] text-ink">
                    Request now, pay at the night
                  </p>
                  <p className="mt-1 text-[15px] text-muted">
                    This sends a request. The date is not held until I confirm availability.
                    Bring cash or pay by app when I show up.
                  </p>
                </div>
                <motion.button
                  type="button"
                  onClick={() => proceedWithMethod(false)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn btn-fill"
                >
                  Continue with request →
                </motion.button>
              </div>
            )}

            {methodError && <p className="mt-3 text-[14px] font-medium text-orange">{methodError}</p>}
          </motion.div>
        )}
      </AnimatePresence>

      <FlowNav onBack={prevStep} hideNext />
    </div>
  )
}
