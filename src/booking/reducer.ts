import { CANONICAL_STEPS, PACKAGE_OPTIONS, RECAP_RATES } from './constants.ts'
import type {
  BookingData,
  BookingState,
  FlowPhase,
  PackageId,
  PaymentMethod,
  RecapRateId,
  StepId,
} from './types.ts'

export type BookingAction =
  | { type: 'SET_START_STEP'; payload: StepId }
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'GOTO_STEP'; payload: StepId }
  | { type: 'SET_PHASE'; payload: FlowPhase }
  | { type: 'SET_DELIVERY'; payload: BookingState['delivery'] }
  | { type: 'UPDATE_SCHEDULING'; payload: Partial<BookingData['scheduling']> }
  | { type: 'UPDATE_PACKAGE'; payload: Partial<BookingData['package']> }
  | { type: 'PICK_PACKAGE'; payload: PackageId }
  | { type: 'PICK_RECAP_RATE'; payload: RecapRateId }
  | { type: 'UPDATE_VENUE'; payload: Partial<BookingData['venue']> }
  | { type: 'UPDATE_CONTACT'; payload: Partial<BookingData['contact']> }
  | { type: 'UPDATE_PAYMENT'; payload: Partial<BookingData['payment']> }
  | { type: 'SET_PAYMENT_METHOD'; payload: PaymentMethod }
  | { type: 'CLAIM_PAYMENT' }
  | { type: 'ANSWER_BACKUP_QUESTION'; payload: boolean }

export const createJourneyOrder = (startStep: StepId): StepId[] => {
  const coreSteps: StepId[] = ['scheduling', 'prices', 'venue']
  const finalSteps: StepId[] = ['contact', 'payment']

  if (coreSteps.includes(startStep)) {
    const rest = coreSteps.filter((s) => s !== startStep)
    return [startStep, ...rest, ...finalSteps]
  }

  return [...CANONICAL_STEPS]
}

const createEmptyBooking = (): BookingData => ({
  scheduling: {
    primaryDate: null,
    primaryTime: null,
    backupDate: null,
    backupTime: null,
    backupDeclined: false,
  },
  package: {
    id: null,
    name: '',
    rateId: null,
    rateLabel: '',
    price: 0,
  },
  venue: {
    id: null,
    name: '',
    isCustom: false,
    customText: '',
  },
  contact: {
    phone: '',
    email: '',
  },
  payment: {
    method: null,
    claim: 'none',
  },
})

const applyPackage = (id: PackageId): BookingData['package'] => {
  const pkg = PACKAGE_OPTIONS.find((p) => p.id === id)
  if (!pkg) {
    return createEmptyBooking().package
  }
  if (id === 'recap') {
    return {
      id,
      name: pkg.name,
      rateId: null,
      rateLabel: '',
      price: 0,
    }
  }
  if (id === 'film') {
    return {
      id,
      name: pkg.name,
      rateId: null,
      rateLabel: 'from $700',
      price: 700,
    }
  }
  return {
    id,
    name: pkg.name,
    rateId: null,
    rateLabel: 'Ask',
    price: 0,
  }
}

const applyRecapRate = (
  current: BookingData['package'],
  rateId: RecapRateId,
): BookingData['package'] => {
  const rate = RECAP_RATES.find((r) => r.id === rateId)
  if (!rate) return current
  return {
    ...current,
    id: 'recap',
    name: 'Recap night',
    rateId,
    rateLabel: rate.label,
    price: rate.price,
  }
}

export const createInitialState = (
  startStep: StepId,
  preselectedPkg?: PackageId | null,
): BookingState => {
  const booking = createEmptyBooking()
  if (preselectedPkg) {
    booking.package = applyPackage(preselectedPkg)
  }

  return {
    journeyOrder: createJourneyOrder(startStep),
    currentJourneyIndex: 0,
    completedSteps: [],
    booking,
    backupQuestionAnswered: false,
    showBackupFields: false,
    phase: 'flow',
    delivery: null,
  }
}

const markCurrentStepComplete = (state: BookingState): StepId[] => {
  const step = state.journeyOrder[state.currentJourneyIndex]
  return state.completedSteps.includes(step)
    ? state.completedSteps
    : [...state.completedSteps, step]
}

export const bookingReducer = (
  state: BookingState,
  action: BookingAction,
): BookingState => {
  switch (action.type) {
    case 'SET_START_STEP': {
      return {
        ...state,
        journeyOrder: createJourneyOrder(action.payload),
        currentJourneyIndex: 0,
        completedSteps: [],
        phase: 'flow',
        delivery: null,
      }
    }
    case 'NEXT': {
      const completedSteps = markCurrentStepComplete(state)
      if (state.currentJourneyIndex < state.journeyOrder.length - 1) {
        return {
          ...state,
          completedSteps,
          currentJourneyIndex: state.currentJourneyIndex + 1,
        }
      }
      return {
        ...state,
        completedSteps,
        phase: 'review',
      }
    }
    case 'PREV': {
      if (state.phase === 'review') {
        return { ...state, phase: 'flow' }
      }
      return {
        ...state,
        currentJourneyIndex: Math.max(0, state.currentJourneyIndex - 1),
      }
    }
    case 'GOTO_STEP': {
      const nextIndex = state.journeyOrder.findIndex(
        (step, index) =>
          step === action.payload && index >= state.currentJourneyIndex,
      )
      const fallbackIndex = state.journeyOrder.indexOf(action.payload)
      const resolvedIndex = nextIndex === -1 ? fallbackIndex : nextIndex
      if (resolvedIndex === -1) return state
      return {
        ...state,
        currentJourneyIndex: resolvedIndex,
        phase: 'flow',
      }
    }
    case 'SET_PHASE': {
      return { ...state, phase: action.payload }
    }
    case 'SET_DELIVERY': {
      return { ...state, delivery: action.payload }
    }
    case 'UPDATE_SCHEDULING': {
      return {
        ...state,
        booking: {
          ...state.booking,
          scheduling: { ...state.booking.scheduling, ...action.payload },
        },
      }
    }
    case 'PICK_PACKAGE': {
      return {
        ...state,
        booking: {
          ...state.booking,
          package: applyPackage(action.payload),
        },
      }
    }
    case 'PICK_RECAP_RATE': {
      return {
        ...state,
        booking: {
          ...state.booking,
          package: applyRecapRate(state.booking.package, action.payload),
        },
      }
    }
    case 'UPDATE_PACKAGE': {
      return {
        ...state,
        booking: {
          ...state.booking,
          package: { ...state.booking.package, ...action.payload },
        },
      }
    }
    case 'UPDATE_VENUE': {
      return {
        ...state,
        booking: {
          ...state.booking,
          venue: { ...state.booking.venue, ...action.payload },
        },
      }
    }
    case 'UPDATE_CONTACT': {
      return {
        ...state,
        booking: {
          ...state.booking,
          contact: { ...state.booking.contact, ...action.payload },
        },
      }
    }
    case 'UPDATE_PAYMENT': {
      const nextClaim =
        action.payload.claim === 'submitted_unverified'
          ? 'submitted_unverified'
          : action.payload.claim === 'none'
            ? 'none'
            : state.booking.payment.claim
      return {
        ...state,
        booking: {
          ...state.booking,
          payment: {
            method: action.payload.method ?? state.booking.payment.method,
            claim: nextClaim,
          },
        },
      }
    }
    case 'SET_PAYMENT_METHOD': {
      return {
        ...state,
        booking: {
          ...state.booking,
          payment: {
            method: action.payload,
            claim:
              action.payload === 'in-person'
                ? 'none'
                : state.booking.payment.claim,
          },
        },
      }
    }
    case 'CLAIM_PAYMENT': {
      return {
        ...state,
        booking: {
          ...state.booking,
          payment: {
            ...state.booking.payment,
            method: state.booking.payment.method ?? 'app',
            claim: 'submitted_unverified',
          },
        },
      }
    }
    case 'ANSWER_BACKUP_QUESTION': {
      const wantsBackup = action.payload
      return {
        ...state,
        backupQuestionAnswered: true,
        showBackupFields: wantsBackup,
        booking: {
          ...state.booking,
          scheduling: {
            ...state.booking.scheduling,
            backupDeclined: !wantsBackup,
            backupDate: wantsBackup ? state.booking.scheduling.backupDate : null,
            backupTime: wantsBackup ? state.booking.scheduling.backupTime : null,
          },
        },
      }
    }
    default:
      return state
  }
}
