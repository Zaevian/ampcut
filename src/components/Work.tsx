import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { musicVideos, recaps, studio } from '../data/media.ts'
import VideoBox from './VideoBox.tsx'

export default function Work() {
  const reduce = useReducedMotion()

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
        them. Small boxes, play them.
      </p>

      <WorkGroup kicker="Primary" title="Live recaps" className="mt-10">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {recaps.map((item) => (
            <VideoBox
              key={item.title}
              src={item.src}
              poster={item.poster}
              title={item.title}
              meta={item.time}
            />
          ))}
        </div>
      </WorkGroup>

      <WorkGroup kicker="Same shooter" title="Studio sessions" className="mt-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {studio.map((item) => (
            <VideoBox
              key={item.title}
              src={item.src}
              poster={item.poster}
              title={item.title}
              meta={item.meta}
            />
          ))}
        </div>
      </WorkGroup>

      <WorkGroup kicker="Lean kit" title="Music videos" className="mt-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {musicVideos.map((item) => (
            <VideoBox
              key={item.title}
              src={item.src}
              poster={item.poster}
              title={item.title}
              meta={item.meta}
            />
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
        <p className="kicker mb-0">
          {kicker}
        </p>
      </div>
      {children}
    </div>
  )
}
