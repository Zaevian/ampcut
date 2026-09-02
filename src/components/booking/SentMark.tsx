import { motion, useReducedMotion } from 'framer-motion'

export default function SentMark() {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full"
      style={{ background: 'linear-gradient(135deg,#e85c2a,#ff7a45)' }}
      initial={reduce ? false : { scale: 0.4, opacity: 0, rotate: -18 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 460, damping: 16, mass: 0.7 }}
    >
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{ boxShadow: '0 0 0 0 rgba(232,92,42,0.45)' }}
        animate={
          reduce
            ? undefined
            : {
                boxShadow: [
                  '0 0 0 0 rgba(232,92,42,0.45)',
                  '0 0 0 18px rgba(232,92,42,0)',
                ],
              }
        }
        transition={{ duration: 1.1, delay: 0.15, ease: 'easeOut' }}
      />
      <motion.svg viewBox="0 0 24 24" className="relative h-10 w-10" aria-hidden="true">
        <motion.path
          d="M5 12.5l4.2 4.2L19 7.5"
          fill="none"
          stroke="#050608"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: reduce ? 0 : 0.45,
            delay: reduce ? 0 : 0.18,
            ease: [0.16, 1, 0.3, 1],
          }}
        />
      </motion.svg>
    </motion.div>
  )
}
