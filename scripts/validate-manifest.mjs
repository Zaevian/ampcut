import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RIGHTS = new Set(['pending_clearance', 'cleared', 'restricted'])
const APPROVAL = new Set([
  'staging_sample',
  'pending_review',
  'approved',
  'rejected',
])
const ASPECTS = new Set(['16:9', '9:16'])
const REEL_TYPES = new Set([
  'hero',
  'recap',
  'vertical',
  'session',
  'interview',
  'music_video',
  'still',
])

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function isNullableString(value) {
  return value === null || typeof value === 'string'
}

export function validateManifest(raw) {
  const issues = []
  const push = (pathName, message) => issues.push({ path: pathName, message })

  if (!isRecord(raw)) {
    return [{ path: '', message: 'manifest must be an object' }]
  }
  if (
    typeof raw.schema_version !== 'string' ||
    !/^[0-9]+\.[0-9]+\.[0-9]+$/.test(raw.schema_version)
  ) {
    push('schema_version', 'must be semver like 1.0.0')
  }
  if (!isNonEmptyString(raw.generated_at)) {
    push('generated_at', 'required non-empty string')
  }
  if (!isNonEmptyString(raw.notice)) {
    push('notice', 'required non-empty string')
  }
  if (
    raw.media_base_url !== undefined &&
    raw.media_base_url !== null &&
    typeof raw.media_base_url !== 'string'
  ) {
    push('media_base_url', 'must be a string or null')
  }
  if (!Array.isArray(raw.performances) || raw.performances.length === 0) {
    push('performances', 'must be a non-empty array')
    return issues
  }

  const performanceIds = new Set()
  const reelIds = new Set()

  raw.performances.forEach((performance, index) => {
    const pathName = `performances[${index}]`
    if (!isRecord(performance)) {
      push(pathName, 'performance must be an object')
      return
    }
    if (!isNonEmptyString(performance.performance_id)) {
      push(`${pathName}.performance_id`, 'required non-empty string')
    } else if (performanceIds.has(performance.performance_id)) {
      push(
        `${pathName}.performance_id`,
        `duplicate performance_id ${performance.performance_id}`,
      )
    } else {
      performanceIds.add(performance.performance_id)
    }
    if (!isNonEmptyString(performance.band_artist)) {
      push(`${pathName}.band_artist`, 'required placeholder or cleared name')
    }
    if (!isNonEmptyString(performance.show_event)) {
      push(`${pathName}.show_event`, 'required non-empty string')
    }
    if (!isNonEmptyString(performance.date)) {
      push(`${pathName}.date`, 'required non-empty string')
    }
    if (!isNonEmptyString(performance.venue)) {
      push(`${pathName}.venue`, 'required non-empty string')
    }
    if (!RIGHTS.has(performance.rights_status)) {
      push(`${pathName}.rights_status`, 'invalid rights_status')
    }
    if (!APPROVAL.has(performance.approval_status)) {
      push(`${pathName}.approval_status`, 'invalid approval_status')
    }
    if (!Array.isArray(performance.reels) || performance.reels.length === 0) {
      push(`${pathName}.reels`, 'must be a non-empty array')
      return
    }

    performance.reels.forEach((reel, reelIndex) => {
      const reelPath = `${pathName}.reels[${reelIndex}]`
      if (!isRecord(reel)) {
        push(reelPath, 'reel must be an object')
        return
      }
      if (!isNonEmptyString(reel.reel_id)) {
        push(`${reelPath}.reel_id`, 'required non-empty string')
      } else if (reelIds.has(reel.reel_id)) {
        push(`${reelPath}.reel_id`, `duplicate reel_id ${reel.reel_id}`)
      } else {
        reelIds.add(reel.reel_id)
      }
      if (!REEL_TYPES.has(reel.reel_type)) {
        push(`${reelPath}.reel_type`, 'invalid reel_type')
      }
      if (!isNonEmptyString(reel.label)) {
        push(`${reelPath}.label`, 'required non-empty string')
      }
      if (!ASPECTS.has(reel.aspect_ratio)) {
        push(`${reelPath}.aspect_ratio`, 'must be 16:9 or 9:16')
      }
      if (typeof reel.duration_sec !== 'number' || reel.duration_sec < 0) {
        push(`${reelPath}.duration_sec`, 'must be a number >= 0')
      }
      if (!isNonEmptyString(reel.poster)) {
        push(`${reelPath}.poster`, 'required non-empty string')
      }
      if (!isRecord(reel.renditions)) {
        push(`${reelPath}.renditions`, 'renditions must be an object')
      } else {
        for (const key of ['master', 'web', 'mobile', 'hls']) {
          if (
            reel.renditions[key] !== undefined &&
            !isNullableString(reel.renditions[key])
          ) {
            push(`${reelPath}.renditions.${key}`, 'must be a string or null')
          }
        }
      }
      if (!isNullableString(reel.captions_url)) {
        push(`${reelPath}.captions_url`, 'must be a string or null')
      }
      if (typeof reel.has_audio !== 'boolean') {
        push(`${reelPath}.has_audio`, 'must be a boolean')
      }
      if (!RIGHTS.has(reel.rights_status)) {
        push(`${reelPath}.rights_status`, 'invalid rights_status')
      }
      if (!APPROVAL.has(reel.approval_status)) {
        push(`${reelPath}.approval_status`, 'invalid approval_status')
      }
      if (typeof reel.showcase !== 'boolean') {
        push(`${reelPath}.showcase`, 'must be a boolean')
      }
      if (
        reel.local_preview !== undefined &&
        !isNullableString(reel.local_preview)
      ) {
        push(`${reelPath}.local_preview`, 'must be a string or null')
      }
      const renditions = isRecord(reel.renditions) ? reel.renditions : {}
      const hasRemote = ['master', 'web', 'mobile', 'hls'].some(
        (key) => typeof renditions[key] === 'string' && renditions[key],
      )
      const hasLocal =
        typeof reel.local_preview === 'string' && reel.local_preview.length > 0
      if (reel.reel_type !== 'still' && !hasRemote && !hasLocal) {
        push(reelPath, 'video reel needs a rendition URL or local_preview fallback')
      }
    })
  })

  return issues
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectRun) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const manifestPath = path.join(root, 'content/manifest.json')
  const raw = JSON.parse(await readFile(manifestPath, 'utf8'))
  const issues = validateManifest(raw)
  if (issues.length > 0) {
    console.error('Manifest validation failed:')
    for (const issue of issues) {
      console.error(`- ${issue.path || 'manifest'}: ${issue.message}`)
    }
    process.exit(1)
  }
  const reelCount = raw.performances.reduce(
    (sum, performance) => sum + performance.reels.length,
    0,
  )
  console.log(
    `manifest ok · schema ${raw.schema_version} · ${raw.performances.length} performances · ${reelCount} reels`,
  )
}
