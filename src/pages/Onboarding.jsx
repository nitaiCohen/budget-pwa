import { useState } from 'react'
import { useBudget } from '../hooks/useBudget'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'

const DEFAULT_CATS = [
  { name: 'מזון', budget: 1500, alert_pct: 25 },
  { name: 'בילויים', budget: 800, alert_pct: 25 },
  { name: 'תחבורה', budget: 500, alert_pct: 25 },
]

export default function Onboarding() {
  const { refresh } = useBudget()
  const { user } = useAuth()
  const [salaryDay, setSalaryDay] = useState(10)
  const [cats, setCats] = useState(DEFAULT_CATS)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  function updateCat(i, field, val) {
    setCats(prev => prev.map((c, idx) => idx === i ? { ...c, [field]: val } : c))
  }
  function removeCat(i) { setCats(prev => prev.filter((_, idx) => idx !== i)) }
  function addCat() { setCats(prev => [...prev, { name: '', budget: 500, alert_pct: 25 }]) }

  async function submit() {
    const valid = cats.filter(c => c.name.trim() && Number(c.budget) > 0)
    if (!valid.length) { setErr('יש להגדיר לפחות קטגוריה אחת'); return }
    if (!user) { setErr('שגיאה: לא מחובר'); return }
    setSaving(true)
    setErr('')
    try {
      // Save settings
      const { error: settingsErr } = await supabase.from('settings').upsert({
        user_id: user.id,
        salary_day: salaryDay,
        onboarded: true
      }, { onConflict: 'user_id' })
      if (settingsErr) throw settingsErr

      // Save categories
      for (const cat of valid) {
        const { error: catErr } = await supabase.from('categories').insert({
          user_id: user.id,
          name: cat.name.trim(),
          budget: Number(cat.budget),
          alert_pct: Number(cat.alert_pct)
        })
        if (catErr) throw catErr
      }

      await refresh()
    } catch (e) {
      setErr('שגיאה בשמירה: ' + (e.message || JSON.stringify(e)))
      setSaving(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(160deg, var(--bg2) 0%, var(--bg3) 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '56px 28px 44px',
        textAlign: 'center'
      }}>
        <div style={{
          fontSize: 52, display: 'block', marginBottom: 14,
          background: 'linear-gradient(135deg, var(--gold), var(--gold2))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>◈</div>
        <div style={{ fontSize: 36, fontWeight: 900, color: 'var(--text)', marginBottom: 8, letterSpacing: '-.03em' }}>Budget</div>
        <div style={{ fontSize: 15, color: 'var(--text2)' }}>מעקב תקציב חכם — בואו נתחיל</div>
        {user && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8 }}>מחובר כ: {user.email}</div>}
      </div>

      <div style={{ padding: '24px 18px', maxWidth: 480, margin: '0 auto' }}>

        <div className="section-title">שלב 1 — יום המשכורת</div>
        <div className="card">
          <label className="input-label">באיזה יום בחודש מגיעה המשכורת?</label>
          <input className="input" type="number" min="1" max="28"
            value={salaryDay} onChange={e => setSalaryDay(Number(e.target.value))} />
          <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 6 }}>
            מחזור: מה-{salaryDay} לחודש עד ה-{salaryDay - 1} לחודש הבא
          </div>
        </div>

        <div className="section-title" style={{ marginTop: 24 }}>שלב 2 — קטגוריות ראשוניות</div>

        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr 2fr 36px', gap: 8, marginBottom: 6, padding: '0 2px' }}>
          {['שם קטגוריה','תקציב ₪','התראה %',''].map((h,i) => (
            <div key={i} style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', letterSpacing: '.06em', textTransform: 'uppercase' }}>{h}</div>
          ))}
        </div>

        {cats.map((cat, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '3fr 2fr 2fr 36px', gap: 8, marginBottom: 8 }}>
            <input className="input" style={{ padding: '9px 10px', fontSize: 13 }}
              placeholder="שם" value={cat.name}
              onChange={e => updateCat(i, 'name', e.target.value)} />
            <input className="input" style={{ padding: '9px 10px', fontSize: 13 }}
              type="number" min="0" step="100" value={cat.budget}
              onChange={e => updateCat(i, 'budget', e.target.value)} />
            <input className="input" style={{ padding: '9px 10px', fontSize: 13 }}
              type="number" min="5" max="50" step="5" value={cat.alert_pct}
              onChange={e => updateCat(i, 'alert_pct', e.target.value)} />
            <button onClick={() => removeCat(i)} style={{
              background: 'var(--bg4)', border: '1px solid var(--border2)', borderRadius: 8,
              color: 'var(--text3)', cursor: 'pointer', fontSize: 14, display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>✕</button>
          </div>
        ))}

        <button className="btn" onClick={addCat} style={{ marginBottom: 16, fontSize: 13 }}>＋ הוסף קטגוריה</button>

        {err && <div style={{ color: 'var(--red)', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>{err}</div>}

        <button className="btn btn-primary" onClick={submit} disabled={saving || !user}>
          {saving ? '...' : !user ? 'לא מחובר...' : 'התחל לעקוב  ◈'}
        </button>
      </div>
    </div>
  )
}
