import type {
  ApprovalStatus,
  AspectRatio,
  MediaManifest,
  ReelType,
  RightsStatus,
} from './types.ts'

const RIGHTS: RightsStatus[] = ['pending_clearance', 'cleared', 'restricted']
const APPROVAL: ApprovalStatus[] = [
  'staging_sample',
  'pending_review',
  'approved',
  'rejected',
]
const ASPECTS: AspectRatio[] = ['16:9', '9:16']
const REEL_TYPES: ReelType[] = [
  'hero',
  'recap',
  'vertical',
  'session',
  'interview',
  'music_video',
  'still',
]

export type ManifestIssue = {
  path: string
  message: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function push(issues: ManifestIssue[], path: string, message: string) {
  issues.push({ path, message })
}

function validateRenditions(
  value: unknown,
  path: string,
  issues: ManifestIssue[],
) {
  if (!isRecord(value)) {
    push(issues, path, 'renditions must be an object')
    return
  }
  for (const key of ['master', 'web', 'mobile', 'hls'] as const) {
    if (value[key] !== undefined && !isNullableString(value[key])) {
      push(issues, `${path}.${key}`, 'must be a string or null')
    }
  }
}

function validateReel(
  value: unknown,
  path: string,
  issues: ManifestIssue[],
  reelIds: Set<string>,
) {
  if (!isRecord(value)) {
    push(issues, path, 'reel must be an object')
    return
  }

  if (!isNonEmptyString(value.reel_id)) {
    push(issues, `${path}.reel_id`, 'required non-empty string')
  } else if (reelIds.has(value.reel_id)) {
    push(issues, `${path}.reel_id`, `duplicate reel_id ${value.reel_id}`)
  } else {
    reelIds.add(value.reel_id)
  }

  if (!REEL_TYPES.includes(value.reel_type as ReelType)) {
    push(issues, `${path}.reel_type`, 'invalid reel_type')
  }
  if (!isNonEmptyString(value.label)) {
    push(issues, `${path}.label`, 'required non-empty string')
  }
  if (!ASPECTS.includes(value.aspect_ratio as AspectRatio)) {
    push(issues, `${path}.aspect_ratio`, 'must be 16:9 or 9:16')
  }
  if (typeof value.duration_sec !== 'number' || value.duration_sec < 0) {
    push(issues, `${path}.duration_sec`, 'must be a number >= 0')
  }
  if (!isNonEmptyString(value.poster)) {
    push(issues, `${path}.poster`, 'required non-empty string')
  }
  validateRenditions(value.renditions, `${path}.renditions`, issues)
  if (!isNullableString(value.captions_url)) {
    push(issues, `${path}.captions_url`, 'must be a string or null')
  }
  if (typeof value.has_audio !== 'boolean') {
    push(issues, `${path}.has_audio`, 'must be a boolean')
  }
  if (!RIGHTS.includes(value.rights_status as RightsStatus)) {
    push(issues, `${path}.rights_status`, 'invalid rights_status')
  }
  if (!APPROVAL.includes(value.approval_status as ApprovalStatus)) {
    push(issues, `${path}.approval_status`, 'invalid approval_status')
  }
  if (typeof value.showcase !== 'boolean') {
    push(issues, `${path}.showcase`, 'must be a boolean')
  }
  if (
    value.local_preview !== undefined &&
    !isNullableString(value.local_preview)
  ) {
    push(issues, `${path}.local_preview`, 'must be a string or null')
  }

  const renditions = isRecord(value.renditions) ? value.renditions : {}
  const hasRemote = ['master', 'web', 'mobile', 'hls'].some(
    (key) => typeof renditions[key] === 'string' && renditions[key],
  )
  const hasLocal =
    typeof value.local_preview === 'string' && value.local_preview.length > 0
  const isStill = value.reel_type === 'still'
  if (!isStill && !hasRemote && !hasLocal) {
    push(
      issues,
      path,
      'video reel needs a rendition URL or local_preview fallback',
    )
  }
}

export function validateManifest(raw: unknown): ManifestIssue[] {
  const issues: ManifestIssue[] = []
  if (!isRecord(raw)) {
    return [{ path: '', message: 'manifest must be an object' }]
  }

  if (
    typeof raw.schema_version !== 'string' ||
    !/^[0-9]+\.[0-9]+\.[0-9]+$/.test(raw.schema_version)
  ) {
    push(issues, 'schema_version', 'must be semver like 1.0.0')
  }
  if (!isNonEmptyString(raw.generated_at)) {
    push(issues, 'generated_at', 'required non-empty string')
  }
  if (!isNonEmptyString(raw.notice)) {
    push(issues, 'notice', 'required non-empty string')
  }
  if (
    raw.media_base_url !== undefined &&
    raw.media_base_url !== null &&
    typeof raw.media_base_url !== 'string'
  ) {
    push(issues, 'media_base_url', 'must be a string or null')
  }
  if (!Array.isArray(raw.performances) || raw.performances.length === 0) {
    push(issues, 'performances', 'must be a non-empty array')
    return issues
  }

  const performanceIds = new Set<string>()
  const reelIds = new Set<string>()

  raw.performances.forEach((performance, index) => {
    const path = `performances[${index}]`
    if (!isRecord(performance)) {
      push(issues, path, 'performance must be an object')
      return
    }
    if (!isNonEmptyString(performance.performance_id)) {
      push(issues, `${path}.performance_id`, 'required non-empty string')
    } else if (performanceIds.has(performance.performance_id)) {
      push(
        issues,
        `${path}.performance_id`,
        `duplicate performance_id ${performance.performance_id}`,
      )
    } else {
      performanceIds.add(performance.performance_id)
    }
    if (!isNonEmptyString(performance.band_artist)) {
      push(issues, `${path}.band_artist`, 'required placeholder or cleared name')
    }
    if (!isNonEmptyString(performance.show_event)) {
      push(issues, `${path}.show_event`, 'required non-empty string')
    }
    if (!isNonEmptyString(performance.date)) {
      push(issues, `${path}.date`, 'required non-empty string')
    }
    if (!isNonEmptyString(performance.venue)) {
      push(issues, `${path}.venue`, 'required non-empty string')
    }
    if (!RIGHTS.includes(performance.rights_status as RightsStatus)) {
      push(issues, `${path}.rights_status`, 'invalid rights_status')
    }
    if (!APPROVAL.includes(performance.approval_status as ApprovalStatus)) {
      push(issues, `${path}.approval_status`, 'invalid approval_status')
    }
    if (!Array.isArray(performance.reels) || performance.reels.length === 0) {
      push(issues, `${path}.reels`, 'must be a non-empty array')
      return
    }
    performance.reels.forEach((reel, reelIndex) => {
      validateReel(reel, `${path}.reels[${reelIndex}]`, issues, reelIds)
    })
  })

  return issues
}

export function assertValidManifest(raw: unknown): asserts raw is MediaManifest {
  const issues = validateManifest(raw)
  if (issues.length > 0) {
    const detail = issues
      .map((issue) => `${issue.path || 'manifest'}: ${issue.message}`)
      .join('\n')
    throw new Error(`Invalid media manifest:\n${detail}`)
  }
}
