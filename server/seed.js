import { readFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import pool from './config/db.js'

const stores = JSON.parse(await readFile(new URL('../shared/pune-stores.json', import.meta.url), 'utf8'))
const connection = await pool.getConnection()
try {
  await connection.beginTransaction()
  for (const store of stores) {
    await connection.query(
      'INSERT INTO stores (directory_key, name, address) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE id = id',
      [store.key, store.name, store.address]
    )
  }
  const accounts = []
  if (process.argv.includes('--local-demo')) {
    if (process.env.NODE_ENV === 'production' || !['localhost', '127.0.0.1'].includes(process.env.DB_HOST)) {
      throw new Error('Demo accounts require a local development database.')
    }
    for (const [role, name, email] of [
      ['ADMIN', 'Local Ledger Administrator', 'admin@example.test'],
      ['STORE_OWNER', 'Local Ledger Demo Owner', 'owner@example.test']
    ]) {
      const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', [email])
      if (existing.length) continue
      const password = 'P!' + randomBytes(7).toString('hex')
      const [result] = await connection.query(
        'INSERT INTO users (name, email, address, role, password) VALUES (?, ?, ?, ?, ?)',
        [name, email, 'Local demonstration, Pune', role, await bcrypt.hash(password, 10)]
      )
      if (role === 'STORE_OWNER') await connection.query(
        'UPDATE stores SET owner_id = ? WHERE directory_key = ? AND owner_id IS NULL',
        [result.insertId, stores[0].key]
      )
      accounts.push({role, email, password})
    }
  }
  await connection.commit()
  console.log('Pune directory ready.')
  for (const account of accounts) console.log(account.role, account.email, account.password)
} catch (error) {
  await connection.rollback()
  throw error
} finally {
  connection.release()
  await pool.end()
}
