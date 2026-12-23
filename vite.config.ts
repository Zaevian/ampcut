import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { processSend } from './api/send.js'

function sendApi(apiKey: string | undefined): Plugin {
  return {
    name: 'ampcut-send-api',
    configureServer(server) {
      server.middlewares.use('/api/send', (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }

        const chunks: Buffer[] = []
        req.on('data', (chunk) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
        })
        req.on('end', () => {
          void (async () => {
            try {
              const raw = Buffer.concat(chunks).toString() || '{}'
              const body = JSON.parse(raw) as unknown
              const forwarded = req.headers['x-forwarded-for']
              const ip =
                (typeof forwarded === 'string' && forwarded.split(',')[0]?.trim()) ||
                req.socket.remoteAddress ||
                'unknown'
              const result = await processSend(body, apiKey, { ip })
              const { status, ...payload } = result
              res.statusCode = status ?? 200
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(payload))
            } catch (err) {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json')
              res.end(
                JSON.stringify({
                  ok: false,
                  error: err instanceof Error ? err.message : 'Invalid payload',
                }),
              )
            }
          })()
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), sendApi(env.RESEND_API_KEY)],
  }
})
