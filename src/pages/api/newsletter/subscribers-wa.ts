import type { APIRoute } from 'astro'
import { getDB, getWhatsAppSubscribers, getWhatsAppSubscribersCount } from '../../../lib/db'
import { validateSession, getSessionFromCookie } from '../../../lib/auth'

export const GET: APIRoute = async ({ request, locals }) => {
  const sessionId = getSessionFromCookie(request)
  const db = getDB(locals.runtime.env)
  const valid = await validateSession(db, sessionId)
  if (!valid) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const subscribers = await getWhatsAppSubscribers(db)
    const count = await getWhatsAppSubscribersCount(db)

    return new Response(JSON.stringify({ subscribers, count }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    return new Response(JSON.stringify({ error: 'Error interno' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
