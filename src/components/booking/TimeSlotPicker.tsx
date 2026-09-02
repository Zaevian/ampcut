import { motion } from 'framer-motion'

export default function TimeSlotPicker({
  slots,
  selected,
  onSelect,
}: {
  slots: string[]
  selected: string | null
  onSelect: (slot: string) => void
}) {
  return (
    <div className="space-y-2">
      <p className="kicker mb-0 text-muted">Time slot</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {slots.map((slot) => {
          const active = selected === slot
          return (
            <motion.button
              key={slot}
              type="button"
              onClick={() => onSelect(slot)}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 500, damping: 28 }}
              className={`relative min-h-[48px] rounded-xl border px-2 py-2.5 text-[14px] font-medium transition-colors duration-200 ${
                active
                  ? 'border-orange bg-orange/10 text-ink ring-1 ring-orange/40'
                  : 'border-line bg-bg text-muted hover:border-teal/50 hover:text-ink'
              }`}
            >
              {slot}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
