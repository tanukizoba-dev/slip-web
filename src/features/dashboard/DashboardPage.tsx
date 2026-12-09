import { AppHeader } from '../../components/AppHeader'
import { readSavedTransactions } from '../slip-upload/transactionStore'
import '../../App.css'

const currency = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' })

export function DashboardPage() {
  const transactions = readSavedTransactions()
  const total = transactions.reduce((sum, item) => {
    const amount = Number(item.amount.replaceAll(',', ''))
    return sum + (Number.isFinite(amount) ? amount : 0)
  }, 0)

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="workspace dashboard-workspace">
        <section className="dashboard-heading">
          <div>
            <p className="eyebrow">SLIPLEDGER / OVERVIEW</p>
            <h1>แดชบอร์ด</h1>
            <p className="intro-description">รายการรับและจ่ายที่บันทึกจากสลิป</p>
          </div>
          <a className="button button-primary" href="/upload">
            <span className="material-symbols-outlined" aria-hidden="true">add</span>
            เพิ่มรายการจากสลิป
          </a>
        </section>

        <section className="dashboard-metrics" aria-label="สรุปรายการ">
          <article className="dashboard-metric">
            <span>รายการทั้งหมด</span>
            <strong>{transactions.length}</strong>
          </article>
          <article className="dashboard-metric">
            <span>มูลค่ารวม</span>
            <strong>{currency.format(total)}</strong>
          </article>
          <article className="dashboard-metric">
            <span>รายการล่าสุด</span>
            <strong>{transactions[0]?.dateTime ?? 'ยังไม่มีรายการ'}</strong>
          </article>
        </section>

        <section className="panel dashboard-panel" aria-labelledby="transactions-heading">
          <header className="panel-heading">
            <div>
              <h2 id="transactions-heading">รายการธุรกรรม</h2>
              <p className="panel-description">ข้อมูลตัวอย่างจัดเก็บไว้ในเบราว์เซอร์เครื่องนี้</p>
            </div>
          </header>
          {transactions.length ? (
            <div className="dashboard-table-wrap">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th scope="col">วันที่และเวลา</th>
                    <th scope="col">ผู้รับเงิน / ธนาคาร</th>
                    <th scope="col">หมวดหมู่</th>
                    <th scope="col">ประเภท</th>
                    <th scope="col">จำนวนเงิน</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((item) => (
                    <tr key={item.id}>
                      <td>{item.dateTime}</td>
                      <td><strong>{item.payee}</strong><span>{item.bank}</span></td>
                      <td>{item.category}</td>
                      <td>{item.transactionType === 'income' ? 'รายรับ' : 'รายจ่าย'}</td>
                      <td className="dashboard-amount">฿{item.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="material-symbols-outlined" aria-hidden="true">receipt_long</span>
              <p>ยังไม่มีรายการที่บันทึก</p>
              <a href="/upload">อัปโหลดสลิปแรกของคุณ</a>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}