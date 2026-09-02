import type { ButtonHTMLAttributes, ReactNode } from 'react'
import {
  COPY_TOAST,
  PHONE_DISPLAY,
  contactCopy,
  isMobileDevice,
  mailHref,
  showToast,
  smsHref,
} from '../contact.ts'

type Props = {
  intent: string
  fill?: boolean
  look?: 'button' | 'text'
  children: ReactNode
} & ButtonHTMLAttributes<HTMLButtonElement>

export default function ContactButton({
  intent,
  fill = false,
  look = 'button',
  children,
  className = '',
  ...rest
}: Props) {
  const onClick = async () => {
    const { subject, body } = contactCopy(intent)
    if (isMobileDevice()) {
      window.location.href = smsHref(body)
      return
    }
    try {
      await navigator.clipboard.writeText(PHONE_DISPLAY)
    } catch {
      /* still show the number */
    }
    showToast(COPY_TOAST)
    window.setTimeout(() => {
      window.location.href = mailHref(subject, body)
    }, 180)
  }

  return (
    <button
      type="button"
      className={
        look === 'text'
          ? `min-h-0 cursor-pointer border-0 bg-transparent p-0 text-left font-body text-[17px] font-normal normal-case tracking-normal text-ink hover:text-teal ${className}`
          : `btn ${fill ? 'btn-fill' : 'btn-line'} ${className}`
      }
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  )
}
