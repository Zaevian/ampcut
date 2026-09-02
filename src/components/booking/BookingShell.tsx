import { useMemo, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookingProvider, useBooking } from '../../booking/context.tsx'
import { PKG_QUERY, STEP_META, isStepId } from '../../booking/constants.ts'
import { go } from '../../nav.ts'
import Stepper from './Stepper.tsx'
import SchedulingStep from './SchedulingStep.tsx'
import PricesStep from './PricesStep.tsx'
import VenueStep from './VenueStep.tsx'
import ContactStep from './ContactStep.tsx'
import PaymentStep from './PaymentStep.tsx'
import ReviewScreen from './ReviewScreen.tsx'
import ThankYouScreen from './ThankYouScreen.tsx'
import { reducedStepVariants, springSoft, stepVariants } from './motion.ts'
import type { PackageId, StepId } from '../../booking/types.ts'

function StepView() {
  const { currentStep } = useBooking()
  switch (currentStep) {
    case 'scheduling':
      return <SchedulingStep />
    case 'prices':
      return <PricesStep />
    case 'venue':
      return <VenueStep />
    case 'contact':
      return <ContactStep />
    case 'payment':
      return <PaymentStep />
    default:
      return null
  }
}

function stepLabel(stepId: string) {
  return STEP_META.find((s) => s.id === stepId)?.label ?? stepId
}

function BookingHeader() {
  return (
    <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 pt-6 sm:px-6">
      <button
        type="button"
        onClick={() => go('/')}
        className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-muted transition hover:text-ink"
      >
        ← Back
      </button>
      <button
        type="button"
        onClick={() => go('/')}
        className="font-display text-[16px] font-extrabold uppercase tracking-[0.08em] text-ink"
      >
        AMPCUT
      </button>
      <button
        type="button"
        onClick={() => go('/')}
        className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-muted transition hover:text-ink"
      >
        Home
      </button>
    </div>
  )
}

function BookingInner() {
  const { state, currentStep } = useBooking()
  const reduce = useReducedMotion()
  const prevIndexRef = useRef(state.currentJourneyIndex)
  const direction = state.currentJourneyIndex >= prevIndexRef.current ? 1 : -1
  prevIndexRef.current = state.currentJourneyIndex
  const variants = reduce ? reducedStepVariants : stepVariants

  if (state.phase === 'review') {
    return (
      <main className="book-page min-h-screen pb-16">
        <BookingHeader />
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
          <section className="book-card p-6 sm:p-8">
            <ReviewScreen />
          </section>
        </div>
      </main>
    )
  }

  if (state.phase === 'thankyou') {
    return (
      <main className="book-page min-h-screen pb-16">
        <BookingHeader />
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
          <section className="book-card p-6 sm:p-8">
            <ThankYouScreen />
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="book-page min-h-screen pb-16">
      <BookingHeader />
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <Stepper
            currentIndex={state.currentJourneyIndex}
            totalSteps={state.journeyOrder.length}
            stepLabel={stepLabel(currentStep)}
          />
        </div>
        <section className="book-card overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={reduce ? { duration: 0.15 } : springSoft}
              className="p-6 sm:p-8"
            >
              <StepView />
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </main>
  )
}

export default function BookingShell() {
  const { start, pkg, key } = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    const startValue = params.get('start') ?? ''
    const pkgValue = params.get('pkg') ?? ''
    const initialStartStep: StepId = isStepId(startValue) ? startValue : 'scheduling'
    const preselectedPkg: PackageId | null = PKG_QUERY[pkgValue] ?? null
    return {
      start: initialStartStep,
      pkg: preselectedPkg,
      key: `${initialStartStep}:${preselectedPkg ?? ''}`,
    }
  }, [])

  return (
    <BookingProvider key={key} initialStartStep={start} preselectedPkg={pkg}>
      <BookingInner />
    </BookingProvider>
  )
}
