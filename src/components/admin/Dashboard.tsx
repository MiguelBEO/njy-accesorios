import { useState, useEffect } from 'react'

interface Product { id: number; title: string; precio: number; slug: string; categoria: string }
interface Category { id: number; title: string; slug: string }

export default function Dashboard({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [waCount, setWaCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(r => r.json()).then(data => Array.isArray(data) ? data : data.products || []),
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/newsletter/subscribers-wa').then(r => r.json()).then(data => data.count || 0).catch(() => 0),
    ]).then(([prods, cats, wa]) => {
      setProducts(prods)
      setCategories(cats)
      setWaCount(wa as number)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #F5E1E4', borderTopColor: '#E8A0B4', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: '#8B3A4F', fontSize: 14 }}>Cargando...</p>
        <style>{'@keyframes spin { to { transform: rotate(360deg) } }'}</style>
      </div>
    )
  }

  const cardStyle: React.CSSProperties = {
    background: 'white', borderRadius: 16, padding: '20px 24px',
    border: '1px solid #F5E1E4', boxShadow: '0 2px 8px rgba(139,58,79,0.06)',
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, color: '#8B3A4F', marginBottom: 4 }}>Dashboard</h1>
        <p style={{ color: '#C05A7A', fontSize: 14 }}>Bienvenida al panel de administración de N&J</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
        <div style={cardStyle}>
          <p style={{ fontSize: 12, color: '#C05A7A', fontWeight: 600, letterSpacing: '0.5px', marginBottom: 8, textTransform: 'uppercase' }}>Productos</p>
          <p style={{ fontSize: 36, fontWeight: 700, color: '#8B3A4F', fontFamily: "'Playfair Display', Georgia, serif" }}>{products.length}</p>
        </div>
        <div style={cardStyle}>
          <p style={{ fontSize: 12, color: '#C05A7A', fontWeight: 600, letterSpacing: '0.5px', marginBottom: 8, textTransform: 'uppercase' }}>Categorías</p>
          <p style={{ fontSize: 36, fontWeight: 700, color: '#D4AF37', fontFamily: "'Playfair Display', Georgia, serif" }}>{categories.length}</p>
        </div>
        <div style={cardStyle}>
          <p style={{ fontSize: 12, color: '#C05A7A', fontWeight: 600, letterSpacing: '0.5px', marginBottom: 8, textTransform: 'uppercase' }}>WhatsApp 💬</p>
          <p style={{ fontSize: 36, fontWeight: 700, color: '#25D366', fontFamily: "'Playfair Display', Georgia, serif" }}>{waCount}</p>
          <button onClick={() => onNavigate?.('whatsapp-subs')} style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid #25D366', background: 'white', color: '#25D366', fontSize: 12, fontWeight: 600, cursor: 'pointer', marginTop: 8 }}>
            Ver lista →
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div style={cardStyle}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18, color: '#8B3A4F', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>💎</span> Últimos Productos
          </h2>
          {products.length === 0 ? (
            <p style={{ color: '#C05A7A', fontSize: 13, fontStyle: 'italic' }}>Aún no hay productos. ¡Crea tu primer producto!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {products.slice(0, 5).map(p => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#FFFCF7', borderRadius: 10, border: '1px solid #FFE8EB' }}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#2D2D2D', marginBottom: 2 }}>{p.title}</p>
                    <p style={{ fontSize: 11, color: '#C05A7A' }}>{p.categoria}</p>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#D4AF37' }}>${p.precio}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={cardStyle}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18, color: '#8B3A4F', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🏷️</span> Categorías
          </h2>
          {categories.length === 0 ? (
            <p style={{ color: '#C05A7A', fontSize: 13, fontStyle: 'italic' }}>No hay categorías definidas.</p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {categories.map(c => (
                <span key={c.id} style={{ padding: '6px 14px', background: 'linear-gradient(135deg, #FFF5F6, #FFE8EB)', borderRadius: 20, fontSize: 13, color: '#8B3A4F', fontWeight: 500, border: '1px solid #FED5DC' }}>
                  {c.title}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ ...cardStyle, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#8B3A4F' }}>Acciones rápidas:</span>
        <QuickBtn label="➕ Nuevo Producto" onClick={() => onNavigate?.('producto-nuevo')} />
        <QuickBtn label="📋 Ver Productos" onClick={() => onNavigate?.('productos')} />
        <QuickBtn label="🌐 Ver Tienda" onClick={() => window.open('/', '_blank')} />
      </div>
    </div>
  )
}

function QuickBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ padding: '8px 16px', borderRadius: 10, border: '1px solid #E8A0B4', background: 'white', color: '#8B3A4F', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
      onMouseEnter={e => e.currentTarget.style.background = '#FFF5F6'}
      onMouseLeave={e => e.currentTarget.style.background = 'white'}
    >{label}</button>
  )
}
