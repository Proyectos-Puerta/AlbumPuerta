interface ProgressBarProps {
  /** 0–100 */
  value: number
  /** Accessible name for the bar. */
  label: string
  /** Number of visible segments (tick marks) in the track. */
  segments?: number
}

/** Segmented hazard-stripe bar: yellow/black "////" fill on a black track. */
export function ProgressBar({ value, label, segments = 10 }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const ticks = Math.max(1, Math.round(segments))

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-valuetext={`${clamped}%`}
      className="relative h-5 border-2 border-brand-yellow bg-brand-black p-0.5"
    >
      <div
        className="bg-hazard-fine h-full transition-[width] duration-700 ease-out motion-safe:animate-hazard-crawl"
        style={{ width: `${clamped}%` }}
      />
      {/* Segment dividers cut the fill into blocks. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0.5 flex">
        {Array.from({ length: ticks }, (_, i) => (
          <span key={i} className="flex-1 border-r-2 border-brand-black last:border-r-0" />
        ))}
      </div>
    </div>
  )
}
