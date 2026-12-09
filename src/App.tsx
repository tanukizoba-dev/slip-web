import { useEffect } from 'react'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { SlipUploadPage } from './features/slip-upload'

function RootRedirect() {
  useEffect(() => {
    window.history.replaceState(null, '', '/upload')
  }, [])

  return <SlipUploadPage />
}

function NotFound() {
  return (
    <main className="not-found">
      <a className="brand" href="/upload">
        <span className="brand-mark" aria-hidden="true">receipt_long</span>
        <span>SlipLedger</span>
      </a>
      <h1>ไม่พบหน้าที่ต้องการ</h1>
      <a className="button button-primary" href="/upload">ไปหน้าอัปโหลดสลิป</a>
    </main>
  )
}

function App() {
  const path = window.location.pathname

  if (path === '/') return <RootRedirect />
  if (path === '/dashboard') return <DashboardPage />
  if (path !== '/upload') return <NotFound />

  return <SlipUploadPage />
}

export default App
