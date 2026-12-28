type PlaybackListener = () => void

let activeVideo: HTMLVideoElement | null = null
const listeners = new Set<PlaybackListener>()

function notify() {
  listeners.forEach((listener) => listener())
}

export function subscribePlayback(listener: PlaybackListener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getActiveVideo() {
  return activeVideo
}

export function claimPlayback(
  video: HTMLVideoElement,
  options: { exclusive?: boolean } = {},
) {
  const exclusive = options.exclusive ?? true
  if (exclusive && activeVideo && activeVideo !== video) {
    activeVideo.pause()
    activeVideo.muted = true
  }

  if (exclusive) {
    document.querySelectorAll('video').forEach((node) => {
      if (node !== video && !node.paused) {
        node.pause()
      }
      if (node !== video) {
        node.muted = true
      }
    })
    activeVideo = video
    notify()
  }
}

export function releasePlayback(video: HTMLVideoElement) {
  if (activeVideo === video) {
    activeVideo = null
    notify()
  }
}

export function muteAllExcept(video: HTMLVideoElement | null) {
  document.querySelectorAll('video').forEach((node) => {
    if (node !== video) node.muted = true
  })
}
