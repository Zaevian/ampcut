import { motion, useReducedMotion } from 'framer-motion'

const steps = [
  {
    n: '01',
    title: 'Text me the date',
    body: 'Venue, set time, who’s on the bill. I’ll tell you if I’m free and which package fits.',
  },
  {
    n: '02',
    title: 'I show up with one kit',
    body: 'Camera, light if the room needs it, drone only if we said so. I stay out of the way.',
  },
  {
    n: '03',
    title: '48-hour recap',
    body: 'Highlight plus verticals land in your phone. That’s the product for recap nights.',
  },
  {
    n: '04',
    title: 'Extras if you want',
    body: 'Longer film, session, music video — we talk after the recap, or before if that’s the job.',
  },
]

export default function How() {
  const reduce = useReducedMotion()

  return (
    <motion.section
      id="how"
      data-reveal
      className="page-pad py-16 bp:py-24"
      initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12%' }}
      transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="kicker">How it works</p>
      <h2 className="display">Four moves.</h2>
      <p className="lead">No strategy deck. Text the date. I show up. You get the cut.</p>

      <ol className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 min-[760px]:grid-cols-4 bp:gap-x-6">
        {steps.map((step) => (
          <li key={step.n}>
            <p className="font-display text-[2rem] font-extrabold leading-none text-teal">
              {step.n}
            </p>
            <h3 className="mt-3 font-display text-[1.25rem] font-bold uppercase leading-[0.95] tracking-[0.03em] text-ink">
              {step.title}
            </h3>
            <p className="mt-2 text-[16px] font-normal text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </motion.section>
  )
}
