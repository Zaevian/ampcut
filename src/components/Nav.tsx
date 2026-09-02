import { go } from '../nav.ts'
import { scrollToSection } from '../scroll.ts'

const links = [
  { href: '#work', label: 'Work' },
  { href: '#nights', label: 'Nights' },
  { href: '#choose', label: 'Choose' },
]

export default function Nav() {
  return (
    <nav className="pointer-events-none absolute inset-x-0 top-0 z-30 page-pad pt-5 bp:pt-6">
      <div className="pointer-events-auto flex items-baseline justify-between gap-4">
        <p className="nav-type">Tallahassee · live rooms</p>
        <ul className="flex items-center gap-4 bp:gap-6">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="nav-type transition-colors hover:text-teal"
                onClick={(event) => {
                  event.preventDefault()
                  const id = link.href.slice(1)
                  scrollToSection(id)
                  history.replaceState(null, '', link.href)
                }}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="nav-type transition-colors hover:text-teal"
              onClick={() => go('/book')}
            >
              Book
            </button>
          </li>
        </ul>
      </div>
    </nav>
  )
}
