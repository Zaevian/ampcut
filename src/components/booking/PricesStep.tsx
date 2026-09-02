import { AnimatePresence, motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import { PACKAGE_OPTIONS, RECAP_RATES, formatMoney } from '../../booking/constants.ts'
import FlowNav from './FlowNav.tsx'
import { fadeUp, stagger } from './motion.ts'

export default function PricesStep() {
  const { state, dispatch, nextStep, prevStep } = useBooking()
  const selectedId = state.booking.package.id
  const recapReady =
    selectedId !== 'recap' || Boolean(state.booking.package.rateId)
  const canContinue = Boolean(selectedId) && recapReady

  return (
    <div className="space-y-7">
      <motion.header {...fadeUp} transition={{ duration: 0.5 }}>
        <h2 className="display text-[clamp(2rem,5vw,2.8rem)]">Choose your cut</h2>
        <p className="lead mt-2">Recap night is the default. The other two if the room needs more.</p>
      </motion.header>

      <motion.div variants={stagger} initial="initial" animate="animate" className="flex flex-col gap-5">
        {PACKAGE_OPTIONS.map((pkg) => {
          const selected = selectedId === pkg.id
          return (
            <motion.div key={pkg.id} variants={fadeUp}>
              <motion.button
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => dispatch({ type: 'PICK_PACKAGE', payload: pkg.id })}
                className={`relative w-full overflow-hidden rounded-2xl border text-left transition-colors duration-300 ${
                  selected
                    ? 'border-orange shadow-[0_0_0_2px_rgba(232,92,42,0.28)]'
                    : 'border-line hover:border-teal/40'
                }`}
              >
                <div className="relative w-full overflow-hidden" style={{ aspectRatio: '16/9', background: '#0a0d10' }}>
                  <img
                    src={pkg.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(160deg,rgba(5,6,8,0.25) 0%,rgba(5,6,8,0.72) 100%)',
                    }}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
                    <span className="font-display text-[3.2rem] font-extrabold uppercase leading-none tracking-[-0.03em] text-orange">
                      {pkg.id === 'recap'
                        ? '$350–$500'
                        : pkg.id === 'film'
                          ? 'from $700'
                          : 'Ask'}
                    </span>
                    <span className="font-display text-[1.2rem] font-bold uppercase tracking-[0.08em] text-ink">
                      {pkg.name}
                    </span>
                  </div>
                  <AnimatePresence>
                    {selected && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-orange"
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path
                            d="M2 7l4 4 6-7"
                            stroke="#050608"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="bg-bg-2 p-5">
                  <p className="kicker mb-1">{pkg.subtitle}</p>
                  <p className="text-[15px] text-muted">{pkg.blurb}</p>
                  <ul className="mt-3 space-y-2">
                    {pkg.bullets.map((line) => (
                      <li key={line} className="flex items-start gap-2 text-[15px] text-ink">
                        <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[13px] italic text-muted">{pkg.footer}</p>
                </div>
              </motion.button>

              <AnimatePresence>
                {selected && pkg.id === 'recap' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {RECAP_RATES.map((rate) => {
                        const on = state.booking.package.rateId === rate.id
                        return (
                          <button
                            key={rate.id}
                            type="button"
                            onClick={() =>
                              dispatch({ type: 'PICK_RECAP_RATE', payload: rate.id })
                            }
                            className={`rounded-2xl border px-4 py-3 text-left transition-colors ${
                              on
                                ? 'border-orange bg-orange/10'
                                : 'border-line bg-bg hover:border-teal/40'
                            }`}
                          >
                            <p className="font-display text-[13px] font-bold uppercase tracking-[0.12em] text-muted">
                              {rate.note}
                            </p>
                            <p className="mt-1 font-display text-[1.15rem] font-extrabold uppercase text-ink">
                              {rate.label}{' '}
                              <span className="text-orange">{formatMoney(rate.price)}</span>
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </motion.div>

      <FlowNav onBack={prevStep} onNext={nextStep} disabled={!canContinue} />
    </div>
  )
}
