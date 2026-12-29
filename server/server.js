import express from 'express'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import path from 'node:path'
import app from './app.js'

const dist = fileURLToPath(new URL('../client/dist/', import.meta.url))
if (existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist))
  app.get('/{*path}', (req, res) => res.sendFile(path.join(dist, 'index.html')))
}
const port = process.env.PORT || 5000
const host = process.env.HOST || '127.0.0.1'
app.listen(port, host, () => console.log(`Local Ledger is running at http://localhost:${port}`))
