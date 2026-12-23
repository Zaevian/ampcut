import { EMAIL } from '../data/media.ts'
import { PHONE_DISPLAY } from '../contact.ts'
import { go } from '../nav.ts'
import ContactButton from './ContactButton.tsx'

export default function Footer() {
  return (
    <footer className="page-pad border-t border-line py-14 bp:py-16">
      <p
        className="font-display font-extrabold uppercase text-ink"
        style={{
          fontSize: 'clamp(3.2rem, 10vw, 7rem)',
          lineHeight: 0.76,
          letterSpacing: '-0.03em',
        }}
      >
        AMPCUT
      </p>
      <p className="mt-6 font-display text-[15px] font-bold uppercase tracking-[0.12em] text-ink">
        Concert / DJ / club recaps · Tallahassee
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <ContactButton intent="book">{PHONE_DISPLAY}</ContactButton>
        <a
          className="btn btn-line"
          href={`mailto:${EMAIL}`}
        >
          {EMAIL}
        </a>
      </div>
      <button
        type="button"
        className="mt-6 font-display text-[12px] font-bold uppercase tracking-[0.16em] text-muted hover:text-teal"
        onClick={() => go('/staging')}
      >
        Staging gallery
      </button>
    </footer>
  )
}
