import { Badge, Card, EmptyState, PageHeader } from '../components/ui'
import { useAppData } from '../context/AppContext'
import { formatDateTime } from '../lib/utils'

export function Logs() {
  const { logs } = useAppData()

  return (
    <>
      <PageHeader eyebrow="Logs" title="Activity history">
        Scheduled, posted, failed, and manual automation events are stored locally.
      </PageHeader>

      <Card className="overflow-hidden p-0">
        {logs.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-[0.16em] text-slate-500 dark:bg-slate-950">
                <tr>
                  <th className="px-5 py-4">Timestamp</th>
                  <th className="px-5 py-4">Post ID</th>
                  <th className="px-5 py-4">Result</th>
                  <th className="px-5 py-4">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-4 text-slate-500">{formatDateTime(log.created_at)}</td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-600 dark:text-slate-300">{log.post_id || 'system'}</td>
                    <td className="px-5 py-4"><Badge tone={log.result}>{log.result}</Badge></td>
                    <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5">
            <EmptyState title="No logs yet" />
          </div>
        )}
      </Card>
    </>
  )
}
