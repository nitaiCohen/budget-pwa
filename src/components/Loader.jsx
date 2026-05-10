export default function Loader() {
  return (
    <div style={{
      height: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', gap: 16
    }}>
      <div style={{
        fontSize: 48,
        background: 'linear-gradient(135deg, var(--gold), var(--gold2))',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        animation: 'fadeUp .5s ease forwards'
      }}>◈</div>
      <div style={{
        width: 28, height: 28,
        border: '2px solid var(--bg4)',
        borderTopColor: 'var(--gold)',
        borderRadius: '50%',
        animation: 'spin .8s linear infinite'
      }} />
    </div>
  )
}
