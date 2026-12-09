import type { TransactionFields, TransactionType } from './slipFields'

export type SavedTransaction = TransactionFields & {
  id: string
  transactionType: TransactionType
  savedAt: string
}

const storageKey = 'slipledger.transactions'

function isSavedTransaction(value: unknown): value is SavedTransaction {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.id === 'string'
    && (record.transactionType === 'expense' || record.transactionType === 'income')
    && typeof record.savedAt === 'string'
    && ['amount', 'dateTime', 'payee', 'bank', 'reference', 'category', 'note']
      .every((field) => typeof record[field] === 'string')
}

export function readSavedTransactions() {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(stored) ? stored.filter(isSavedTransaction) : []
  } catch {
    return []
  }
}

export function saveTransaction(fields: TransactionFields, transactionType: TransactionType) {
  const transaction: SavedTransaction = {
    ...fields,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    transactionType,
    savedAt: new Date().toISOString(),
  }
  localStorage.setItem(storageKey, JSON.stringify([transaction, ...readSavedTransactions()]))
  return transaction
}