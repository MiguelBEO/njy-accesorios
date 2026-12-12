import type { APIRoute } from 'astro'
import { getDB } from '../../../lib/db'
import { login, setSessionCookie } from '../../../lib/auth'

const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000

async function getClientIP(request: Request): Promise<string> {
  const cf = (request as any).cf
  if (cf?.ip) return cf.ip
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return 'unknown'
}

async function checkRateLimit(db: any, ip: string): Promise<boolean> {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(`login_attempts:${ip}`).first<any>()
  if (!row) return true

  try {
    const data = JSON.parse(row.value)
    const elapsed = Date.now() - data.timestamp
    if (elapsed > WINDOW_MS) return true
    if (data.count >= MAX_ATTEMPTS) return false
    return true
  } catch {
    return true
  }
}

async function recordAttempt(db: any, ip: string, success: boolean): Promise<void> {
  if (success) {
    await db.prepare('DELETE FROM settings WHERE key = ?').bind(`login_attempts:${ip}`).run()
    return
  }

  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(`login_attempts:${ip}`).first<any>()
  let count = 1
  let timestamp = Date.now()

  if (row) {
    try {
      const data = JSON.parse(row.value)
      const elapsed = Date.now() - data.timestamp
      if (elapsed < WINDOW_MS) {
        count = data.count + 1
        timestamp = data.timestamp
      }
    } catch {}
  }

  await db.prepare(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)'
  ).bind(`login_attempts:${ip}`, JSON.stringify({ count, timestamp })).run()
}

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const ip = await getClientIP(request)
    const db = getDB(locals.runtime.env)

    const allowed = await checkRateLimit(db, ip)
    if (!allowed) {
      return new Response(JSON.stringify({
        error: 'Demasiados intentos. Intenta de nuevo en 15 minutos.'
      }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const { username, password } = await request.json()
    const sessionId = await login(db, username, password)

    if (!sessionId) {
      await recordAttempt(db, ip, false)
      return new Response(JSON.stringify({ error: 'Credenciales inválidas' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    await recordAttempt(db, ip, true)

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': setSessionCookie(sessionId),
      },
    })
  } catch {
    return new Response(JSON.stringify({ error: 'Error interno' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
