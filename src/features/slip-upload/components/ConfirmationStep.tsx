import type { RefObject } from 'react'

interface ConfirmationStepProps {
  headingRef: RefObject<HTMLHeadingElement | null>
  transactionLabel: string
  payee: string
  category: string
  amount: string
  onNextUpload: () => void
}

export function ConfirmationStep({
  headingRef,
  transactionLabel,
  payee,
  category,
  amount,
  onNextUpload,
}: ConfirmationStepProps) {
  return (
    <section className="confirmation-step" aria-labelledby="confirmation-heading">
      <div className="confirmation-mark material-symbols-outlined" aria-hidden="true">task_alt</div>
      <p className="eyebrow">SLIPLEDGER / LOCAL DEMO</p>
      <h2 ref={headingRef} id="confirmation-heading" tabIndex={-1}>บันทึกข้อมูลเข้าระบบเรียบร้อยแล้ว</h2>
      <p className="confirmation-summary" role="status">
        {transactionLabel} “{payee}” หมวดหมู่ {category} จำนวน ฿{amount} ถูกเพิ่มลงในแดชบอร์ดแล้ว
      </p>
      <p className="confirmation-note">ข้อมูลตัวอย่างจัดเก็บไว้ในเบราว์เซอร์เครื่องนี้</p>
      <div className="confirmation-actions">
        <button className="button button-secondary" type="button" onClick={onNextUpload}>
          <span className="material-symbols-outlined" aria-hidden="true">add</span>
          อัปโหลดสลิปถัดไป
        </button>
        <a className="button button-primary" href="/dashboard">
          <span className="material-symbols-outlined" aria-hidden="true">dashboard</span>
          ดูแดชบอร์ด
        </a>
      </div>
    </section>
  )
}
