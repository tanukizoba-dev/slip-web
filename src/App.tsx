import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import './App.css'

type Step = 1 | 2 | 3
type TransactionType = 'expense' | 'income'

type TransactionFields = {
  amount: string
  dateTime: string
  payee: string
  reference: string
  category: string
  note: string
}

const categories = [
  'อาหารและเครื่องดื่ม',
  'เดินทาง',
  'บิล/สาธารณูปโภค',
  'ช้อปปิ้ง',
  'เงินเดือน/รายรับ',
  'อื่นๆ',
]

const emptyFields: TransactionFields = {
  amount: '',
  dateTime: '',
  payee: '',
  reference: '',
  category: 'อื่นๆ',
  note: '',
}

const sampleFields: TransactionFields = {
  amount: '145.00',
  dateTime: '07/12/2569 14:32',
  payee: 'บจก. กาแฟพันธุ์ไทย (สาขาอารีย์)',
  reference: 'กสิกรไทย • 014341143208901234',
  category: 'อาหารและเครื่องดื่ม',
  note: 'กาแฟเย็นช่วงบ่าย',
}

function RootRedirect() {
  useEffect(() => {
    window.history.replaceState(null, '', '/upload')
  }, [])

  return <UploadPage />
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
  if (path !== '/upload') return <NotFound />

  return <UploadPage />
}

function UploadPage() {
  const [step, setStep] = useState<Step>(1)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isSampleSlip, setIsSampleSlip] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [transactionType, setTransactionType] = useState<TransactionType>('expense')
  const [fields, setFields] = useState<TransactionFields>(emptyFields)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(step)
  const previewUrlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  useEffect(() => {
    if (previousStep.current !== step) {
      headingRef.current?.focus()
      previousStep.current = step
    }
  }, [step])

  function updateField<K extends keyof TransactionFields>(key: K, value: TransactionFields[K]) {
    setFields((current) => ({ ...current, [key]: value }))
  }

  function clearPreview() {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
    setPreviewUrl(null)
    setSelectedFile(null)
  }

  function acceptFile(file: File | undefined) {
    if (!file) return

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setUploadError('รองรับเฉพาะไฟล์รูปภาพ JPG หรือ PNG เท่านั้น')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError('ขนาดไฟล์เกิน 10 MB กรุณาเลือกไฟล์ที่เล็กกว่านี้')
      return
    }

    setUploadError('')
  if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
  const objectUrl = URL.createObjectURL(file)
  previewUrlRef.current = objectUrl
  setPreviewUrl(objectUrl)
    setSelectedFile(file)
    setIsSampleSlip(false)
    setRotation(0)
    setTransactionType('expense')
    setFields(emptyFields)
    setStep(2)
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    acceptFile(event.currentTarget.files?.[0])
    event.currentTarget.value = ''
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setIsDragging(false)
    acceptFile(event.dataTransfer.files[0])
  }

  function useSampleSlip() {
    clearPreview()
    setIsSampleSlip(true)
    setUploadError('')
    setRotation(0)
    setTransactionType('expense')
    setFields(sampleFields)
    setStep(2)
  }

  function startNextUpload() {
    clearPreview()
    setIsSampleSlip(false)
    setUploadError('')
    setRotation(0)
    setTransactionType('expense')
    setFields(emptyFields)
    setStep(1)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStep(3)
  }

  const fileMeta = selectedFile
    ? `${selectedFile.name} • ${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
    : 'kplus_slip_25691207.jpg • 1.4 MB'
  const transactionLabel = transactionType === 'income' ? 'รายรับ' : 'รายจ่าย'

  return (
    <div className={`app-shell${step === 2 ? ' is-reviewing' : ''}`}>
      <header className="app-header">
        <div className="header-inner">
          <a className="brand" href="/upload" aria-label="SlipLedger หน้าอัปโหลดสลิป">
            <span className="brand-mark" aria-hidden="true">receipt_long</span>
            <span>SlipLedger</span>
          </a>
          <nav className="primary-nav" aria-label="เมนูหลัก">
            <a href="/upload" aria-current="page">อัปโหลดและตรวจสลิป</a>
          </nav>
          <div className="user-chip">
            <span className="material-symbols-outlined" aria-hidden="true">account_circle</span>
            <span>สมชาย ใจดี</span>
          </div>
        </div>
      </header>

      <main className="workspace">
        <section className="page-intro" aria-label="หัวข้อและขั้นตอน">
          <div className="intro-copy">
            <p className="eyebrow">SLIPLEDGER / TRANSACTIONS</p>
            <h1>บันทึกรายรับ-รายจ่ายจากสลิป</h1>
            <p className="intro-description">อัปโหลดรูปภาพสลิปธนาคาร ตรวจสอบข้อมูล และบันทึกรายการของคุณ</p>
          </div>

          <nav className="stepper" aria-label="ขั้นตอนการบันทึกสลิป">
            <ol>
              {([1, 2, 3] as const).map((item) => {
                const labels = ['อัปโหลดสลิป', 'ตรวจสอบและแก้ไข', 'ยืนยันรายการ']
                const isComplete = step > item
                return (
                  <li key={item}>
                    <button
                      type="button"
                      className={`step-button${step === item ? ' is-current' : ''}${isComplete ? ' is-complete' : ''}`}
                      aria-current={step === item ? 'step' : undefined}
                      disabled={item > step}
                      onClick={() => setStep(item)}
                    >
                      <span className="step-number" aria-hidden="true">
                        {isComplete ? 'check' : item}
                      </span>
                      <span className="step-label"><span className="step-index">{item}.</span> {labels[item - 1]}</span>
                    </button>
                    {item < 3 && <span className="step-divider" aria-hidden="true">chevron_right</span>}
                  </li>
                )
              })}
            </ol>
          </nav>
        </section>

        {step === 1 && (
          <section className="upload-step" aria-labelledby="upload-heading">
            <div className="upload-card">
              <span className="upload-symbol" aria-hidden="true">cloud_upload</span>
              <h2 ref={headingRef} id="upload-heading" tabIndex={-1}>เพิ่มสลิปธนาคาร</h2>
              <p className="upload-copy">ลากไฟล์มาวาง หรือเลือกภาพสลิปจากอุปกรณ์ของคุณ</p>
              <p id="upload-guidance" className="upload-guidance">รองรับไฟล์ JPG และ PNG ขนาดไม่เกิน 10 MB</p>

              <label
                className={`dropzone${isDragging ? ' is-dragging' : ''}`}
                htmlFor="slip-file-input"
                onDragOver={(event) => {
                  event.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  className="visually-hidden"
                  id="slip-file-input"
                  name="slip"
                  type="file"
                  accept="image/jpeg,image/png"
                  aria-describedby="upload-guidance upload-error"
                  aria-invalid={uploadError ? true : undefined}
                  onChange={handleFileChange}
                />
                <span className="dropzone-icon material-symbols-outlined" aria-hidden="true">upload_file</span>
                <span className="dropzone-action">เลือกไฟล์สลิป</span>
                <span className="dropzone-hint">หรือลากไฟล์มาวางที่นี่</span>
              </label>

              <p id="upload-error" className="upload-error" role="alert">{uploadError}</p>

              <div className="sample-divider"><span>หรือทดลองด้วยสลิปตัวอย่าง</span></div>
              <button className="button button-secondary sample-button" type="button" onClick={useSampleSlip}>
                <span className="material-symbols-outlined" aria-hidden="true">receipt_long</span>
                ใช้สลิปตัวอย่าง K PLUS
              </button>
            </div>
            <p className="privacy-note"><span className="material-symbols-outlined" aria-hidden="true">lock</span> รูปภาพจะถูกใช้ในหน้าตรวจสอบนี้เท่านั้น</p>
          </section>
        )}

        {step === 2 && (
          <section className="review-grid" aria-label="ตรวจสอบและแก้ไขข้อมูลสลิป">
            <article className="panel preview-panel">
              <header className="panel-heading preview-heading">
                <div className="panel-title-wrap">
                  <span className="heading-icon material-symbols-outlined" aria-hidden="true">image</span>
                  <div>
                    <h2 ref={headingRef} id="review-heading" tabIndex={-1}>ภาพสลิปต้นฉบับ</h2>
                    <p className="file-meta" title={fileMeta}>{fileMeta}</p>
                  </div>
                </div>
                <div className="preview-actions">
                  <button className="icon-button" type="button" onClick={() => setRotation((current) => (current + 90) % 360)} aria-label="หมุนภาพสลิป">
                    <span className="material-symbols-outlined" aria-hidden="true">rotate_right</span>
                  </button>
                  <button className="button button-compact button-secondary" type="button" onClick={() => setStep(1)}>
                    <span className="material-symbols-outlined" aria-hidden="true">swap_horiz</span>
                    เปลี่ยนไฟล์
                  </button>
                </div>
              </header>

              <div className="preview-frame">
                {previewUrl ? (
                  <img
                    className="uploaded-image"
                    src={previewUrl}
                    alt="ภาพสลิปที่เลือกเพื่อตรวจสอบ"
                    style={{ transform: `rotate(${rotation}deg)` }}
                  />
                ) : (
                  <div className="sample-slip" style={{ transform: `rotate(${rotation}deg)` }}>
                    <div className="sample-slip-head">
                      <span className="sample-check material-symbols-outlined" aria-hidden="true">check</span>
                      <strong>โอนเงินสำเร็จ</strong>
                      <span className="sample-bank">K PLUS</span>
                    </div>
                    <div className="sample-amount">
                      <span>7 ธ.ค. 69 14:32 น.</span>
                      <strong>145.00 <small>บาท</small></strong>
                    </div>
                    <div className="sample-parties">
                      <div><span>จาก</span><p>นาย สมชาย ใจดี</p><small>xxx-2-x4819-x</small></div>
                      <div><span>ไปยัง</span><p>บจก. กาแฟพันธุ์ไทย</p><small>พร้อมเพย์ 0105559123456</small></div>
                    </div>
                    <div className="sample-reference">
                      <div><span>เลขที่รายการ</span><p>014341143208901234</p></div>
                      <span className="material-symbols-outlined qr-symbol" aria-hidden="true">qr_code_2</span>
                    </div>
                  </div>
                )}
              </div>
            </article>

            <article className="panel review-panel">
              <header className="panel-heading review-heading">
                <div>
                  <h2>ตรวจสอบและแก้ไขข้อมูล</h2>
                  <p className="panel-description">กรอกข้อมูลรายการจากสลิปก่อนบันทึก ระบบยังไม่ได้อ่านข้อมูลอัตโนมัติ</p>
                </div>
                <span className={`status-badge${isSampleSlip ? ' sample-status' : ''}`} role="status">
                  <span className="material-symbols-outlined" aria-hidden="true">{isSampleSlip ? 'science' : 'edit_note'}</span>
                  {isSampleSlip ? 'ข้อมูลตัวอย่าง' : 'กรอกข้อมูลด้วยตนเอง'}
                </span>
              </header>

              <form className="review-form" onSubmit={handleSubmit}>
                <fieldset className="field-group type-group">
                  <legend>ประเภทรายการ</legend>
                  <div className="segmented-control">
                    <label className={`segment-option${transactionType === 'expense' ? ' is-selected expense-selected' : ''}`}>
                      <input
                        type="radio"
                        name="transactionType"
                        value="expense"
                        checked={transactionType === 'expense'}
                        onChange={() => setTransactionType('expense')}
                      />
                      <span className="material-symbols-outlined" aria-hidden="true">arrow_upward</span>
                      รายจ่าย (เงินออก)
                    </label>
                    <label className={`segment-option${transactionType === 'income' ? ' is-selected income-selected' : ''}`}>
                      <input
                        type="radio"
                        name="transactionType"
                        value="income"
                        checked={transactionType === 'income'}
                        onChange={() => setTransactionType('income')}
                      />
                      <span className="material-symbols-outlined" aria-hidden="true">arrow_downward</span>
                      รายรับ (เงินเข้า)
                    </label>
                  </div>
                </fieldset>

                <div className="form-row">
                  <label className="field-group" htmlFor="field-amount">
                    <span className="field-label">จำนวนเงิน (บาท) <span className="required-mark" aria-hidden="true">*</span></span>
                    <span className="input-wrap amount-wrap">
                      <span className="currency-mark" aria-hidden="true">฿</span>
                      <input
                        id="field-amount"
                        name="amount"
                        type="text"
                        inputMode="decimal"
                        pattern="[0-9]+([.,][0-9]{1,2})?"
                        placeholder="0.00"
                        value={fields.amount}
                        onChange={(event) => updateField('amount', event.target.value)}
                        required
                      />
                    </span>
                  </label>
                  <label className="field-group" htmlFor="field-datetime">
                    <span className="field-label">วันที่และเวลาทำรายการ <span className="required-mark" aria-hidden="true">*</span></span>
                    <input
                      id="field-datetime"
                      name="dateTime"
                      type="text"
                      autoComplete="off"
                      placeholder="วว/ดด/ปปปป 14:32"
                      value={fields.dateTime}
                      onChange={(event) => updateField('dateTime', event.target.value)}
                      required
                    />
                  </label>
                </div>

                <div className="form-row">
                  <label className="field-group" htmlFor="field-payee">
                    <span className="field-label">ผู้รับเงิน / ร้านค้า / คู่โอน <span className="required-mark" aria-hidden="true">*</span></span>
                    <input
                      id="field-payee"
                      name="payee"
                      type="text"
                      autoComplete="organization"
                      placeholder="ระบุชื่อผู้รับเงิน"
                      value={fields.payee}
                      onChange={(event) => updateField('payee', event.target.value)}
                      required
                    />
                  </label>
                  <label className="field-group" htmlFor="field-ref">
                    <span className="field-label">ธนาคาร / เลขที่อ้างอิง</span>
                    <input
                      id="field-ref"
                      name="reference"
                      type="text"
                      autoComplete="off"
                      placeholder="เพิ่มธนาคารหรือเลขอ้างอิง"
                      value={fields.reference}
                      onChange={(event) => updateField('reference', event.target.value)}
                    />
                  </label>
                </div>

                <fieldset className="field-group category-group">
                  <legend>หมวดหมู่</legend>
                  <div className="category-options">
                    {categories.map((category) => (
                      <label key={category} className={`category-option${fields.category === category ? ' is-selected' : ''}`}>
                        <input
                          type="radio"
                          name="category"
                          value={category}
                          checked={fields.category === category}
                          onChange={() => updateField('category', category)}
                        />
                        {category}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label className="field-group" htmlFor="field-note">
                  <span className="field-label">บันทึกเพิ่มเติม <span className="optional-label">(ถ้ามี)</span></span>
                  <input
                    id="field-note"
                    name="note"
                    type="text"
                    placeholder="เช่น ค่ากาแฟประชุมงาน, ค่าอาหารกลางวัน"
                    value={fields.note}
                    onChange={(event) => updateField('note', event.target.value)}
                  />
                </label>

                <footer className="form-footer">
                  <button className="button button-secondary" type="button" onClick={() => setStep(1)}>
                    ยกเลิกและอัปโหลดใหม่
                  </button>
                  <button className="button button-primary" type="submit">
                    <span className="material-symbols-outlined" aria-hidden="true">check_circle</span>
                    อนุมัติและบันทึกรายการ
                  </button>
                </footer>
              </form>
            </article>
          </section>
        )}

        {step === 3 && (
          <section className="confirmation-step" aria-labelledby="confirmation-heading">
            <div className="confirmation-mark material-symbols-outlined" aria-hidden="true">task_alt</div>
            <p className="eyebrow">SLIPLEDGER / SAVED LOCALLY</p>
            <h2 ref={headingRef} id="confirmation-heading" tabIndex={-1}>บันทึกรายการเรียบร้อยแล้ว</h2>
            <p className="confirmation-summary" role="status">
              {transactionLabel} “{fields.payee}” หมวดหมู่ {fields.category} จำนวน ฿{fields.amount} ถูกบันทึกในตัวอย่างนี้แล้ว
            </p>
            <p className="confirmation-note">การยืนยันนี้เป็นเพียงตัวอย่าง ข้อมูลยังไม่ได้บันทึกลงฐานข้อมูล</p>
            <button className="button button-primary" type="button" onClick={startNextUpload}>
              <span className="material-symbols-outlined" aria-hidden="true">add</span>
              อัปโหลดสลิปถัดไป
            </button>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
