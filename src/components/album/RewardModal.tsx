import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { TrophyIcon } from '../ui/icons'
import { Modal } from '../ui/Modal'

interface RewardModalProps {
  open: boolean
  onClose: () => void
  userId: string
}

const TITLE_ID = 'reward-modal-title'
const MAX_TILT_DEG = 10

export function RewardModal({ open, onClose, userId }: RewardModalProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy={TITLE_ID} variant="center" surface={false}>
      <RewardCredential userId={userId} onClose={onClose} />
    </Modal>
  )
}

function pad(n: number, size = 2): string {
  return String(n).padStart(size, '0')
}

function formatClock(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}:${pad(date.getMilliseconds(), 3)}`
}

/**
 * Live HH:MM:SS:ms clock. Written straight to the DOM every frame so a
 * screenshot is instantly stale, without re-rendering React at 60 fps.
 */
function LiveClock() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    const tick = () => {
      if (ref.current) ref.current.textContent = formatClock(new Date())
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <span
      ref={ref}
      role="timer"
      aria-label="Hora actual"
      className="font-mono text-[clamp(1.5rem,8vw,2.25rem)] font-bold tabular-nums tracking-wide text-brand-yellow"
    />
  )
}

function RewardCredential({ userId, onClose }: { userId: string; onClose: () => void }) {
  const tiltRef = useRef<HTMLDivElement>(null)

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const card = tiltRef.current
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = card.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    card.style.transform = `perspective(900px) rotateX(${(-y * MAX_TILT_DEG).toFixed(2)}deg) rotateY(${(x * MAX_TILT_DEG).toFixed(2)}deg)`
  }

  function resetTilt() {
    if (tiltRef.current) tiltRef.current.style.transform = ''
  }

  const [showQr, setShowQr] = useState(false)

  const [today] = useState(() =>
    new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' }),
  )

  return (
    <div className="p-1">
      <div
        ref={tiltRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
        className="transition-transform duration-150 ease-out will-change-transform motion-safe:animate-glow"
      >
        <div className="bg-holo p-1.5 motion-safe:animate-holo">
          <div className="bg-blueprint relative overflow-hidden bg-brand-black px-5 pb-6 pt-5 text-center font-mono">
            {/* Moving foil + sheen: hard to fake with a still image. */}
            <span
              aria-hidden="true"
              className="bg-holo pointer-events-none absolute inset-0 opacity-20 mix-blend-screen motion-safe:animate-holo"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent motion-safe:animate-sheen"
            />
            <span aria-hidden="true" className="bg-halftone pointer-events-none absolute inset-0 opacity-40" />
            <span aria-hidden="true" className="bg-hazard absolute inset-x-0 top-0 h-2" />

            <div className="relative">
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[0.65rem] uppercase tracking-widest text-brand-yellow">
                  &gt; ACCESO_CONCEDIDO
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar pasaporte"
                  className="text-lg font-bold leading-none text-brand-white/80 hover:text-brand-white"
                >
                  [ X ]
                </button>
              </div>

              <TrophyIcon className="mx-auto h-12 w-12 text-brand-yellow" strokeWidth={1.75} />

              <h2 id={TITLE_ID} className="mt-2 leading-none">
                <span className="block font-display text-2xl font-extrabold uppercase tracking-tight text-brand-white">
                  PASAPORTE DE INSPECTOR URBANO
                </span>
                <span className="sr-only"> - </span>
                <span className="mt-3 inline-block -rotate-3 border-4 border-brand-magenta px-3 py-0.5 font-mono text-2xl font-bold tracking-[0.2em] text-brand-magenta">
                  COMPLETADO
                </span>
              </h2>

              <div className="relative mt-5 border-2 border-metal-dark bg-brand-black/70 px-3 py-2">
                <LiveClock />
                <p className="text-xs uppercase tracking-widest text-brand-white/60">{today}</p>
              </div>

              <p className="mt-2 text-[0.65rem] uppercase tracking-widest text-brand-white/50">
                Inspector #{userId.slice(0, 8)}
              </p>

              {showQr ? (
                <div className="mt-4">
                  {/* White quiet zone so any phone camera can read it on the dark card. */}
                  <div className="mx-auto w-fit border-4 border-brand-yellow bg-brand-white p-3">
                    <QRCodeSVG
                      value={userId}
                      size={176}
                      level="M"
                      role="img"
                      aria-label="Código QR de canje"
                    />
                  </div>
                  <p className="mt-3 text-sm font-bold leading-snug text-brand-yellow">
                    Mostrale este QR al staff en el puesto de Informes.
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm font-bold leading-snug text-brand-yellow">
                  Mostrá esta pantalla interactiva en el puesto de Informes para canjear tu premio
                  físico
                </p>
              )}

              <button
                type="button"
                onClick={() => setShowQr((v) => !v)}
                aria-expanded={showQr}
                className="mt-4 w-full border-2 border-brand-black bg-brand-yellow py-2.5 text-sm font-bold uppercase tracking-wider text-brand-black shadow-hard-magenta transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                {showQr ? '[ OCULTAR CÓDIGO ]' : '[ GENERAR CÓDIGO DE CANJE ]'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-4 w-full border-2 border-brand-white bg-brand-black py-3 font-mono text-base font-bold uppercase tracking-widest text-brand-white transition-colors hover:border-brand-yellow hover:text-brand-yellow"
      >
        &lt; Seguir viendo el álbum
      </button>
    </div>
  )
}
