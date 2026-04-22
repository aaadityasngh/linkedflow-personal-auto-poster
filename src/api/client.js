async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  if (response.status === 204) return null

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.')
  }

  return data
}

export const api = {
  health: () => request('/api/health'),
  posts: () => request('/api/posts'),
  createPosts: (payload) => request('/api/posts', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  updatePost: (id, payload) => request(`/api/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),
  deletePost: (id) => request(`/api/posts/${id}`, { method: 'DELETE' }),
  retryPost: (id) => request(`/api/posts/${id}/retry`, { method: 'POST' }),
  assignSchedule: (payload) => request('/api/scheduler/assign', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  runNow: (postId) => request('/api/scheduler/run', {
    method: 'POST',
    body: JSON.stringify(postId ? { postId } : {}),
  }),
  logs: () => request('/api/logs'),
  settings: () => request('/api/settings'),
  updateSettings: (payload) => request('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),
  linkedInStatus: () => request('/api/linkedin/status'),
  connectLinkedIn: () => request('/api/linkedin/connect', { method: 'POST' }),
  resetLinkedIn: () => request('/api/linkedin/reset', { method: 'POST' }),
}
