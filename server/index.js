import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import {
  addLog,
  assignDailySchedule,
  countPosts,
  deletePostById,
  getSettings,
  initDb,
  insertPosts,
  listLogs,
  listPosts,
  updatePostById,
  updateSettings,
} from './db.js'
import { DIST_DIR, ROOT_DIR, ensureStorage } from './paths.js'
import {
  connectLinkedIn,
  getLinkedInSessionStatus,
  resetLinkedInSession,
} from './linkedinAutomation.js'
import { startCron } from './cron.js'
import { getPublishingState, runDuePublishing } from './postingService.js'

const PORT = Number(process.env.PORT || 4173)
const isProduction = process.env.NODE_ENV === 'production'
const app = express()

function splitBulkPosts(input = '') {
  return input
    .split(/\n\s*---+\s*\n/g)
    .map((content) => content.trim())
    .filter(Boolean)
}

function asyncRoute(handler) {
  return async (request, response, next) => {
    try {
      await handler(request, response)
    } catch (error) {
      next(error)
    }
  }
}

ensureStorage()
await initDb()
startCron()

app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, publishing: getPublishingState().isPublishing })
})

app.get('/api/posts', asyncRoute(async (_request, response) => {
  response.json(await listPosts())
}))

app.post('/api/posts', asyncRoute(async (request, response) => {
  const { content, bulk, posts, category = 'technical', scheduled_date = null } = request.body
  const incoming = Array.isArray(posts)
    ? posts
    : bulk
      ? splitBulkPosts(bulk).map((postContent) => ({ content: postContent, category }))
      : [{ content, category, scheduled_date }]

  const sanitized = incoming
    .map((post) => ({
      content: String(post.content || '').trim(),
      category: post.category || category || 'technical',
      scheduled_date: post.scheduled_date || scheduled_date || null,
    }))
    .filter((post) => post.content)

  if (!sanitized.length) {
    response.status(400).json({ error: 'Add at least one post.' })
    return
  }

  const currentTotal = await countPosts()
  if (currentTotal + sanitized.length > 30) {
    response.status(400).json({ error: `LinkedFlow stores up to 30 posts. You can add ${Math.max(0, 30 - currentTotal)} more.` })
    return
  }

  const created = await insertPosts(sanitized)
  await addLog(`${created.length} post${created.length === 1 ? '' : 's'} saved.`, {
    result: 'scheduled',
  })
  response.status(201).json(created)
}))

app.put('/api/posts/:id', asyncRoute(async (request, response) => {
  const updated = await updatePostById(request.params.id, request.body)
  if (!updated) {
    response.status(404).json({ error: 'Post not found.' })
    return
  }
  response.json(updated)
}))

app.delete('/api/posts/:id', asyncRoute(async (request, response) => {
  await deletePostById(request.params.id)
  await addLog('Post deleted.', { postId: request.params.id, result: 'deleted' })
  response.status(204).end()
}))

app.post('/api/posts/:id/retry', asyncRoute(async (request, response) => {
  const updated = await updatePostById(request.params.id, {
    status: 'pending',
    scheduled_date: new Date().toISOString(),
    posted_at: null,
  })
  if (!updated) {
    response.status(404).json({ error: 'Post not found.' })
    return
  }
  const result = await runDuePublishing({ manual: true, postId: request.params.id })
  response.json(result)
}))

app.post('/api/scheduler/assign', asyncRoute(async (request, response) => {
  const { start_date, posting_time } = request.body
  if (!start_date || !posting_time) {
    response.status(400).json({ error: 'Start date and posting time are required.' })
    return
  }
  const posts = await assignDailySchedule(start_date, posting_time)
  await addLog(`Daily schedule assigned from ${start_date} at ${posting_time}.`, {
    result: 'scheduled',
  })
  response.json(posts)
}))

app.post('/api/scheduler/run', asyncRoute(async (request, response) => {
  const result = await runDuePublishing({
    manual: true,
    postId: request.body?.postId || null,
  })
  response.json(result)
}))

app.get('/api/logs', asyncRoute(async (_request, response) => {
  response.json(await listLogs())
}))

app.get('/api/settings', asyncRoute(async (_request, response) => {
  response.json(await getSettings())
}))

app.put('/api/settings', asyncRoute(async (request, response) => {
  response.json(await updateSettings(request.body))
}))

app.get('/api/linkedin/status', asyncRoute(async (_request, response) => {
  response.json(await getLinkedInSessionStatus())
}))

app.post('/api/linkedin/connect', asyncRoute(async (_request, response) => {
  response.json(await connectLinkedIn(await getSettings()))
}))

app.post('/api/linkedin/reset', asyncRoute(async (_request, response) => {
  response.json(await resetLinkedInSession())
}))

if (isProduction) {
  app.use(express.static(DIST_DIR))
  app.get(/.*/, (_request, response) => {
    response.sendFile(path.join(DIST_DIR, 'index.html'))
  })
} else {
  const { createServer: createViteServer } = await import('vite')
  const vite = await createViteServer({
    root: ROOT_DIR,
    server: { middlewareMode: true },
    appType: 'spa',
  })
  app.use(vite.middlewares)
  app.use(async (request, response, next) => {
    try {
      const template = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8')
      const html = await vite.transformIndexHtml(request.originalUrl, template)
      response.status(200).set({ 'Content-Type': 'text/html' }).end(html)
    } catch (error) {
      vite.ssrFixStacktrace(error)
      next(error)
    }
  })
}

app.use((error, _request, response, _next) => {
  let message = error instanceof Error ? error.message : 'Unexpected server error.'
  if (/browserType\.launchPersistentContext|Browser logs:|Target page, context or browser has been closed/i.test(message)) {
    message = 'Could not start the LinkedIn browser. Click Reset Cookies, make sure no old LinkedFlow browser window is open, then try Connect LinkedIn again.'
  }
  response.status(500).json({ error: message })
})

app.listen(PORT, () => {
  console.log(`LinkedFlow is running at http://localhost:${PORT}`)
})
