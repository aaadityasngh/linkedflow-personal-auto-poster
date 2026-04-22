import { CalendarClock, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader } from '../components/ui'
import { useAppData } from '../context/AppContext'
import { formatDateTime, todayInputValue, truncate } from '../lib/utils'

export function Scheduler() {
  const { posts, settings, assignSchedule, busy } = useAppData()
  const [startDate, setStartDate] = useState(todayInputValue())
  const [postingTime, setPostingTime] = useState('09:00')
  const pending = posts.filter((post) => post.status === 'pending')

  useEffect(() => {
    if (settings?.posting_time) setPostingTime(settings.posting_time)
  }, [settings])

  async function submit(event) {
    event.preventDefault()
    await assignSchedule({ start_date: startDate, posting_time: postingTime })
  }

  return (
    <>
      <PageHeader eyebrow="Scheduler" title="Assign one post per day">
        The scheduler writes exact publish timestamps to pending posts and cron checks for due work every minute.
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <Card>
          <form className="grid gap-5" onSubmit={submit}>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-[var(--primary)] dark:bg-blue-950">
              <CalendarClock size={23} />
            </div>
            <Field label="Start date">
              <Input min={todayInputValue()} onChange={(event) => setStartDate(event.target.value)} type="date" value={startDate} />
            </Field>
            <Field label="Daily posting time">
              <Input onChange={(event) => setPostingTime(event.target.value)} type="time" value={postingTime} />
            </Field>
            <Button disabled={busy || !pending.length} type="submit">
              <Save size={18} />
              Assign Schedule
            </Button>
          </form>
        </Card>

        <div className="grid gap-4">
          {pending.length ? pending.map((post, index) => (
            <Card className="grid gap-4 md:grid-cols-[80px_1fr_210px]" key={post.id}>
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-950 text-lg font-semibold text-white dark:bg-white dark:text-slate-950">
                {index + 1}
              </div>
              <div>
                <div className="mb-2 flex flex-wrap gap-2">
                  <Badge tone={post.status}>{post.status}</Badge>
                  <Badge tone={post.category}>{post.category}</Badge>
                </div>
                <p className="whitespace-pre-line text-slate-700 dark:text-slate-200">{truncate(post.content, 260)}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">Scheduled</p>
                <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">{formatDateTime(post.scheduled_date)}</p>
              </div>
            </Card>
          )) : (
            <EmptyState title="No pending posts" />
          )}
        </div>
      </div>
    </>
  )
}
