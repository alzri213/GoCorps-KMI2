import DatabaseSync from 'better-sqlite3'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, '..', 'db', 'gocorp.db')
const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql')

const db = new DatabaseSync(dbPath)
db.pragma('journal_mode = WAL')
db.exec(readFileSync(schemaPath, 'utf8'))
db.close()

console.log(`Database initialized at ${dbPath}`)
