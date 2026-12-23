import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { playbackSource, showcaseItems } from '../media/catalog.ts'
import type { CatalogItem } from '../media/types.ts'
import MediaLightbox from './MediaLightbox.tsx'
import MediaPlayer from './MediaPlayer.tsx'

export default function NightsRail() {
  const reduce = useReducedMotion()
  const railRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const tiles = showcaseItems(['still', 'vertical'])

  useEffect(() => {
    if (reduce) return
    const id = window.setInterval(() => {
      const el = railRef.current
      if (!el || paused) return
      const railBox = el.getBoundingClientRect()
      const nodes = [...el.querySelectorAll<HTMLElement>('[data-tile]')]
      const next = nodes.find((t) => t.getBoundingClientRect().left > railBox.left + 32)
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
        {tiles.map((tile) => (
          <NightCard key={tile.reel_id} tile={tile} reduce={Boolean(reduce)} />
        ))}
      </div>
    </motion.section>
  )
}

function NightCard({ tile, reduce }: { tile: CatalogItem; reduce: boolean }) {
  const source = playbackSource(tile)
  const [open, setOpen] = useState(false)
  const vertical = tile.aspect_ratio === '9:16'
  const isClip = tile.reel_type !== 'still'

  return (
    <>
      <figure
        data-tile
        className={`${vertical ? 'tile-vert' : 'tile-land'} relative overflow-hidden bg-bg-2`}
      >
        {isClip ? (
          <MediaPlayer
            src={source.src}
            poster={source.poster}
            title={tile.label}
            durationSec={tile.duration_sec}
            aspect={tile.aspect_ratio}
            hasAudio={tile.has_audio}
            captionsUrl={source.captionsUrl}
            variant="rail"
            loop
            autoPlayMuted={!reduce}
            className="h-full"
          />
        ) : (
          <img
            className="absolute inset-0 h-full w-full object-cover"
            src={source.poster}
            alt=""
          />
        )}
        {!isClip ? (
          <>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between p-3">
              <span className="font-display text-[15px] font-bold uppercase tracking-[0.12em] text-ink">
                {tile.label}
              </span>
            </figcaption>
          </>
        ) : (
          <button
            type="button"
            className="absolute right-2 top-2 z-30 min-h-[44px] px-2 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink"
            onClick={() => setOpen(true)}
          >
            Expand
          </button>
        )}
      </figure>
      {open ? <MediaLightbox item={tile} onClose={() => setOpen(false)} /> : null}
    </>
  )
}
