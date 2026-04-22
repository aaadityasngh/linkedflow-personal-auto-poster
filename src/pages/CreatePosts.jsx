import { useMemo, useState } from 'react'
import { WandSparkles, Save, Rows3, PencilLine } from 'lucide-react'
import { Badge, Button, Card, Field, Input, PageHeader, Select, Textarea } from '../components/ui'
import { useAppData } from '../context/AppContext'
import { categories, splitBulkPosts, truncate } from '../lib/utils'
import { cn } from '../lib/utils'

const aiAngles = [
  'a practical lesson learned while building with {topic}',
  'a mistake most people make when approaching {topic}',
  'a short story about improving through {topic}',
  'a career reflection connected to {topic}',
  'a checklist for getting better at {topic}',
  'a myth about {topic} that deserves a rethink',
]

function makeGeneratedPosts(topic, category) {
  return Array.from({ length: 30 }, (_, index) => {
    const angle = aiAngles[index % aiAngles.length].replace('{topic}', topic)
    return {
      category,
      content: [
        `Day ${index + 1}: ${topic}`,
        '',
        `Today I’m thinking about ${angle}.`,
        '',
        'The useful part is not doing more work. It is making the next step clear enough that you can actually take it.',
        '',
        `What is one small ${topic} habit you would keep?`,
      ].join('\n'),
    }
  })
}

export function CreatePosts() {
  const { createPosts, posts, busy } = useAppData()
  const [mode, setMode] = useState('manual')
  const [content, setContent] = useState('')
  const [bulk, setBulk] = useState('')
  const [topic, setTopic] = useState('')
  const [category, setCategory] = useState('technical')
  const [drafts, setDrafts] = useState([])
  const remaining = Math.max(0, 30 - posts.length)

  const bulkCount = useMemo(() => splitBulkPosts(bulk).length, [bulk])

  async function saveManual() {
    await createPosts({ content, category })
    setContent('')
  }

  async function saveBulk() {
    await createPosts({ bulk, category })
    setBulk('')
  }

  async function saveDrafts() {
    await createPosts({ posts: drafts.slice(0, remaining) })
    setDrafts([])
  }

  function generateDrafts() {
    if (!topic.trim()) return
    setDrafts(makeGeneratedPosts(topic.trim(), category))
  }

  return (
    <>
      <PageHeader eyebrow="Create" title="Build the 30-post queue">
        Manual drafts, separator-based bulk import, and local template generation all save into the same library.
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        {[
          { id: 'manual', label: 'Manual', icon: PencilLine },
          { id: 'bulk', label: 'Bulk Import', icon: Rows3 },
          { id: 'ai', label: 'AI Generate', icon: WandSparkles },
        ].map((item) => {
          const Icon = item.icon
          return (
            <button
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition',
                mode === item.id
                  ? 'bg-[var(--primary)] text-white shadow-lg shadow-blue-900/10'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800',
              )}
              key={item.id}
              onClick={() => setMode(item.id)}
            >
              <Icon size={17} />
              {item.label}
            </button>
          )
        })}
        <Badge tone="posted">{remaining} slots open</Badge>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Card>
          <div className="grid gap-5">
            <Field label="Category">
              <Select value={category} onChange={(event) => setCategory(event.target.value)}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>

            {mode === 'manual' && (
              <>
                <Field label="Post content">
                  <Textarea
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Write the LinkedIn post..."
                    value={content}
                  />
                </Field>
                <Button disabled={busy || !content.trim() || remaining < 1} onClick={saveManual}>
                  <Save size={18} />
                  Save Post
                </Button>
              </>
            )}

            {mode === 'bulk' && (
              <>
                <Field label="Bulk posts">
                  <Textarea
                    className="min-h-72"
                    onChange={(event) => setBulk(event.target.value)}
                    placeholder={'Post one\n---\nPost two\n---\nPost three'}
                    value={bulk}
                  />
                </Field>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Badge tone={bulkCount > remaining ? 'failed' : 'pending'}>{bulkCount} detected</Badge>
                  <Button disabled={busy || !bulkCount || bulkCount > remaining} onClick={saveBulk}>
                    <Save size={18} />
                    Save Bulk
                  </Button>
                </div>
              </>
            )}

            {mode === 'ai' && (
              <>
                <Field label="Topic">
                  <Input
                    onChange={(event) => setTopic(event.target.value)}
                    placeholder="Example: software engineering habits"
                    value={topic}
                  />
                </Field>
                <div className="flex flex-wrap gap-3">
                  <Button disabled={!topic.trim()} onClick={generateDrafts}>
                    <WandSparkles size={18} />
                    Generate 30
                  </Button>
                  <Button disabled={busy || !drafts.length || remaining < 1} onClick={saveDrafts} variant="secondary">
                    <Save size={18} />
                    Save Drafts
                  </Button>
                </div>
              </>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Draft preview</h2>
          <div className="mt-5 grid max-h-[620px] gap-3 overflow-auto pr-1">
            {drafts.length ? drafts.slice(0, 30).map((draft, index) => (
              <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-800" key={`${draft.content}-${index}`}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <Badge tone={draft.category}>{draft.category}</Badge>
                  <span className="text-xs text-slate-500">#{index + 1}</span>
                </div>
                <p className="whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">{truncate(draft.content, 190)}</p>
              </div>
            )) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Generated drafts appear here before saving.</p>
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
