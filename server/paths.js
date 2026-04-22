import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const ROOT_DIR = path.resolve(__dirname, '..')
export const STORAGE_DIR = path.join(ROOT_DIR, 'storage')
export const DB_PATH = path.join(STORAGE_DIR, 'linkedflow.sqlite')
export const COOKIES_PATH = path.join(STORAGE_DIR, 'cookies.json')
export const PROFILE_DIR = path.join(STORAGE_DIR, 'browser-profile')
export const DIST_DIR = path.join(ROOT_DIR, 'dist')

export function ensureStorage() {
  fs.mkdirSync(STORAGE_DIR, { recursive: true })
  fs.mkdirSync(PROFILE_DIR, { recursive: true })
}
