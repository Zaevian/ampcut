import { useEffect, useRef, useState } from 'react'
import { formatDuration } from '../media/duration.ts'
import {
  claimPlayback,
  muteAllExcept,
  releasePlayback,
} from '../media/playback.ts'
import type { AspectRatio } from '../media/types.ts'

type Props = {
  src: string
  poster?: string
  title: string
  durationSec: number
  aspect: AspectRatio
  hasAudio: boolean
  captionsUrl?: string | null
  variant?: 'card' | 'hero' | 'rail' | 'lightbox'
  loop?: boolean
  autoPlayMuted?: boolean
  className?: string
}

export default function MediaPlayer({
  src,
  poster,
  title,
  durationSec,
  aspect,
  hasAudio,
  captionsUrl,
  variant = 'card',
  loop = false,
  autoPlayMuted = false,
  className = '',
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [volume, setVolume] = useState(0.85)
  const [current, setCurrent] = useState(0)
  const [mediaDuration, setMediaDuration] = useState(durationSec)
  const showChrome = variant !== 'hero'
  const stackedChrome = variant === 'card' || variant === 'lightbox'
  const aspectClass = aspect === '9:16' ? 'aspect-[9/16]' : 'aspect-video'

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.volume = volume
  }, [volume])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !autoPlayMuted) return
    video.muted = true
    void video.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    )
  }, [autoPlayMuted, src])

  useEffect(() => {
    const video = videoRef.current
    return () => {
      if (video) releasePlayback(video)
    }
  }, [])

  const syncFromVideo = () => {
    const video = videoRef.current
    if (!video) return
    setPlaying(!video.paused)
    setMuted(video.muted)
    setCurrent(video.currentTime)
    if (Number.isFinite(video.duration) && video.duration > 0) {
      setMediaDuration(video.duration)
    }
  }

  const playExclusive = async (unmute: boolean) => {
    const video = videoRef.current
    if (!video) return
    claimPlayback(video, { exclusive: true })
    if (unmute && hasAudio) {
      video.muted = false
      muteAllExcept(video)
      setMuted(false)
    } else {
      video.muted = true
      setMuted(true)
    }
    try {
      await video.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      void playExclusive(!muted && hasAudio)
    } else {
      video.pause()
      setPlaying(false)
      releasePlayback(video)
    }
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return
    if (!hasAudio) return
    if (video.muted) {
      void playExclusive(true)
    } else {
      video.muted = true
      setMuted(true)
    }
  }

  const onSeek = (value: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = value
    setCurrent(value)
  }

  const durationLabel = formatDuration(durationSec || mediaDuration)
  const silent = !hasAudio

  const chrome = showChrome ? (
        <div
          className={`media-controls z-20 bg-bg-2 p-2.5 ${
            stackedChrome ? 'relative border-t border-line' : 'absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/80 to-transparent'
          }`}
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="truncate font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
              {title}
            </p>
            <span className="shrink-0 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              {formatDuration(current)} / {durationLabel}
            </span>
          </div>
          <input
            className="media-seek mb-1 w-full"
            type="range"
            min={0}
            max={mediaDuration || durationSec || 0}
            step={0.1}
            value={Math.min(current, mediaDuration || durationSec || 0)}
            onChange={(event) => onSeek(Number(event.target.value))}
            aria-label={`Seek ${title}`}
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="media-ctrl"
              onClick={togglePlay}
              aria-label={playing ? `Pause ${title}` : `Play ${title}`}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              className="media-ctrl"
              onClick={toggleMute}
              disabled={silent}
              aria-label={
                silent
                  ? `${title} has no audio track`
                  : muted
                    ? `Unmute ${title}`
                    : `Mute ${title}`
              }
            >
              {silent ? 'No audio' : muted ? 'Unmute' : 'Mute'}
            </button>
            {!silent ? (
              <label className={`flex items-center gap-2 ${variant === 'lightbox' ? 'min-w-[7rem] flex-1' : 'w-16'}`}>
                <span className="sr-only">Volume for {title}</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(event) => {
                    const next = Number(event.target.value)
                    setVolume(next)
                    const video = videoRef.current
                    if (!video) return
                    video.volume = next
                    if (next === 0) {
                      video.muted = true
                      setMuted(true)
                    } else {
                      video.muted = false
                      muteAllExcept(video)
                      claimPlayback(video, { exclusive: true })
                      setMuted(false)
                    }
                  }}
                />
              </label>
            ) : (
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-orange">
                Silent preview
              </span>
            )}
          </div>
        </div>
      ) : null

  return (
    <div
      className={`media-player overflow-hidden bg-bg-2 ${
        variant === 'hero' || variant === 'rail' ? 'relative h-full w-full' : ''
      } ${className}`}
    >
      <div
        className={`relative overflow-hidden bg-bg-2 ${
          variant === 'hero' || variant === 'rail' ? 'h-full w-full' : aspectClass
        }`}
      >
      <video
        ref={videoRef}
        className={`absolute inset-0 h-full w-full ${
          variant === 'hero' || variant === 'rail'
            ? 'hero-video object-cover'
            : 'object-contain'
        }`}
        src={src}
        poster={poster}
        muted={muted}
        loop={loop}
        playsInline
        preload="metadata"
        controls={false}
        onPlay={syncFromVideo}
        onPause={syncFromVideo}
        onTimeUpdate={syncFromVideo}
        onLoadedMetadata={syncFromVideo}
        onVolumeChange={syncFromVideo}
      >
        {captionsUrl ? (
          <track kind="captions" src={captionsUrl} srcLang="en" label="Captions" default />
        ) : null}
      </video>

      {variant === 'hero' ? (
        <div className="absolute right-[1.1rem] top-[4.6rem] z-20 flex flex-wrap items-center gap-2 bp:right-[2.4rem] bp:top-[5.2rem]">
          <button
            type="button"
            className="btn btn-line min-h-[44px] px-3 py-2 text-[12px]"
            onClick={toggleMute}
            aria-pressed={!muted && hasAudio}
            aria-label={
              silent
                ? 'Hero sample has no audio track'
                : muted
                  ? 'Unmute hero sample'
                  : 'Mute hero sample'
            }
          >
            {silent ? 'Silent preview' : muted ? 'Unmute' : 'Mute'}
          </button>
          {!silent && !muted ? (
            <label className="glass-box flex min-h-[44px] items-center gap-2 px-3">
              <span className="sr-only">Hero volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  setVolume(next)
                  if (videoRef.current) videoRef.current.volume = next
                }}
              />
            </label>
          ) : null}
        </div>
      ) : null}

      {!stackedChrome ? chrome : null}
      </div>
      {stackedChrome ? chrome : null}
    </div>
  )
}
