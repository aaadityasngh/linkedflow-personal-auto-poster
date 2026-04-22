import { useEffect, useState } from 'react'
import { Info, Link2, RefreshCcw, Save, ShieldCheck } from 'lucide-react'
import { Badge, Button, Card, Field, Input, PageHeader } from '../components/ui'
import { useAppData } from '../context/AppContext'

export function SettingsPage() {
  const {
    settings,
    session,
    darkMode,
    setDarkMode,
    saveSettings,
    connectLinkedIn,
    resetLinkedIn,
    busy,
  } = useAppData()
  const [visibleBrowser, setVisibleBrowser] = useState(true)
  const [minDelay, setMinDelay] = useState(2000)
  const [maxDelay, setMaxDelay] = useState(5000)
  const [postingTime, setPostingTime] = useState('09:00')

  useEffect(() => {
    if (!settings) return
    setVisibleBrowser(!settings.headless)
    setMinDelay(settings.min_delay)
    setMaxDelay(settings.max_delay)
    setPostingTime(settings.posting_time)
  }, [settings])

  async function submit(event) {
    event.preventDefault()
    await saveSettings({
      headless: !visibleBrowser,
      min_delay: Number(minDelay),
      max_delay: Number(maxDelay),
      posting_time: postingTime,
    })
  }

  return (
    <>
      <PageHeader eyebrow="Settings" title="Local browser and timing" />

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">LinkedIn session</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Cookies and browser profile stay inside the local storage folder.</p>
            </div>
            <Badge tone={session.connected ? 'posted' : 'pending'}>{session.connected ? 'Connected' : 'Not connected'}</Badge>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button disabled={busy} onClick={connectLinkedIn}>
              <Link2 size={18} />
              {busy ? 'Waiting for login...' : 'Connect LinkedIn'}
            </Button>
            <Button disabled={busy} onClick={resetLinkedIn} variant="danger">
              <RefreshCcw size={18} />
              Reset Cookies
            </Button>
          </div>
          <div className="mt-5 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
            <Info className="mt-0.5 shrink-0" size={18} />
            <p>After clicking Connect, use LinkedIn email/password in the browser window and leave it open. Google sign-in is often blocked in automation browsers. LinkedFlow closes the browser after saving the session.</p>
          </div>
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
            <p className="font-medium text-slate-950 dark:text-white">Storage</p>
            <p className="mt-1 break-all">{session.cookiesPath || 'storage/cookies.json'}</p>
          </div>
        </Card>

        <Card>
          <form className="grid gap-5" onSubmit={submit}>
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200">
                <ShieldCheck size={22} />
              </div>
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Automation controls</h2>
            </div>

            <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
              <span>
                <span className="block font-medium text-slate-900 dark:text-white">Visible browser</span>
                <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">Opens Chromium on screen while publishing.</span>
              </span>
              <input
                checked={visibleBrowser}
                className="h-5 w-5 accent-[var(--primary)]"
                onChange={(event) => setVisibleBrowser(event.target.checked)}
                type="checkbox"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
              <span>
                <span className="block font-medium text-slate-900 dark:text-white">Dark mode</span>
                <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">Switches the local dashboard theme.</span>
              </span>
              <input
                checked={darkMode}
                className="h-5 w-5 accent-[var(--primary)]"
                onChange={(event) => setDarkMode(event.target.checked)}
                type="checkbox"
              />
            </label>

            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Posting time">
                <Input onChange={(event) => setPostingTime(event.target.value)} type="time" value={postingTime} />
              </Field>
              <Field label="Min delay ms">
                <Input min="500" onChange={(event) => setMinDelay(event.target.value)} step="250" type="number" value={minDelay} />
              </Field>
              <Field label="Max delay ms">
                <Input min="500" onChange={(event) => setMaxDelay(event.target.value)} step="250" type="number" value={maxDelay} />
              </Field>
            </div>

            <Button disabled={busy} type="submit">
              <Save size={18} />
              Save Settings
            </Button>
          </form>
        </Card>
      </div>
    </>
  )
}
