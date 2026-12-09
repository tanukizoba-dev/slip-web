import { useRef, useState } from 'react'
import type { TransactionFields, TransactionType } from '../slipFields'

export type ReviewFieldError = Partial<Record<'amount' | 'dateTime' | 'payee' | 'bank' | 'reference', string>>

export const slipCategories = [
  'อาหารและเครื่องดื่ม',
  'เดินทาง',
  'บิล/สาธารณูปโภค',
  'ช้อปปิ้ง',
  'เงินเดือน/รายรับ',
  'อื่นๆ',
]

export const emptySlipFields: TransactionFields = {
  amount: '',
  dateTime: '',
  payee: '',
  bank: '',
  reference: '',
  category: 'อื่นๆ',
  note: '',
}

export const sampleSlipFields: TransactionFields = {
  amount: '1,450.00',
  dateTime: '07/12/2026 14:32 น.',
  payee: 'บจก. สตาร์บัคส์ คอฟฟี่ (ประเทศไทย)',
  bank: 'KBank → PromptPay',
  reference: '014341120321BOR09211',
  category: 'อาหารและเครื่องดื่ม',
  note: 'นัดประชุมงานออกแบบระบบกับลูกค้า',
}

const amountPattern = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/

export function isValidAmount(value: string) {
  return amountPattern.test(value.trim())
}

export function isValidDateTime(value: string) {
  const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?:\s*น\.)?$/)
  if (!match) return false

  const [, dayText, monthText, yearText, hourText, minuteText] = match
  const day = Number(dayText)
  const month = Number(monthText)
  const year = Number(yearText) >= 2400 ? Number(yearText) - 543 : Number(yearText)
  const date = new Date(Date.UTC(year, month - 1, day))

  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day
    && Number(hourText) <= 23
    && Number(minuteText) <= 59
}

export function useSlipForm() {
  const [transactionType, setTransactionType] = useState<TransactionType>('expense')
  const [fields, setFields] = useState<TransactionFields>(sampleSlipFields)
  const [fieldErrors, setFieldErrors] = useState<ReviewFieldError>({})
  const editedFields = useRef(new Set<keyof TransactionFields | 'transactionType'>())

  function markEdited<K extends keyof TransactionFields>(key: K, value: TransactionFields[K]) {
    editedFields.current.add(key)
    setFields((current) => ({ ...current, [key]: value }))

    if (key === 'amount' || key === 'dateTime' || key === 'payee' || key === 'bank' || key === 'reference') {
      if (key === 'amount' && isValidAmount(String(value))) {
        setFieldErrors((current) => ({ ...current, amount: undefined }))
      } else if (key === 'dateTime' && isValidDateTime(String(value))) {
        setFieldErrors((current) => ({ ...current, dateTime: undefined }))
      } else if (key === 'payee' && String(value).trim().length >= 2) {
        setFieldErrors((current) => ({ ...current, payee: undefined }))
      } else if ((key === 'bank' || key === 'reference') && String(value).trim()) {
        setFieldErrors((current) => ({ ...current, [key]: undefined }))
      }
    }
  }

  function updateField<K extends keyof TransactionFields>(key: K, value: TransactionFields[K]) {
    markEdited(key, value)
  }

  function updateTransactionType(type: TransactionType) {
    editedFields.current.add('transactionType')
    setTransactionType(type)
  }

  function validateField(key: 'amount' | 'dateTime' | 'payee' | 'bank' | 'reference', value: string) {
    let error = ''
    if (key === 'amount' && !isValidAmount(value)) {
      error = 'กรอกจำนวนเงินให้ถูกต้อง เช่น 1,450.00'
    } else if (key === 'dateTime' && !isValidDateTime(value)) {
      error = 'กรอกวันที่และเวลา เช่น 07/12/2569 14:32'
    } else if (key === 'payee' && value.trim().length < 2) {
      error = 'กรอกชื่อผู้รับเงินหรือคู่โอน'
    } else if (key === 'bank' && !value.trim()) {
      error = 'กรอกชื่อธนาคารหรือช่องทางรับเงิน'
    } else if (key === 'reference' && !value.trim()) {
      error = 'กรอกเลขที่อ้างอิง'
    }
    setFieldErrors((current) => ({ ...current, [key]: error || undefined }))
  }

  function resetToEmpty() {
    editedFields.current.clear()
    setTransactionType('expense')
    setFields(emptySlipFields)
    setFieldErrors({})
  }

  function resetToSample() {
    editedFields.current.clear()
    setTransactionType('expense')
    setFields(sampleSlipFields)
    setFieldErrors({})
  }

  return {
    transactionType,
    fields,
    fieldErrors,
    editedFields,
    setTransactionType,
    setFields,
    setFieldErrors,
    updateField,
    updateTransactionType,
    validateField,
    resetToEmpty,
    resetToSample,
  }
}
