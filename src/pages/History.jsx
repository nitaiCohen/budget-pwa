import { useBudget } from '../hooks/useBudget'
import { getCycle, filterExpensesByCycle, fmt, fmtDate, MONTHS, deleteExpense } from '../lib/budget'
import { useState } from 'react'

function buildCycles(expenses, salaryDay, salaryEntries) {
  if (!expenses.length) return []
  const sorted = [...expenses].sort((a, b) => a.date.localeCompare(b.date))
  const first = new Date(sorted[0].date)
  const cycles = []
  let cur = new Date(first.getFullYear(), first.getMonth(), salaryDay)
  if (cur > first) cur = new Date(cur.getFullYear(), cur.getMonth() - 1, salaryDay)
  const today = new Date()
  for (let i = 0; i < 24; i++) {
    const s = new Date(cur)
    const e = new Date(cur.getFullYear(), cur.getMonth() + 1, salaryDay - 1)
    const cycleExps = filterExpensesByCycle(expenses, s, e)
    const entry = salaryEntries?.find(sl => sl.cycle_start === s.toISOString().slice(0, 10))
    cycles.push({ start: s, end: e, expenses: cycleExps, salaryEntry: entry })
    cur = new Date(cur.getFullYear(), cur.getMonth() + 1, salaryDay)
    if (cur > today) break
  }
  return cycles.reverse()
}

export default function History() {
  const { expenses, settings, categories, salaryEntries, refresh } = useBudget()
  const { start: curStart } = getCycle(settings.salary_day)
  const [expanded, setExpanded] = useState(null)
  const [deleteConf, setDeleteConf] = useState(null)

  const cycles = buildCycles(expenses, settings.salary_day, salaryEntries)
  const pastCycles = cycles.filter(c => c.start.getTime() !== curStart.getTime())

  if (!pastCycles.length) return (
    <div>
      <div style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)', padding: '22px 20px 18px' }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 4 }}>ארכיון</div>
        <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: '-.02em' }}>היסטוריה</div>
      </div>
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>◉</div>
        <div>עוד אין מחזורים קודמים</div>
      </div>
    </div>
  )

  async function handleDelete(id) {
    await deleteExpense(id)
    await refresh()
    setDeleteConf(null)
  }

  return (
    <div>
      <div style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)', padding: '22px 20px 18px' }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 4 }}>ארכיון</div>
        <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: '-.02em' }}>היסטוריה</div>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4 }}>{pastCycles.length} מחזורים קודמים</div>
      </div>

      <div style={{ padding: '20px 18px' }}>
        {pastCycles.map((cycle, i) => {
          const totalBudget = categories.reduce((s, c) => s + Number(c.budget), 0)
          const totalSpent = cycle.expenses.reduce((s, e) => s + Number(e.amount), 0)
          const remaining = totalBudget - totalSpent
          const pct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0
          const isOpen = expanded === i
          const salaryAmt = cycle.salaryEntry ? Number(cycle.salaryEntry.amount) : null
          const freeCash = salaryAmt !== null ? salaryAmt - totalSpent : null
          const label = `${MONTHS[cycle.start.getMonth()]} ${cycle.start.getFullYear()}`

          return (
            <div key={i} className="card" style={{ marginBottom: 12 }}>
              <div style={{ cursor: 'pointer' }} onClick={() => setExpanded(isOpen ? null : i)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 800 }}>{label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
                      {fmtDate(cycle.start)} — {fmtDate(cycle.end)} · {cycle.expenses.length} הוצאות
                    </div>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div className="mono" style={{ fontSize: 17, fontWeight: 700, color: remaining >= 0 ? 'var(--green)' : 'var(--red)' }}>
                      {remaining < 0 ? '−' : '+'}{fmt(Math.abs(remaining))}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{remaining >= 0 ? 'נשאר' : 'חריגה'}</div>
                  </div>
                </div>

                <div className="bar-wrap" style={{ margin: '10px 0 6px' }}>
                  <div className="bar-inner" style={{
                    width: `${pct}%`,
                    background: remaining < 0 ? 'var(--red)' : pct > 75 ? 'var(--orange)' : 'var(--green)'
                  }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text3)', fontFamily: 'DM Mono, monospace' }}>
                  <span>הוצאות: {fmt(totalSpent)} / {fmt(totalBudget)}</span>
                  {freeCash !== null && (
                    <span style={{ color: freeCash >= 0 ? 'var(--green)' : 'var(--red)' }}>
                      חיסכון: {freeCash < 0 ? '−' : ''}{fmt(Math.abs(freeCash))}
                    </span>
                  )}
                </div>
              </div>

              {/* Expanded */}
              {isOpen && cycle.expenses.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border)', marginTop: 14, paddingTop: 14 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 10 }}>הוצאות</div>
                  {[...cycle.expenses].sort((a, b) => b.date.localeCompare(a.date)).map(exp => (
                    <div key={exp.id} className="exp-row">
                      <div>
                        <div className="exp-name">{exp.category_name}{exp.note ? ` · ${exp.note}` : ''}</div>
                        <div className="exp-meta">{fmtDate(exp.date)}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="exp-amount">{fmt(exp.amount)}</div>
                        {deleteConf === exp.id ? (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button onClick={() => handleDelete(exp.id)} style={{
                              background: 'var(--red-dim)', border: '1px solid var(--red)', color: 'var(--red)',
                              borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer'
                            }}>מחק</button>
                            <button onClick={() => setDeleteConf(null)} style={{
                              background: 'var(--bg4)', border: '1px solid var(--border)', color: 'var(--text2)',
                              borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer'
                            }}>ביטול</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConf(exp.id)} style={{
                            background: 'none', border: 'none', color: 'var(--text3)',
                            cursor: 'pointer', fontSize: 16, padding: '0 4px'
                          }}>✕</button>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Per-category breakdown */}
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', letterSpacing: '.08em', textTransform: 'uppercase', marginTop: 16, marginBottom: 10 }}>לפי קטגוריה</div>
                  {categories.map(cat => {
                    const spent = cycle.expenses.filter(e => e.category_id === cat.id).reduce((s, e) => s + Number(e.amount), 0)
                    if (!spent) return null
                    const pctSpent = Number(cat.budget) > 0 ? Math.min((spent / Number(cat.budget)) * 100, 100) : 0
                    return (
                      <div key={cat.id} style={{ marginBottom: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                          <span style={{ fontWeight: 600 }}>{cat.name}</span>
                          <span className="mono" style={{ color: 'var(--gold)' }}>{fmt(spent)}</span>
                        </div>
                        <div className="bar-wrap" style={{ margin: 0 }}>
                          <div className="bar-inner" style={{
                            width: `${pctSpent}%`,
                            background: pctSpent >= 100 ? 'var(--red)' : pctSpent > 75 ? 'var(--orange)' : 'var(--green)'
                          }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
