import type { APIRoute } from 'astro'
import { getDB, getSetting, setSetting } from '../../../lib/db'
import { validateSession, getSessionFromCookie } from '../../../lib/auth'

async function hashPassword(password: string): Promise<string> {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(b => 'abcdefghijklmnopqrstuvwxyz0123456789'.charAt(b % 36)).join('')
  const encoder = new TextEncoder()
  const data = encoder.encode(salt + password)
  const hash = await crypto.subtle.digest('SHA-256', data)
  const hashHex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
  return `sha256:${salt}:${hashHex}`
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!stored.startsWith('sha256:')) return false
  const parts = stored.split(':')
  const salt = parts[1]
  const expectedHash = parts[2]
  const encoder = new TextEncoder()
  const data = encoder.encode(salt + password)
  const hash = await crypto.subtle.digest('SHA-256', data)
  const hashHex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
  return hashHex === expectedHash
}

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const db = getDB(locals.runtime.env)
    const sessionId = getSessionFromCookie(request)
    if (!sessionId || !(await validateSession(db, sessionId))) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const { currentPassword, newPassword } = await request.json()

    if (!currentPassword || !newPassword) {
      return new Response(JSON.stringify({ error: 'Ambos campos son requeridos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (newPassword.length < 6) {
      return new Response(JSON.stringify({ error: 'La nueva contraseña debe tener al menos 6 caracteres' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const adminPass = await getSetting(db, 'admin_pass')
    if (!adminPass) {
      return new Response(JSON.stringify({ error: 'Error al obtener credenciales' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const valid = await verifyPassword(currentPassword, adminPass)
    if (!valid) {
      return new Response(JSON.stringify({ error: 'Contraseña actual incorrecta' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const hashed = await hashPassword(newPassword)
    await setSetting(db, 'admin_pass', hashed)

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Error interno' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
