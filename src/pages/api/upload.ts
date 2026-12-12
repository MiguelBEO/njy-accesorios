import type { APIRoute } from 'astro'
import { getDB, saveImage } from '../../lib/db'
import { validateSession, getSessionFromCookie } from '../../lib/auth'

function generateId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = new Uint8Array(24)
  crypto.getRandomValues(bytes)
  let result = ''
  for (let i = 0; i < 24; i++) {
    result += chars.charAt(bytes[i] % chars.length)
  }
  return result
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
const MAX_SIZE = 20 * 1024 * 1024

export const POST: APIRoute = async ({ request, locals }) => {
  const db = getDB(locals.runtime.env)
  const sessionId = getSessionFromCookie(request)
  if (!sessionId || !(await validateSession(db, sessionId))) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return new Response(JSON.stringify({ error: 'No se envió ningún archivo' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return new Response(JSON.stringify({ error: 'Tipo de archivo no permitido. Usa JPEG, PNG, WebP, GIF o AVIF' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (file.size > MAX_SIZE) {
      return new Response(JSON.stringify({ error: 'La imagen es demasiado grande. Máximo 20MB' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const ext = file.type.split('/')[1]
    const id = `${generateId()}.${ext}`
    const buffer = new Uint8Array(await file.arrayBuffer())

    const success = await saveImage(db, id, buffer, file.type)
    if (!success) {
      return new Response(JSON.stringify({ error: 'Error al guardar' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ url: `/api/images/${id}` }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Error al procesar la imagen' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
