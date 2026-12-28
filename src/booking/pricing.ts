import type { PackageId, RecapRateId } from './types.ts'

export const PACKAGE_PRICES = {
  recap: {
    weeknight: 350,
    friday: 500,
    first: 300,
  },
  film: 700,
  mv: 0,
} as const

export function resolvePackagePrice(
  packageId: string | null | undefined,
  rateId: string | null | undefined,
): { price: number; name: string; rateLabel: string; valid: boolean } {
  if (packageId === 'recap') {
    if (rateId === 'weeknight' || rateId === 'friday' || rateId === 'first') {
      const labels: Record<RecapRateId, string> = {
        weeknight: 'Weeknight',
        friday: 'Friday night',
        first: 'First night',
      }
      return {
        price: PACKAGE_PRICES.recap[rateId],
        name: 'Recap night',
        rateLabel: labels[rateId],
        valid: true,
      }
    }
    return { price: 0, name: 'Recap night', rateLabel: '', valid: false }
  }
  if (packageId === 'film') {
    return {
      price: PACKAGE_PRICES.film,
      name: 'Live concert film',
      rateLabel: 'from $700',
      valid: true,
    }
  }
  if (packageId === 'mv') {
    return {
      price: PACKAGE_PRICES.mv,
      name: 'Music video / session',
      rateLabel: 'Ask',
      valid: true,
    }
  }
  return { price: 0, name: '', rateLabel: '', valid: false }
}

export function isPackageId(value: string): value is PackageId {
  return value === 'recap' || value === 'film' || value === 'mv'
}
