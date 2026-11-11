// Vercel type-checks this file on its own, without @types/node, so declare
// the one Node global we use. Module-scoped: no clash when @types/node is loaded.
declare const process: { env: Record<string, string | undefined> }

import { neon } from '@neondatabase/serverless'
import type { NeonQueryFunction } from '@neondatabase/serverless'

// Vercel Function (Web-standard signature): POST /api/redeem
// Body: { "user_id": "<uuid>" }
// Records that a visitor received the physical prize. The UNIQUE constraint on
// redemptions.user_id is the single source of truth for "already redeemed",
// so two staff phones scanning the same QR at once can't both authorize it.

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const MAX_BODY_BYTES = 1024
/** Postgres SQLSTATE for unique_violation. */
const UNIQUE_VIOLATION = '23505'

let sql: NeonQueryFunction<false, false> | null = null

function getSql(): NeonQueryFunction<false, false> | null {
  const url = process.env.DATABASE_URL
  if (!url) return null
  sql ??= neon(url)
  return sql
}

function json(body: unknown, status: number, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  })
}

const fail = (error: string, message: string, status: number, headers?: Record<string, string>) =>
  json({ success: false, error, message }, status, headers)

/** Browsers always send Origin on POST; reject other sites posting here. */
function isCrossOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    return new URL(origin).host !== host
  } catch {
    return true
  }
}

function parseUserId(raw: string): string | null {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const { user_id: userId } = data as Record<string, unknown>
  return typeof userId === 'string' ? userId.trim() : null
}

function isUniqueViolation(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === UNIQUE_VIOLATION
}

export async function POST(request: Request): Promise<Response> {
  if (isCrossOrigin(request)) return fail('forbidden', 'Origen no permitido.', 403)

  const declaredLength = Number(request.headers.get('content-length') ?? 0)
  if (declaredLength > MAX_BODY_BYTES) return fail('payload_too_large', 'Solicitud inválida.', 413)

  let raw: string
  try {
    raw = await request.text()
  } catch {
    return fail('invalid_body', 'Solicitud inválida.', 400)
  }
  if (raw.length > MAX_BODY_BYTES) return fail('payload_too_large', 'Solicitud inválida.', 413)

  const userId = parseUserId(raw)
  if (!userId || !UUID_PATTERN.test(userId)) {
    return fail('invalid_user_id', 'El código no es un pasaporte válido.', 400)
  }

  const db = getSql()
  if (!db) {
    console.error('redeem: DATABASE_URL is not configured')
    return fail('unavailable', 'Servicio no disponible.', 503)
  }

  try {
    await db.query('INSERT INTO redemptions (user_id) VALUES ($1)', [userId])
  } catch (error) {
    if (isUniqueViolation(error)) {
      return json(
        {
          success: false,
          error: 'already_redeemed',
          message: 'Este inspector ya reclamó su premio.',
          redeemedAt: await findRedeemedAt(db, userId),
        },
        409,
      )
    }
    // Log only the error class/code: driver messages can include host names.
    const code = (error as { code?: string }).code ?? (error as Error).name
    console.error(`redeem: insert failed (${code})`)
    return fail('server_error', 'No se pudo registrar el canje.', 500)
  }

  return json({ success: true, message: 'Canje registrado exitosamente.' }, 200)
}

/** When the earlier redemption happened, so staff can tell the visitor. Best effort. */
async function findRedeemedAt(
  db: NeonQueryFunction<false, false>,
  userId: string,
): Promise<string | null> {
  try {
    const rows = (await db.query('SELECT redeemed_at FROM redemptions WHERE user_id = $1', [
      userId,
    ])) as { redeemed_at: string | Date }[]
    const value = rows[0]?.redeemed_at
    return value ? new Date(value).toISOString() : null
  } catch {
    return null
  }
}

const methodNotAllowed = () =>
  fail('method_not_allowed', 'Método no permitido.', 405, { Allow: 'POST' })

export {
  methodNotAllowed as GET,
  methodNotAllowed as PUT,
  methodNotAllowed as PATCH,
  methodNotAllowed as DELETE,
}
