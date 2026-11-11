import type { Stand } from '../../types'
import { neonAccentClass } from '../../utils/format'
import { DuctTape, HazardTape } from '../ui/Hardware'
import { LockIcon } from '../ui/icons'
import { CromoImage } from './CromoImage'

interface CromoCardProps {
  stand: Stand
  /** 1-based sticker number shown on the card. */
  number: number
  unlocked: boolean
  /** Just unlocked by a scan: plays the pop + flash animation. */
  isNew?: boolean
  onOpen: (stand: Stand) => void
  onLockedTap: (stand: Stand) => void
}

const baseCard =
  'relative block aspect-[3/4] w-full text-left transition-transform duration-200 ease-out focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow active:scale-95'

function cardNumber(n: number): string {
  return `#${String(n).padStart(2, '0')}`
}

export function CromoCard({ stand, number, unlocked, isNew, onOpen, onLockedTap }: CromoCardProps) {
  if (!unlocked) {
    return (
      <button
        type="button"
        data-stand-id={stand.id}
        onClick={() => onLockedTap(stand)}
        aria-label={`Cromo ${number} bloqueado, ${stand.zone}. Escaneá su QR para desbloquearlo.`}
        // Arched door with a purple neon outline.
        className={`${baseCard} bg-halftone overflow-hidden rounded-t-full border-2 border-brand-purple bg-brand-black shadow-glow-purple`}
      >
        {/* Inner door frame */}
        <span
          aria-hidden="true"
          className="absolute inset-2.5 rounded-t-full border border-dashed border-brand-purple/40"
        />

        <span className="absolute inset-x-0 top-[28%] flex flex-col items-center gap-1.5">
          <span className="border-2 border-brand-purple bg-brand-black p-2.5 text-brand-purple">
            <LockIcon className="h-7 w-7" strokeWidth={2.25} />
          </span>
          <span className="font-mono text-xs font-bold tracking-[0.25em] text-brand-white/50">
            {cardNumber(number)}
          </span>
        </span>

        <HazardTape
          label="ACCESO DENEGADO"
          className="-left-1/4 top-[64%] w-[150%] -rotate-[18deg]"
        />

        <span className="absolute inset-x-2 bottom-2.5 truncate text-center font-mono text-[0.6rem] uppercase tracking-widest text-brand-white/45">
          {stand.zone}
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      data-stand-id={stand.id}
      onClick={() => onOpen(stand)}
      aria-label={`${stand.name}, ${stand.zone}. Ver detalle del cromo ${number}.`}
      className={`${baseCard} ${neonAccentClass(number)} hover:-rotate-1 ${
        isNew ? 'motion-safe:animate-cromo-new' : ''
      }`}
    >
      {/* Tape on opposite corners holds the cromo to the wall. */}
      <DuctTape className="-left-3 -top-1.5 h-5 w-14 -rotate-[38deg]" />
      <DuctTape className="-bottom-1.5 -right-3 h-5 w-14 -rotate-[38deg]" />

      <span className="absolute inset-0 overflow-hidden border-4 border-[color:var(--accent)] bg-brand-black shadow-[0_0_16px_-2px_var(--accent)]">
        <span className="halftone-print absolute inset-0 block">
          <CromoImage
            src={stand.imageUrl}
            name={stand.name}
            decorative
            className="absolute inset-0 h-full w-full"
          />
        </span>
        <span className="absolute inset-0 bg-gradient-to-t from-brand-black via-transparent to-transparent" />

        <span className="absolute right-0 top-0 bg-brand-black px-1.5 py-0.5 font-mono text-xs font-bold text-[color:var(--accent)]">
          {cardNumber(number)}
        </span>

        {isNew && (
          <span className="absolute right-1 top-7 rotate-6 border-2 border-brand-black bg-brand-yellow px-1.5 font-mono text-xs font-bold text-brand-black shadow-hard">
            ¡NUEVO!
          </span>
        )}

        <span className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-1 p-2.5">
          <span className="font-mono text-[0.6rem] uppercase tracking-widest text-brand-white/75">
            &gt; {stand.zone}
          </span>
          <span className="bg-[color:var(--accent)] px-1.5 py-0.5 font-mono text-sm font-bold uppercase leading-tight text-brand-black">
            {stand.name}
          </span>
        </span>
      </span>
    </button>
  )
}
