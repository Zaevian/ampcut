import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { validateManifest as validateTs } from '../src/media/validate.ts'
import { formatDuration } from '../src/media/duration.ts'
import { flattenCatalog } from '../src/media/catalog.ts'
import { validateManifest as validateJs } from '../scripts/validate-manifest.mjs'

const manifest = JSON.parse(
  readFileSync(path.resolve('content/manifest.json'), 'utf8'),
)

describe('manifest validator', () => {
  it('accepts the sample placeholder catalog', () => {
    expect(validateTs(manifest)).toEqual([])
    expect(validateJs(manifest)).toEqual([])
  })

  it('rejects missing performance ids and bad aspect ratios', () => {
    const broken = structuredClone(manifest)
    broken.performances[0].performance_id = ''
    broken.performances[0].reels[0].aspect_ratio = '4:3'
    const issues = validateTs(broken)
    expect(issues.some((issue) => issue.path.includes('performance_id'))).toBe(true)
    expect(issues.some((issue) => issue.path.includes('aspect_ratio'))).toBe(true)
  })

  it('requires a source for video reels', () => {
    const broken = structuredClone(manifest)
    broken.performances[0].reels[0].local_preview = null
    broken.performances[0].reels[0].renditions = {
      master: null,
      web: null,
      mobile: null,
      hls: null,
    }
    expect(validateTs(broken).length).toBeGreaterThan(0)
  })

  it('keeps placeholder bands and honest silent sample flags', () => {
    const items = flattenCatalog(manifest)
    expect(items.length).toBeGreaterThan(10)
    expect(items.every((item) => /placeholder/i.test(item.band_artist))).toBe(true)
    expect(
      items
        .filter((item) => item.reel_type !== 'still')
        .every((item) => item.has_audio === false),
    ).toBe(true)
    expect(
      items.every(
        (item) =>
          item.approval_status === 'staging_sample' &&
          item.rights_status === 'pending_clearance',
      ),
    ).toBe(true)
  })
})

describe('duration labels', () => {
  it('formats manifest seconds instead of legacy marketing times', () => {
    expect(formatDuration(10)).toBe('0:10')
    expect(formatDuration(6)).toBe('0:06')
    expect(formatDuration(30)).toBe('0:30')
    expect(formatDuration(108)).not.toBe('0:10')
  })
})
