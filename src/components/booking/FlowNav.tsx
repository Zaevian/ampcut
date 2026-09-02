import { motion } from 'framer-motion'

export default function FlowNav({
  onBack,
  onNext,
  nextLabel = 'Continue →',
  disabled = false,
  hideNext = false,
}: {
  onBack: () => void
  onNext?: () => void
  nextLabel?: string
  disabled?: boolean
  hideNext?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 pt-2">
      <button type="button" onClick={onBack} className="btn btn-line">
        ← Back
      </button>
      {!hideNext && onNext && (
        <motion.button
          type="button"
          disabled={disabled}
          onClick={onNext}
          whileHover={disabled ? undefined : { scale: 1.02 }}
          whileTap={disabled ? undefined : { scale: 0.97 }}
          className="btn btn-fill disabled:cursor-not-allowed disabled:opacity-40"
        >
          {nextLabel}
        </motion.button>
      )}
    </div>
  )
}
