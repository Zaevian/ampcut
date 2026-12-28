import { useEffect, useMemo, useState } from 'react'
import { catalog, manifest, playbackSource, uniqueValues } from '../media/catalog.ts'
import { formatDuration } from '../media/duration.ts'
import type { CatalogItem } from '../media/types.ts'
import { go } from '../nav.ts'
import MediaLightbox from './MediaLightbox.tsx'

const ALL = 'all'

export default function StagingGallery() {
  const [show, setShow] = useState(ALL)
  const [band, setBand] = useState(ALL)
  const [aspect, setAspect] = useState(ALL)
  const [reelType, setReelType] = useState(ALL)
  const [approval, setApproval] = useState(ALL)
  const [rights, setRights] = useState(ALL)
  const [active, setActive] = useState<CatalogItem | null>(null)

  useEffect(() => {
    const previous = document.title
    document.title = 'AmpCut staging gallery'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex,nofollow'
    document.head.appendChild(meta)
    return () => {
      document.title = previous
      meta.remove()
    }
  }, [])

  const items = useMemo(() => {
    return catalog.filter((item) => {
      if (show !== ALL && item.show_event !== show) return false
      if (band !== ALL && item.band_artist !== band) return false
      if (aspect !== ALL && item.aspect_ratio !== aspect) return false
      if (reelType !== ALL && item.reel_type !== reelType) return false
      if (approval !== ALL && item.approval_status !== approval) return false
      if (rights !== ALL && item.rights_status !== rights) return false
      return true
    })
  }, [show, band, aspect, reelType, approval, rights])

  return (
    <main className="book-page min-h-screen pb-16">
      <div className="page-pad flex items-center justify-between gap-3 pt-6">
        <button
          type="button"
          onClick={() => go('/')}
          className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-muted"
        >
          ← Home
        </button>
        <p className="font-display text-[16px] font-extrabold uppercase tracking-[0.08em] text-ink">
          AMPCUT
        </p>
        <span className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-orange">
          Staging
        </span>
      </div>

      <div className="page-pad py-8">
        <p className="kicker">Private staging view</p>
        <h1 className="display">Manifest gallery</h1>
        <p className="lead">
          {manifest.notice} This route is noindex and is not access control by itself.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Filter label="Show" value={show} onChange={setShow} options={uniqueValues('show_event')} />
          <Filter
            label="Band / placeholder"
            value={band}
            onChange={setBand}
            options={uniqueValues('band_artist')}
          />
          <Filter
            label="Aspect ratio"
            value={aspect}
            onChange={setAspect}
            options={uniqueValues('aspect_ratio')}
          />
          <Filter
            label="Reel type"
            value={reelType}
            onChange={setReelType}
            options={uniqueValues('reel_type')}
          />
          <Filter
            label="Approval"
            value={approval}
            onChange={setApproval}
            options={uniqueValues('approval_status')}
          />
          <Filter
            label="Rights"
            value={rights}
            onChange={setRights}
            options={uniqueValues('rights_status')}
          />
        </div>

        <p className="mt-6 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-muted">
          {items.length} item{items.length === 1 ? '' : 's'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <StagingCard key={item.reel_id} item={item} onOpen={() => setActive(item)} />
          ))}
        </div>
      </div>

      {active ? <MediaLightbox item={active} onClose={() => setActive(null)} /> : null}
    </main>
  )
}

function Filter({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: string[]
}) {
  return (
    <label className="block space-y-2">
      <span className="kicker mb-0 text-muted">{label}</span>
      <select
        className="field-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value={ALL}>All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

function StagingCard({
  item,
  onOpen,
}: {
  item: CatalogItem
  onOpen: () => void
}) {
  const source = playbackSource(item)
  const vertical = item.aspect_ratio === '9:16'

  return (
    <article className="overflow-hidden border border-line bg-bg-2">
      <button type="button" className="block w-full text-left" onClick={onOpen}>
        <div
          className={`relative bg-black ${
            vertical ? 'mx-auto aspect-[9/16] max-w-[240px]' : 'aspect-video'
          }`}
        >
          <img
            src={source.poster}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain"
          />
        </div>
        <div className="space-y-1 p-4">
          <p className="font-display text-[1.1rem] font-bold uppercase tracking-[0.06em] text-ink">
            {item.label}
          </p>
          <p className="text-[13px] text-muted">
            {item.band_artist} · {item.show_event}
          </p>
          <p className="text-[13px] text-muted">
            {item.date} · {item.venue}
          </p>
          <p className="font-display text-[12px] font-bold uppercase tracking-[0.12em] text-teal">
            {item.reel_type} · {item.aspect_ratio}
            {item.reel_type === 'still' ? '' : ` · ${formatDuration(item.duration_sec)}`}
            {item.has_audio ? '' : ' · silent preview'}
          </p>
          <p className="font-display text-[12px] font-bold uppercase tracking-[0.12em] text-orange">
            {item.approval_status} · {item.rights_status}
          </p>
        </div>
      </button>
    </article>
  )
}
