import { createWorker, OEM, PSM } from 'tesseract.js'
import workerPath from 'tesseract.js/dist/worker.min.js?url'
import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url'
import { extractSlipFields } from './slipFields'

export async function readSlip(file: File, cancellation: AbortSignal) {
  const signal = AbortSignal.any([cancellation, AbortSignal.timeout(45_000)])
  signal.throwIfAborted()

  // Race library errors and cancellation so the form can always leave its loading state.
  let rejectReading!: (reason: unknown) => void
  const interrupted = new Promise<never>((_, reject) => { rejectReading = reject })
  const abort = () => rejectReading(signal.reason)
  signal.addEventListener('abort', abort, { once: true })

  const workerReady = createWorker(['tha', 'eng'], OEM.LSTM_ONLY, {
    workerPath,
    corePath,
    langPath: `${import.meta.env.BASE_URL}ocr-models`,
    workerBlobURL: false,
    errorHandler: rejectReading,
  })

  try {
    const worker = await Promise.race([workerReady, interrupted])
    await Promise.race([worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO }), interrupted])
    const { data } = await Promise.race([worker.recognize(file, { rotateAuto: true }), interrupted])
    return extractSlipFields(data.text)
  } finally {
    signal.removeEventListener('abort', abort)
    // Initialization can finish after cancellation, so release the worker when it becomes available.
    void workerReady.then((worker) => worker.terminate()).catch(() => {})
  }
}
