import sqlite3 from 'sqlite3'
import { v4 as uuidv4 } from 'uuid'
import { DB_PATH, ensureStorage } from './paths.js'

ensureStorage()

const sqlite = sqlite3.verbose()
const db = new sqlite.Database(DB_PATH)
db.configure('busyTimeout', 5000)

export function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function handleRun(error) {
      if (error) {
        reject(error)
        return
      }
      resolve({ id: this.lastID, changes: this.changes })
    })
  })
}

export function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) {
        reject(error)
        return
      }
      resolve(row)
    })
  })
}

export function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => {
      if (error) {
        reject(error)
        return
      }
      resolve(rows)
    })
  })
}

export async function initDb() {
  await run(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      scheduled_date TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      category TEXT DEFAULT 'technical',
      posted_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  await run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY,
      posting_time TEXT NOT NULL DEFAULT '09:00',
      headless INTEGER NOT NULL DEFAULT 0,
      min_delay INTEGER NOT NULL DEFAULT 2000,
      max_delay INTEGER NOT NULL DEFAULT 5000
    )
  `)

  await run(`
    CREATE TABLE IF NOT EXISTS logs (
      id TEXT PRIMARY KEY,
      message TEXT NOT NULL,
      post_id TEXT,
      result TEXT NOT NULL DEFAULT 'info',
      created_at TEXT NOT NULL
    )
  `)

  await run(`
    INSERT OR IGNORE INTO settings (id, posting_time, headless, min_delay, max_delay)
    VALUES (1, '09:00', 0, 2000, 5000)
  `)
}

export function normalizePost(row) {
  if (!row) return null
  return {
    ...row,
    status: row.status || 'pending',
    category: row.category || 'technical',
  }
}

export function normalizeSettings(row) {
  return {
    id: 1,
    posting_time: row?.posting_time || '09:00',
    headless: Boolean(row?.headless),
    min_delay: Number(row?.min_delay ?? 2000),
    max_delay: Number(row?.max_delay ?? 5000),
  }
}

export async function listPosts() {
  const rows = await all(`
    SELECT *
    FROM posts
    ORDER BY
      CASE WHEN scheduled_date IS NULL OR scheduled_date = '' THEN 1 ELSE 0 END,
      scheduled_date ASC,
      created_at ASC
  `)
  return rows.map(normalizePost)
}

export async function getPostById(id) {
  return normalizePost(await get('SELECT * FROM posts WHERE id = ?', [id]))
}

export async function countPosts() {
  const row = await get('SELECT COUNT(*) AS total FROM posts')
  return Number(row?.total || 0)
}

export async function insertPosts(posts) {
  const now = new Date().toISOString()
  const created = []

  await run('BEGIN TRANSACTION')
  try {
    for (const post of posts) {
      const id = uuidv4()
      await run(
        `
          INSERT INTO posts (id, content, scheduled_date, status, category, posted_at, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          id,
          post.content.trim(),
          post.scheduled_date || null,
          post.status || 'pending',
          post.category || 'technical',
          post.posted_at || null,
          now,
          now,
        ],
      )
      created.push(await getPostById(id))
    }
    await run('COMMIT')
  } catch (error) {
    await run('ROLLBACK')
    throw error
  }

  return created
}

export async function updatePostById(id, values) {
  const allowed = ['content', 'scheduled_date', 'status', 'category', 'posted_at']
  const updates = []
  const params = []

  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      updates.push(`${key} = ?`)
      params.push(values[key] === '' ? null : values[key])
    }
  }

  if (!updates.length) {
    return getPostById(id)
  }

  updates.push('updated_at = ?')
  params.push(new Date().toISOString(), id)

  await run(`UPDATE posts SET ${updates.join(', ')} WHERE id = ?`, params)
  return getPostById(id)
}

export async function deletePostById(id) {
  return run('DELETE FROM posts WHERE id = ?', [id])
}

export async function getSettings() {
  return normalizeSettings(await get('SELECT * FROM settings WHERE id = 1'))
}

export async function updateSettings(values) {
  const current = await getSettings()
  const next = {
    posting_time: values.posting_time ?? current.posting_time,
    headless: values.headless ?? current.headless,
    min_delay: values.min_delay ?? current.min_delay,
    max_delay: values.max_delay ?? current.max_delay,
  }

  if (Number(next.min_delay) > Number(next.max_delay)) {
    throw new Error('Minimum delay cannot be greater than maximum delay.')
  }

  await run(
    `
      UPDATE settings
      SET posting_time = ?, headless = ?, min_delay = ?, max_delay = ?
      WHERE id = 1
    `,
    [
      next.posting_time,
      next.headless ? 1 : 0,
      Number(next.min_delay),
      Number(next.max_delay),
    ],
  )

  return getSettings()
}

export async function addLog(message, { postId = null, result = 'info' } = {}) {
  const log = {
    id: uuidv4(),
    message,
    post_id: postId,
    result,
    created_at: new Date().toISOString(),
  }

  await run(
    'INSERT INTO logs (id, message, post_id, result, created_at) VALUES (?, ?, ?, ?, ?)',
    [log.id, log.message, log.post_id, log.result, log.created_at],
  )

  return log
}

export async function listLogs() {
  return all('SELECT * FROM logs ORDER BY created_at DESC LIMIT 200')
}

export async function assignDailySchedule(startDate, postingTime) {
  const posts = await all(`
    SELECT id
    FROM posts
    WHERE status = 'pending'
    ORDER BY created_at ASC
  `)

  await run('BEGIN TRANSACTION')
  try {
    for (const [index, post] of posts.entries()) {
      const scheduled = new Date(`${startDate}T${postingTime}:00`)
      scheduled.setDate(scheduled.getDate() + index)
      await run(
        'UPDATE posts SET scheduled_date = ?, updated_at = ? WHERE id = ?',
        [scheduled.toISOString(), new Date().toISOString(), post.id],
      )
    }
    await run('COMMIT')
  } catch (error) {
    await run('ROLLBACK')
    throw error
  }

  await updateSettings({ posting_time: postingTime })
  return listPosts()
}

export async function getDuePendingPost(now = new Date()) {
  const row = await get(
    `
      SELECT *
      FROM posts
      WHERE status = 'pending'
        AND scheduled_date IS NOT NULL
        AND scheduled_date <= ?
      ORDER BY scheduled_date ASC, created_at ASC
      LIMIT 1
    `,
    [now.toISOString()],
  )
  return normalizePost(row)
}

export async function getNextActionablePost() {
  const row = await get(`
    SELECT *
    FROM posts
    WHERE status IN ('pending', 'failed')
    ORDER BY
      CASE WHEN scheduled_date IS NULL OR scheduled_date = '' THEN 1 ELSE 0 END,
      scheduled_date ASC,
      created_at ASC
    LIMIT 1
  `)
  return normalizePost(row)
}

export async function hasPostedToday(now = new Date()) {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const end = new Date(now)
  end.setHours(23, 59, 59, 999)
  const row = await get(
    `
      SELECT COUNT(*) AS total
      FROM posts
      WHERE status = 'posted'
        AND posted_at >= ?
        AND posted_at <= ?
    `,
    [start.toISOString(), end.toISOString()],
  )
  return Number(row?.total || 0) > 0
}
