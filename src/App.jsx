import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppProvider } from './context/AppContext'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { CreatePosts } from './pages/CreatePosts'
import { Library } from './pages/Library'
import { Scheduler } from './pages/Scheduler'
import { Logs } from './pages/Logs'
import { SettingsPage } from './pages/Settings'
import { Setup } from './pages/Setup'

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route element={<Dashboard />} path="/" />
            <Route element={<Setup />} path="/setup" />
            <Route element={<CreatePosts />} path="/create" />
            <Route element={<Library />} path="/library" />
            <Route element={<Scheduler />} path="/scheduler" />
            <Route element={<Logs />} path="/logs" />
            <Route element={<SettingsPage />} path="/settings" />
          </Routes>
        </Layout>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </AppProvider>
  )
}

export default App
