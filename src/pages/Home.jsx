import { useState } from 'react'
import { useBudget } from '../hooks/useBudget'
import {
  getCycle, daysLeft, filterExpensesByCycle, catStats,
  fmt, fmtDate, MONTHS, addExpense, upsertSalaryEntry
} from '../lib/budget'

export default function Home() {
  const { settings, categories, expenses, salaryEntries, refresh } = useBudget()
  const [amount, setAmount] = useState('')
  const [catId, setCatId] = useState(categories[0]?.id ?? '')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [note, setNote] = useState('')
  const [addErr, setAddErr] = useState('')
  const [addOk, setAddOk] = useState('')
  const [saving, setSaving] = useState(false)

  // Salary modal
  const [showSalaryModal, setShowSalaryModal] = useState(false)
  const [salaryAmount, setSalaryAmount] = useState('')
  const [salarySaving, setSalarySaving] = useState(false)

  const { start, end } = getCycle(settings.salary_day)
  const cycleExps = filterExpensesByCycle(expenses, start, end)
  const totalBudget = categories.reduce((s, c) => s + Number(c.budget), 0)
  const totalSpent = cycleExps.reduce((s, e) => s + Number(e.amount), 0)
  const totalRemaining = totalBudget - totalSpent
  const dl = daysLeft(end)

  // Current cycle salary entry
  const cycleStartStr = start.toISOString().slice(0, 10)
  const salaryEntry = salaryEntries.find(s => s.cycle_start === cycleStartStr)
  const salaryAmt = salaryEntry ? Number(salaryEntry.amount) : null
  const freeCash = salaryAmt !== null ? salaryAmt - totalSpent : null

  // Alerts
  const alerts = []
  for (const cat of categories) {
    const s = catStats(cat, cycleExps)
    if (s.over) alerts.push({ type: 'danger', msg: `⚠ חריגה ב-${cat.name} — עברת ב-${fmt(Math.abs(s.remaining))}` })
    else if (s.alert) alerts.push({ type: 'warn', msg: `◉ נשאר רק ${fmt(s.remaining)} ב-${cat.name} (${s.pctLeft.toFixed(0)}%)` })
  }

  async function handleAddExpense() {
    if (!amount || Number(amount) <= 0) { setAddErr('הכנס סכום גדול מ-0'); return }
    if (!catId) { setAddErr('בחר קטגוריה'); return }
    setSaving(true); setAddErr(''); setAddOk('')
    try {
      const cat = categories.find(c => c.id === Number(catId))
      await addExpense({
        amount: Number(amount),
        category_id: Number(catId),
        category_name: cat.name,
        date, note
      })
      await refresh()
      setAmount(''); setNote('')
      setAddOk(`✓ נוספה הוצאה של ${fmt(Number(amount))} — ${cat.name}`)
      setTimeout(() => setAddOk(''), 3000)
    } catch (e) { setAddErr(e.message) }
    setSaving(false)
  }

  async function handleSaveSalary() {
    if (!salaryAmount || Number(salaryAmount) <= 0) return
    setSalarySaving(true)
    await upsertSalaryEntry({ cycle_start: cycleStartStr, amount: Number(salaryAmount) })
    await refresh()
    setSalarySaving(false)
    setShowSalaryModal(false)
    setSalaryAmount('')
  }

  return (
    <div>
      {/* Header */}
      <div style={{
        background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
        padding: '22px 20px 18px'
      }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 4 }}>מחזור נוכחי</div>
        <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--text)', letterSpacing: '-.02em' }}>
          {MONTHS[start.getMonth()]} {start.getFullYear()}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 3 }}>
          {fmtDate(start)} — {fmtDate(end)}
          &nbsp;·&nbsp;
          <span style={{ color: 'var(--gold)', fontWeight: 600 }}>{dl} ימים נותרו</span>
        </div>
      </div>

      <div style={{ padding: '20px 18px 0' }}>

        {/* Salary banner */}
        {salaryAmt === null ? (
          <div className="alert-pill info" style={{ marginBottom: 16, cursor: 'pointer' }} onClick={() => setShowSalaryModal(true)}>
            <span style={{ fontSize: 20 }}>💰</span>
            <div>
              <div style={{ fontWeight: 700 }}>הזן את המשכורת החודשית</div>
              <div style={{ fontSize: 12, opacity: .7 }}>כדי לראות כמה כסף פנוי נשאר לך</div>
            </div>
            <span style={{ marginRight: 'auto', fontSize: 18 }}>←</span>
          </div>
        ) : (
          <div className="card success" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setShowSalaryModal(true)}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 4 }}>כסף פנוי</div>
              <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: freeCash >= 0 ? 'var(--green)' : 'var(--red)' }}>
                {freeCash < 0 ? '−' : ''}{fmt(Math.abs(freeCash))}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 3 }}>משכורת {fmt(salaryAmt)} פחות {fmt(totalSpent)} הוצאות</div>
            </div>
            <div style={{ fontSize: 28, opacity: .4 }}>💰</div>
          </div>
        )}

        {/* Summary */}
        <div className="summary-row">
          <div className="sum-cell">
            <div className="sum-label">תקציב</div>
            <div className="sum-value gold">{fmt(totalBudget)}</div>
          </div>
          <div className="sum-cell">
            <div className="sum-label">הוצאתי</div>
            <div className="sum-value">{fmt(totalSpent)}</div>
          </div>
          <div className="sum-cell">
            <div className="sum-label">נשאר</div>
            <div className={`sum-value ${totalRemaining >= 0 ? 'green' : 'red'}`}>
              {totalRemaining < 0 ? '−' : ''}{fmt(Math.abs(totalRemaining))}
            </div>
          </div>
        </div>

        {/* Alerts */}
        {alerts.map((a, i) => (
          <div key={i} className={`alert-pill ${a.type}`}>{a.msg}</div>
        ))}

        {/* Categories */}
        <div className="section-title">קטגוריות</div>
        {categories.map(cat => {
          const s = catStats(cat, cycleExps)
          const cls = s.over ? 'card danger' : s.alert ? 'card warn' : 'card'
          const bc = s.over ? '#FF5C5C' : s.alert ? '#FF8C42' : s.pct > 60 ? '#D4A843' : '#3DD68C'
          const badge = s.over
            ? <span className="badge badge-danger">חריגה</span>
            : s.alert
              ? <span className="badge badge-warn">התראה</span>
              : s.pct > 60
                ? <span className="badge badge-gold">{s.pctLeft.toFixed(0)}% נשאר</span>
                : <span className="badge badge-ok">{s.pctLeft.toFixed(0)}% נשאר</span>

          return (
            <div key={cat.id} className={cls}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 16, fontWeight: 700 }}>{cat.name}</span>
                {badge}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text2)', fontFamily: 'DM Mono, monospace' }}>
                {fmt(s.spent)} <span style={{ color: 'var(--text3)' }}>מתוך {fmt(s.budget)}</span>
              </div>
              <div className="bar-wrap">
                <div className="bar-inner" style={{ width: `${s.pct}%`, background: bc }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text3)', fontFamily: 'DM Mono, monospace' }}>
                <span>ניצלתי {s.pct.toFixed(1)}%</span>
                <span style={{ color: s.over ? 'var(--red)' : 'inherit' }}>
                  {s.over ? '−' : '+'}{fmt(Math.abs(s.remaining))} {s.over ? 'חריגה' : 'נשאר'}
                </span>
              </div>
            </div>
          )
        })}

        {/* Add expense */}
        <div className="section-title" style={{ marginTop: 28 }}>הוצאה חדשה</div>
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">סכום ₪ *</label>
              <input className="input" type="number" min="0" placeholder="0"
                value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">קטגוריה *</label>
              <select className="input" value={catId} onChange={e => setCatId(e.target.value)}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">תאריך</label>
              <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">הערה</label>
              <input className="input" type="text" placeholder="אופציונלי" value={note} onChange={e => setNote(e.target.value)} />
            </div>
          </div>
          {addErr && <div style={{ color: 'var(--red)', fontSize: 13, marginTop: 10 }}>{addErr}</div>}
          {addOk && <div style={{ color: 'var(--green)', fontSize: 13, marginTop: 10 }}>{addOk}</div>}
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={handleAddExpense} disabled={saving}>
            {saving ? '...' : '＋  הוסף הוצאה'}
          </button>
        </div>

        {/* Recent expenses */}
        {cycleExps.length > 0 && <>
          <div className="section-title" style={{ marginTop: 24 }}>הוצאות מחזור זה</div>
          <div className="card" style={{ padding: '0 20px' }}>
            {[...cycleExps].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 10).map(exp => (
              <div key={exp.id} className="exp-row">
                <div>
                  <div className="exp-name">{exp.category_name}{exp.note ? ` · ${exp.note}` : ''}</div>
                  <div className="exp-meta">{fmtDate(exp.date)}</div>
                </div>
                <div className="exp-amount">{fmt(exp.amount)}</div>
              </div>
            ))}
          </div>
        </>}

        <div style={{ height: 20 }} />
      </div>

      {/* Salary modal */}
      {showSalaryModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)', zIndex: 200,
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center'
        }} onClick={() => setShowSalaryModal(false)}>
          <div style={{
            background: 'var(--bg2)', border: '1px solid var(--border2)',
            borderRadius: '24px 24px 0 0', padding: '28px 24px',
            paddingBottom: 'calc(28px + var(--safe-bottom))',
            width: '100%', maxWidth: 480,
            animation: 'fadeUp .25s ease'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>💰 משכורת החודש</div>
            <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 20 }}>
              הזן את המשכורת שקיבלת במחזור הנוכחי
            </div>
            <label className="input-label">סכום המשכורת ₪</label>
            <input
              className="input" type="number" min="0" placeholder="לדוגמה: 8000"
              value={salaryAmount} onChange={e => setSalaryAmount(e.target.value)}
              autoFocus
            />
            {salaryAmt !== null && (
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>
                משכורת קודמת: {fmt(salaryAmt)}
              </div>
            )}
            <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={handleSaveSalary} disabled={salarySaving}>
              {salarySaving ? '...' : 'שמור'}
            </button>
            <button className="btn" style={{ marginTop: 10 }} onClick={() => setShowSalaryModal(false)}>ביטול</button>
          </div>
        </div>
      )}
    </div>
  )
}
