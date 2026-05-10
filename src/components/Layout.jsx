import { useLocation, useNavigate } from 'react-router-dom'

const tabs = [
  { path: '/',           icon: '◈', label: 'ראשי' },
  { path: '/categories', icon: '◇', label: 'קטגוריות' },
  { path: '/history',    icon: '◉', label: 'היסטוריה' },
  { path: '/settings',   icon: '◎', label: 'הגדרות' },
]

export default function Layout({ children }) {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg)' }}>
      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 'calc(var(--nav-h) + var(--safe-bottom) + 16px)' }}>
        {children}
      </div>

      {/* Bottom nav */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        height: 'calc(var(--nav-h) + var(--safe-bottom))',
        paddingBottom: 'var(--safe-bottom)',
        background: 'rgba(13,15,20,0.95)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--border)',
        display: 'flex', alignItems: 'stretch',
        zIndex: 100,
      }}>
        {tabs.map(tab => {
          const active = location.pathname === tab.path
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              style={{
                flex: 1, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 3,
                background: 'none', border: 'none', cursor: 'pointer',
                color: active ? 'var(--gold)' : 'var(--text3)',
                transition: 'color .2s',
                fontSize: 10, fontWeight: 700, fontFamily: 'Heebo, sans-serif',
                letterSpacing: '.04em',
              }}
            >
              <span style={{ fontSize: 20, lineHeight: 1, filter: active ? 'drop-shadow(0 0 8px rgba(212,168,67,.5))' : 'none', transition: 'filter .2s' }}>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
