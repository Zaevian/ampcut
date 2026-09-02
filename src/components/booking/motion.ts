export const easeOut = [0.16, 1, 0.3, 1] as const

export const springSoft = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 36,
  mass: 0.75,
}

export const stepVariants = {
  enter: (d: number) => ({
    opacity: 0,
    x: d > 0 ? 48 : -48,
    filter: 'blur(10px)',
    scale: 0.98,
  }),
  center: { opacity: 1, x: 0, filter: 'blur(0px)', scale: 1 },
  exit: (d: number) => ({
    opacity: 0,
    x: d > 0 ? -48 : 48,
    filter: 'blur(10px)',
    scale: 0.98,
  }),
}

export const reducedStepVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
}

export const fadeUp = {
  initial: { opacity: 0, y: 18, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
}

export const stagger = {
  animate: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
}
