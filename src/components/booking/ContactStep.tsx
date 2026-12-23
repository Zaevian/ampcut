import { useState } from 'react'
import { motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import FlowNav from './FlowNav.tsx'
import { fadeUp } from './motion.ts'

const isValidEmail = (value: string) => value.trim() === '' || /.+@.+\..+/.test(value)
const isValidPhone = (value: string) => value.replace(/\D/g, '').length >= 10

export default function ContactStep() {
  const { state, dispatch, nextStep, prevStep } = useBooking()
  const [attempted, setAttempted] = useState(false)
  const { phone, email } = state.booking.contact
  const phoneValid = isValidPhone(phone)
  const emailValid = isValidEmail(email)

  const continueFlow = () => {
    setAttempted(true)
    if (phoneValid && emailValid) nextStep()
  }

  return (
    <div className="space-y-7">
      <motion.header {...fadeUp} transition={{ duration: 0.5 }}>
        <h2 className="display text-[clamp(2rem,5vw,2.8rem)]">How do I reach you?</h2>
        <p className="lead mt-2">I’ll follow up by text. Email is optional.</p>
      </motion.header>

      <motion.div
        {...fadeUp}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="space-y-5 rounded-2xl border border-line bg-bg p-6"
      >
        <label className="block space-y-2">
          <span className="kicker mb-0 text-muted">
            Phone number <span className="text-orange">*</span>
          </span>
          <input
            type="tel"
            value={phone}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_CONTACT', payload: { phone: e.target.value } })
            }
            placeholder="(850) 555-0123"
            className={`field-input ${
              attempted && !phoneValid ? 'border-orange ring-2 ring-orange/30' : ''
            }`}
          />
          {attempted && !phoneValid && (
            <p className="text-[13px] font-medium text-orange">
              Enter a valid phone number (at least 10 digits).
            </p>
          )}
        </label>

        <label className="block space-y-2">
          <span className="kicker mb-0 text-muted">
            Email address <span className="font-normal tracking-normal text-muted/70">(optional)</span>
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_CONTACT', payload: { email: e.target.value } })
            }
            placeholder="you@example.com"
            className={`field-input ${
              attempted && !emailValid ? 'border-orange ring-2 ring-orange/30' : ''
            }`}
          />
          {attempted && !emailValid && (
            <p className="text-[13px] font-medium text-orange">
              That doesn’t look like a valid email address.
            </p>
          )}
        </label>

        <p className="text-[13px] text-muted">I’ll reach out within 24 hours.</p>
      </motion.div>

      <FlowNav onBack={prevStep} onNext={continueFlow} />
    </div>
  )
}
