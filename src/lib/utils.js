import { format, isValid, parseISO } from 'date-fns'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const categories = ['technical', 'career', 'story', 'motivation']
export const statuses = ['pending', 'posting', 'posted', 'failed']

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatDateTime(value, fallback = 'Not scheduled') {
  if (!value) return fallback
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? format(date, 'MMM d, yyyy h:mm a') : fallback
}

export function formatDate(value, fallback = 'Not scheduled') {
  if (!value) return fallback
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? format(date, 'MMM d, yyyy') : fallback
}

export function todayInputValue() {
  return format(new Date(), 'yyyy-MM-dd')
}

export function toDatetimeLocal(value) {
  if (!value) return ''
  const date = parseISO(value)
  if (!isValid(date)) return ''
  return format(date, "yyyy-MM-dd'T'HH:mm")
}

export function fromDatetimeLocal(value) {
  return value ? new Date(value).toISOString() : null
}

export function splitBulkPosts(value) {
  return value
    .split(/\n\s*---+\s*\n/g)
    .map((post) => post.trim())
    .filter(Boolean)
}

export function truncate(value, limit = 180) {
  if (!value || value.length <= limit) return value
  return `${value.slice(0, limit).trim()}...`
}
