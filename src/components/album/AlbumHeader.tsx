import { MetalPlate } from '../ui/Hardware'
import { ProgressBar } from '../ui/ProgressBar'
import { TrophyIcon } from '../ui/icons'

interface AlbumHeaderProps {
  progress: number
  unlockedCount: number
  total: number
  isCompleted: boolean
  onClaimReward: () => void
}

function remainingCopy(remaining: number): string {
  return remaining === 1
    ? 'FALTA 1 ESCANEO PARA FORZAR LA PUERTA...'
    : `FALTAN ${remaining} ESCANEOS PARA FORZAR LA PUERTA...`
}

export function AlbumHeader({
  progress,
  unlockedCount,
  total,
  isCompleted,
  onClaimReward,
}: AlbumHeaderProps) {
  const remaining = Math.max(0, total - unlockedCount)
  const counter = `[ ${unlockedCount} / ${total} ESCANEOS ]`

  return (
    <header className="space-y-6">
      {/* Terminal status line */}
      <div className="flex items-center justify-between gap-3 border-b border-dashed border-brand-white/25 pb-2 font-mono text-[0.7rem] uppercase tracking-widest">
        <span className="inline-block text-brand-yellow motion-safe:animate-glitch">
          &gt; MUESTRA_26.EXE
          <span aria-hidden="true" className="ml-0.5 motion-safe:animate-blink">
            _
          </span>
        </span>
        <span className="text-brand-white/60">
          NODO: <span className="text-brand-magenta">PUERTA_18</span>
        </span>
      </div>

      {/* Slogan */}
      <div className="relative">
        <span
          aria-hidden="true"
          className="spray absolute -right-6 -top-4 h-36 w-36 text-brand-magenta/35"
        />
        <span
          aria-hidden="true"
          className="spray absolute -bottom-6 left-1/3 h-24 w-24 text-brand-purple/40"
        />
        <h1 className="relative font-display text-[clamp(2.4rem,12.5vw,3.6rem)] font-extrabold uppercase leading-[0.95] tracking-tight text-brand-white">
          <span className="sr-only">Puerta 18, álbum de la Muestra 2026: </span>
          <span className="relative block w-fit">
            PROBAR.
            <span
              aria-hidden="true"
              className="absolute -right-7 -top-3 rotate-12 text-[1.15em] leading-none text-brand-yellow"
            >
              *
            </span>
          </span>
          <span className="block">FALLAR.</span>
          <span className="mt-1 block leading-[1.12]">
            <span className="underline-rough">VOLVER A INTENTAR.</span>
          </span>
        </h1>
      </div>

      {/* Progress plate */}
      <MetalPlate>
        <div className="mb-2 flex items-baseline justify-between gap-2 font-mono uppercase">
          <span className="text-sm font-bold tracking-wider text-brand-white">{counter}</span>
          <span className="text-xs text-brand-yellow">{progress}%</span>
        </div>

        <ProgressBar value={progress} label={counter} segments={Math.min(Math.max(total, 1), 12)} />

        <p className="mt-2 font-mono text-[0.68rem] uppercase tracking-wider text-brand-white/70">
          {isCompleted ? (
            <span className="text-brand-yellow">ACCESO CONCEDIDO. PUERTA FORZADA.</span>
          ) : (
            remainingCopy(remaining)
          )}
          <span aria-hidden="true" className="ml-0.5 text-brand-yellow motion-safe:animate-blink">
            █
          </span>
        </p>
      </MetalPlate>

      {isCompleted && (
        <button
          type="button"
          onClick={onClaimReward}
          className="flex w-full -rotate-1 items-center justify-center gap-2 border-2 border-brand-black bg-brand-yellow py-3 font-mono text-lg font-bold uppercase tracking-wider text-brand-black shadow-hard-magenta transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand-magenta"
        >
          <TrophyIcon className="h-6 w-6" strokeWidth={2.5} />
          [ RECLAMAR PREMIO ]
        </button>
      )}
    </header>
  )
}
