import { supabase } from './supabase'

// ── Cycle logic ────────────────────────────────────────────────────────────────
export function getCycle(salaryDay, ref = new Date()) {
  const today = ref
  let start
  if (today.getDate() >= salaryDay) {
    start = new Date(today.getFullYear(), today.getMonth(), salaryDay)
  } else {
    start = new Date(today.getFullYear(), today.getMonth() - 1, salaryDay)
  }
  const nextMonth = new Date(start.getFullYear(), start.getMonth() + 1, salaryDay)
  const end = new Date(nextMonth - 1)
  return { start, end }
}

export function daysLeft(end) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.max(0, Math.ceil((end - today) / (1000 * 60 * 60 * 24)))
}

export function filterExpensesByCycle(expenses, start, end) {
  return expenses.filter(e => {
    const d = new Date(e.date)
    return d >= start && d <= end
  })
}

export function catStats(cat, expenses) {
  const spent = expenses.filter(e => e.category_id === cat.id).reduce((s, e) => s + Number(e.amount), 0)
  const budget = Number(cat.budget)
  const remaining = budget - spent
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0
  const pctLeft = Math.max(100 - pct, 0)
  const alertPct = cat.alert_pct ?? 25
  return { spent, budget, remaining, pct, pctLeft, alert: pctLeft <= alertPct && remaining >= 0, over: remaining < 0 }
}

export function fmt(n) {
  return `₪${Math.abs(n).toLocaleString('he-IL', { maximumFractionDigits: 0 })}`
}

export function fmtDate(d) {
  return new Date(d).toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: '2-digit' })
}

export const MONTHS = ['ינו׳','פבר׳','מרץ','אפר׳','מאי','יוני','יולי','אוג׳','ספט׳','אוק׳','נוב׳','דצמ׳']

// ── Supabase API (scoped per user via RLS) ────────────────────────────────────
export async function getSettings() {
  const { data } = await supabase.from('settings').select('*').single()
  return data
}

export async function upsertSettings(settings) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data } = await supabase.from('settings')
    .upsert({ user_id: user.id, ...settings }, { onConflict: 'user_id' })
    .select().single()
  return data
}

export async function getCategories() {
  const { data } = await supabase.from('categories').select('*').order('created_at')
  return data ?? []
}

export async function addCategory(cat) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data } = await supabase.from('categories').insert({ ...cat, user_id: user.id }).select().single()
  return data
}

export async function updateCategory(id, updates) {
  const { data } = await supabase.from('categories').update(updates).eq('id', id).select().single()
  return data
}

export async function deleteCategory(id) {
  await supabase.from('categories').delete().eq('id', id)
}

export async function getExpenses() {
  const { data } = await supabase.from('expenses').select('*').order('date', { ascending: false })
  return data ?? []
}

export async function addExpense(exp) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data } = await supabase.from('expenses').insert({ ...exp, user_id: user.id }).select().single()
  return data
}

export async function deleteExpense(id) {
  await supabase.from('expenses').delete().eq('id', id)
}

export async function getSalaryEntries() {
  const { data } = await supabase.from('salary_entries').select('*').order('cycle_start', { ascending: false })
  return data ?? []
}

export async function upsertSalaryEntry(entry) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data } = await supabase.from('salary_entries')
    .upsert({ ...entry, user_id: user.id }, { onConflict: 'user_id,cycle_start' })
    .select().single()
  return data
}
