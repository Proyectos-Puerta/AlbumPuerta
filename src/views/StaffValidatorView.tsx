import { useCallback, useState } from 'react'
import { QrReader } from '../components/album/QrReader'
import { redeemPrize } from '../services/redeem'
import type { RedeemOutcome } from '../types'
import { extractPassportId } from '../utils/token'

type ValidatorState =
  | { step: 'scanning' }
  | { step: 'checking' }
  | { step: 'done'; outcome: RedeemOutcome }

interface VerdictCopy {
  icon: string
  title: string
  className: string
}

const verdicts: Record<RedeemOutcome['kind'], VerdictCopy> = {
  authorized: {
    icon: '✅',
    title: 'CANJE AUTORIZADO - ENTREGAR PREMIO',
    className: 'bg-signal-go text-brand-black',
  },
  already_redeemed: {
    icon: '❌',
    title: 'ALERTA: PREMIO YA ENTREGADO ANTERIORMENTE',
    className: 'bg-signal-stop text-brand-white',
  },
  invalid: {
    icon: '⚠️',
    title: 'QR NO VÁLIDO - NO ES UN PASAPORTE',
    className: 'bg-brand-yellow text-brand-black',
  },
  error: {
    icon: '⚠️',
    title: 'SIN RESPUESTA - NO ENTREGAR TODAVÍA',
    className: 'bg-brand-orange text-brand-black',
  },
}

const timeFormat = new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
})

/**
 * Hidden staff tool at /staff-validador (not linked from the app). Scans a
 * visitor's redemption QR and asks the server whether the prize can be given.
 */
export default function StaffValidatorView() {
  const [state, setState] = useState<ValidatorState>({ step: 'scanning' })
  // Bumped to remount the reader with a fresh camera session.
  const [scanSession, setScanSession] = useState(0)

  // QrReader stops the camera before calling this, so scanning is paused.
  const handleDecode = useCallback(async (text: string) => {
    const userId = extractPassportId(text)
    if (!userId) {
      setState({
        step: 'done',
        outcome: { kind: 'invalid', message: 'Ese QR no es un pasaporte de inspector.' },
      })
      return
    }
    setState({ step: 'checking' })
    setState({ step: 'done', outcome: await redeemPrize(userId) })
  }, [])

  function scanAgain() {
    setState({ step: 'scanning' })
    setScanSession((n) => n + 1)
  }

  if (state.step === 'done') {
    const { outcome } = state
    const verdict = verdicts[outcome.kind]
    return (
      <main
        role="alert"
        className={`pb-safe flex min-h-dvh flex-col items-center justify-center gap-6 px-5 pt-8 text-center ${verdict.className}`}
      >
        <span aria-hidden="true" className="text-8xl leading-none">
          {verdict.icon}
        </span>
        <h1 className="font-display text-4xl font-extrabold uppercase leading-tight tracking-tight sm:text-5xl">
          {verdict.title}
        </h1>
        <p className="font-mono text-base font-bold">{outcome.message}</p>
        {outcome.kind === 'already_redeemed' && outcome.redeemedAt && (
          <p className="font-mono text-sm font-bold uppercase">
            Entregado: {timeFormat.format(new Date(outcome.redeemedAt))}
          </p>
        )}
        <button
          type="button"
          onClick={scanAgain}
          autoFocus
          className="mt-4 w-full max-w-sm border-4 border-brand-black bg-brand-white py-4 font-mono text-xl font-bold uppercase tracking-wider text-brand-black shadow-hard active:translate-x-1 active:translate-y-1 active:shadow-none"
        >
          [ ESCANEAR OTRO ]
        </button>
      </main>
    )
  }

  return (
    <main className="pb-safe mx-auto flex min-h-dvh max-w-md flex-col items-center gap-6 px-4 pt-8">
      <header className="w-full">
        <p className="border-b border-dashed border-brand-white/25 pb-2 font-mono text-[0.7rem] uppercase tracking-widest text-brand-yellow">
          &gt; VALIDADOR_STAFF.EXE
          <span aria-hidden="true" className="ml-0.5 motion-safe:animate-blink">
            _
          </span>
        </p>
        <h1 className="mt-5 font-display text-4xl font-extrabold uppercase leading-none tracking-tight">
          Validar premio
        </h1>
        <p className="mt-2 font-mono text-sm text-brand-white/70">
          Escaneá el QR de canje del pasaporte del visitante.
        </p>
      </header>

      <div className="bg-hazard w-full max-w-sm p-2 shadow-hard-purple">
        <div className="relative border-2 border-brand-black">
          {state.step === 'scanning' ? (
            <QrReader key={scanSession} onDecode={(text) => void handleDecode(text)} />
          ) : (
            <p
              role="status"
              className="flex aspect-square w-full items-center justify-center bg-brand-black font-mono text-lg font-bold uppercase tracking-widest text-brand-yellow"
            >
              &gt; Verificando…
              <span aria-hidden="true" className="ml-1 motion-safe:animate-blink">
                █
              </span>
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
