import manifestJson from '../../content/manifest.json'
import { assertValidManifest } from './validate.ts'
import type {
  CatalogItem,
  MediaManifest,
  PlaybackSource,
  ReelType,
} from './types.ts'

assertValidManifest(manifestJson)

export const manifest: MediaManifest = manifestJson

const envBase =
  typeof import.meta !== 'undefined'
    ? (import.meta.env?.VITE_MEDIA_BASE_URL as string | undefined)
    : undefined

function joinUrl(base: string, path: string) {
  if (/^https?:\/\//i.test(path)) return path
  const trimmedBase = base.replace(/\/$/, '')
  const trimmedPath = path.replace(/^\//, '')
  return `${trimmedBase}/${trimmedPath}`
}

export function resolveMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path
  const base = manifest.media_base_url || envBase
  if (base) return joinUrl(base, path)
  return `/${path.replace(/^\//, '')}`
}

function canPlayHls() {
  if (typeof document === 'undefined') return false
  const video = document.createElement('video')
  return Boolean(
    video.canPlayType('application/vnd.apple.mpegurl') ||
      video.canPlayType('application/x-mpegURL'),
  )
}

export function flattenCatalog(source: MediaManifest = manifest): CatalogItem[] {
  return source.performances.flatMap((performance) =>
    performance.reels.map((reel) => ({
      ...reel,
      performance_id: performance.performance_id,
      band_artist: performance.band_artist,
      show_event: performance.show_event,
      date: performance.date,
      venue: performance.venue,
      performance_rights_status: performance.rights_status,
      performance_approval_status: performance.approval_status,
    })),
  )
}

export const catalog = flattenCatalog()

export function playbackSource(item: CatalogItem): PlaybackSource {
  const poster = resolveMediaUrl(item.poster) ?? item.poster
  const captionsUrl = resolveMediaUrl(item.captions_url)
  if (item.reel_type === 'still') {
    return {
      src: resolveMediaUrl(item.local_preview) ?? poster,
      kind: 'image',
      poster,
      captionsUrl,
    }
  }

  const web = resolveMediaUrl(item.renditions.web)
  const mobile = resolveMediaUrl(item.renditions.mobile)
  const master = resolveMediaUrl(item.renditions.master)
  const hls = resolveMediaUrl(item.renditions.hls)
  const local = resolveMediaUrl(item.local_preview)

  if (web) return { src: web, kind: 'mp4', poster, captionsUrl }
  if (mobile) return { src: mobile, kind: 'mp4', poster, captionsUrl }
  if (master) return { src: master, kind: 'mp4', poster, captionsUrl }
  if (hls && canPlayHls()) return { src: hls, kind: 'hls', poster, captionsUrl }
  if (local) return { src: local, kind: 'mp4', poster, captionsUrl }
  if (hls) return { src: hls, kind: 'hls', poster, captionsUrl }

  return { src: poster, kind: 'image', poster, captionsUrl }
}

export function showcaseItems(type?: ReelType | ReelType[]) {
  const types = type ? (Array.isArray(type) ? type : [type]) : null
  return catalog.filter(
    (item) =>
      item.showcase &&
      item.approval_status !== 'rejected' &&
      (!types || types.includes(item.reel_type)),
  )
}

export function itemByReelId(reelId: string) {
  return catalog.find((item) => item.reel_id === reelId) ?? null
}

export function uniqueValues<K extends keyof CatalogItem>(key: K) {
  return [...new Set(catalog.map((item) => String(item[key])))].sort()
}

export function isPlaceholderItem(item: CatalogItem) {
  return (
    item.approval_status === 'staging_sample' ||
    item.rights_status === 'pending_clearance'
  )
}
