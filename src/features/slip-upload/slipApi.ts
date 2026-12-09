import axios, { type AxiosAdapter } from 'axios'
import type { TransactionFields } from './slipFields'

const mockSlipResponse: TransactionFields = {
  amount: '1,450.00',
  dateTime: '07/12/2026 14:32 น.',
  payee: 'บจก. สตาร์บัคส์ คอฟฟี่ (ประเทศไทย)',
  category: 'อาหารและเครื่องดื่ม',
  bank: 'KBank → PromptPay',
  reference: '014341120321BOR09211',
  note: 'นัดประชุมงานออกแบบระบบกับลูกค้า',
}

const mockSlipApiAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, 650))
  if (config.signal?.aborted) throw new DOMException('Request canceled', 'AbortError')

  return {
    data: mockSlipResponse,
    status: 200,
    statusText: 'OK',
    headers: { 'content-type': 'application/json' },
    config,
    request: { responseURL: '/api/upload-slip' },
  }
}

const apiClient = axios.create()

export async function uploadSlip(file: File, signal: AbortSignal) {
  const body = new FormData()
  body.append('file', file)

  const response = await apiClient.post<TransactionFields>('/api/upload-slip', body, {
    signal,
    adapter: import.meta.env.DEV ? mockSlipApiAdapter : undefined,
  })

  return response.data
}