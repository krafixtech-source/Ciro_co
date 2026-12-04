import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { buildReservationEmail } from './api/send-reservation.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiKey = env.RESEND_API_KEY || process.env.RESEND_API_KEY || ''
  const toEmail = env.RESERVATION_NOTIFICATION_EMAIL || process.env.RESERVATION_NOTIFICATION_EMAIL || 'cirocoindia@gmail.com'
  const fromEmail = env.RESERVATION_FROM_EMAIL || process.env.RESERVATION_FROM_EMAIL || 'onboarding@resend.dev'

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'resend-reservation-middleware',
        configureServer(server) {
          server.middlewares.use('/api/send-reservation', async (req, res) => {
            res.setHeader('Access-Control-Allow-Origin', '*')
            res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

            if (req.method === 'OPTIONS') {
              res.statusCode = 200
              res.end()
              return
            }

            if (req.method === 'POST') {
              let bodyStr = ''
              req.on('data', chunk => {
                bodyStr += chunk
              })

              req.on('end', async () => {
                try {
                  const data = JSON.parse(bodyStr || '{}')
                  const { name, phone, email, guests, vibe, date, time } = data

                  if (!name || !phone || !date || !time) {
                    res.statusCode = 400
                    res.setHeader('Content-Type', 'application/json')
                    res.end(JSON.stringify({ error: 'Missing required reservation fields' }))
                    return
                  }

                  if (!apiKey || apiKey.startsWith('re_your_')) {
                    res.statusCode = 500
                    res.setHeader('Content-Type', 'application/json')
                    res.end(JSON.stringify({ error: 'Mail service is not configured (missing RESEND_API_KEY in .env)' }))
                    return
                  }

                  const { subject, html, replyTo } = buildReservationEmail({
                    name,
                    phone,
                    email,
                    guests,
                    vibe,
                    date,
                    time,
                  })

                  const resendRes = await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                      Authorization: `Bearer ${apiKey}`,
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                      from: fromEmail,
                      to: toEmail,
                      subject,
                      html,
                      ...(replyTo ? { reply_to: replyTo } : {}),
                    }),
                  })

                  const resendData = await resendRes.json()
                  res.statusCode = resendRes.status
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify(resendData))
                } catch (err: any) {
                  res.statusCode = 500
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify({ error: err.message || 'Internal server error' }))
                }
              })
              return
            }

            res.statusCode = 405
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Method not allowed' }))
          })
        },
      },
    ],
  }
})
