export const SCHEMA_VERSION = '1.0.0'

export type RightsStatus = 'pending_clearance' | 'cleared' | 'restricted'
export type ApprovalStatus =
  | 'staging_sample'
  | 'pending_review'
  | 'approved'
  | 'rejected'
export type AspectRatio = '16:9' | '9:16'
export type ReelType =
  | 'hero'
  | 'recap'
  | 'vertical'
  | 'session'
  | 'interview'
  | 'music_video'
  | 'still'

export type Renditions = {
  master: string | null
  web: string | null
  mobile: string | null
  hls: string | null
}

export type ManifestReel = {
  reel_id: string
  reel_type: ReelType
  label: string
  aspect_ratio: AspectRatio
  duration_sec: number
  poster: string
  renditions: Renditions
  captions_url: string | null
  has_audio: boolean
  rights_status: RightsStatus
  approval_status: ApprovalStatus
  showcase: boolean
  local_preview: string | null
}

export type ManifestPerformance = {
  performance_id: string
  band_artist: string
  show_event: string
  date: string
  venue: string
  rights_status: RightsStatus
  approval_status: ApprovalStatus
  reels: ManifestReel[]
}

export type MediaManifest = {
  schema_version: string
  generated_at: string
  notice: string
  media_base_url: string | null
  performances: ManifestPerformance[]
}

export type CatalogItem = ManifestReel & {
  performance_id: string
  band_artist: string
  show_event: string
  date: string
  venue: string
  performance_rights_status: RightsStatus
  performance_approval_status: ApprovalStatus
}

export type PlaybackSource = {
  src: string
  kind: 'mp4' | 'hls' | 'image'
  poster: string
  captionsUrl: string | null
}
