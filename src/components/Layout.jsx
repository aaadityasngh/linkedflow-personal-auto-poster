import { NavLink } from 'react-router-dom'
import {
  CalendarClock,
  FileText,
  Gauge,
  LayoutDashboard,
  ListChecks,
  Moon,
  Network,
  PlusCircle,
  Settings,
  Sun,
} from 'lucide-react'
import { Button, Badge } from './ui'
import { cn } from '../lib/utils'
import { useAppData } from '../context/AppContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/create', label: 'Create', icon: PlusCircle },
  { to: '/library', label: 'Library', icon: FileText },
  { to: '/scheduler', label: 'Scheduler', icon: CalendarClock },
  { to: '/logs', label: 'Logs', icon: ListChecks },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Layout({ children }) {
  const { darkMode, setDarkMode, session, posts } = useAppData()
  const pending = posts.filter((post) => post.status === 'pending').length

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-slate-900 dark:text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-slate-200 bg-white/92 px-5 py-6 shadow-[18px_0_60px_rgba(15,23,42,0.05)] backdrop-blur xl:block dark:border-slate-800 dark:bg-slate-950/90">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--primary)] text-white shadow-lg shadow-blue-900/10">
            <Network size={25} />
          </div>
          <div>
            <p className="text-lg font-semibold">LinkedFlow</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Personal Auto Poster</p>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between rounded-2xl bg-slate-50 p-3 dark:bg-slate-900">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">LinkedIn</p>
            <Badge tone={session.connected ? 'posted' : 'pending'}>
              {session.connected ? 'Connected' : 'Not connected'}
            </Badge>
          </div>
          <Gauge className="text-[var(--primary)]" size={20} />
        </div>

        <nav className="mt-7 grid gap-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                className={({ isActive }) => cn(
                  'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white',
                  isActive && 'bg-blue-50 text-[var(--primary)] shadow-sm dark:bg-blue-950/50 dark:text-blue-200',
                )}
                key={item.to}
                to={item.to}
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="absolute inset-x-5 bottom-6 grid gap-3">
          <div className="rounded-2xl bg-slate-950 p-4 text-white dark:bg-white dark:text-slate-950">
            <p className="text-sm font-semibold">{pending} pending posts</p>
            <p className="mt-1 text-xs text-slate-300 dark:text-slate-600">Cron checks every minute.</p>
          </div>
          <Button onClick={() => setDarkMode(!darkMode)} variant="secondary">
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            {darkMode ? 'Light mode' : 'Dark mode'}
          </Button>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur xl:hidden dark:border-slate-800 dark:bg-slate-950/90">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Network className="text-[var(--primary)]" />
            <span className="font-semibold">LinkedFlow</span>
          </div>
          <Button onClick={() => setDarkMode(!darkMode)} size="icon" variant="ghost">
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </Button>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                className={({ isActive }) => cn(
                  'flex min-w-fit items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300',
                  isActive && 'bg-blue-50 text-[var(--primary)] dark:bg-blue-950/50 dark:text-blue-200',
                )}
                key={item.to}
                to={item.to}
              >
                <Icon size={16} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
      </header>

      <main className="px-4 py-7 sm:px-6 xl:ml-72 xl:px-10">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  )
}
