export type TransactionType = 'expense' | 'income'

export type TransactionFields = {
  amount: string
  dateTime: string
  payee: string
  bank: string
  reference: string
  category: string
  note: string
}

const months = {
  'ม.ค.': 1, 'มกราคม': 1, 'jan': 1, 'january': 1,
  'ก.พ.': 2, 'กุมภาพันธ์': 2, 'feb': 2, 'february': 2,
  'มี.ค.': 3, 'มีนาคม': 3, 'mar': 3, 'march': 3,
  'เม.ย.': 4, 'เมษายน': 4, 'apr': 4, 'april': 4,
  'พ.ค.': 5, 'พฤษภาคม': 5, 'may': 5,
  'มิ.ย.': 6, 'มิถุนายน': 6, 'jun': 6, 'june': 6,
  'ก.ค.': 7, 'กรกฎาคม': 7, 'jul': 7, 'july': 7,
  'ส.ค.': 8, 'สิงหาคม': 8, 'aug': 8, 'august': 8,
  'ก.ย.': 9, 'กันยายน': 9, 'sep': 9, 'sept': 9, 'september': 9,
  'ต.ค.': 10, 'ตุลาคม': 10, 'oct': 10, 'october': 10,
  'พ.ย.': 11, 'พฤศจิกายน': 11, 'nov': 11, 'november': 11,
  'ธ.ค.': 12, 'ธันวาคม': 12, 'dec': 12, 'december': 12,
} as const

// Thai OCR often inserts spaces between characters in a label.
function label(...names: string[]) {
  const pattern = names.map((name) => /[ก-๙]/.test(name) ? [...name].join('\\s*') : name)
  return new RegExp(`^(?:${pattern.join('|')})(?=[:：\\s]|[ก-๙0-9]|$)\\s*[:：-]?\\s*`, 'i')
}

const amountLabel = label('จำนวนเงิน', 'ยอดโอน', 'ยอดชำระ', 'ยอดเงิน', 'amount')
const feeLabel = label('ค่าธรรมเนียม', 'fee')
const payeeLabel = label('ชื่อผู้รับเงิน', 'ชื่อผู้รับ', 'ผู้รับเงิน', 'ผู้รับโอน', 'ผู้รับ', 'โอนไปยัง', 'ไปยัง', 'ร้านค้า', 'ถึง', 'recipient', 'payee', 'transfer to', 'to')
const senderLabel = label('ชื่อผู้โอน', 'ผู้โอนเงิน', 'ผู้โอน', 'โอนจาก', 'จาก', 'sender', 'from')
const referenceLabel = label('เลขที่อ้างอิง', 'เลขอ้างอิง', 'หมายเลขอ้างอิง', 'เลขที่ทำรายการ', 'เลขที่รายการ', 'เลขที่ธุรกรรม', 'หมายเลขรายการ', 'รหัสอ้างอิง', 'transaction id', 'transaction ref\\.?', 'reference(?: no\\.?)?', 'ref\\.?')
const noteLabel = label('หมายเหตุ', 'บันทึกช่วยจำ', 'บันทึกเพิ่มเติม', 'บันทึก', 'memo', 'note')
const dateLabel = label('วันที่และเวลา', 'วันที่ทำรายการ', 'วันทำรายการ', 'วันที่', 'date')
const fieldLabels = [amountLabel, feeLabel, payeeLabel, senderLabel, referenceLabel, noteLabel, dateLabel]

const amountNumber = '(\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\s*\\.\\s*(\\d{2}))?'
const labeledAmount = new RegExp(`^(?:฿|THB)?\\s*${amountNumber}(?![\\d.,])(?:\\s*(?:บาท|THB))?$`, 'i')
const currencyAmount = new RegExp(`(?:^|\\s)(?:(?:฿|THB)\\s*${amountNumber}|${amountNumber}\\s*(?:บ\\s*า\\s*ท|THB))(?![\\d.,])`, 'i')

const banks: [RegExp, string][] = [
  [/k\s*plus|กสิกรไทย|kasikorn/i, 'กสิกรไทย'],
  [/scb\s*easy|ไทยพาณิชย์|siam commercial/i, 'ไทยพาณิชย์'],
  [/krungthai\s*next|กรุงไทย|krung\s*thai/i, 'กรุงไทย'],
  [/krungsri|กรุงศรี/i, 'กรุงศรีอยุธยา'],
  [/bangkok bank|ธนาคารกรุงเทพ|bualuang/i, 'กรุงเทพ'],
  [/ttb\s*touch|ทหารไทยธนชาต|\bttb\b/i, 'ทหารไทยธนชาต'],
  [/my\s*mo|ออมสิน|government savings/i, 'ออมสิน'],
]

function normalizeText(text: string) {
  return text.normalize('NFC').replace(/ํา/g, 'ำ').replace(/[๐-๙]/g, (digit) => String(digit.charCodeAt(0) - 0x0e50))
}

function labeledValue(lines: string[], pattern: RegExp, isValue: (value: string) => boolean) {
  for (const [index, line] of lines.entries()) {
    const match = line.match(pattern)
    if (!match) continue

    const inline = line.slice(match[0].length).trim()
    const value = inline || lines[index + 1] || ''
    if (value && !fieldLabels.some((fieldLabel) => fieldLabel.test(value)) && isValue(value)) {
      return value
    }
  }
}

function extractAmount(lines: string[]) {
  const explicit = labeledValue(lines, amountLabel, (value) => labeledAmount.test(value))
  const match = explicit?.match(labeledAmount)
  if (match) return `${match[1].replaceAll(',', '')}.${match[2] ?? '00'}`

  const candidates = new Set<string>()
  for (const [index, line] of lines.entries()) {
    const previous = lines[index - 1] ?? ''
    if (feeLabel.test(line) || (feeLabel.test(previous) && !previous.replace(feeLabel, ''))) continue

    const found = line.match(currencyAmount)
    if (found) candidates.add(`${(found[1] ?? found[3]).replaceAll(',', '')}.${found[2] ?? found[4] ?? '00'}`)
  }

  if (candidates.size === 1) return candidates.values().next().value
}

function extractDateTime(text: string) {
  const numericDate = text.match(/\b(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4}|\d{2})\b/)
  const monthDate = text.match(/\b(\d{1,2})[ \t]+([ก-๙a-z. \t]+?)[ \t]*(\d{4}|\d{2})\b/i)
  const isoDate = text.match(/\b(\d{4})-(\d{2})-(\d{2})(?=\b|T)/)
  const date = numericDate ?? monthDate ?? isoDate
  if (!date || date.index === undefined) return

  const day = Number(isoDate === date ? date[3] : date[1])
  const monthKey = date[2].toLowerCase().replace(/\s/g, '').replace(/([a-z])\.$/, '$1')
  const month = monthDate === date ? months[monthKey as keyof typeof months] : Number(date[2])
  const yearText = isoDate === date ? date[1] : date[3]
  let year = Number(yearText)
  if (yearText.length === 2) {
    const isBuddhistYear = (monthDate === date && /[ก-๙]/.test(monthKey)) || year >= 50
    year += isBuddhistYear ? 2500 : 2000
  }

  const gregorianYear = year >= 2400 ? year - 543 : year
  if (!month || gregorianYear < 1900 || gregorianYear > 2199) return

  const calendarDate = new Date(Date.UTC(gregorianYear, month - 1, day))
  if (calendarDate.getUTCMonth() !== month - 1 || calendarDate.getUTCDate() !== day) return

  const afterDate = text.slice(date.index + date[0].length)
  const time = afterDate.match(/^[T\s,]*(?:เวลา\s*)?(\d{1,2})\s*[:.]\s*(\d{2})(?::\d{2})?(?:[ \t]*(AM|PM))?\b/i)
  if (!time) return

  let hour = Number(time[1])
  const minute = Number(time[2])
  if (hour > 23 || minute > 59) return
  if (time[3]) {
    if (hour < 1 || hour > 12) return
    hour = hour % 12 + (time[3].toUpperCase() === 'PM' ? 12 : 0)
  }

  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(day)}/${pad(month)}/${gregorianYear + 543} ${pad(hour)}:${pad(minute)}`
}

export function extractSlipFields(rawText: string) {
  const text = normalizeText(rawText)
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  const headings = lines.slice(0, 4).join(' ')
  const compactHeadings = headings.replace(/\s/g, '')
  let transactionType: TransactionType | undefined
  if (/รับเงินสำเร็จ|เงินเข้า|ฝากเงินสำเร็จ/.test(compactHeadings) || /\b(?:received|deposit successful|money in)\b/i.test(headings)) {
    transactionType = 'income'
  } else if (/ชำระเงินสำเร็จ|ถอนเงินสำเร็จ|เงินออก/.test(compactHeadings) || /\b(?:payment successful|withdrawal|money out)\b/i.test(headings)) {
    transactionType = 'expense'
  }

  const fields: Partial<TransactionFields> = {}
  const amount = extractAmount(lines)
  const dateTime = extractDateTime(text)
  const otherPartyLabel = transactionType === 'income' ? senderLabel : payeeLabel
  const payee = labeledValue(lines, otherPartyLabel, (value) =>
    /[\p{L}]{2}/u.test(value) && !/^(?:พร้อมเพย์|prompt\s*pay|เลขบัญชี|account|[x×*]{2})/i.test(value),
  )
  const bank = banks.find(([pattern]) => pattern.test(headings) || pattern.test(compactHeadings))?.[1]
  const reference = labeledValue(lines, referenceLabel, (value) => /^(?=.*\d)[a-z\d -]{6,}$/i.test(value))
  const note = labeledValue(lines, noteLabel, (value) => !/^[-–—]+$/.test(value))
  const referenceValue = reference?.replace(/\s/g, '')

  if (amount) fields.amount = amount
  if (dateTime) fields.dateTime = dateTime
  if (payee) fields.payee = payee
  if (bank || referenceValue) fields.reference = [bank, referenceValue].filter(Boolean).join(' • ')
  if (note) fields.note = note

  const purpose = `${payee ?? ''} ${note ?? ''}`.replace(/\s/g, '')
  if (/เงินเดือน/.test(purpose)) fields.category = 'เงินเดือน/รายรับ'
  else if (/กาแฟ|ร้านอาหาร|ค่าอาหาร|ชานม/.test(purpose)) fields.category = 'อาหารและเครื่องดื่ม'
  else if (/ค่าโดยสาร|ค่ารถไฟ|ค่าแท็กซี่/.test(purpose)) fields.category = 'เดินทาง'
  else if (/ค่าไฟฟ้า|ค่าน้ำประปา|ค่าอินเทอร์เน็ต/.test(purpose)) fields.category = 'บิล/สาธารณูปโภค'
  else if (/ค่าเสื้อผ้า|ค่าซื้อสินค้า/.test(purpose)) fields.category = 'ช้อปปิ้ง'

  return { fields, transactionType }
}
