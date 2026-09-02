import { motion, useReducedMotion } from 'framer-motion'
import { go } from '../nav.ts'

const packages = [
  {
    featured: true,
    kicker: 'Most nights',
    title: 'Recap night',
    blurb: 'Sub-2-min highlight + 5–7 verticals. In your phone in 48 hours.',
    points: [
      'One shooter from doors through last call',
      'Sub-2-minute horizontal highlight',
      '5–7 verticals for Stories / Reels / Shorts',
      'Color, titles, mix that matches the room',
      '48-hour turnaround from doors',
      '$300 to land the first night',
    ],
    price: (
      <>
        <p className="font-display text-[1.28rem] font-extrabold uppercase leading-[1.1] tracking-[0.02em] text-ink bp:text-[1.65rem] bp:leading-none">
          Weeknight <span className="text-orange">$350</span>
          <span className="mx-2 text-muted">|</span>
          Friday <span className="text-orange">$500</span>
        </p>
        <p className="mt-2 text-[16px] font-normal text-muted">
          $300 to land · same cut, same clock.
        </p>
      </>
    ),
    fill: true,
    pkg: 'recap',
  },
  {
    featured: false,
    kicker: 'Longer cut',
    title: 'Live concert film',
    blurb: 'The whole room, not just the recap. Drone if the night has it.',
    points: [
      'Longer cut of the room — crowd, stage, in-between',
      'Drone pass when the night / venue allows it',
      'Hero highlight plus extra social clips',
      'Same one-person kit, more time in edit',
      'Timeline set before I show up',
      'Starting point, or we talk the night',
    ],
    price: (
      <>
        <p className="kicker">Price</p>
        <p className="font-display text-[1.65rem] font-extrabold uppercase leading-none tracking-[0.02em] text-ink">
          Ask · from <span className="text-orange">$700</span>
        </p>
      </>
    ),
    fill: false,
    pkg: 'film',
  },
  {
    featured: false,
    kicker: 'Planned shoot',
    title: 'Music video / session',
    blurb: 'Treatment, lean kit, YouTube plus shorts. Sit-down if you want it.',
    points: [
      'Short treatment so we both know the picture',
      'Lean one-person kit — no wedding crew',
      'YouTube cut + shorts from the same shoot',
      'Studio session or street / night look',
      'Sit-down interview on the same day if it fits',
      'Quote after I hear the song and the date',
    ],
    price: (
      <>
        <p className="kicker">Price</p>
        <p className="font-display text-[1.65rem] font-extrabold uppercase leading-none tracking-[0.02em] text-ink">
          Ask
        </p>
      </>
    ),
    fill: false,
    pkg: 'mv',
  },
]

export default function Packages() {
  const reduce = useReducedMotion()

  return (
    <motion.section
      id="choose"
      data-reveal
      className="page-pad py-16 bp:py-24"
      initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12%' }}
      transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="kicker">Choose your night</p>
      <h2 className="display">What kind of cut?</h2>
      <p className="lead">
        Three ways to work. Recap night is the default. The other two are for when the
        room, or the song, needs more than a 48-hour highlight.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-4 min-[760px]:grid-cols-3">
        {packages.map((card) => (
          <article
            key={card.title}
            className={`flex flex-col bg-bg-2 p-5 bp:p-6 ${
              card.featured ? 'border border-orange' : 'border border-line'
            }`}
          >
            <p className="kicker">{card.kicker}</p>
            <h3 className="font-display text-[2rem] font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-ink">
              {card.title}
            </h3>
            <p className="mt-3 text-[16px] font-normal text-muted">{card.blurb}</p>
            <ul className="mt-5 flex flex-col gap-2.5 text-[16px] font-normal text-ink">
              {card.points.map((point) => (
                <li key={point} className="flex gap-2.5">
                  <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              {card.price}
              <button
                type="button"
                className={`mt-5 w-full btn ${card.fill ? 'btn-fill' : 'btn-line'}`}
                onClick={() => go(`/book?pkg=${card.pkg}`)}
              >
                Select
              </button>
            </div>
          </article>
        ))}
      </div>
    </motion.section>
  )
}
