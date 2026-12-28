import { media } from '../data/media.ts'
import type { PackageId, RecapRateId, StepId, StepMeta } from './types.ts'

export const CANONICAL_STEPS: StepId[] = [
  'scheduling',
  'prices',
  'venue',
  'contact',
  'payment',
]

export const STEP_META: StepMeta[] = [
  { id: 'scheduling', label: 'Scheduling', description: 'Pick date + time' },
  { id: 'prices', label: 'Package', description: 'Choose the cut' },
  { id: 'venue', label: 'Venue', description: 'Where the night is' },
  { id: 'contact', label: 'Contact', description: 'Phone + email' },
  { id: 'payment', label: 'Payment', description: 'Pay now or at the night' },
]

export const isStepId = (value: string): value is StepId =>
  CANONICAL_STEPS.includes(value as StepId)

export const TIME_SLOTS = [
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
  '9:00 PM',
  '10:00 PM',
  '11:00 PM',
  'Midnight',
  'Doors',
]

export const RECAP_RATES: {
  id: RecapRateId
  label: string
  price: number
  note: string
}[] = [
  { id: 'weeknight', label: 'Weeknight', price: 350, note: 'Sun–Thu' },
  { id: 'friday', label: 'Friday night', price: 500, note: 'Friday' },
  { id: 'first', label: 'First night', price: 300, note: 'To land' },
]

export const PACKAGE_OPTIONS = [
  {
    id: 'recap' as PackageId,
    name: 'Recap night',
    image: media.recap1,
    subtitle: 'Most nights',
    blurb: 'Sub-2-min highlight + 5–7 verticals. In your phone in 48 hours.',
    bullets: [
      'One shooter from doors through last call',
      'Sub-2-minute horizontal highlight',
      '5–7 verticals for Stories / Reels / Shorts',
      '48-hour turnaround from doors',
    ],
    footer: '$300 to land the first night — same cut, same clock.',
  },
  {
    id: 'film' as PackageId,
    name: 'Live concert film',
    image: media.pit,
    subtitle: 'Longer cut',
    blurb: 'The whole room, not just the recap. Drone if the night has it.',
    bullets: [
      'Longer cut of the room — crowd, stage, in-between',
      'Drone pass when the night / venue allows it',
      'Hero highlight plus extra social clips',
      'Starting point, or we talk the night',
    ],
    footer: 'From $700. Timeline set before I show up.',
    price: 700,
    priceLabel: 'from $700',
  },
  {
    id: 'mv' as PackageId,
    name: 'Music video / session',
    image: media.mv,
    subtitle: 'Planned shoot',
    blurb: 'Treatment, lean kit, YouTube plus shorts. Sit-down if you want it.',
    bullets: [
      'Short treatment so we both know the picture',
      'Lean one-person kit — no wedding crew',
      'YouTube cut + shorts from the same shoot',
      'Quote after I hear the song and the date',
    ],
    footer: 'Ask. Quote after I hear the song and the date.',
    price: 0,
    priceLabel: 'Ask',
  },
] as const

export const VENUE_OPTIONS = [
  { id: 'moon', name: 'The Moon' },
  { id: 'downunder', name: 'Club Downunder' },
  { id: 'warehouse', name: 'The Warehouse' },
  { id: 'fermentation', name: 'Fermentation Lounge' },
  { id: 'proof', name: 'Proof Brewing' },
  { id: 'bar926', name: '926 Bar' },
  { id: 'cascades', name: 'Cascades Park' },
  { id: 'campus', name: 'Campus / FSU / FAMU' },
  { id: 'house', name: 'House show / private' },
  { id: 'custom', name: 'Other venue' },
] as const

export const APP_HANDLES = [
  { app: 'Cash App', handle: '$zaeviphoto' },
  { app: 'Venmo', handle: '@zaevian-walker' },
  { app: 'PayPal', handle: '@zaeviphoto' },
] as const

export const PKG_QUERY: Record<string, PackageId> = {
  recap: 'recap',
  'recap-night': 'recap',
  'live-concert-film': 'film',
  film: 'film',
  'music-video': 'mv',
  mv: 'mv',
  session: 'mv',
}

export function formatMoney(amount: number) {
  if (amount <= 0) return 'Ask'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function packagePriceLabel(price: number, rateLabel: string) {
  if (rateLabel === 'from $700' || rateLabel === 'Ask') return rateLabel
  return formatMoney(price)
}

export function packageDisplayName(name: string, rateLabel: string) {
  return rateLabel ? `${name} · ${rateLabel}` : name
}
