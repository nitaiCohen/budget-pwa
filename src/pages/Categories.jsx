import { useState } from 'react'
import { useBudget } from '../hooks/useBudget'
import { addCategory, updateCategory, deleteCategory, catStats, filterExpensesByCycle, getCycle, fmt } from '../lib/budget'

export default function Categories() {
  const { categories, expenses, settings, refresh } = useBudget()
  const { start, end } = getCycle(settings.salary_day)
  const cycleExps = filterExpensesByCycle(expenses, start, end)

  const [editing, setEditing] = useState(null) // {id, name, budget, alert_pct}
  const [adding, setAdding] = useState(false)
  const [newCat, setNewCat] = useState({ name: '', budget: 500, alert_pct: 25 })
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  async function handleSaveEdit() {
    if (!editing.name.trim()) return
    setSaving(true)
    await updateCategory(editing.id, {
      name: editing.name.trim(),
      budget: Number(editing.budget),
      alert_pct: Number(editing.alert_pct)
    })
    await refresh()
    setEditing(null)
    setSaving(false)
  }

  async function handleAdd() {
    if (!newCat.name.trim() || Number(newCat.budget) <= 0) return
    setSaving(true)
    await addCategory({ name: newCat.name.trim(), budget: Number(newCat.budget), alert_pct: Number(newCat.alert_pct) })
    await refresh()
    setNewCat({ name: '', budget: 500, alert_pct: 25 })
    setAdding(false)
    setSaving(false)
  }

  async function handleDelete(id) {
    await deleteCategory(id)
    await refresh()
    setDeleteConfirm(null)
  }

  return (
    <div>
      <div style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)', padding: '22px 20px 18px' }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 4 }}>ניהול</div>
        <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: '-.02em' }}>קטגוריות</div>
      </div>

      <div style={{ padding: '20px 18px' }}>

        {categories.map(cat => {
          const s = catStats(cat, cycleExps)
          const isEditing = editing?.id === cat.id

          return (
            <div key={cat.id} className={`card ${s.over ? 'danger' : s.alert ? 'warn' : ''}`} style={{ marginBottom: 12 }}>
              {isEditing ? (
                <>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', marginBottom: 12, letterSpacing: '.06em' }}>עריכה</div>
                  <div className="input-group">
                    <label className="input-label">שם קטגוריה</label>
                    <input className="input" value={editing.name} onChange={e => setEditing(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="input-group" style={{ marginBottom: 0 }}>
                      <label className="input-label">תקציב ₪</label>
                      <input className="input" type="number" min="0" step="100"
                        value={editing.budget} onChange={e => setEditing(p => ({ ...p, budget: e.target.value }))} />
                    </div>
                    <div className="input-group" style={{ marginBottom: 0 }}>
                      <label className="input-label">התראה כש-% נשאר</label>
                      <input className="input" type="number" min="5" max="50" step="5"
                        value={editing.alert_pct} onChange={e => setEditing(p => ({ ...p, alert_pct: e.target.value }))} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <button className="btn btn-primary" style={{ fontSize: 13 }} onClick={handleSaveEdit} disabled={saving}>
                      {saving ? '...' : '✓ שמור'}
                    </button>
                    <button className="btn" style={{ fontSize: 13 }} onClick={() => setEditing(null)}>ביטול</button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 800 }}>{cat.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 3, fontFamily: 'DM Mono, monospace' }}>
                        תקציב {fmt(cat.budget)} · התראה ב-{cat.alert_pct}% נשאר
                      </div>
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: s.over ? 'var(--red)' : 'var(--gold)' }}>
                        {fmt(s.spent)}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>הוצאתי</div>
                    </div>
                  </div>

                  <div className="bar-wrap" style={{ margin: '12px 0 6px' }}>
                    <div className="bar-inner" style={{
                      width: `${s.pct}%`,
                      background: s.over ? 'var(--red)' : s.alert ? 'var(--orange)' : 'var(--green)'
                    }} />
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <button className="btn" style={{ fontSize: 12, padding: '8px 12px' }}
                      onClick={() => setEditing({ id: cat.id, name: cat.name, budget: cat.budget, alert_pct: cat.alert_pct })}>
                      ✎ ערוך
                    </button>
                    {deleteConfirm === cat.id ? (
                      <>
                        <button className="btn btn-danger" style={{ fontSize: 12, padding: '8px 12px' }}
                          onClick={() => handleDelete(cat.id)}>מחק סופית</button>
                        <button className="btn" style={{ fontSize: 12, padding: '8px 12px' }}
                          onClick={() => setDeleteConfirm(null)}>ביטול</button>
                      </>
                    ) : (
                      <button className="btn btn-danger" style={{ fontSize: 12, padding: '8px 12px' }}
                        onClick={() => setDeleteConfirm(cat.id)}>✕ מחק</button>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}

        {/* Add new */}
        {adding ? (
          <div className="card" style={{ border: '1px solid var(--gold-dim)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', marginBottom: 12, letterSpacing: '.06em' }}>קטגוריה חדשה</div>
            <div className="input-group">
              <label className="input-label">שם</label>
              <input className="input" placeholder="לדוגמה: בגדים" value={newCat.name}
                onChange={e => setNewCat(p => ({ ...p, name: e.target.value }))} autoFocus />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">תקציב ₪</label>
                <input className="input" type="number" min="0" step="100" value={newCat.budget}
                  onChange={e => setNewCat(p => ({ ...p, budget: e.target.value }))} />
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">התראה כש-% נשאר</label>
                <input className="input" type="number" min="5" max="50" step="5" value={newCat.alert_pct}
                  onChange={e => setNewCat(p => ({ ...p, alert_pct: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button className="btn btn-primary" style={{ fontSize: 13 }} onClick={handleAdd} disabled={saving}>
                {saving ? '...' : '＋ הוסף'}
              </button>
              <button className="btn" style={{ fontSize: 13 }} onClick={() => setAdding(false)}>ביטול</button>
            </div>
          </div>
        ) : (
          <button className="btn" style={{ marginTop: 4 }} onClick={() => setAdding(true)}>
            ＋ קטגוריה חדשה
          </button>
        )}

        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
