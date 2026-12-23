import { useEffect } from 'react'
import type { CatalogItem } from '../media/types.ts'
import { playbackSource } from '../media/catalog.ts'
import MediaPlayer from './MediaPlayer.tsx'

export default function MediaLightbox({
  item,
  onClose,
}: {
  item: CatalogItem
  onClose: () => void
}) {
  const source = playbackSource(item)

  useEffect(() => {
    document.querySelectorAll('video').forEach((video) => {
      video.pause()
      video.muted = true
    })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-bg/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item.label}
      onClick={onClose}
    >
      <div
        className={`relative w-full ${
          item.aspect_ratio === '9:16' ? 'max-w-sm' : 'max-w-4xl'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="kicker mb-1">
              {item.band_artist} · {item.show_event}
            </p>
            <h2 className="font-display text-[1.6rem] font-extrabold uppercase text-ink">
              {item.label}
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              {item.approval_status === 'staging_sample'
                ? 'Staging sample'
                : item.approval_status.replaceAll('_', ' ')}
              {' · '}
              {item.rights_status === 'pending_clearance'
                ? 'Pending clearance'
                : item.rights_status.replaceAll('_', ' ')}
              {item.has_audio ? '' : ' · silent preview placeholder'}
            </p>
          </div>
          <button type="button" className="btn btn-line" onClick={onClose}>
            Close
          </button>
        </div>
        {source.kind === 'image' ? (
          <img
            src={source.src}
            alt=""
            className={`w-full bg-bg-2 object-contain ${
              item.aspect_ratio === '9:16' ? 'aspect-[9/16]' : 'aspect-video'
            }`}
          />
        ) : (
          <MediaPlayer
            src={source.src}
            poster={source.poster}
            title={item.label}
            durationSec={item.duration_sec}
            aspect={item.aspect_ratio}
            hasAudio={item.has_audio}
            captionsUrl={source.captionsUrl}
            variant="lightbox"
          />
        )}
      </div>
    </div>
  )
}
