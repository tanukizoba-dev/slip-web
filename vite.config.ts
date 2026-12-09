import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

function serveOcrModels(): Plugin {
  const require = createRequire(import.meta.url)
  const modelPaths = new Map(['tha', 'eng'].map((language) => {
    const file = `${language}.traineddata.gz`
    return [`ocr-models/${file}`, require.resolve(`@tesseract.js-data/${language}/4.0.0_best_int/${file}`)]
  }))

  // Tesseract fetches models from a shared directory using their exact language filenames.
  return {
    name: 'slip-ocr-models',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = request.url?.split('?')[0] ?? ''
        const base = server.config.base
        const path = url.startsWith(base) ? modelPaths.get(url.slice(base.length)) : undefined
        if (!path) return next()

        try {
          const model = await readFile(path)
          response.setHeader('Content-Type', 'application/gzip')
          response.end(model)
        } catch (error) {
          next(error)
        }
      })
    },
    async generateBundle() {
      await Promise.all([...modelPaths].map(async ([fileName, path]) => {
        this.emitFile({ type: 'asset', fileName, source: await readFile(path) })
      }))
    },
  }
}

export default defineConfig({
  plugins: [react(), serveOcrModels()],
})
