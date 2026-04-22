import { useMemo, useState } from 'react'
import { Download, Pencil, Play, RotateCcw, Search, Trash2 } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Textarea } from '../components/ui'
import { useAppData } from '../context/AppContext'
import { categories, formatDateTime, fromDatetimeLocal, statuses, toDatetimeLocal } from '../lib/utils'

export function Library() {
  const { posts, updatePost, deletePost, retryPost, runNow, busy } = useAppData()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [editing, setEditing] = useState(null)

  const filtered = useMemo(() => posts.filter((post) => {
    const matchesStatus = status === 'all' || post.status === status
    const matchesQuery = post.content.toLowerCase().includes(query.toLowerCase())
    return matchesStatus && matchesQuery
  }), [posts, query, status])

  function exportJson() {
    const blob = new Blob([JSON.stringify(posts, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'linkedflow-posts.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  async function saveEdit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    await updatePost(editing.id, {
      content: form.get('content'),
      category: form.get('category'),
      status: form.get('status'),
      scheduled_date: fromDatetimeLocal(form.get('scheduled_date')),
    })
    setEditing(null)
  }

  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="Posts and status"
        actions={<Button disabled={!posts.length} onClick={exportJson} variant="secondary"><Download size={18} />Export JSON</Button>}
      >
        Edit drafts, retry failed posts, and run a selected post immediately.
      </PageHeader>

      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <Input className="pl-10" onChange={(event) => setQuery(event.target.value)} placeholder="Search posts" value={query} />
        </div>
        <Select onChange={(event) => setStatus(event.target.value)} value={status}>
          <option value="all">All statuses</option>
          {statuses.map((item) => <option key={item}>{item}</option>)}
        </Select>
      </div>

      {filtered.length ? (
        <div className="grid gap-4">
          {filtered.map((post) => (
            <Card key={post.id}>
              <div className="grid gap-5 lg:grid-cols-[1fr_220px]">
                <div>
                  <div className="mb-3 flex flex-wrap gap-2">
                    <Badge tone={post.status}>{post.status}</Badge>
                    <Badge tone={post.category}>{post.category}</Badge>
                  </div>
                  <p className="whitespace-pre-line text-slate-700 dark:text-slate-200">{post.content}</p>
                </div>
                <div className="flex flex-col justify-between gap-4">
                  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">Scheduled</p>
                    <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">{formatDateTime(post.scheduled_date)}</p>
                    {post.posted_at && <p className="mt-3 text-xs text-slate-500">Posted {formatDateTime(post.posted_at)}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => setEditing(post)} size="sm" variant="secondary"><Pencil size={16} />Edit</Button>
                    {post.status === 'failed' && <Button disabled={busy} onClick={() => retryPost(post.id)} size="sm" variant="secondary"><RotateCcw size={16} />Retry</Button>}
                    {post.status !== 'posted' && <Button disabled={busy} onClick={() => runNow(post.id)} size="sm" variant="secondary"><Play size={16} />Post</Button>}
                    <Button disabled={busy} onClick={() => deletePost(post.id)} size="sm" variant="danger"><Trash2 size={16} />Delete</Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="No posts found" />
      )}

      <Modal onClose={() => setEditing(null)} open={Boolean(editing)} title="Edit post">
        {editing && (
          <form className="grid gap-4" onSubmit={saveEdit}>
            <Field label="Content">
              <Textarea defaultValue={editing.content} name="content" />
            </Field>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Category">
                <Select defaultValue={editing.category} name="category">
                  {categories.map((item) => <option key={item}>{item}</option>)}
                </Select>
              </Field>
              <Field label="Status">
                <Select defaultValue={editing.status} name="status">
                  {statuses.map((item) => <option key={item}>{item}</option>)}
                </Select>
              </Field>
              <Field label="Scheduled">
                <Input defaultValue={toDatetimeLocal(editing.scheduled_date)} name="scheduled_date" type="datetime-local" />
              </Field>
            </div>
            <div className="flex justify-end gap-3">
              <Button onClick={() => setEditing(null)} type="button" variant="secondary">Cancel</Button>
              <Button disabled={busy} type="submit">Save Changes</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
