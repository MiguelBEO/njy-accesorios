import { useState, useEffect } from 'react'

interface Subscriber {
  telefono: string
  created_at: string
}

export default function WhatsAppSubscribers() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [count, setCount] = useState(0)
  const [storeNumber, setStoreNumber] = useState('526181578134')
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch('/api/newsletter/subscribers-wa').then(r => {
        if (!r.ok) throw new Error('No autorizado')
        return r.json()
      }),
      fetch('/api/settings').then(r => r.json()).then(data => data.whatsapp || '526181578134').catch(() => '526181578134'),
    ]).then(([subsData, waNum]) => {
      setSubscribers(subsData.subscribers || [])
      setCount(subsData.count || 0)
      setStoreNumber(waNum)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const copyNumbers = () => {
    const numbers = subscribers.map(s => `+52 ${s.telefono}`)
    navigator.clipboard.writeText(numbers.join(', ')).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }).catch(() => {})
  }

  const formatPhone = (tel: string) => {
    if (tel.length === 10) return `${tel.slice(0, 3)} ${tel.slice(3, 6)} ${tel.slice(6)}`
    return tel
  }

  const formatDate = (d: string) => {
    return new Date(d).toLocaleDateString('es-MX', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #F5E1E4', borderTopColor: '#E8A0B4', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: '#8B3A4F', fontSize: 14 }}>Cargando suscriptores...</p>
        <style>{'@keyframes spin { to { transform: rotate(360deg) } }'}</style>
      </div>
    )
  }

  const cardStyle: React.CSSProperties = {
    background: 'white', borderRadius: 16, padding: '24px 28px',
    border: '1px solid #F5E1E4', boxShadow: '0 2px 8px rgba(139,58,79,0.06)',
    maxWidth: 720,
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, color: '#8B3A4F', marginBottom: 4 }}>💬 Suscriptores WhatsApp</h1>
        <p style={{ color: '#C05A7A', fontSize: 14 }}>Números de clientes que quieren recibir novedades por WhatsApp</p>
      </div>

      {/* Stats card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24, maxWidth: 720 }}>
        <div style={cardStyle}>
          <p style={{ fontSize: 12, color: '#C05A7A', fontWeight: 600, letterSpacing: '0.5px', marginBottom: 8, textTransform: 'uppercase' }}>Suscriptores</p>
          <p style={{ fontSize: 36, fontWeight: 700, color: '#25D366', fontFamily: "'Playfair Display', Georgia, serif" }}>{count}</p>
        </div>
      </div>

      {/* Action buttons */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
          <button
            onClick={copyNumbers}
            disabled={subscribers.length === 0}
            style={{
              padding: '10px 20px', borderRadius: 12, border: 'none',
              background: copied ? '#25D366' : 'linear-gradient(135deg, #25D366, #128C7E)',
              color: 'white', fontSize: 13, fontWeight: 600,
              cursor: subscribers.length === 0 ? 'not-allowed' : 'pointer',
              opacity: subscribers.length === 0 ? 0.5 : 1,
              display: 'flex', alignItems: 'center', gap: 8,
            }}
          >
            {copied ? '✅ Copiados' : '📋 Copiar todos los números'}
          </button>
          <a
            href={`https://wa.me/${storeNumber}?text=${encodeURIComponent('¡Hola! 🥰 Soy de N&J Accesorios. Abre WhatsApp → Menú → Nueva difusión → Pega los números que copiaste del panel y envía tu mensaje. 😊')}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '10px 20px', borderRadius: 12, border: 'none',
              background: 'linear-gradient(135deg, #E8A0B4, #D4AF37)',
              color: 'white', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', textDecoration: 'none',
              display: 'inline-flex', alignItems: 'center', gap: 8,
            }}
          >
            📢 Abrir WhatsApp
          </a>
        </div>

        {subscribers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', background: '#FFFCF7', borderRadius: 12, border: '1px dashed #F5E1E4' }}>
            <span style={{ fontSize: 40 }}>📱</span>
            <p style={{ color: '#C05A7A', fontSize: 14, marginTop: 10 }}>Aún no hay suscriptores de WhatsApp</p>
            <p style={{ color: '#C05A7A', fontSize: 12, opacity: 0.7 }}>Los números aparecerán aquí cuando los clientes se suscriban desde el footer de la tienda</p>
          </div>
        ) : (
          <div>
            {/* Desktop table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #F5E1E4' }}>
                    <th style={{ textAlign: 'left', padding: '10px 12px', color: '#8B3A4F', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>#</th>
                    <th style={{ textAlign: 'left', padding: '10px 12px', color: '#8B3A4F', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Teléfono</th>
                    <th style={{ textAlign: 'left', padding: '10px 12px', color: '#8B3A4F', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((s, i) => (
                    <tr key={s.telefono} style={{ borderBottom: '1px solid #FFE8EB' }}>
                      <td style={{ padding: '10px 12px', color: '#C05A7A', fontSize: 11 }}>{i + 1}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 500, color: '#2D2D2D' }}>+52 {formatPhone(s.telefono)}</td>
                      <td style={{ padding: '10px 12px', color: '#8B3A4F', fontSize: 12 }}>{formatDate(s.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden" style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
              {subscribers.map((s, i) => (
                <div key={s.telefono} style={{ background: '#FFFCF7', borderRadius: 12, padding: '12px 16px', border: '1px solid #FFE8EB' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: '#C05A7A' }}>#{i + 1}</span>
                    <span style={{ fontSize: 11, color: '#8B3A4F' }}>{formatDate(s.created_at)}</span>
                  </div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: '#2D2D2D' }}>+52 {formatPhone(s.telefono)}</p>
                </div>
              ))}
            </div>

            <p style={{ fontSize: 11, color: '#C05A7A', marginTop: 16, textAlign: 'center' }}>
              💡 Copia los números, pégalos en WhatsApp → Menú → Nueva difusión
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
