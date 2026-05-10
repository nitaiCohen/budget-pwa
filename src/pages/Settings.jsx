import { useState } from 'react'
import { useBudget } from '../hooks/useBudget'
import { upsertSettings } from '../lib/budget'

export default function Settings() {
  const { settings, refresh, setSettings } = useBudget()
  const [salaryDay, setSalaryDay] = useState(settings?.salary_day ?? 10)
  const [saving, setSaving] = useState(false)
  const [ok, setOk] = useState('')

  // Push notifications
  const [notifStatus, setNotifStatus] = useState(Notification?.permission ?? 'default')

  async function handleSave() {
    setSaving(true)
    await upsertSettings({ salary_day: Number(salaryDay) })
    await refresh()
    setOk('✓ נשמר בהצלחה')
    setTimeout(() => setOk(''), 3000)
    setSaving(false)
  }

  async function requestNotifications() {
    if (!('Notification' in window)) {
      alert('הדפדפן שלך לא תומך בהתראות')
      return
    }
    const perm = await Notification.requestPermission()
    setNotifStatus(perm)
    if (perm === 'granted') {
      new Notification('Budget · התראות הופעלו ✓', {
        body: 'תקבל תזכורת ב-' + salaryDay + ' לכל חודש להזין משכורת',
        icon: '/icon-192.png'
      })
    }
  }

  const notifColor = notifStatus === 'granted' ? 'var(--green)' : notifStatus === 'denied' ? 'var(--red)' : 'var(--gold)'
  const notifLabel = notifStatus === 'granted' ? '✓ התראות פעילות' : notifStatus === 'denied' ? '✕ התראות חסומות — שנה בהגדרות הדפדפן' : 'הפעל התראות'

  return (
    <div>
      <div style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)', padding: '22px 20px 18px' }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 4 }}>מערכת</div>
        <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: '-.02em' }}>הגדרות</div>
      </div>

      <div style={{ padding: '24px 18px' }}>

        {/* Salary day */}
        <div className="section-title">מחזור חודשי</div>
        <div className="card">
          <div className="input-group">
            <label className="input-label">יום המשכורת</label>
            <input className="input" type="number" min="1" max="28"
              value={salaryDay} onChange={e => setSalaryDay(e.target.value)} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 14 }}>
            כל מחזור יתחיל ביום ה-{salaryDay} לחודש
          </div>
          {ok && <div style={{ color: 'var(--green)', fontSize: 13, marginBottom: 10 }}>{ok}</div>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? '...' : 'שמור שינויים'}
          </button>
        </div>

        {/* Notifications */}
        <div className="section-title" style={{ marginTop: 24 }}>התראות</div>
        <div className="card">
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>תזכורת חודשית</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 16, lineHeight: 1.6 }}>
            קבל התראה בתחילת כל מחזור כדי להזין את סכום המשכורת ולעקוב אחרי החיסכון.
          </div>
          <div style={{
            padding: '10px 14px', borderRadius: 10, marginBottom: 14,
            background: notifStatus === 'granted' ? 'var(--green-dim)' : notifStatus === 'denied' ? 'var(--red-dim)' : 'var(--gold-dim)',
            border: `1px solid ${notifColor}30`,
            color: notifColor, fontSize: 13, fontWeight: 600
          }}>
            {notifLabel}
          </div>
          {notifStatus !== 'granted' && notifStatus !== 'denied' && (
            <button className="btn btn-primary" onClick={requestNotifications}>
              🔔 הפעל התראות
            </button>
          )}
          {notifStatus === 'denied' && (
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8, lineHeight: 1.6 }}>
              כדי להפעיל התראות: הגדרות Safari → האתר הזה → התראות → אפשר
            </div>
          )}
        </div>

        {/* Install as app */}
        <div className="section-title" style={{ marginTop: 24 }}>התקנה כאפליקציה</div>
        <div className="card">
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>הוסף למסך הבית</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>
            באייפון:
            <ol style={{ margin: '8px 0 0 0', paddingRight: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li>פתח ב-Safari</li>
              <li>לחץ על כפתור השיתוף  ⎙</li>
              <li>בחר <strong>"הוסף למסך הבית"</strong></li>
              <li>לחץ "הוסף"</li>
            </ol>
          </div>
          <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, background: 'var(--blue-dim)', border: '1px solid rgba(91,141,239,.3)', fontSize: 12, color: 'var(--blue)' }}>
            לאחר ההתקנה האפליקציה תיראה ותרגיש כמו אפליקציה מלאה!
          </div>
        </div>

        {/* About */}
        <div className="section-title" style={{ marginTop: 24 }}>אודות</div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              fontSize: 36,
              background: 'linear-gradient(135deg, var(--gold), var(--gold2))',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>◈</div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800 }}>Budget</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>גרסה 1.0 · מעקב תקציב חכם</div>
            </div>
          </div>
        </div>

        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
