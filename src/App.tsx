import { lazy, Suspense } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { MarketsPage } from './pages/MarketsPage'

// Страница монеты тянет lightweight-charts, поэтому грузим её отдельным чанком
const CoinPage = lazy(() => import('./pages/CoinPage'))

function NotFound() {
  return (
    <div className="p-10">
      <p className="mb-4 text-lg">404 — page not found</p>
      <Link to="/" className="text-blue-400 hover:underline">
        Back to markets
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<div className="p-10 text-neutral-500">Loading…</div>}>
        <Routes>
          <Route path="/" element={<MarketsPage />} />
          <Route path="/coin/:id" element={<CoinPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  )
}
