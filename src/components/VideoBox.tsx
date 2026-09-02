import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

type Props = {
  src: string
  poster: string
  title: string
  meta: string
}

const PAUSE_EVENT = 'ampcut-pause-videos'

export default function VideoBox({ src, poster, title, meta }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [posterOk, setPosterOk] = useState(true)

  useEffect(() => {
    const onPauseOthers = (event: Event) => {
      const except = (event as CustomEvent<HTMLVideoElement | null>).detail
      const video = videoRef.current
      if (!video || video === except) return
      video.pause()
    }
    window.addEventListener(PAUSE_EVENT, onPauseOthers)
    return () => window.removeEventListener(PAUSE_EVENT, onPauseOthers)
  }, [])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      window.dispatchEvent(new CustomEvent(PAUSE_EVENT, { detail: video }))
      void video.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      )
    } else {
      video.pause()
      setPlaying(false)
    }
  }

  return (
    <motion.article
      className="group relative aspect-[16/10] overflow-hidden bg-bg-2"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {posterOk ? (
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src={poster}
          alt=""
          onError={() => setPosterOk(false)}
        />
      ) : null}
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="absolute inset-0 z-10 cursor-pointer"
        onClick={toggle}
        aria-label={playing ? `Pause ${title}` : `Play ${title}`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/85 via-transparent to-black/10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-3">
        <p className="font-display text-[15px] font-bold uppercase tracking-[0.1em] text-ink">
          {title} <span className="text-orange">· {meta}</span>
        </p>
        <span
          className={`playdot transition-opacity ${playing ? 'opacity-0' : 'opacity-100'}`}
        />
      </div>
    </motion.article>
  )
}
