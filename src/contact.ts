export const PHONE_E164 = '+18505701415'
export const PHONE_DISPLAY = '850-570-1415'
export const EMAIL = 'zaeviphoto@gmail.com'

export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false
  return /iPhone|iPad|iPod|Android.+Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  )
}

export function smsHref(body: string) {
  return `sms:${PHONE_E164}?&body=${encodeURIComponent(body)}`
}

export function mailHref(subject: string, body: string) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function contactCopy(intent: string) {
  if (intent === 'book') {
    return {
      subject: 'AmpCut — Book a night',
      body: 'I want to book a night.',
      toast: `Number copied — ${PHONE_DISPLAY}`,
    }
  }
  return {
    subject: `AmpCut — ${intent}`,
    body: `I want to book: ${intent}.`,
    toast: `Number copied — ${intent}`,
  }
}

export function showToast(message: string) {
  window.dispatchEvent(new CustomEvent('ampcut-toast', { detail: message }))
}
