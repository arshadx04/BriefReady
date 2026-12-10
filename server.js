import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import analyzeHandler from './api/analyze.js'
import assistantHandler from './api/assistant.js'

const app = express()
const port = Number(process.env.PORT) || 10000
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distPath = path.join(__dirname, 'dist')

app.disable('x-powered-by')
app.use(express.json({ limit: '20kb' }))

app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }))
app.post('/api/analyze', analyzeHandler)
app.post('/api/assistant', assistantHandler)

app.use(express.static(distPath))
app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

app.listen(port, '0.0.0.0', () => {
  console.log(`BriefReady server listening on port ${port}`)
})
