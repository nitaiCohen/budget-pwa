import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { BudgetProvider, useBudget } from './hooks/useBudget'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import Categories from './pages/Categories'
import History from './pages/History'
import Settings from './pages/Settings'
import Layout from './components/Layout'
import Loader from './components/Loader'
import './index.css'

function useNotificationScheduler() {
  const { settings } = useBudget()
  useEffect(() => {
    if (!settings?.salary_day || Notification?.permission !== 'granted') return
    const salaryDay = settings.salary_day
    const now = new Date()
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), salaryDay, 9, 0, 0)
    const nextFire = thisMonth > now ? thisMonth : new Date(now.getFullYear(), now.getMonth() + 1, salaryDay, 9, 0, 0)
    const ms = nextFire - now
    const t = setTimeout(() => {
      new Notification('💰 Budget — זמן לעדכן משכורת!', {
        body: 'המחזור החדש התחיל — הזן את המשכורת שלך כדי לעקוב אחרי החיסכון',
        icon: '/icon-192.png',
        tag: 'salary-reminder',
        renotify: true
      })
    }, ms)
    return () => clearTimeout(t)
  }, [settings])
}

function AppRoutes() {
  const { user, loading: authLoading } = useAuth()
  const { settings, loading: dataLoading } = useBudget()
  useNotificationScheduler()

  if (authLoading || dataLoading) return <Loader />
  if (!user) return <Login />
  if (!settings?.onboarded) return <Onboarding />

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BudgetProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </BudgetProvider>
    </AuthProvider>
  )
}
