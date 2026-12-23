import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { showcaseItems } from '../media/catalog.ts'
import VideoBox from './VideoBox.tsx'

export default function Work() {
  const reduce = useReducedMotion()
  const recaps = showcaseItems('recap')
  const verticals = showcaseItems('vertical')
  const studio = showcaseItems(['session', 'interview'])
  const musicVideos = showcaseItems('music_video')

  return (
    <motion.section
      id="work"
      data-reveal
      className="page-pad py-16 bp:py-24"
      initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12%' }}
      transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="kicker">Work</p>
      <h2 className="display">See the cuts.</h2>
      <p className="lead">
        Recaps first. Sessions and music videos live on the same kit if the night needs
        them. These boxes are staging samples with silent preview placeholders until
        approved media is connected from external storage.
      </p>

      <WorkGroup kicker="Primary" title="Live recaps" className="mt-10">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {recaps.map((item) => (
            <VideoBox key={item.reel_id} item={item} />
          ))}
        </div>
      </WorkGroup>

      <WorkGroup kicker="Stories / Reels" title="Vertical highlights" className="mt-12">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {verticals.map((item) => (
            <VideoBox key={item.reel_id} item={item} />
          ))}
        </div>
      </WorkGroup>

      <WorkGroup kicker="Same shooter" title="Studio sessions" className="mt-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {studio.map((item) => (
            <VideoBox key={item.reel_id} item={item} />
          ))}
        </div>
      </WorkGroup>

      <WorkGroup kicker="Lean kit" title="Music videos" className="mt-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {musicVideos.map((item) => (
            <VideoBox key={item.reel_id} item={item} />
          ))}
        </div>
      </WorkGroup>
    </motion.section>
  )
}

function WorkGroup({
  kicker,
  title,
  className,
  children,
}: {
  kicker: string
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[1.35rem] font-bold uppercase tracking-[0.04em] text-ink">
          {title}
        </h3>
        <p className="kicker mb-0">{kicker}</p>
      </div>
      {children}
    </div>
  )
}
