import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarDays, CheckCircle2, Clock3, Play, Plus, WifiOff } from 'lucide-react'
import { Badge, Button, Card, EmptyState, PageHeader } from '../components/ui'
import { useAppData } from '../context/AppContext'
import { formatDateTime, truncate } from '../lib/utils'

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Card className="min-h-32">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-3 text-4xl font-semibold text-slate-950 dark:text-white">{value}</p>
          </div>
          <div className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}>
            <Icon size={21} />
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

export function Dashboard() {
  const { posts, logs, session, busy, runNow } = useAppData()
  const pending = posts.filter((post) => post.status === 'pending').length
  const posted = posts.filter((post) => post.status === 'posted').length
  const failed = posts.filter((post) => post.status === 'failed').length
  const next = posts.find((post) => post.status === 'pending' && post.scheduled_date)
  const recent = logs.slice(0, 5)

  return (
    <>
      <PageHeader
        eyebrow="Local automation"
        title="Today’s publishing queue"
        actions={(
          <>
            <Button as={Link} to="/create">
              <Plus size={18} />
              Create Posts
            </Button>
            <Button disabled={busy || !posts.length} onClick={() => runNow()} variant="secondary">
              <Play size={18} />
              Post Now
            </Button>
          </>
        )}
      >
        Save drafts, schedule one per day, and keep the browser session local to this machine.
      </PageHeader>

      {!session.connected && (
        <Card className="mb-6 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <WifiOff className="mt-1 text-amber-700 dark:text-amber-200" size={22} />
              <div>
                <p className="font-semibold text-amber-950 dark:text-amber-100">LinkedIn session needed</p>
                <p className="mt-1 text-sm text-amber-800 dark:text-amber-200">Connect once before scheduled publishing can run.</p>
              </div>
            </div>
            <Button as={Link} to="/settings" variant="secondary">Open Settings</Button>
          </div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarDays} label="Total posts" tone="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200" value={posts.length} />
        <StatCard icon={Clock3} label="Pending" tone="bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-200" value={pending} />
        <StatCard icon={CheckCircle2} label="Posted" tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200" value={posted} />
        <StatCard icon={WifiOff} label="Failed" tone="bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200" value={failed} />
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Next scheduled</h2>
            {next && <Badge tone={next.status}>{next.status}</Badge>}
          </div>
          {next ? (
            <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_220px]">
              <p className="whitespace-pre-line text-slate-700 dark:text-slate-200">{truncate(next.content, 420)}</p>
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
                <p className="text-sm text-slate-500 dark:text-slate-400">Publish time</p>
                <p className="mt-2 font-semibold text-slate-950 dark:text-white">{formatDateTime(next.scheduled_date)}</p>
                <Badge className="mt-4" tone={next.category}>{next.category}</Badge>
              </div>
            </div>
          ) : (
            <EmptyState title="No scheduled post">
              Create posts and assign a daily schedule to start the queue.
            </EmptyState>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Recent activity</h2>
          <div className="mt-5 grid gap-3">
            {recent.length ? recent.map((log) => (
              <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-800" key={log.id}>
                <div className="flex items-center justify-between gap-3">
                  <Badge tone={log.result}>{log.result}</Badge>
                  <span className="text-xs text-slate-500">{formatDateTime(log.created_at)}</span>
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{log.message}</p>
              </div>
            )) : (
              <EmptyState title="No activity yet" />
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
