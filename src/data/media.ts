// Local stills and preview fallbacks. Clip catalog lives in content/manifest.json.
// REPLACE FILES IN /public/media — keep filenames. Do not commit private footage.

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
