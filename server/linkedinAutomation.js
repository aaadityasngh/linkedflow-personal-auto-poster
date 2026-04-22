import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { COOKIES_PATH, PROFILE_DIR, ensureStorage } from './paths.js'

const LOGIN_TIMEOUT_MS = 300000
const SYSTEM_BROWSER_CANDIDATES = [
  process.env.LINKEDFLOW_CHROME_PATH,
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean)

function findSystemBrowser() {
  if (process.env.LINKEDFLOW_USE_SYSTEM_CHROME !== '1') return null
  return SYSTEM_BROWSER_CANDIDATES.find((candidate) => existsSync(candidate)) || null
}

function delayFor(settings) {
  const min = Number(settings.min_delay || 2000)
  const max = Number(settings.max_delay || 5000)
  const safeMin = Math.max(500, Math.min(min, max))
  const safeMax = Math.max(safeMin, max)
  return Math.floor(safeMin + Math.random() * (safeMax - safeMin + 1))
}

async function sleep(page, settings) {
  await page.waitForTimeout(delayFor(settings))
}

async function fileExists(path) {
  try {
    await fs.access(path)
    return true
  } catch {
    return false
  }
}

async function readSavedCookies() {
  if (!(await fileExists(COOKIES_PATH))) return []

  try {
    const raw = await fs.readFile(COOKIES_PATH, 'utf8')
    const state = JSON.parse(raw)
    return Array.isArray(state) ? state : state.cookies || []
  } catch {
    return []
  }
}

async function loadSavedCookies(context) {
  const cookies = await readSavedCookies()

  if (cookies?.length) {
    await context.addCookies(cookies)
  }
}

async function saveCookies(context) {
  await context.storageState({ path: COOKIES_PATH })
}

async function launchContext(settings, { forceVisible = false } = {}) {
  ensureStorage()
  const systemBrowser = findSystemBrowser()
  const launchOptions = {
    headless: forceVisible ? false : Boolean(settings.headless),
    viewport: { width: 1366, height: 900 },
    locale: 'en-US',
  }
  let context

  if (systemBrowser) {
    try {
      context = await chromium.launchPersistentContext(PROFILE_DIR, {
        ...launchOptions,
        executablePath: systemBrowser,
      })
    } catch (error) {
      console.warn(`Installed Chrome failed to launch, falling back to bundled Chromium: ${error.name}`)
    }
  }

  if (!context) {
    try {
      context = await chromium.launchPersistentContext(PROFILE_DIR, launchOptions)
    } catch {
      throw new Error('Could not start the LinkedIn browser. Run `npx playwright install chromium`, then click Reset Cookies and try Connect LinkedIn again.')
    }
  }

  await loadSavedCookies(context)
  return context
}

async function hasAuthCookie(context) {
  try {
    const cookies = await context.cookies('https://www.linkedin.com')
    return cookies.some((cookie) => cookie.name === 'li_at')
  } catch {
    return false
  }
}

async function waitForLinkedInLogin(context, page) {
  const deadline = Date.now() + LOGIN_TIMEOUT_MS

  while (Date.now() < deadline) {
    if (page.isClosed()) {
      throw new Error('The LinkedIn browser window was closed before login finished. Click Connect LinkedIn again and keep the browser open until LinkedFlow says connected.')
    }

    if (await hasAuthCookie(context)) {
      await saveCookies(context)
      return true
    }

    if (/linkedin\.com\/(feed|in)\//i.test(page.url())) {
      await saveCookies(context)
      return true
    }

    await new Promise((resolve) => setTimeout(resolve, 2000))
  }

  throw new Error('LinkedIn login timed out after 5 minutes. Click Connect LinkedIn again when you are ready to finish the browser login.')
}

async function firstReady(locatorFactories, timeout = 30000) {
  const startedAt = Date.now()
  let lastError

  while (Date.now() - startedAt < timeout) {
    for (const factory of locatorFactories) {
      const locator = factory()
      try {
        if ((await locator.count()) > 0 && (await locator.first().isVisible())) {
          return locator.first()
        }
      } catch (error) {
        lastError = error
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }

  throw lastError || new Error('Could not find the expected LinkedIn control.')
}

async function waitForEnabled(locator, timeout = 30000) {
  const startedAt = Date.now()
  while (Date.now() - startedAt < timeout) {
    if (await locator.isEnabled().catch(() => false)) {
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error('LinkedIn publish button did not become available.')
}

export async function getLinkedInSessionStatus() {
  const cookies = await readSavedCookies()

  return {
    connected: cookies.some((cookie) => cookie.name === 'li_at' && /linkedin\.com$/.test(cookie.domain || '')),
    cookiesPath: COOKIES_PATH,
    profilePath: PROFILE_DIR,
  }
}

export async function connectLinkedIn(settings) {
  const context = await launchContext(settings, { forceVisible: true })
  const page = context.pages()[0] || (await context.newPage())

  try {
    await page.goto('https://www.linkedin.com/login', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    })
    await waitForLinkedInLogin(context, page)
    return getLinkedInSessionStatus()
  } finally {
    await context.close()
  }
}

export async function resetLinkedInSession() {
  await fs.rm(COOKIES_PATH, { force: true })
  await fs.rm(PROFILE_DIR, { recursive: true, force: true })
  ensureStorage()
  return getLinkedInSessionStatus()
}

export async function publishToLinkedIn(content, settings) {
  const context = await launchContext(settings)
  const page = context.pages()[0] || (await context.newPage())

  try {
    await page.goto('https://www.linkedin.com/feed/', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    })

    if (!(await hasAuthCookie(context))) {
      throw new Error('LinkedIn session is missing or expired. Reconnect LinkedIn from Settings.')
    }

    await sleep(page, settings)

    const openComposer = await firstReady([
      () => page.getByRole('button', { name: /start a post|create a post/i }),
      () => page.getByText(/start a post/i),
    ])
    await openComposer.click()

    await sleep(page, settings)

    const editor = await firstReady([
      () => page.getByRole('textbox', { name: /text editor|what do you want to talk about|create a post/i }),
      () => page.getByRole('textbox'),
      () => page.locator('[contenteditable="true"]'),
    ])

    await editor.click()
    await page.keyboard.insertText(content)

    await sleep(page, settings)

    const publishButton = await firstReady([
      () => page.getByRole('button', { name: /^post$/i }),
      () => page.getByRole('button', { name: /publish|post/i }),
    ])
    await waitForEnabled(publishButton)
    await publishButton.click()
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
    await saveCookies(context)

    return { ok: true }
  } finally {
    await context.close()
  }
}
