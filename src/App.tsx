import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import About from './components/About.tsx'
import Footer from './components/Footer.tsx'
import Grain from './components/Grain.tsx'
import Hero from './components/Hero.tsx'
import How from './components/How.tsx'
import NightsRail from './components/NightsRail.tsx'
import Packages from './components/Packages.tsx'
import Toast from './components/Toast.tsx'
import Work from './components/Work.tsx'
import { scrollToSection, setLenis } from './scroll.ts'

export default function App() {
  useEffect(() => {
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
  }, [])

  return (
    <>
      <Grain />
      <Toast />
      <Hero />
      <NightsRail />
      <Work />
      <Packages />
      <How />
      <About />
      <Footer />
    </>
  )
}
