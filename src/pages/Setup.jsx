import { Link } from 'react-router-dom'
import { Info, Link2, Settings } from 'lucide-react'
import { Badge, Button, Card, PageHeader } from '../components/ui'
import { useAppData } from '../context/AppContext'

export function Setup() {
  const { session, connectLinkedIn, busy } = useAppData()

  return (
    <>
      <PageHeader eyebrow="Setup" title="Connect the local LinkedIn session">
        Start a visible Chromium window, finish login, then LinkedFlow saves the local browser state.
      </PageHeader>

      <Card className="max-w-3xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Badge tone={session.connected ? 'posted' : 'pending'}>{session.connected ? 'Connected' : 'Not connected'}</Badge>
            <h2 className="mt-4 text-2xl font-semibold text-slate-950 dark:text-white">LinkedIn Login Session</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">The first connection waits while you complete LinkedIn login in the browser window.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button disabled={busy} onClick={connectLinkedIn}>
              <Link2 size={18} />
              {busy ? 'Waiting for login...' : 'Connect LinkedIn'}
            </Button>
            <Button as={Link} to="/settings" variant="secondary">
              <Settings size={18} />
              Settings
            </Button>
          </div>
        </div>
        <div className="mt-6 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
          <Info className="mt-0.5 shrink-0" size={18} />
          <p>Use LinkedIn email/password instead of Continue with Google. Keep the browser open after logging in; LinkedFlow detects the session cookie, saves it locally, then closes the window.</p>
        </div>
      </Card>
    </>
  )
}
