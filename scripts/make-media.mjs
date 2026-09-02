import { spawn } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const img = path.resolve(
  process.env.USERPROFILE || '',
  '.grok/sessions/C%3A%5CUsers%5Ctest%5CDocuments%5Campcut/01a05fc1-55ff-7a80-8a0d-54d0a63a90c2/images',
)
const out = path.join(root, 'public/media')

function ff(args) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args, { stdio: 'inherit', windowsHide: true })
    p.on('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}`)),
    )
  })
}

async function ken({ src, dest, w, h, sec, z, x }) {
  const d = sec * 24
  const vf = `scale=8000:-1,zoompan=z=${z}:x=${x}:y='ih/2-(ih/zoom/2)':d=${d}:s=${w}x${h}:fps=24`
  await ff([
    '-y',
    '-loop',
    '1',
    '-i',
    src,
    '-vf',
    vf,
    '-t',
    String(sec),
    '-r',
    '24',
    '-an',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '20',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    dest,
  ])
}

const zIn = "'min(zoom+0.00085,1.13)'"
const zOut = "'if(eq(on,1),1.13,max(zoom-0.00085,1.001))'"
const zSlow = "'min(zoom+0.00045,1.08)'"
const xC = "'iw/2-(iw/zoom/2)'"
const xPan = "'(iw-iw/zoom)*on/240'"

const jobs = [
  {
    src: path.join(out, 'pit.jpg'),
    dest: path.join(out, '_h1.mp4'),
    w: 1920,
    h: 1080,
    sec: 10,
    z: zIn,
    x: xC,
  },
  {
    src: path.join(out, 'recap2.jpg'),
    dest: path.join(out, '_h2.mp4'),
    w: 1920,
    h: 1080,
    sec: 10,
    z: zSlow,
    x: xPan,
  },
  {
    src: path.join(img, '14.jpg'),
    dest: path.join(out, '_h3.mp4'),
    w: 1920,
    h: 1080,
    sec: 10,
    z: zOut,
    x: xC,
  },
  {
    src: path.join(out, 'dj.jpg'),
    dest: path.join(out, 'dj-clip.mp4'),
    w: 1080,
    h: 1920,
    sec: 10,
    z: zIn,
    x: xC,
  },
  {
    src: path.join(out, 'lastcall.jpg'),
    dest: path.join(out, 'lastcall-clip.mp4'),
    w: 1080,
    h: 1920,
    sec: 10,
    z: zSlow,
    x: xC,
  },
  {
    src: path.join(out, 'recap1.jpg'),
    dest: path.join(out, 'recap-01.mp4'),
    w: 1920,
    h: 1080,
    sec: 10,
    z: zIn,
    x: xC,
  },
  {
    src: path.join(out, 'recap2.jpg'),
    dest: path.join(out, 'recap-02.mp4'),
    w: 1920,
    h: 1080,
    sec: 10,
    z: zOut,
    x: xC,
  },
  {
    src: path.join(out, 'recap3.jpg'),
    dest: path.join(out, 'recap-03.mp4'),
    w: 1920,
    h: 1080,
    sec: 10,
    z: zSlow,
    x: xPan,
  },
  {
    src: path.join(out, 'band.jpg'),
    dest: path.join(out, 'recap-04.mp4'),
    w: 1920,
    h: 1080,
    sec: 10,
    z: zIn,
    x: xC,
  },
  {
    src: path.join(out, 'studio.jpg'),
    dest: path.join(out, 'session.mp4'),
    w: 1920,
    h: 1080,
    sec: 6,
    z: zSlow,
    x: xC,
  },
  {
    src: path.join(out, 'interview.jpg'),
    dest: path.join(out, 'interview.mp4'),
    w: 1920,
    h: 1080,
    sec: 6,
    z: zIn,
    x: xC,
  },
  {
    src: path.join(out, 'mv.jpg'),
    dest: path.join(out, 'mv-night.mp4'),
    w: 1920,
    h: 1080,
    sec: 6,
    z: zOut,
    x: xC,
  },
  {
    src: path.join(img, '15.jpg'),
    dest: path.join(out, 'mv-street.mp4'),
    w: 1920,
    h: 1080,
    sec: 6,
    z: zSlow,
    x: xC,
  },
]

async function pool(items, n) {
  let i = 0
  async function worker() {
    while (i < items.length) {
      const cur = i++
      const job = items[cur]
      console.log('ken burns', path.basename(job.dest))
      await ken(job)
    }
  }
  await Promise.all(Array.from({ length: n }, () => worker()))
}

await pool(jobs, 3)

const list = path.join(out, '_hero.txt')
await writeFile(
  list,
  `file '${path.join(out, '_h1.mp4').replaceAll('\\', '/')}'
file '${path.join(out, '_h2.mp4').replaceAll('\\', '/')}'
file '${path.join(out, '_h3.mp4').replaceAll('\\', '/')}'
`,
)

await ff([
  '-y',
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  list,
  '-c',
  'copy',
  '-an',
  '-movflags',
  '+faststart',
  path.join(out, 'hero.mp4'),
])

console.log('hero.mp4 ready')
