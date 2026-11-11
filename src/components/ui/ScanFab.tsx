import { Link } from '../../router'
import { CameraIcon } from './icons'

/** Fixed bottom "scan" action, kept within the mobile column on wide screens. */
export function ScanFab() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-brand-black via-brand-black/85 to-transparent pt-12">
      <div className="pb-safe mx-auto max-w-md px-5">
        {/* Brutalist sticker slapped on the screen: sharp corners, hard shadow. */}
        <Link
          to="/scanner"
          className="pointer-events-auto flex rotate-[-2deg] items-center justify-center gap-3 border-[3px] border-brand-black bg-brand-yellow py-3.5 font-mono text-xl font-bold uppercase tracking-wider text-brand-black shadow-hard-magenta transition-transform duration-150 hover:rotate-0 active:translate-x-1 active:translate-y-1 active:shadow-none focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand-magenta"
        >
          <CameraIcon className="h-7 w-7" strokeWidth={2.5} />
          [ ESCANEAR QR ]
        </Link>
      </div>
    </div>
  )
}
