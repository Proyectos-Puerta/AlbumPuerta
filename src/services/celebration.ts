// Album-completion confetti. canvas-confetti is imported on demand so it stays
// out of the main bundle (the service worker still precaches the chunk).

/** Brand palette (purple, yellow, magenta, orange, red) — mirrors tailwind.config.js. */
const BRAND_CONFETTI_COLORS = ['#9207EA', '#EEC324', '#EE0787', '#FE7C00', '#BC0103']

const STREAM_MS = 1600

/**
 * Hosts the canvas in a manual popover so it renders in the browser's top
 * layer, above the reward <dialog> that opens at the same moment. Browsers
 * without the Popover API fall back to a plain fixed overlay.
 */
function createOverlay(): { canvas: HTMLCanvasElement; remove: () => void } {
  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  host.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:visible;pointer-events:none;z-index:100;'

  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'width:100%;height:100%;display:block;'
  host.appendChild(canvas)

  const supportsPopover = typeof host.showPopover === 'function'
  if (supportsPopover) host.setAttribute('popover', 'manual')
  document.body.appendChild(host)
  if (supportsPopover) host.showPopover()

  return {
    canvas,
    remove: () => {
      if (supportsPopover && host.matches(':popover-open')) host.hidePopover()
      host.remove()
    },
  }
}

let running = false

/**
 * Fires a brand-colored confetti explosion from both screen edges plus a
 * central burst. Safe to call repeatedly (ignored while one is playing),
 * never throws, and does nothing for visitors who prefer reduced motion.
 */
export async function celebrateCompletion(): Promise<void> {
  if (running) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  running = true

  let overlay: ReturnType<typeof createOverlay> | null = null
  try {
    const { default: confetti } = await import('canvas-confetti')
    overlay = createOverlay()
    // Main-thread rendering: a ~3 s burst doesn't need a worker, and an
    // OffscreenCanvas worker did not paint reliably in testing.
    const fire = confetti.create(overlay.canvas, { resize: true, useWorker: false })
    const bursts: Promise<unknown>[] = []
    const shoot = (options: confetti.Options) => {
      const done = fire({ colors: BRAND_CONFETTI_COLORS, disableForReducedMotion: true, ...options })
      if (done) bursts.push(done)
    }

    // Opening cannons from the bottom corners, crossing over the UI.
    shoot({ particleCount: 110, angle: 60, spread: 70, startVelocity: 70, origin: { x: 0, y: 0.85 } })
    shoot({ particleCount: 110, angle: 120, spread: 70, startVelocity: 70, origin: { x: 1, y: 0.85 } })
    // Square "sticker scraps" burst from the middle.
    shoot({ particleCount: 90, spread: 160, startVelocity: 45, scalar: 1.2, shapes: ['square'], origin: { x: 0.5, y: 0.45 } })

    // Then a short stream from both edges.
    await new Promise<void>((resolve) => {
      const end = performance.now() + STREAM_MS
      const frame = () => {
        shoot({ particleCount: 4, angle: 55, spread: 55, startVelocity: 60, origin: { x: 0, y: 0.65 } })
        shoot({ particleCount: 4, angle: 125, spread: 55, startVelocity: 60, origin: { x: 1, y: 0.65 } })
        if (performance.now() < end) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })

    await Promise.all(bursts)
    fire.reset()
  } catch {
    // Decoration only: a failed chunk load or canvas error must not affect the album.
  } finally {
    overlay?.remove()
    running = false
  }
}
