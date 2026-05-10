import { useAuth } from '../hooks/useAuth'
import { useState } from 'react'

export default function Login() {
  const { signInWithGoogle } = useAuth()
  const [loading, setLoading] = useState(false)

  async function handleGoogle() {
    setLoading(true)
    await signInWithGoogle()
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 28px'
    }}>
      {/* Logo */}
      <div style={{
        fontSize: 64,
        background: 'linear-gradient(135deg, var(--gold), var(--gold2))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: 20,
        animation: 'fadeUp .5s ease'
      }}>◈</div>

      <div style={{
        fontSize: 38, fontWeight: 900, color: 'var(--text)',
        letterSpacing: '-.03em', marginBottom: 8,
        animation: 'fadeUp .5s ease .05s both'
      }}>Budget</div>

      <div style={{
        fontSize: 15, color: 'var(--text2)', marginBottom: 56, textAlign: 'center',
        animation: 'fadeUp .5s ease .1s both'
      }}>מעקב תקציב חכם — פרטי ומאובטח</div>

      {/* Features */}
      <div style={{
        width: '100%', maxWidth: 340, marginBottom: 40,
        animation: 'fadeUp .5s ease .15s both'
      }}>
        {[
          { icon: '🔒', text: 'הנתונים שלך פרטיים לגמרי' },
          { icon: '☁️', text: 'שמור בענן — נגיש מכל מכשיר' },
          { icon: '🔔', text: 'תזכורת חודשית אוטומטית' },
          { icon: '📱', text: 'עובד כאפליקציה על הטלפון' },
        ].map((f, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '11px 0',
            borderBottom: i < 3 ? '1px solid var(--border)' : 'none'
          }}>
            <span style={{ fontSize: 20 }}>{f.icon}</span>
            <span style={{ fontSize: 14, color: 'var(--text2)' }}>{f.text}</span>
          </div>
        ))}
      </div>

      {/* Google button */}
      <div style={{ width: '100%', maxWidth: 340, animation: 'fadeUp .5s ease .2s both' }}>
        <button
          onClick={handleGoogle}
          disabled={loading}
          style={{
            width: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            padding: '14px 20px',
            background: 'white',
            border: 'none',
            borderRadius: 14,
            cursor: loading ? 'wait' : 'pointer',
            fontSize: 16, fontWeight: 700,
            color: '#1a1a1a',
            fontFamily: 'Heebo, sans-serif',
            transition: 'all .2s',
            boxShadow: '0 4px 24px rgba(0,0,0,.3)',
            opacity: loading ? .7 : 1,
          }}
        >
          {loading ? (
            <div style={{
              width: 20, height: 20,
              border: '2px solid #ccc',
              borderTopColor: '#1a1a1a',
              borderRadius: '50%',
              animation: 'spin .8s linear infinite'
            }} />
          ) : (
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
          )}
          {loading ? 'מתחבר...' : 'המשך עם Google'}
        </button>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--text3)' }}>
          בהתחברות אתה מסכים לשמירת נתוני התקציב שלך
        </div>
      </div>
    </div>
  )
}
