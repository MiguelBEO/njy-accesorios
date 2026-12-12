import type { APIRoute } from 'astro'
import { getDB, subscribeWhatsApp } from '../../../lib/db'

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const { telefono } = await request.json()

    const cleaned = telefono?.replace(/[\s\-\+\(\)]/g, '')
    if (!cleaned || !/^\d{10,12}$/.test(cleaned)) {
      return new Response(JSON.stringify({ error: 'Número inválido. Ingresa 10 dígitos (ej: 6181234567)' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const db = getDB(locals.runtime.env)
    const success = await subscribeWhatsApp(db, cleaned)

    if (success) {
      return new Response(JSON.stringify({ success: true, message: '¡Gracias! Te contactaremos por WhatsApp 💬' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: 'Este número ya está registrado' }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    return new Response(JSON.stringify({ error: 'Error interno' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
