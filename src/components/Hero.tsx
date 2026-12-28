import { motion, useReducedMotion } from 'framer-motion'
import { media } from '../data/media.ts'
import { itemByReelId, playbackSource } from '../media/catalog.ts'
import { go } from '../nav.ts'
import { scrollToSection } from '../scroll.ts'
import MediaPlayer from './MediaPlayer.tsx'
import Nav from './Nav.tsx'

const ease = [0.22, 1, 0.36, 1] as const

export default function Hero() {
  const reduce = useReducedMotion()
  const delay = (t: number) => (reduce ? 0 : t)
  const hidden = reduce ? false : { opacity: 0, y: 22, filter: 'blur(10px)' }
  const shown = { opacity: 1, y: 0, filter: 'blur(0px)' }
  const heroItem = itemByReelId('reel-placeholder-hero')
  const heroSource = heroItem ? playbackSource(heroItem) : null

  const watchSamples = () => {
    scrollToSection('work')
    history.replaceState(null, '', '#work')
  }

  return (
    <header className="relative h-[100svh] min-h-[640px] overflow-hidden bg-bg">
      <img
        className="hero-video absolute inset-0 h-full w-full"
        src={media.pit}
        alt=""
        aria-hidden="true"
      />
      {heroItem && heroSource ? (
        <div className="absolute inset-0 z-[6]">
          <MediaPlayer
            src={heroSource.src}
            poster={heroSource.poster}
            title={heroItem.label}
            durationSec={heroItem.duration_sec}
            aspect={heroItem.aspect_ratio}
            hasAudio={heroItem.has_audio}
            captionsUrl={heroSource.captionsUrl}
            variant="hero"
            loop
            autoPlayMuted={!reduce}
          />
        </div>
      ) : null}

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, #050608 0%, rgba(5,6,8,0.72) 28%, rgba(5,6,8,0.18) 58%, rgba(5,6,8,0.35) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 92% 0%, rgba(46,196,182,0.22), transparent 62%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 45% at 38% 78%, rgba(232,92,42,0.28), transparent 64%)',
        }}
      />

      <Nav />

      <div className="absolute inset-x-0 bottom-0 z-10 page-pad pb-8 bp:pb-12">
        <motion.h1
          data-reveal
          className="font-display font-extrabold uppercase text-ink"
          style={{
            fontSize: 'clamp(5.6rem, 14vw, 10.5rem)',
            lineHeight: 0.76,
            letterSpacing: '-0.03em',
          }}
          initial={hidden}
          animate={shown}
          transition={{ delay: delay(0.25), duration: reduce ? 0 : 0.85, ease }}
        >
          AMPCUT
        </motion.h1>

        <motion.div
          data-reveal
          className="mt-5 flex flex-wrap gap-2"
          initial={hidden}
          animate={shown}
          transition={{ delay: delay(1.35), duration: reduce ? 0 : 0.7, ease }}
        >
          <div className="glass-box px-3.5 py-2.5">
            <p className="font-display text-[16px] font-bold uppercase tracking-[0.1em] text-ink">
              Weeknight <span className="text-orange">$350</span>
            </p>
          </div>
          <div className="glass-box px-3.5 py-2.5">
            <p className="font-display text-[16px] font-bold uppercase tracking-[0.1em] text-ink">
              Friday night <span className="text-orange">$500</span>
            </p>
          </div>
        </motion.div>

        <motion.p
          data-reveal
          className="mt-3 max-w-xl font-body text-[17px] font-normal text-muted"
          initial={hidden}
          animate={shown}
          transition={{ delay: delay(1.55), duration: reduce ? 0 : 0.65, ease }}
        >
          $300 to land · first night, same cut, same clock.
        </motion.p>

        <motion.p
          data-reveal
          className="mt-4 font-display text-[1.35rem] font-bold uppercase tracking-[0.04em] text-ink bp:text-[1.6rem]"
          initial={hidden}
          animate={shown}
          transition={{ delay: delay(2.05), duration: reduce ? 0 : 0.65, ease }}
        >
          Concert recaps. <span className="text-teal">48 hours.</span>
        </motion.p>

        <motion.div
          data-reveal
          className="mt-6 flex flex-wrap gap-2.5"
          initial={hidden}
          animate={shown}
          transition={{ delay: delay(2.45), duration: reduce ? 0 : 0.6, ease }}
        >
          <button type="button" className="btn btn-fill" onClick={() => go('/ask')}>
            Ask me a question
          </button>
          <button type="button" className="btn btn-line" onClick={() => go('/book')}>
            Book a night
          </button>
          <button type="button" className="btn btn-line" onClick={watchSamples}>
            Watch samples
          </button>
        </motion.div>
        <p className="mt-3 font-display text-[12px] font-bold uppercase tracking-[0.14em] text-muted">
          Hero clip is a silent preview placeholder
        </p>
      </div>

      <motion.div
        data-reveal
        className="absolute right-[1.1rem] top-[38%] z-10 flex -translate-y-1/2 flex-col items-center gap-3 bp:right-[2.4rem]"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay(3), duration: reduce ? 0 : 0.6 }}
      >
        <span className="scroll-hint">Scroll</span>
        <span className="h-12 w-px bg-line" />
      </motion.div>
    </header>
  )
}
