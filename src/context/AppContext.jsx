import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { api } from '../api/client'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [posts, setPosts] = useState([])
  const [logs, setLogs] = useState([])
  const [settings, setSettings] = useState(null)
  const [session, setSession] = useState({ connected: false })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('linkedflow-theme') === 'dark')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('linkedflow-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const refreshAll = useCallback(async () => {
    setLoading(true)
    try {
      const [nextPosts, nextLogs, nextSettings, nextSession] = await Promise.all([
        api.posts(),
        api.logs(),
        api.settings(),
        api.linkedInStatus(),
      ])
      setPosts(nextPosts)
      setLogs(nextLogs)
      setSettings(nextSettings)
      setSession(nextSession)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshAll()
  }, [refreshAll])

  const mutate = useCallback(async (operation, successMessage) => {
    setBusy(true)
    try {
      const result = await operation()
      if (successMessage) toast.success(successMessage)
      await refreshAll()
      return result
    } catch (error) {
      toast.error(error.message)
      throw error
    } finally {
      setBusy(false)
    }
  }, [refreshAll])

  const value = useMemo(() => ({
    posts,
    logs,
    settings,
    session,
    loading,
    busy,
    darkMode,
    setDarkMode,
    refreshAll,
    createPosts: (payload) => mutate(() => api.createPosts(payload), 'Posts saved.'),
    updatePost: (id, payload) => mutate(() => api.updatePost(id, payload), 'Post updated.'),
    deletePost: (id) => mutate(() => api.deletePost(id), 'Post deleted.'),
    retryPost: (id) => mutate(() => api.retryPost(id), 'Retry started.'),
    assignSchedule: (payload) => mutate(() => api.assignSchedule(payload), 'Schedule assigned.'),
    runNow: (postId) => mutate(() => api.runNow(postId), 'Publishing started.'),
    saveSettings: (payload) => mutate(() => api.updateSettings(payload), 'Settings saved.'),
    connectLinkedIn: () => mutate(() => api.connectLinkedIn(), 'LinkedIn session saved.'),
    resetLinkedIn: () => mutate(() => api.resetLinkedIn(), 'LinkedIn session reset.'),
  }), [
    posts,
    logs,
    settings,
    session,
    loading,
    busy,
    darkMode,
    refreshAll,
    mutate,
  ])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppData() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppData must be used inside AppProvider.')
  }
  return context
}
