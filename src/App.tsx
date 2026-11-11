import { Suspense, lazy } from 'react'
import { Redirect, useLocation } from './router'
import AlbumView from './views/AlbumView'
import ScanRedirect from './views/ScanRedirect'

// The scanner pulls in html5-qrcode, so it is split into its own chunk and
// only downloaded when a visitor opens the in-app camera.
const ScannerView = lazy(() => import('./views/ScannerView'))
// Hidden staff tool (not linked anywhere in the app); shares the scanner chunk.
const StaffValidatorView = lazy(() => import('./views/StaffValidatorView'))

function App() {
  const { pathname } = useLocation()

  switch (pathname) {
    case '/':
      return <AlbumView />
    case '/scan':
      return <ScanRedirect />
    case '/scanner':
      return (
        <Suspense fallback={<p className="p-8 text-center font-mono text-sm uppercase tracking-widest text-brand-white/70">&gt; Cargando escáner…</p>}>
          <ScannerView />
        </Suspense>
      )
    case '/staff-validador':
      return (
        <Suspense fallback={<p className="p-8 text-center font-mono text-sm uppercase tracking-widest text-brand-white/70">&gt; Cargando validador…</p>}>
          <StaffValidatorView />
        </Suspense>
      )
    default:
      return <Redirect to="/" />
  }
}

export default App
