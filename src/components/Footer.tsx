import { EMAIL } from '../data/media.ts'
import { PHONE_DISPLAY } from '../contact.ts'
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
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-[17px] font-normal">
        <ContactButton intent="book" look="text">
          {PHONE_DISPLAY}
        </ContactButton>
        <span className="text-teal">·</span>
        <a
          className="text-ink transition-colors hover:text-teal"
          href={`mailto:${EMAIL}`}
        >
          {EMAIL}
        </a>
      </p>
      <p className="mt-8 text-[14px] font-normal text-muted">
        Placeholder contact · swap the number when you’re ready.
      </p>
    </footer>
  )
}
