const OWNER_EMAIL = 'zaeviphoto@gmail.com'
const DEFAULT_FROM = 'AmpCut <onboarding@resend.dev>'

const PAYMENT_HANDLES = {
  cashapp: '$zaeviphoto',
  venmo: '@zaevian-walker',
  paypal: '@zaeviphoto',
}

const PACKAGE_CATALOG = {
  recap: {
    name: 'Recap night',
    rates: {
      weeknight: { label: 'Weeknight', price: 350 },
      friday: { label: 'Friday night', price: 500 },
      first: { label: 'First night', price: 300 },
    },
  },
  film: {
    name: 'Live concert film',
    rateLabel: 'from $700',
    price: 700,
  },
  mv: {
    name: 'Music video / session',
    rateLabel: 'Ask',
    price: 0,
  },
}

const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 8
const rateHits = new Map()

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function resetRateLimit() {
  rateHits.clear()
}

function clip(value, max) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

function digits(value) {
  return String(value || '').replace(/\D/g, '')
}

function isValidEmail(value) {
  if (!value) return true
  return /.+@.+\..+/.test(value)
}

function formatMoney(amount) {
  if (!amount || amount <= 0) return 'Ask / quote'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

function wrap(inner) {
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#050608;color:#eef4f4">
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:28px 24px">
    ${inner}
  </div>
</body>
</html>`
}

export function resolvePackage(packageId, rateId) {
  if (packageId === 'recap') {
    const rate = PACKAGE_CATALOG.recap.rates[rateId]
    if (!rate) return null
    return {
      id: 'recap',
      rateId,
      name: PACKAGE_CATALOG.recap.name,
      rateLabel: rate.label,
      price: rate.price,
    }
  }
  if (packageId === 'film') {
    return {
      id: 'film',
      rateId: null,
      name: PACKAGE_CATALOG.film.name,
      rateLabel: PACKAGE_CATALOG.film.rateLabel,
      price: PACKAGE_CATALOG.film.price,
    }
  }
  if (packageId === 'mv') {
    return {
      id: 'mv',
      rateId: null,
      name: PACKAGE_CATALOG.mv.name,
      rateLabel: PACKAGE_CATALOG.mv.rateLabel,
      price: PACKAGE_CATALOG.mv.price,
    }
  }
  return null
}

export function checkRateLimit(ip, now = Date.now()) {
  const key = ip || 'unknown'
  const recent = (rateHits.get(key) || []).filter((stamp) => now - stamp < RATE_WINDOW_MS)
  if (recent.length >= RATE_MAX) {
    rateHits.set(key, recent)
    return false
  }
  recent.push(now)
  rateHits.set(key, recent)
  return true
}

function bookingSummary(booking) {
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

function paymentCopy(booking) {
  if (booking.payment?.claim === 'submitted_unverified') {
    return 'Client claims they paid by app. Payment is unverified until you check it.'
  }
  if (booking.payment?.method === 'app') {
    return 'Client chose app pay. No payment claim yet. Payment is unverified.'
  }
  return 'Client asked to pay at the night. Payment is unverified.'
}

function ownerBookingHtml(booking) {
  const s = bookingSummary(booking)
  const paymentHtml =
    booking.payment?.method === 'app'
      ? `<p style="margin:0 0 8px">${escapeHtml(paymentCopy(booking))}</p>
         <p style="margin:0">Quoted amount <strong>${escapeHtml(formatMoney(s.price))}</strong> via:</p>
         <ul style="margin:8px 0 0;padding-left:20px">
           <li>Cash App: <strong>${PAYMENT_HANDLES.cashapp}</strong></li>
           <li>Venmo: <strong>${PAYMENT_HANDLES.venmo}</strong></li>
           <li>PayPal: <strong>${PAYMENT_HANDLES.paypal}</strong></li>
         </ul>`
      : `<p style="margin:0">${escapeHtml(paymentCopy(booking))}</p>`

  return wrap(`
    <p style="margin:0 0 6px;letter-spacing:0.16em;text-transform:uppercase;font-size:11px;color:#e85c2a;font-weight:700">AmpCut</p>
    <h2 style="color:#eef4f4;margin:0 0 8px;font-size:26px">New night request</h2>
    <p style="color:#b7bfc2;margin:0 0 20px">A booking request came in. Availability and payment are not confirmed.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
      <tr><td style="color:#b7bfc2;padding:6px 0">Status</td><td style="font-weight:700;padding:6px 0">request_received</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Client phone</td><td style="font-weight:700;padding:6px 0">${escapeHtml(booking.contact?.phone ?? '—')}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Client email</td><td style="font-weight:700;padding:6px 0">${escapeHtml(booking.contact?.email || '—')}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Primary date</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.schedule)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Backup date</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.backup)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Package</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.pkg)} — ${escapeHtml(formatMoney(s.price))}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Venue</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.venueName)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Quoted total</td><td style="font-weight:700;color:#e85c2a;padding:6px 0">${escapeHtml(formatMoney(s.price))}</td></tr>
    </table>
    <div style="background:#0a0d10;border:1px solid rgba(238,244,244,0.11);border-radius:12px;padding:16px">
      ${paymentHtml}
    </div>
  `)
}

function clientBookingHtml(booking) {
  const s = bookingSummary(booking)
  return wrap(`
    <p style="margin:0 0 6px;letter-spacing:0.16em;text-transform:uppercase;font-size:11px;color:#e85c2a;font-weight:700">AmpCut</p>
    <h2 style="color:#eef4f4;margin:0 0 8px;font-size:26px">Request received.</h2>
    <p style="color:#b7bfc2;margin:0 0 20px">This is not a confirmed booking. I'll check availability and reach out within 24 hours.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
      <tr><td style="color:#b7bfc2;padding:6px 0">Date &amp; time</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.schedule)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Package</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.pkg)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Venue</td><td style="font-weight:700;padding:6px 0">${escapeHtml(s.venueName)}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Quoted total</td><td style="font-weight:700;color:#e85c2a;padding:6px 0">${escapeHtml(formatMoney(s.price))}</td></tr>
      <tr><td style="color:#b7bfc2;padding:6px 0">Payment</td><td style="font-weight:700;padding:6px 0">${escapeHtml(paymentCopy(booking))}</td></tr>
    </table>
    <p style="color:#b7bfc2;font-size:14px">Questions? Text me at <strong>850-570-1415</strong>.</p>
  `)
}

function ownerQuestionHtml(q) {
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

async function sendEmail(key, from, payload) {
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

function deliveryResult({
  owner,
  client,
  clientEmailProvided,
  extra = {},
}) {
  const ownerEmailSent = Boolean(owner?.ok)
  const clientEmailSent = Boolean(client?.ok)
  const clientRequired = Boolean(clientEmailProvided)
  const requiredFailed = !ownerEmailSent || (clientRequired && !clientEmailSent)
  return {
    ok: !requiredFailed,
    ownerEmailSent,
    clientEmailSent,
    owner,
    client,
    requestStatus: ownerEmailSent ? 'request_received' : 'failed',
    availabilityStatus: 'pending',
    paymentStatus:
      extra.paymentClaim === 'submitted_unverified'
        ? 'payment_submitted_unverified'
        : 'unverified',
    confirmationEmailStatus: !clientRequired
      ? 'skipped'
      : clientEmailSent
        ? 'confirmation_email_delivered'
        : 'failed',
    error: requiredFailed
      ? ownerEmailSent
        ? 'Owner email sent, but the client email failed'
        : owner?.reason || 'Email delivery failed'
      : undefined,
    status: requiredFailed ? 502 : 200,
    ...extra,
  }
}

export async function processSend(raw, apiKey, options = {}) {
  const payload = raw ?? {}
  const type = payload.type === 'question' ? 'question' : 'booking'
  const from = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM
  const honeypot = clip(payload.company || payload.website, 120)

  if (honeypot) {
    return {
      ok: true,
      ownerEmailSent: false,
      clientEmailSent: false,
      requestStatus: 'request_received',
      status: 200,
    }
  }

  if (!checkRateLimit(options.ip, options.now)) {
    return { ok: false, error: 'Too many requests. Try again later.', status: 429 }
  }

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
    if (digits(question.phone).length < 10 || question.message.length < 2) {
      return { ok: false, error: 'Phone and question are required', status: 400 }
    }
    if (!isValidEmail(question.email)) {
      return { ok: false, error: 'Email looks invalid', status: 400 }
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

    return deliveryResult({
      owner,
      client,
      clientEmailProvided: Boolean(question.email),
    })
  }

  const booking = payload.booking ?? {}
  const phone = clip(booking.contact?.phone, 32)
  const email = clip(booking.contact?.email, 120)
  if (digits(phone).length < 10) {
    return { ok: false, error: 'Phone is required', status: 400 }
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Email looks invalid', status: 400 }
  }

  const packageId = clip(booking.package?.id, 32)
  const rateId = clip(booking.package?.rateId, 32)
  const resolved = resolvePackage(packageId, rateId)
  if (!resolved) {
    return { ok: false, error: 'A valid package is required', status: 400 }
  }

  const method = clip(booking.payment?.method, 24)
  if (method !== 'app' && method !== 'in-person') {
    return { ok: false, error: 'A valid payment method is required', status: 400 }
  }

  const claim =
    booking.payment?.claim === 'submitted_unverified' && method === 'app'
      ? 'submitted_unverified'
      : 'none'

  const safeBooking = {
    scheduling: {
      primaryDate: clip(booking.scheduling?.primaryDate, 32) || null,
      primaryTime: clip(booking.scheduling?.primaryTime, 32) || null,
      backupDate: clip(booking.scheduling?.backupDate, 32) || null,
      backupTime: clip(booking.scheduling?.backupTime, 32) || null,
    },
    package: resolved,
    venue: {
      name: clip(booking.venue?.name, 80),
      isCustom: Boolean(booking.venue?.isCustom),
      customText: clip(booking.venue?.customText, 200),
    },
    contact: {
      phone,
      email,
    },
    payment: {
      method,
      claim,
    },
  }

  if (!safeBooking.scheduling.primaryDate || !safeBooking.scheduling.primaryTime) {
    return { ok: false, error: 'Primary date and time are required', status: 400 }
  }

  const pkgName = safeBooking.package?.name || 'AmpCut'
  const owner = await sendEmail(apiKey, from, {
    to: OWNER_EMAIL,
    subject: `New request — ${pkgName} (${phone})`,
    html: ownerBookingHtml(safeBooking),
    replyTo: safeBooking.contact?.email || undefined,
  })
  const clientEmail = safeBooking.contact?.email
  const client = clientEmail
    ? await sendEmail(apiKey, from, {
        to: clientEmail,
        subject: 'AmpCut request received',
        html: clientBookingHtml(safeBooking),
        replyTo: OWNER_EMAIL,
      })
    : { ok: false, skipped: true, reason: 'No client email provided' }

  return deliveryResult({
    owner,
    client,
    clientEmailProvided: Boolean(clientEmail),
    extra: {
      paymentClaim: claim,
      quotedPrice: resolved.price,
    },
  })
}

function clientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' })
    return
  }

  try {
    const result = await processSend(req.body, process.env.RESEND_API_KEY, {
      ip: clientIp(req),
    })
    const { status, ...body } = result
    res.status(status ?? 200).json(body)
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid payload',
    })
  }
}
