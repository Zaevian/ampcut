import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import { go } from '../nav.ts'
import {
  bookingReducer,
  createInitialState,
  type BookingAction,
} from './reducer.ts'
import type { PackageId, StepId } from './types.ts'

interface BookingContextValue {
  state: ReturnType<typeof createInitialState>
  dispatch: Dispatch<BookingAction>
  currentStep: StepId
  nextStep: () => void
  prevStep: () => void
  goToStep: (step: StepId) => void
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function BookingProvider({
  children,
  initialStartStep,
  preselectedPkg,
}: {
  children: ReactNode
  initialStartStep: StepId
  preselectedPkg?: PackageId | null
}) {
  const [state, dispatch] = useReducer(
    bookingReducer,
    createInitialState(initialStartStep, preselectedPkg),
  )

  const value = useMemo<BookingContextValue>(() => {
    const currentStep = state.journeyOrder[state.currentJourneyIndex] ?? 'scheduling'
    return {
      state,
      dispatch,
      currentStep,
      nextStep: () => dispatch({ type: 'NEXT' }),
      prevStep: () => {
        if (state.phase === 'flow' && state.currentJourneyIndex === 0) {
          go('/')
          return
        }
        dispatch({ type: 'PREV' })
      },
      goToStep: (step: StepId) => dispatch({ type: 'GOTO_STEP', payload: step }),
    }
  }, [state])

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBooking() {
  const context = useContext(BookingContext)
  if (!context) {
    throw new Error('useBooking must be used inside BookingProvider')
  }
  return context
}
