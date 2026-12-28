export type StepId = 'scheduling' | 'prices' | 'venue' | 'contact' | 'payment'

export type FlowPhase = 'flow' | 'review' | 'thankyou'

export type PaymentMethod = 'app' | 'in-person'

export type PackageId = 'recap' | 'film' | 'mv'

export type RecapRateId = 'weeknight' | 'friday' | 'first'

export interface SchedulingData {
  primaryDate: string | null
  primaryTime: string | null
  backupDate: string | null
  backupTime: string | null
  backupDeclined: boolean
}

export interface PackageData {
  id: PackageId | null
  name: string
  rateId: RecapRateId | null
  rateLabel: string
  price: number
}

export interface VenueData {
  id: string | null
  name: string
  isCustom: boolean
  customText: string
}

export interface ContactData {
  phone: string
  email: string
}

export type PaymentClaim = 'none' | 'submitted_unverified'

export interface PaymentData {
  method: PaymentMethod | null
  claim: PaymentClaim
}

export interface BookingData {
  scheduling: SchedulingData
  package: PackageData
  venue: VenueData
  contact: ContactData
  payment: PaymentData
}

export interface StepMeta {
  id: StepId
  label: string
  description: string
}

export interface DeliveryResult {
  ownerEmailSent: boolean
  clientEmailSent: boolean
  clientEmailProvided: boolean
}

export interface BookingState {
  journeyOrder: StepId[]
  currentJourneyIndex: number
  completedSteps: StepId[]
  booking: BookingData
  backupQuestionAnswered: boolean
  showBackupFields: boolean
  phase: FlowPhase
  delivery: DeliveryResult | null
}

export interface QuestionPayload {
  name: string
  phone: string
  email: string
  message: string
}
