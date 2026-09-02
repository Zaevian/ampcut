import { motion } from 'framer-motion'

export default function Stepper({
  currentIndex,
  totalSteps,
  stepLabel,
}: {
  currentIndex: number
  totalSteps: number
  stepLabel: string
}) {
  const pct = totalSteps > 1 ? (currentIndex / (totalSteps - 1)) * 100 : 0

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="kicker mb-0">{stepLabel}</span>
        <span className="font-display text-[13px] font-bold uppercase tracking-[0.14em] text-muted tabular-nums">
          {currentIndex + 1} / {totalSteps}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: 'linear-gradient(90deg, #e85c2a 0%, #ff7a45 55%, #2ec4b6 100%)',
          }}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 280, damping: 32 }}
        />
      </div>
    </div>
  )
}
