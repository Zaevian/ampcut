export type SendPayload = {
  type?: 'booking' | 'question'
  booking?: {
    scheduling?: {
      primaryDate?: string | null
      primaryTime?: string | null
      backupDate?: string | null
      backupTime?: string | null
    }
    package?: {
      id?: string | null
      name?: string
      rateLabel?: string
      price?: number
    }
    venue?: {
      name?: string
      isCustom?: boolean
      customText?: string
    }
    contact?: { phone?: string; email?: string }
    payment?: { method?: string; paid?: boolean }
  }
  question?: {
    name?: string
    phone?: string
    email?: string
    message?: string
  }
}

const OWNER_EMAIL = 'zaeviphoto@gmail.com'
const DEFAULT_FROM = 'AmpCut <onboarding@resend.dev>'

const PAYMENT_HANDLES = {
  cashapp: '$zaeviphoto',
  venmo: '@zaevian-walker',
  paypal: '@zaeviphoto',
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function clip(value: unknown, max: number) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

function formatMoney(amount: number) {
  if (!amount || amount <= 0) return 'Ask / quote'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

function wrap(inner: string) {
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#050608;color:#eef4f4">
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:28px 24px">
    ${inner}
  </div>
</body>
</html>`
}

function bookingSummary(booking: NonNullable<SendPayload['booking']>) {
  const venueName = booking.venue?.isCustom
    ? booking.venue?.customText || 'Custom venue'
    : booking.venue?.name || '—'
  const schedule = booking.scheduling?.primaryDate
    ? `${booking.scheduling.primaryDate} at ${booking.scheduling.primaryTime ?? ''}`
    : 'Not set'
  const backup = booking.scheduling?.backupDate
    ? `${booking.scheduling.backupDate} at ${booking.scheduling.backupTime ?? ''}`
    : 'None'
  const pkg = booking.package?.rateLabel
    ? `${booking.package?.name ?? '—'} · ${booking.package.rateLabel}`
    : (booking.package?.name ?? '—')
  return { venueName, schedule, backup, pkg, price: booking.package?.price ?? 0 }
}

function ownerBookingHtml(booking: NonNullable<SendPayload['booking']>) {
  const s = bookingSummary(booking)
  const paymentHtml =
    booking.payment?.method === 'app'
      ? `<p style="margin:0">Please send <strong>${escapeHtml(formatMoney(s.price))}</strong> via:</p>
         <ul style="margin:8px 0 0;padding-left:20px">
           <li>Cash App: <strong>${PAYMENT_HANDLES.cashapp}</strong></li>
           <li>Venmo: <strong>${PAYMENT_HANDLES.venmo}</strong></li>
           <li>PayPal: <strong>${PAYMENT_HANDLES.paypal}</strong></li>
         </ul>`
      : `<p style="margin:0">Method: <strong>${escapeHtml(booking.payment?.method ?? 'unknown')}</strong> — ${
          booking.payment?.paid ? 'Paid' : 'Due at the night'
        }</p>`

  return wrap(`
    <p style="margin:0 0 6px;letter-spacing:0.16em;text-transform:uppercase;font-size:11px;color:#e85c2a;font-weight:700">AmpCut</p>
    <h2 style="color:#eef4f4;margin:0 0 8px;font-size:26px">New night booked</h2>
    <p style="color:#b7bfc2;margin:0 0 20px">A booking just came in.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
      <tr><td style="color:#b7bfc2;padding:6px 0">Client phone</td><td style="font-weight:700;padding:6px 0">${escapeHtml(booking.contact?.phone ?? '—')}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Client email</td><td style="font-weight:700;padding:6px 0">${escapeHtml(booking.contact?.email || '—')}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Primary date</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.schedule)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Backup date</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.backup)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Package</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.pkg)} — ${escapeHtml(formatMoney(s.price))}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Venue</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.venueName)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Total due</td><td style="font-weight:700;color:#e85c2a;padding:6px 0">${escapeHtml(formatMoney(s.price))}</td></tr>
    </table>
    <div style="background:#0a0d10;border:1px solid rgba(238,244,244,0.11);border-radius:12px;padding:16px">
      ${paymentHtml}
    </div>
  `)
}

function clientBookingHtml(booking: NonNullable<SendPayload['booking']>) {
  const s = bookingSummary(booking)
  return wrap(`
    <p style="margin:0 0 6px;letter-spacing:0.16em;text-transform:uppercase;font-size:11px;color:#e85c2a;font-weight:700">AmpCut</p>
    <h2 style="color:#eef4f4;margin:0 0 8px;font-size:26px">You're booked.</h2>
    <p style="color:#b7bfc2;margin:0 0 20px">Your night has been received. I'll reach out within 24 hours.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
      <tr><td style="color:#b7bfc2;padding:6px 0">Date &amp; time</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.schedule)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Package</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.pkg)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Venue</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.venueName)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Total due</td><td style="font-weight:700;color:#e85c2a;padding:6px 0">${escapeHtml(formatMoney(s.price))}</td></tr>
    </table>
    <p style="color:#b7bfc2;font-size:14px">Questions? Text me at <strong>850-570-1415</strong>.</p>
  `)
}

function ownerQuestionHtml(q: NonNullable<SendPayload['question']>) {
  return wrap(`
    <p style="margin:0 0 6px;letter-spacing:0.16em;text-transform:uppercase;font-size:11px;color:#2ec4b6;font-weight:700">AmpCut</p>
    <h2 style="color:#eef4f4;margin:0 0 8px;font-size:26px">New question</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
      <tr><td style="color:#b7bfc2;padding:6px 0">Name</td><td style="font-weight:700;padding:6px 0">${escapeHtml(q.name || '—')}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Phone</td><td style="font-weight:700;padding:6px 0">${escapeHtml(q.phone || '—')}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Email</td><td style="font-weight:700;padding:6px 0">${escapeHtml(q.email || '—')}</td></tr>
    </table>
    <div style="background:#0a0d10;border:1px solid rgba(238,244,244,0.11);border-radius:12px;padding:16px;white-space:pre-wrap">${escapeHtml(q.message || '—')}</div>
  `)
}

function clientQuestionHtml() {
  return wrap(`
    <p style="margin:0 0 6px;letter-spacing:0.16em;text-transform:uppercase;font-size:11px;color:#2ec4b6;font-weight:700">AmpCut</p>
    <h2 style="color:#eef4f4;margin:0 0 8px;font-size:26px">Got it.</h2>
    <p style="color:#b7bfc2;margin:0 0 16px">Your question landed. I'll reach out within 24 hours.</p>
    <p style="color:#b7bfc2;font-size:14px">Need it faster? Text <strong>850-570-1415</strong>.</p>
  `)
}

async function sendEmail(
  key: string,
  from: string,
  payload: { to: string; subject: string; html: string; replyTo?: string },
) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [payload.to],
      reply_to: payload.replyTo || undefined,
      subject: payload.subject,
      html: payload.html,
    }),
  })
  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    return { ok: false, skipped: false, reason: `Resend ${res.status}: ${errText}` }
  }
  return { ok: true, skipped: false }
}

export async function processSend(raw: unknown, apiKey: string | undefined) {
  const payload = (raw ?? {}) as SendPayload
  const type = payload.type === 'question' ? 'question' : 'booking'
  const from = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM

  if (!apiKey) {
    return { ok: false, error: 'RESEND_API_KEY not set', status: 500 }
  }

  if (type === 'question') {
    const question = {
      name: clip(payload.question?.name, 80),
      phone: clip(payload.question?.phone, 32),
      email: clip(payload.question?.email, 120),
      message: clip(payload.question?.message, 4000),
    }
    if (question.phone.replace(/\D/g, '').length < 10 || question.message.length < 2) {
      return { ok: false, error: 'Phone and question are required', status: 400 }
    }

    const owner = await sendEmail(apiKey, from, {
      to: OWNER_EMAIL,
      subject: `New question — AmpCut (${question.phone})`,
      html: ownerQuestionHtml(question),
      replyTo: question.email || undefined,
    })
    const client = question.email
      ? await sendEmail(apiKey, from, {
          to: question.email,
          subject: 'We got your question — AmpCut',
          html: clientQuestionHtml(),
          replyTo: OWNER_EMAIL,
        })
      : { ok: false, skipped: true, reason: 'No client email provided' }

    return { ok: true, owner, client, status: 200 }
  }

  const booking = payload.booking ?? {}
  const phone = clip(booking.contact?.phone, 32)
  if (phone.replace(/\D/g, '').length < 10) {
    return { ok: false, error: 'Phone is required', status: 400 }
  }

  const safeBooking: NonNullable<SendPayload['booking']> = {
    scheduling: {
      primaryDate: clip(booking.scheduling?.primaryDate, 32) || null,
      primaryTime: clip(booking.scheduling?.primaryTime, 32) || null,
      backupDate: clip(booking.scheduling?.backupDate, 32) || null,
      backupTime: clip(booking.scheduling?.backupTime, 32) || null,
    },
    package: {
      id: clip(booking.package?.id, 32) || null,
      name: clip(booking.package?.name, 80),
      rateLabel: clip(booking.package?.rateLabel, 40),
      price: typeof booking.package?.price === 'number' ? booking.package.price : 0,
    },
    venue: {
      name: clip(booking.venue?.name, 80),
      isCustom: Boolean(booking.venue?.isCustom),
      customText: clip(booking.venue?.customText, 200),
    },
    contact: {
      phone,
      email: clip(booking.contact?.email, 120),
    },
    payment: {
      method: clip(booking.payment?.method, 24),
      paid: Boolean(booking.payment?.paid),
    },
  }

  const pkgName = safeBooking.package?.name || 'AmpCut'
  const owner = await sendEmail(apiKey, from, {
    to: OWNER_EMAIL,
    subject: `New booking — ${pkgName} (${phone})`,
    html: ownerBookingHtml(safeBooking),
    replyTo: safeBooking.contact?.email || undefined,
  })
  const clientEmail = safeBooking.contact?.email
  const client = clientEmail
    ? await sendEmail(apiKey, from, {
        to: clientEmail,
        subject: 'Your AmpCut night is confirmed!',
        html: clientBookingHtml(safeBooking),
        replyTo: OWNER_EMAIL,
      })
    : { ok: false, skipped: true, reason: 'No client email provided' }

  return { ok: true, owner, client, status: 200 }
}
