import type { APIRoute } from 'astro'
import { getDB, getImage } from '../../../lib/db'

export const GET: APIRoute = async ({ params, locals }) => {
  const db = getDB(locals.runtime.env)
  const image = await getImage(db, params.id!)

  if (!image) {
    return new Response(null, { status: 404 })
  }

  const raw = image.data as any
  let bytes: Uint8Array

  if (raw instanceof ArrayBuffer) {
    bytes = new Uint8Array(raw)
  } else if (raw instanceof Uint8Array) {
    bytes = new Uint8Array(raw)
  } else if (raw && raw.buffer) {
    bytes = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength)
  } else if (raw && raw.length) {
    bytes = new Uint8Array(raw)
  } else {
    return new Response(null, { status: 500 })
  }

  return new Response(bytes, {
    status: 200,
    headers: {
      'Content-Type': image.mime_type,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
