import { motion, useReducedMotion } from 'framer-motion'

const proof = [
  { value: '3 yrs', label: 'in live rooms' },
  { value: '48 hr', label: 'turnaround' },
  { value: '1 kit', label: 'no wedding package' },
]

export default function About() {
  const reduce = useReducedMotion()

  return (
    <motion.section
      data-reveal
      className="page-pad py-16 bp:py-24"
      initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12%' }}
      transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="kicker">About</p>
      <h2 className="display">One shooter.</h2>
      <p className="lead max-w-2xl">
        AmpCut is one person in the pit — not a wedding crew, not a content farm. Live
        rooms in Tallahassee: bands, DJs, club floors. The kit and the 48-hour clock
        travel with the calendar.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-0 min-[760px]:grid-cols-3">
        {proof.map((item) => (
          <div key={item.value} className="proof-cell">
            <p className="font-display text-[2.4rem] font-extrabold uppercase leading-none tracking-[-0.03em] text-ink">
              {item.value}
            </p>
            <p className="mt-2 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-orange">
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </motion.section>
  )
}
