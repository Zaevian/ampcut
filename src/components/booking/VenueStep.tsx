import { AnimatePresence, motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import { VENUE_OPTIONS } from '../../booking/constants.ts'
import FlowNav from './FlowNav.tsx'
import { fadeUp } from './motion.ts'

export default function VenueStep() {
  const { state, dispatch, nextStep, prevStep } = useBooking()
  const venue = state.booking.venue
  const showCustom = venue.id === 'custom'
  const customFilled = !showCustom || venue.customText.trim().length > 0
  const canContinue = Boolean(venue.id) && customFilled

  const pick = (id: string, name: string) => {
    dispatch({
      type: 'UPDATE_VENUE',
      payload: {
        id,
        name: id === 'custom' ? venue.customText : name,
        isCustom: id === 'custom',
        customText: id === 'custom' ? venue.customText : '',
      },
    })
  }

  return (
    <div className="space-y-7">
      <motion.header {...fadeUp} transition={{ duration: 0.5 }}>
        <h2 className="display text-[clamp(2rem,5vw,2.8rem)]">Where’s the night?</h2>
        <p className="lead mt-2">Tallahassee rooms. Other venue if it’s not on the list.</p>
      </motion.header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {VENUE_OPTIONS.map((item, i) => {
          const selected = venue.id === item.id
          return (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.035, type: 'spring', stiffness: 400, damping: 30 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => pick(item.id, item.name)}
              className={`min-h-[72px] rounded-2xl border px-3 py-3 text-left transition-colors ${
                selected
                  ? 'border-orange bg-orange/10 text-ink shadow-[0_0_0_2px_rgba(232,92,42,0.25)]'
                  : 'border-line bg-bg text-muted hover:border-teal/40 hover:text-ink'
              }`}
            >
              <p className="font-display text-[15px] font-bold uppercase leading-tight tracking-[0.06em]">
                {item.name}
              </p>
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence>
        {showCustom && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <label className="block space-y-2 rounded-2xl border border-line bg-bg p-5">
              <span className="kicker mb-0 text-muted">Venue name</span>
              <input
                type="text"
                value={venue.customText}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_VENUE',
                    payload: { customText: e.target.value, name: e.target.value },
                  })
                }
                placeholder="Club, hall, house, parking lot…"
                className="field-input"
              />
            </label>
          </motion.div>
        )}
      </AnimatePresence>

      <FlowNav onBack={prevStep} onNext={nextStep} disabled={!canContinue} />
    </div>
  )
}
