import { processSend } from '../server/mail.ts'

type NodeRes = {
  status: (code: number) => { json: (body: unknown) => void }
}

export default async function handler(
  req: { method?: string; body?: unknown },
  res: NodeRes,
) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' })
    return
  }

  try {
    const result = await processSend(req.body, process.env.RESEND_API_KEY)
    const { status, ...body } = result
    res.status(status ?? 200).json(body)
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid payload',
    })
  }
}
