import type { CSSProperties, ReactNode } from 'react'

// Decorative workshop "hardware" (screws, duct tape, hazard tape, metal plates).
// Purely presentational and aria-hidden unless they carry content.

type Corner = 'tl' | 'tr' | 'bl' | 'br'

const cornerPosition: Record<Corner, string> = {
  tl: 'left-1.5 top-1.5',
  tr: 'right-1.5 top-1.5',
  bl: 'bottom-1.5 left-1.5',
  br: 'bottom-1.5 right-1.5',
}

// Fixed per-corner angles so screws look hand-driven but never jump between renders.
const cornerAngle: Record<Corner, string> = {
  tl: '35deg',
  tr: '-20deg',
  bl: '70deg',
  br: '10deg',
}

interface ScrewProps {
  corner: Corner
  className?: string
}

export function Screw({ corner, className = '' }: ScrewProps) {
  return (
    <span
      aria-hidden="true"
      className={`screw z-10 ${cornerPosition[corner]} ${className}`}
      style={{ '--screw-angle': cornerAngle[corner] } as CSSProperties}
    />
  )
}

interface DuctTapeProps {
  /** Positioning, size and rotation utilities. */
  className: string
}

export function DuctTape({ className }: DuctTapeProps) {
  return <span aria-hidden="true" className={`duct-tape z-20 ${className}`} />
}

interface HazardTapeProps {
  label: string
  className?: string
}

/** Yellow "do not cross" tape with striped edges and a stencilled label. */
export function HazardTape({ label, className = '' }: HazardTapeProps) {
  return (
    <span
      aria-hidden="true"
      className={`absolute flex flex-col bg-brand-yellow shadow-lg shadow-brand-black/70${className}`}
    >
      <span className="bg-hazard h-1.5" />
      <span className="whitespace-nowrap py-0.5 text-center font-mono text-[0.6rem] font-bold uppercase tracking-[0.2em] text-brand-black">
        {label} · {label}
      </span>
      <span className="bg-hazard h-1.5" />
    </span>
  )
}

interface MetalPlateProps {
  children: ReactNode
  className?: string
}

/** Terminal bounding box screwed onto the wall at its four corners. */
export function MetalPlate({ children, className = '' }: MetalPlateProps) {
  return (
    <div
      className={`relative border-2 border-metal-dark bg-brand-surface px-5 py-4 outline outline-1 outline-offset-[-6px] outline-brand-white/10 ${className}`}
    >
      <Screw corner="tl" />
      <Screw corner="tr" />
      <Screw corner="bl" />
      <Screw corner="br" />
      {children}
    </div>
  )
}
