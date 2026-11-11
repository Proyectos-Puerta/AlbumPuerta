import { useEffect, useRef } from 'react'
import { useAlbum } from '../hooks/useAlbum'
import { navigate, useLocation } from '../router'
import { trackScan } from '../services/telemetry'
import type { AlbumLocationState } from '../types'
import {
  INVALID_TOKEN_RESULT,
  MISSING_TOKEN_RESULT,
  getRawTokenParam,
  sanitizeToken,
} from '../utils/token'

/** Landing route for native-camera QR scans: /scan?t=<token>. */
export default function ScanRedirect() {
  const { search } = useLocation()
  const { unlockByToken, userId } = useAlbum()
  // StrictMode runs effects twice in development; without this guard the
  // second run would report the stand as "already unlocked".
  const handled = useRef(false)

  useEffect(() => {
    if (handled.current) return
    handled.current = true

    const rawToken = getRawTokenParam(search)
    const token = sanitizeToken(rawToken)
    let unlockResult = MISSING_TOKEN_RESULT
    if (token) unlockResult = unlockByToken(token)
    else if (rawToken) unlockResult = INVALID_TOKEN_RESULT

    // Only first unlocks are reported, so re-scans don't inflate stand counts.
    if (unlockResult.success && !unlockResult.isAlreadyUnlocked && unlockResult.stand) {
      trackScan(userId, unlockResult.stand.id)
    }

    // Replace so the back button never re-processes the scan URL.
    const state: AlbumLocationState = { unlockResult }
    navigate('/', { replace: true, state })
  }, [search, unlockByToken, userId])

  return (
    <main className="flex min-h-dvh items-center justify-center">
      <p className="font-mono text-sm uppercase tracking-widest text-brand-white/70">
        &gt; Abriendo tu álbum…
        <span aria-hidden="true" className="ml-0.5 text-brand-yellow motion-safe:animate-blink">
          █
        </span>
      </p>
    </main>
  )
}
