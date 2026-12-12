import type { D1Database } from '@cloudflare/workers-types'
import { getSetting, setSetting, createSession, getSession, deleteSession, cleanupExpiredSessions } from './db'

function generateId(length = 32): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(bytes[i] % chars.length)
  }
  return result
}

async function hashPassword(password: string): Promise<string> {
  const salt = generateId(16)
  const encoder = new TextEncoder()
  const data = encoder.encode(salt + password)
  const hash = await crypto.subtle.digest('SHA-256', data)
  const hashHex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
  return `sha256:${salt}:${hashHex}`
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (stored.startsWith('sha256:')) {
    const parts = stored.split(':')
    const salt = parts[1]
    const expectedHash = parts[2]
    const encoder = new TextEncoder()
    const data = encoder.encode(salt + password)
    const hash = await crypto.subtle.digest('SHA-256', data)
    const hashHex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
    return hashHex === expectedHash
  }
  return false
}

export async function login(db: D1Database, username: string, password: string): Promise<string | null> {
  const adminUser = await getSetting(db, 'admin_user')
  const adminPass = await getSetting(db, 'admin_pass')

  if (!adminUser || !adminPass) return null
  if (username !== adminUser) return null

  let valid = false
  if (adminPass.startsWith('sha256:')) {
    valid = await verifyPassword(password, adminPass)
  } else {
    valid = password === adminPass
    if (valid) {
      const hashed = await hashPassword(password)
      await setSetting(db, 'admin_pass', hashed)
    }
  }

  if (!valid) return null

  await cleanupExpiredSessions(db)

  const sessionId = generateId()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  await createSession(db, sessionId, expiresAt)
  return sessionId
}

export async function validateSession(db: D1Database, sessionId: string | null): Promise<boolean> {
  if (!sessionId) return false
  const session = await getSession(db, sessionId)
  if (!session) return false
  const expiresDate = new Date(session.expires_at)
  if (expiresDate < new Date()) {
    await deleteSession(db, sessionId)
    return false
  }
  return true
}

export async function logout(db: D1Database, sessionId: string): Promise<void> {
  await deleteSession(db, sessionId)
}

export function getSessionFromCookie(request: Request): string | null {
  const cookie = request.headers.get('cookie')
  if (!cookie) return null
  const match = cookie.match(/(?:^|;\s*)njy_session=([^;]*)/)
  return match ? match[1] : null
}

export function setSessionCookie(sessionId: string): string {
  return `njy_session=${sessionId}; HttpOnly; Path=/; Max-Age=${7 * 24 * 60 * 60}; SameSite=Lax`
}

export function clearSessionCookie(): string {
  return `njy_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`
}
