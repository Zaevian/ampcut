import { useState } from 'react'
import { motion } from 'framer-motion'
import { playbackSource } from '../media/catalog.ts'
import { formatDuration } from '../media/duration.ts'
import type { CatalogItem } from '../media/types.ts'
import MediaLightbox from './MediaLightbox.tsx'
import MediaPlayer from './MediaPlayer.tsx'

export default function VideoBox({ item }: { item: CatalogItem }) {
  const source = playbackSource(item)
  const [open, setOpen] = useState(false)
  const vertical = item.aspect_ratio === '9:16'

  return (
    <>
      <motion.article
        className={`group relative overflow-hidden bg-bg-2 ${
          vertical ? 'mx-auto w-full max-w-[280px]' : ''
        }`}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <MediaPlayer
          src={source.src}
          poster={source.poster}
          title={item.label}
          durationSec={item.duration_sec}
          aspect={item.aspect_ratio}
          hasAudio={item.has_audio}
          captionsUrl={source.captionsUrl}
          variant="card"
        />
        <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2">
          <p className="font-display text-[12px] font-bold uppercase tracking-[0.12em] text-muted">
            {formatDuration(item.duration_sec)}
            {item.has_audio ? '' : ' · silent'}
          </p>
          <button
            type="button"
            className="min-h-[44px] px-2 font-display text-[12px] font-bold uppercase tracking-[0.12em] text-teal"
            onClick={() => setOpen(true)}
          >
            Expand
          </button>
        </div>
      </motion.article>
      {open ? <MediaLightbox item={item} onClose={() => setOpen(false)} /> : null}
    </>
  )
}
