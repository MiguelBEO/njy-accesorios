import { ReactNode, useState, useEffect } from 'react'

type Page = 'dashboard' | 'productos' | 'producto-nuevo' | 'producto-editar' | 'categorias' | 'categoria-nueva' | 'categoria-editar' | 'whatsapp-subs' | 'configuracion'

interface Props {
  children: ReactNode
  username: string
  onLogout: () => void
  currentPage: Page
  onNavigate: (page: Page) => void
}

interface NavItem {
  id: Page
  label: string
  icon: string
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'productos', label: 'Productos', icon: '💎' },
  { id: 'categorias', label: 'Categorías', icon: '🏷️' },
  { id: 'whatsapp-subs', label: 'WhatsApp', icon: '💬' },
  { id: 'configuracion', label: 'Configuración', icon: '⚙️' },
]

export default function AdminLayout({ children, username, onLogout, currentPage, onNavigate }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [siteLogo, setSiteLogo] = useState('')

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(data => {
      setSiteLogo(data.site_logo || '')
    }).catch(() => {})
  }, [])

  const closeSidebar = () => setSidebarOpen(false)

  const handleNavigate = (page: Page) => {
    onNavigate(page)
    closeSidebar()
  }

  const activeClass = (item: Page) => {
    return currentPage === item || (currentPage.startsWith('producto') && item === 'productos') || (currentPage.startsWith('categoria') && item === 'categorias') || (item === 'whatsapp-subs' && currentPage === 'whatsapp-subs')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        .sidebar-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.4);
          z-index: 99; opacity: 0; pointer-events: none;
          transition: opacity 0.3s;
        }
        .sidebar-overlay.open {
          opacity: 1; pointer-events: auto;
        }
        .sidebar-drawer {
          position: fixed; top: 0; left: 0; bottom: 0; width: 260px;
          background: linear-gradient(180deg, #8B3A4F 0%, #6E2E40 100%);
          color: white; z-index: 100;
          transform: translateX(-100%);
          transition: transform 0.3s ease;
          display: flex; flex-direction: column;
        }
        .sidebar-drawer.open {
          transform: translateX(0);
        }
        .sidebar-close-btn { display: none; }
        .admin-topbar {
          position: sticky; top: 0; z-index: 50;
          background: white; border-bottom: 1px solid #F5E1E4;
          padding: 10px 16px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .admin-main-content {
          flex: 1; padding: 16px 20px; margin-left: 0;
        }
        .logout-label { display: inline; }
        @media (min-width: 768px) {
          .sidebar-drawer {
            transform: translateX(0);
            position: fixed;
          }
          .sidebar-overlay { display: none; }
          .admin-topbar { margin-left: 260px; }
          .admin-main-content { margin-left: 260px; }
        }
        @media (max-width: 767px) {
          .sidebar-close-btn { display: block !important; }
          .logout-label { display: none; }
        }
      `}</style>

      {/* Overlay */}
      <div className={`sidebar-overlay${sidebarOpen ? ' open' : ''}`} onClick={closeSidebar} />

      {/* Sidebar drawer */}
      <div className={`sidebar-drawer${sidebarOpen ? ' open' : ''}`}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {siteLogo && siteLogo !== '/images/placeholder.svg' ? (
              <div style={{ width: 36, height: 36, borderRadius: '50%', overflow: 'hidden', background: '#FFF8F0', border: '1px solid rgba(255,255,255,0.2)', flexShrink: 0 }}>
                <img src={siteLogo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 2 }} />
              </div>
            ) : (
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #D4AF37, #E8C566)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0 }}>N&J</div>
            )}
            <div>
              <p style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 16, fontWeight: 600, lineHeight: 1.2 }}>Admin Panel</p>
              <p style={{ fontSize: 12, opacity: 0.7, fontFamily: "'Great Vibes', cursive" }}>Detalles que te hacen brillar</p>
            </div>
          </div>
          <button onClick={closeSidebar} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', fontSize: 22, cursor: 'pointer' }} className="sidebar-close-btn">
            ✕
          </button>
        </div>

        <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
          {navItems.map(item => {
            const active = activeClass(item.id)
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '11px 14px',
                  borderRadius: 10, border: 'none', background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
                  color: active ? 'white' : 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: active ? 600 : 400,
                  cursor: 'pointer', transition: 'all 0.2s', marginBottom: 2, textAlign: 'left',
                }}
              >
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                {item.label}
              </button>
            )
          })}
        </nav>

        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#8B3A4F' }}>
              {username.charAt(0).toUpperCase()}
            </div>
            <span style={{ fontSize: 13, opacity: 0.9 }}>{username}</span>
          </div>
          <button onClick={onLogout} style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'rgba(255,255,255,0.7)', fontSize: 12, cursor: 'pointer' }}>
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Top bar */}
      <div className="admin-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => setSidebarOpen(prev => !prev)}
            className="md:hidden"
            style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#8B3A4F', padding: 4 }}
          >
            {sidebarOpen ? '✕' : '☰'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {siteLogo && siteLogo !== '/images/placeholder.svg' ? (
              <div style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', background: '#FFF8F0', border: '1px solid rgba(255,255,255,0.2)', flexShrink: 0 }}>
                <img src={siteLogo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 1 }} />
              </div>
            ) : (
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #E8A0B4, #D4AF37)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>N&J</div>
            )}
            <span style={{ fontSize: 14, fontWeight: 600, color: '#8B3A4F', fontFamily: "'Playfair Display', Georgia, serif" }}>Admin</span>
          </div>
        </div>

        <button onClick={onLogout} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #F5E1E4', background: 'transparent', fontSize: 12, cursor: 'pointer', color: '#C05A7A', display: 'flex', alignItems: 'center', gap: 4 }}>
          <span className="logout-label">Cerrar Sesión</span>
          <span style={{ fontSize: 14 }}>🚪</span>
        </button>
      </div>

      {/* Main content */}
      <div className="admin-main-content">
        {children}
      </div>
    </div>
  )
}
