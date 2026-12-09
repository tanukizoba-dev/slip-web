export function AppHeader() {
  const isDashboard = window.location.pathname === '/dashboard'

  return (
    <header className="app-header">
      <div className="header-inner">
        <a className="brand" href="/upload" aria-label="SlipLedger หน้าอัปโหลดสลิป">
          <span className="brand-mark" aria-hidden="true">receipt_long</span>
          <span>SlipLedger</span>
        </a>
        <nav className="primary-nav" aria-label="เมนูหลัก">
          <a href="/dashboard" aria-current={isDashboard ? 'page' : undefined}>แดชบอร์ด</a>
          <a href="/upload" aria-current={!isDashboard ? 'page' : undefined}>อัปโหลดและตรวจสลิป</a>
        </nav>
        <div className="user-chip">
          <span className="material-symbols-outlined" aria-hidden="true">account_circle</span>
          <span>สมชาย ใจดี</span>
        </div>
      </div>
    </header>
  )
}
