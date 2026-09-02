import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { nightTiles, type NightTile } from '../data/media.ts'

export default function NightsRail() {
  const reduce = useReducedMotion()
  const railRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reduce) return
    const id = window.setInterval(() => {
      const el = railRef.current
      if (!el || paused) return
      const railBox = el.getBoundingClientRect()
      const tiles = [...el.querySelectorAll<HTMLElement>('[data-tile]')]
      const next = tiles.find((t) => t.getBoundingClientRect().left > railBox.left + 32)
      if (!next) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
        return
      }
      el.scrollTo({
        left: el.scrollLeft + (next.getBoundingClientRect().left - railBox.left),
        behavior: 'smooth',
      })
    }, 3200)
    return () => window.clearInterval(id)
  }, [paused, reduce])

  return (
    <motion.section
      id="nights"
      data-reveal
      className="page-pad pb-8 pt-16 bp:pb-10 bp:pt-24"
      initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12%' }}
      transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="mb-6 flex items-end justify-between gap-4 bp:mb-8">
        <div>
          <p className="kicker">On tape</p>
          <h2 className="display">Nights, stills, clips</h2>
        </div>
        <p className="mb-1 shrink-0 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-teal">
          Drag / swipe →
        </p>
      </header>

      <div
        ref={railRef}
        className="nights-rail"
        data-lenis-prevent
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        {nightTiles.map((tile) => (
          <NightCard key={tile.id} tile={tile} />
        ))}
      </div>
    </motion.section>
  )
}

function NightCard({ tile }: { tile: NightTile }) {
  const still = tile.poster ?? tile.src
  return (
    <figure
      data-tile
      className={`${tile.aspect === 'land' ? 'tile-land' : 'tile-vert'} relative overflow-hidden bg-bg-2`}
    >
      <img
        className="absolute inset-0 h-full w-full object-cover"
        src={still}
        alt=""
      />
      {tile.kind === 'clip' ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={tile.src}
          poster={still}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : null}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between p-3">
        <span className="font-display text-[15px] font-bold uppercase tracking-[0.12em] text-ink">
          {tile.label}
        </span>
        {tile.kind === 'clip' ? <span className="playdot" /> : null}
      </figcaption>
    </figure>
  )
}
