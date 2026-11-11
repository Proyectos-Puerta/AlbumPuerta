import type { Stand } from '../../types'
import { formatNames, neonAccentClass } from '../../utils/format'
import { DuctTape, Screw } from '../ui/Hardware'
import { Modal } from '../ui/Modal'
import { CromoImage } from './CromoImage'

interface CromoModalProps {
  /** The stand to show; the sheet is closed while null. */
  stand: Stand | null
  number: number
  onClose: () => void
}

const TITLE_ID = 'cromo-modal-title'

function fileNumber(n: number): string {
  return String(n).padStart(2, '0')
}

export function CromoModal({ stand, number, onClose }: CromoModalProps) {
  return (
    <Modal
      open={stand !== null}
      onClose={onClose}
      labelledBy={TITLE_ID}
      className={`border-x-2 border-t-4 border-[color:var(--accent)] ${neonAccentClass(number)}`}
    >
      {stand && <CromoDetail stand={stand} number={number} onClose={onClose} />}
    </Modal>
  )
}

function CromoDetail({ stand, number, onClose }: { stand: Stand; number: number; onClose: () => void }) {
  return (
    <article className="pb-safe px-5 pt-3">
      {/* Blueprint title block */}
      <div className="flex items-start justify-between gap-3 border-b border-dashed border-brand-white/25 pb-2">
        <p className="font-mono text-[0.68rem] uppercase leading-relaxed tracking-widest text-brand-white/60">
          &gt; EXPEDIENTE_{fileNumber(number)}.TXT
          <br />
          <span className="text-brand-red">// CLASIFICADO</span>
        </p>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label="Cerrar detalle"
          className="font-mono text-2xl font-bold leading-none text-brand-white transition-colors hover:text-[color:var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow"
        >
          [ X ]
        </button>
      </div>

      {/* Cutout taped onto the blueprint. */}
      <figure className="relative mx-auto mt-7 w-4/5 -rotate-2 border-4 border-[color:var(--accent)] bg-brand-white p-1.5 shadow-hard-purple">
        <DuctTape className="-top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-3" />
        <DuctTape className="-bottom-2 -right-4 h-5 w-14 -rotate-[30deg]" />
        <Screw corner="tl" className="!left-[-0.4rem] !top-[-0.4rem]" />
        <CromoImage
          src={stand.imageUrl}
          name={stand.name}
          loading="eager"
          className="aspect-[4/5] w-full"
        />
      </figure>

      <header className="mt-7 space-y-2">
        <span className="inline-block -rotate-1 bg-[color:var(--accent)] px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-widest text-brand-black">
          {stand.zone}
        </span>
        <h2
          id={TITLE_ID}
          className="font-display text-4xl font-extrabold uppercase leading-none tracking-tight"
        >
          {stand.name}
        </h2>
      </header>

      {stand.creators.length > 0 && (
        <p className="mt-4 font-mono text-sm text-brand-white/85">
          <span className="font-bold text-brand-yellow">&gt; CREADORES:</span>{' '}
          {formatNames(stand.creators)}
        </p>
      )}

      {stand.technologies.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tecnologías">
          {stand.technologies.map((tech) => (
            <li
              key={tech}
              className="border border-brand-purple bg-brand-purple/15 px-2 py-0.5 font-mono text-xs font-bold uppercase text-brand-white"
            >
              [ {tech} ]
            </li>
          ))}
        </ul>
      )}

      {stand.plotTwist && (
        // drop-shadow on a wrapper because the jagged mask clips box-shadows.
        <div className="mt-9 rotate-1 drop-shadow-[4px_5px_0_theme(colors.brand.magenta)]">
          <section
            aria-labelledby="plot-twist-title"
            className="edge-jagged relative bg-brand-yellow px-4 pb-6 pt-6 text-brand-black"
          >
            <span aria-hidden="true" className="bg-hazard absolute inset-x-0 top-3 h-2.5" />
            <h3
              id="plot-twist-title"
              className="mt-3 font-mono text-lg font-bold uppercase tracking-wider"
            >
              ⚠ La vuelta de tuerca
            </h3>
            <p className="mt-1 font-mono text-sm leading-relaxed">{stand.plotTwist}</p>
          </section>
        </div>
      )}

      <button
        type="button"
        onClick={onClose}
        className="mt-9 w-full border-2 border-brand-white py-3 font-mono text-base font-bold uppercase tracking-widest transition-colors hover:border-[color:var(--accent)] hover:text-[color:var(--accent)] active:scale-[0.98]"
      >
        &lt; Volver al álbum
      </button>
    </article>
  )
}
