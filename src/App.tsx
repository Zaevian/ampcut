import { useEffect, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import About from './components/About.tsx'
import AskPage from './components/AskPage.tsx'
import BookingShell from './components/booking/BookingShell.tsx'
import Footer from './components/Footer.tsx'
import Grain from './components/Grain.tsx'
import Hero from './components/Hero.tsx'
import How from './components/How.tsx'
import NightsRail from './components/NightsRail.tsx'
import Packages from './components/Packages.tsx'
import StagingGallery from './components/StagingGallery.tsx'
import Toast from './components/Toast.tsx'
import Work from './components/Work.tsx'
import { viewFromPath } from './nav.ts'
import { scrollToSection, setLenis } from './scroll.ts'

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname)
  const [search, setSearch] = useState(() => window.location.search)
  const view = viewFromPath(path)

  useEffect(() => {
    const sync = () => {
      setPath(window.location.pathname)
      setSearch(window.location.search)
      window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  useEffect(() => {
    if (view !== 'home') {
      setLenis(null)
      return
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setLenis(null)
      return
    }

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      anchors: false,
    })
    setLenis(lenis)

    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    const onHash = () => {
      const id = window.location.hash.replace('#', '')
      if (id) scrollToSection(id)
    }
    window.addEventListener('hashchange', onHash)
    if (window.location.hash) {
      requestAnimationFrame(onHash)
    }

    return () => {
      window.removeEventListener('hashchange', onHash)
      cancelAnimationFrame(frame)
      setLenis(null)
      lenis.destroy()
    }
  }, [view])

  return (
    <>
      <Grain />
      <Toast />
      {view === 'book' && <BookingShell key={search} />}
      {view === 'ask' && <AskPage />}
      {view === 'staging' && <StagingGallery />}
      {view === 'home' && (
        <>
          <Hero />
          <NightsRail />
          <Work />
          <Packages />
          <How />
          <About />
          <Footer />
        </>
      )}
    </>
  )
}
