import { useEffect, useState } from 'react'

export default function Toast() {
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail
      setMessage(detail)
    }
    window.addEventListener('ampcut-toast', onToast)
    return () => window.removeEventListener('ampcut-toast', onToast)
  }, [])

  useEffect(() => {
    if (!message) return
    const id = window.setTimeout(() => setMessage(null), 3200)
    return () => window.clearTimeout(id)
  }, [message])

  if (!message) return null

  return (
    <div
      role="status"
      className="fixed bottom-5 left-1/2 z-[100] w-[min(92vw,26rem)] -translate-x-1/2 border border-line bg-bg-2 px-4 py-3 text-center font-display text-[14px] font-bold uppercase tracking-[0.08em] text-ink shadow-[0_12px_40px_rgba(0,0,0,.45)]"
    >
      {message}
    </div>
  )
}
