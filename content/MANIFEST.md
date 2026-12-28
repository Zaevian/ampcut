# AmpCut media manifest

The site reads `content/manifest.json`. A local video pipeline should export into this shape so the gallery can scale from a handful of samples to hundreds of performances without hardcoding files in React.

Real approved media **must live outside git** (CDN, Vercel Blob, or other object storage). Commit only placeholder preview files and this catalog. This is a public repository: do not add raw footage, private media, secrets, or real uncleared client / band names.

## Pipeline export

1. Write one performance object per night / shoot.
2. Use a stable `performance_id` and `reel_id`.
3. Put `band_artist` as a neutral placeholder (`Band placeholder 01`) until rights and approval are cleared.
4. Set `rights_status` to `pending_clearance` and `approval_status` to `staging_sample` or `pending_review` until the owner approves.
5. Point `renditions.web` / `mobile` / `master` / `hls` at external URLs. Leave them `null` only for local placeholder previews.
6. Set `has_audio` from the actual file. Silent placeholders must stay `false`.
7. Set `duration_sec` from the encoded file, not a marketing label.
8. Run `npm run validate:manifest` before shipping a catalog.

## Shape

```json
{
  "schema_version": "1.0.0",
  "generated_at": "2026-12-23T00:00:00.000Z",
  "notice": "Staging samples only.",
  "media_base_url": "https://cdn.example.com/ampcut",
  "performances": [
    {
      "performance_id": "perf-placeholder-001",
      "band_artist": "Band placeholder 01",
      "show_event": "Show placeholder A",
      "date": "2026-01-15",
      "venue": "Venue placeholder",
      "rights_status": "pending_clearance",
      "approval_status": "staging_sample",
      "reels": [
        {
          "reel_id": "reel-placeholder-recap-01",
          "reel_type": "recap",
          "label": "Recap 01",
          "aspect_ratio": "16:9",
          "duration_sec": 10,
          "poster": "/media/recap1.jpg",
          "renditions": {
            "master": null,
            "web": "https://cdn.example.com/ampcut/recap-01.web.mp4",
            "mobile": "https://cdn.example.com/ampcut/recap-01.mobile.mp4",
            "hls": "https://cdn.example.com/ampcut/recap-01/index.m3u8"
          },
          "captions_url": "https://cdn.example.com/ampcut/recap-01.vtt",
          "has_audio": true,
          "rights_status": "pending_clearance",
          "approval_status": "staging_sample",
          "showcase": true,
          "local_preview": "/media/recap-01.mp4"
        }
      ]
    }
  ]
}
```

## Resolution order

The player picks the first available source:

1. `renditions.web`
2. `renditions.mobile`
3. `renditions.master`
4. `renditions.hls` when the browser can play HLS
5. `local_preview` (placeholder files in `public/media`)

Relative paths resolve against `media_base_url`, then `VITE_MEDIA_BASE_URL`, then the site origin.

## Status values

| Field | Values |
| --- | --- |
| `rights_status` | `pending_clearance`, `cleared`, `restricted` |
| `approval_status` | `staging_sample`, `pending_review`, `approved`, `rejected` |
| `aspect_ratio` | `16:9`, `9:16` |
| `reel_type` | `hero`, `recap`, `vertical`, `session`, `interview`, `music_video`, `still` |

Homepage showcase items that are still `staging_sample` / `pending_clearance` are labeled as silent preview placeholders. They are not published client work.

The `/staging` route lists the full catalog with filters. It is a staging view, not an access-control system. Put real protection in front of uncleared media at the storage / deployment layer.
