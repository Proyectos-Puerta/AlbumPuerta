import { useCallback } from 'react'
import { QrReader } from '../components/album/QrReader'
import { useAlbum } from '../hooks/useAlbum'
import { Link, navigate } from '../router'
import { trackScan } from '../services/telemetry'
import type { AlbumLocationState } from '../types'
import { INVALID_TOKEN_RESULT, extractToken } from '../utils/token'

/** In-app camera scanner for visitors already inside the album. */
export default function ScannerView() {
  const { unlockByToken, userId } = useAlbum()

  const handleDecode = useCallback(
    (text: string) => {
      const token = extractToken(text)
      const unlockResult = token ? unlockByToken(token) : INVALID_TOKEN_RESULT
      // Only first unlocks are reported, so re-scans don't inflate stand counts.
      if (unlockResult.success && !unlockResult.isAlreadyUnlocked && unlockResult.stand) {
        trackScan(userId, unlockResult.stand.id)
      }
      // Replace so going back from the album doesn't reopen the camera.
      const state: AlbumLocationState = { unlockResult }
      navigate('/', { replace: true, state })
    },
    [unlockByToken, userId],
  )

  return (
    <main className="pb-safe mx-auto flex min-h-dvh max-w-md flex-col items-center gap-6 px-4 pt-8">
      <header className="w-full">
        <p className="border-b border-dashed border-brand-white/25 pb-2 font-mono text-[0.7rem] uppercase tracking-widest text-brand-yellow">
          &gt; SCANNER.EXE
          <span aria-hidden="true" className="ml-0.5 motion-safe:animate-blink">
            _
          </span>
        </p>
        <h1 className="text-misprint mt-5 font-display text-4xl font-extrabold uppercase leading-none tracking-tight">
          Escaneá un cromo
        </h1>
        <p className="mt-2 font-mono text-sm text-brand-white/70">
          Apuntá la cámara al código QR del taller.
        </p>
      </header>

      {/* Viewfinder with hazard-tape frame. */}
      <div className="bg-hazard w-full max-w-sm p-2 shadow-hard-purple">
        <div className="border-2 border-brand-black">
          <QrReader onDecode={handleDecode} />
        </div>
      </div>

      <Link
        to="/"
        replace
        className="mt-auto w-full border-2 border-brand-white py-3 text-center font-mono text-base font-bold uppercase tracking-widest transition-colors hover:border-brand-magenta hover:text-brand-magenta active:scale-[0.98]"
      >
        &lt; Cancelar / Volver al álbum
      </Link>
    </main>
  )
}
