import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { sendConfirmation } from '../booking/send.ts'
import { PHONE_DISPLAY, PHONE_E164 } from '../contact.ts'
import { go } from '../nav.ts'
import HoneypotField from './HoneypotField.tsx'
import SentMark from './booking/SentMark.tsx'
import { fadeUp, springSoft, stagger } from './booking/motion.ts'

const isValidEmail = (value: string) => value.trim() === '' || /.+@.+\..+/.test(value)
const isValidPhone = (value: string) => value.replace(/\D/g, '').length >= 10

type Status = 'form' | 'sending' | 'sent' | 'error'

export default function AskPage() {
  const reduce = useReducedMotion()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [status, setStatus] = useState<Status>('form')
  const [honeypot, setHoneypot] = useState('')
  const [sendError, setSendError] = useState<string | null>(null)

  const phoneValid = isValidPhone(phone)
  const emailValid = isValidEmail(email)
  const messageValid = message.trim().length >= 2
  const formValid = phoneValid && emailValid && messageValid

  const submit = async () => {
    setAttempted(true)
    if (!formValid || status === 'sending') return
    setStatus('sending')
    setSendError(null)
    try {
      const result = await sendConfirmation({
        type: 'question',
        company: honeypot,
        question: { name, phone, email, message },
      })
      if (email.trim() && !result.clientEmailSent) {
        setSendError(
          `Your question reached AmpCut, but the email copy did not send. Text ${PHONE_DISPLAY} if you need a reply sooner.`,
        )
      }
      setStatus('sent')
    } catch (err) {
      setSendError(
        err instanceof Error
          ? err.message
          : `Couldn’t send. Try again, or text ${PHONE_DISPLAY}.`,
      )
      setStatus('error')
    }
  }

  return (
    <main className="book-page min-h-screen pb-16">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 pt-6 sm:px-6">
        <button
          type="button"
          onClick={() => go('/')}
          className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-muted transition hover:text-ink"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={() => go('/')}
          className="font-display text-[16px] font-extrabold uppercase tracking-[0.08em] text-ink"
        >
          AMPCUT
        </button>
        <button
          type="button"
          onClick={() => go('/')}
          className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-muted transition hover:text-ink"
        >
          Home
        </button>
      </div>

      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <motion.section
          className="book-card overflow-hidden p-6 sm:p-8"
          initial={reduce ? false : { opacity: 0, y: 24, filter: 'blur(12px)', scale: 0.97 }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
          transition={reduce ? { duration: 0 } : springSoft}
        >
          <AnimatePresence mode="wait">
            {status === 'sent' ? (
              <motion.div
                key="sent"
                variants={stagger}
                initial="initial"
                animate="animate"
                exit={{ opacity: 0, filter: 'blur(8px)' }}
                className="space-y-8 text-center"
              >
                <motion.div variants={fadeUp} className="space-y-4">
                  <SentMark />
                  <div>
                    <p className="kicker">Question received</p>
                    <h2 className="display mt-2 text-[clamp(2.2rem,6vw,3.2rem)]">You’re all set!</h2>
                    <p className="mx-auto mt-3 max-w-md text-[16px] text-muted">
                      I’ll reach out to you within 24 hours. If you have any immediate questions,
                      text me at{' '}
                      <a
                        href={`sms:${PHONE_E164}`}
                        className="font-semibold text-orange underline-offset-2 hover:underline"
                      >
                        {PHONE_DISPLAY}
                      </a>
                      .
                    </p>
                    <p className="mt-2 text-[13px] text-muted">
                      {email.trim()
                        ? `If delivery succeeded, a receipt email went to ${email.trim()}.`
                        : 'No email copy was requested.'}
                    </p>
                    {sendError ? (
                      <p className="mt-2 text-[13px] text-orange">{sendError}</p>
                    ) : null}
                  </div>
                </motion.div>
                <motion.div variants={fadeUp}>
                  <button type="button" onClick={() => go('/')} className="btn btn-line">
                    ← Back to home
                  </button>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -12, filter: 'blur(8px)' }}
                className="relative space-y-7"
              >
                <HoneypotField value={honeypot} onChange={setHoneypot} />
                <header>
                  <p className="kicker">One question</p>
                  <h2 className="display text-[clamp(2rem,5vw,2.8rem)]">Ask me a question</h2>
                  <p className="lead mt-2">
                    Date, room, package, or anything else. I’ll answer within 24 hours.
                  </p>
                </header>

                <div className="space-y-5 rounded-2xl border border-line bg-bg p-5 sm:p-6">
                  <label className="block space-y-2">
                    <span className="kicker mb-0 text-muted">Name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="field-input"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="kicker mb-0 text-muted">
                      Phone number <span className="text-orange">*</span>
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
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
                      Email address{' '}
                      <span className="font-normal tracking-normal text-muted/70">(optional)</span>
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`field-input ${
                        attempted && !emailValid ? 'border-orange ring-2 ring-orange/30' : ''
                      }`}
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="kicker mb-0 text-muted">
                      Question <span className="text-orange">*</span>
                    </span>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="What’s the night, the room, the cut?"
                      rows={5}
                      className={`field-input min-h-[140px] resize-y py-3 ${
                        attempted && !messageValid ? 'border-orange ring-2 ring-orange/30' : ''
                      }`}
                    />
                  </label>
                </div>

                {status === 'error' && (
                  <p className="text-[14px] text-orange" role="alert">
                    {sendError || `Couldn’t send. Try again, or text ${PHONE_DISPLAY}.`}{' '}
                    Retry below, or text {PHONE_DISPLAY}.
                  </p>
                )}

                <div className="flex items-center justify-between gap-3">
                  <button type="button" onClick={() => go('/')} className="btn btn-line">
                    ← Back
                  </button>
                  <motion.button
                    type="button"
                    onClick={() => void submit()}
                    disabled={status === 'sending'}
                    whileHover={status === 'sending' ? undefined : { scale: 1.02 }}
                    whileTap={status === 'sending' ? undefined : { scale: 0.97 }}
                    className="btn btn-fill disabled:opacity-50"
                  >
                    {status === 'sending' ? 'Sending…' : 'Send question'}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      </div>
    </main>
  )
}
