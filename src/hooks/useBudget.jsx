import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useAuth } from './useAuth'
import { getSettings, getCategories, getExpenses, getSalaryEntries } from '../lib/budget'

const BudgetContext = createContext(null)

export function BudgetProvider({ children }) {
  const { user } = useAuth()
  const [settings, setSettings] = useState(null)
  const [categories, setCategories] = useState([])
  const [expenses, setExpenses] = useState([])
  const [salaryEntries, setSalaryEntries] = useState([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!user) { setLoading(false); return }
    setLoading(true)
    const [s, c, e, sl] = await Promise.all([
      getSettings(), getCategories(), getExpenses(), getSalaryEntries()
    ])
    setSettings(s)
    setCategories(c)
    setExpenses(e)
    setSalaryEntries(sl)
    setLoading(false)
  }, [user])

  useEffect(() => { refresh() }, [refresh])

  return (
    <BudgetContext.Provider value={{ settings, categories, expenses, salaryEntries, loading, refresh, setSettings }}>
      {children}
    </BudgetContext.Provider>
  )
}

export function useBudget() {
  return useContext(BudgetContext)
}
