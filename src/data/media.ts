// REPLACE FILES IN /public/media — keep filenames.

export const MAIL =
  'mailto:zaeviphoto@gmail.com?subject=Book%20a%20night'
export const EMAIL = 'zaeviphoto@gmail.com'

export const media = {
  hero: '/media/hero.mp4',
  band: '/media/band.jpg',
  dj: '/media/dj.jpg',
  pit: '/media/pit.jpg',
  drone: '/media/drone.jpg',
  lastcall: '/media/lastcall.jpg',
  openers: '/media/openers.jpg',
  recap1: '/media/recap1.jpg',
  recap2: '/media/recap2.jpg',
  recap3: '/media/recap3.jpg',
  studio: '/media/studio.jpg',
  interview: '/media/interview.jpg',
  mv: '/media/mv.jpg',
  recap01: '/media/recap-01.mp4',
  recap02: '/media/recap-02.mp4',
  recap03: '/media/recap-03.mp4',
  recap04: '/media/recap-04.mp4',
  session: '/media/session.mp4',
  interviewClip: '/media/interview.mp4',
  mvNight: '/media/mv-night.mp4',
  mvStreet: '/media/mv-street.mp4',
  djClip: '/media/dj-clip.mp4',
  lastcallClip: '/media/lastcall-clip.mp4',
} as const

export type NightTile = {
  id: string
  label: string
  aspect: 'land' | 'vert'
  kind: 'still' | 'clip'
  src: string
  poster?: string
}

export const nightTiles: NightTile[] = [
  { id: 'band', label: 'Band', aspect: 'land', kind: 'still', src: media.band },
  {
    id: 'dj',
    label: 'DJ',
    aspect: 'vert',
    kind: 'clip',
    src: media.djClip,
    poster: media.dj,
  },
  { id: 'pit', label: 'Pit', aspect: 'land', kind: 'still', src: media.pit },
  { id: 'drone', label: 'Drone', aspect: 'vert', kind: 'still', src: media.drone },
  {
    id: 'lastcall',
    label: 'Last call',
    aspect: 'vert',
    kind: 'clip',
    src: media.lastcallClip,
    poster: media.lastcall,
  },
  { id: 'openers', label: 'Openers', aspect: 'land', kind: 'still', src: media.openers },
  { id: 'recap', label: 'Recap', aspect: 'vert', kind: 'still', src: media.recap1 },
]

export const recaps = [
  { title: 'Recap 01', time: '1:48', src: media.recap01, poster: media.recap1 },
  { title: 'Recap 02', time: '1:32', src: media.recap02, poster: media.recap2 },
  { title: 'Recap 03', time: '1:55', src: media.recap03, poster: media.recap3 },
  { title: 'Recap 04', time: '1:21', src: media.recap04, poster: media.recap1 },
]

export const studio = [
  { title: 'Session', meta: 'tracking', src: media.session, poster: media.studio },
  {
    title: 'Sit-down',
    meta: 'one mic',
    src: media.interviewClip,
    poster: media.interview,
  },
]

export const musicVideos = [
  { title: 'Single', meta: 'night cut', src: media.mvNight, poster: media.mv },
  { title: 'Performance', meta: 'street', src: media.mvStreet, poster: media.mv },
]
