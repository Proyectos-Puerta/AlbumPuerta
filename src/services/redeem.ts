import type { RedeemOutcome } from '../types'

const REDEEM_URL = '/api/redeem'
const TIMEOUT_MS = 10_000

interface RedeemResponse {
  success?: boolean
  error?: string
  message?: string
  redeemedAt?: string | null
}

/**
 * Staff-side call that registers a prize hand-out. Unlike telemetry this one
 * must be awaited: the staff member needs the server's verdict before handing
 * anything over. Never throws; failures come back as { kind: 'error' }.
 */
export async function redeemPrize(userId: string): Promise<RedeemOutcome> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(REDEEM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    })

    let body: RedeemResponse = {}
    try {
      body = (await response.json()) as RedeemResponse
    } catch {
      // Non-JSON (e.g. a proxy error page): handled as a generic failure below.
    }

    if (response.ok && body.success) {
      return { kind: 'authorized', message: body.message ?? 'Canje registrado exitosamente.' }
    }
    if (body.error === 'already_redeemed') {
      return {
        kind: 'already_redeemed',
        message: body.message ?? 'Este inspector ya reclamó su premio.',
        redeemedAt: body.redeemedAt ?? null,
      }
    }
    if (body.error === 'invalid_user_id') {
      return { kind: 'invalid', message: body.message ?? 'El código no es un pasaporte válido.' }
    }
    return { kind: 'error', message: body.message ?? `Error del servidor (${response.status}).` }
  } catch {
    return {
      kind: 'error',
      message: controller.signal.aborted
        ? 'El servidor tardó demasiado en responder.'
        : 'Sin conexión con el servidor.',
    }
  } finally {
    window.clearTimeout(timer)
  }
}
