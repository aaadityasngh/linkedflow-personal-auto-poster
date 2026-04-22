import { X } from 'lucide-react'
import { cn } from '../lib/utils'

const buttonVariants = {
  primary: 'bg-[var(--primary)] text-white shadow-sm hover:bg-[var(--primary-strong)]',
  secondary: 'bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700',
  subtle: 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
  danger: 'bg-red-50 text-red-700 ring-1 ring-red-100 hover:bg-red-100 dark:bg-red-950 dark:text-red-200 dark:ring-red-900',
  ghost: 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
}

export function Button({ as: Component = 'button', className, variant = 'primary', size = 'md', ...props }) {
  const buttonProps = Component === 'button' && !props.type ? { type: 'button' } : {}

  return (
    <Component
      className={cn(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 font-medium transition disabled:pointer-events-none disabled:opacity-50',
        size === 'sm' && 'min-h-9 px-3 text-sm',
        size === 'icon' && 'h-10 w-10 px-0',
        buttonVariants[variant],
        className,
      )}
      {...buttonProps}
      {...props}
    />
  )
}

export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
      {...props}
    />
  )
}

export function Badge({ children, tone = 'slate', className }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:ring-amber-900',
    posting: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-950 dark:text-blue-200 dark:ring-blue-900',
    posted: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-900',
    failed: 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-950 dark:text-red-200 dark:ring-red-900',
    technical: 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200 dark:bg-cyan-950 dark:text-cyan-200 dark:ring-cyan-900',
    career: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:ring-indigo-900',
    story: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:ring-rose-900',
    motivation: 'bg-lime-50 text-lime-700 ring-1 ring-lime-200 dark:bg-lime-950 dark:text-lime-200 dark:ring-lime-900',
  }

  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', tones[tone] || tones.slate, className)}>
      {children}
    </span>
  )
}

export function Field({ label, children, className }) {
  return (
    <label className={cn('grid gap-2 text-sm font-medium text-slate-700 dark:text-slate-200', className)}>
      <span>{label}</span>
      {children}
    </label>
  )
}

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        'min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-blue-950',
        className,
      )}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        'min-h-36 resize-y rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-900 outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-blue-950',
        className,
      )}
      {...props}
    />
  )
}

export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        'min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-blue-950',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="grid min-h-56 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/70">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
        {children && <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{children}</p>}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  )
}

export function Modal({ open, title, children, onClose }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-slate-950 dark:text-white">{title}</h2>
          <Button aria-label="Close modal" onClick={onClose} size="icon" variant="ghost">
            <X size={18} />
          </Button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function PageHeader({ eyebrow, title, children, actions }) {
  return (
    <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">{eyebrow}</p>}
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 dark:text-white sm:text-4xl">{title}</h1>
        {children && <p className="mt-2 max-w-3xl text-slate-500 dark:text-slate-400">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  )
}
