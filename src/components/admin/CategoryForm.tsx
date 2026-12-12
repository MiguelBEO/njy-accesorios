import { useState, useEffect, FormEvent } from 'react'

interface Props {
  slug?: string
  onSave: () => void
  onCancel: () => void
}

const EMOJIS = [
  '💎', '💍', '💄', '✨', '📿', '🎀', '🌸', '🦋', '👑', '👜',
  '💅', '🌺', '🐚', '🌙', '⭐', '🍫', '🧴', '💋', '👗', '👒',
  '🧶', '🎨', '🌟', '💫', '🌈', '🌷', '🌻', '🍀', '🎵', '🎶',
  '💝', '💖', '🪞', '🧿', '🔮', '🫧', '🎭', '👘', '🥻', '🧣',
  '🕶️', '⌚', '💎', '🪷', '🌊', '🔥', '❄️', '🍃',
]

export default function CategoryForm({ slug, onSave, onCancel }: Props) {
  const isEdit = !!slug
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [icon, setIcon] = useState('💎')
  const [descripcion, setDescripcion] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)

  useEffect(() => {
    if (isEdit && slug) {
      fetch(`/api/categories/${slug}`).then(r => r.json()).then(c => {
        if (c.error) { setError(c.error); return }
        setTitle(c.title)
        setIcon(c.icon || '💎')
        setDescripcion(c.descripcion || '')
      }).catch(() => setError('Error al cargar')).finally(() => setLoading(false))
    }
  }, [slug, isEdit])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const body: any = { title, descripcion, icon }
    if (!isEdit) body.slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    try {
      let res: Response
      if (isEdit && slug) {
        res = await fetch(`/api/categories/${slug}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      } else {
        res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      }

      if (res.ok) {
        onSave()
      } else {
        const data = await res.json()
        setError(data.error || 'Error al guardar')
      }
    } catch {
      setError('Error de conexión')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #F5E1E4', borderTopColor: '#E8A0B4', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: '#8B3A4F', fontSize: 14 }}>Cargando categoría...</p>
      </div>
    )
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #F5E1E4',
    fontSize: 14, outline: 'none', background: '#FFFCF7', color: '#2D2D2D',
  }
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 12, fontWeight: 600, color: '#8B3A4F', marginBottom: 6, letterSpacing: '0.3px',
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, color: '#8B3A4F' }}>
          {isEdit ? '✏️ Editar Categoría' : '➕ Nueva Categoría'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} style={{ background: 'white', borderRadius: 16, border: '1px solid #F5E1E4', padding: 28, maxWidth: 500 }}>
        {error && (
          <div style={{ background: '#FFF0F0', border: '1px solid #FFC0C0', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#D04040' }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>NOMBRE</label>
          <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej: Collares" required />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>ICONO / EMOJI</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              style={{
                width: 48, height: 48, borderRadius: 12, border: '2px solid #E8A0B4',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, cursor: 'pointer', background: '#FFF5F6',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#D4AF37'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#E8A0B4'}
            >
              {icon}
            </div>
            <span style={{ fontSize: 13, color: '#C05A7A' }}>Haz clic para elegir un emoji</span>
          </div>
          {showEmojiPicker && (
            <div style={{
              marginTop: 10, padding: 12, background: '#FFFCF7', borderRadius: 12,
              border: '1px solid #F5E1E4', display: 'flex', flexWrap: 'wrap', gap: 4,
              maxHeight: 180, overflowY: 'auto',
            }}>
              {EMOJIS.map(e => (
                <button
                  key={e}
                  type="button"
                  onClick={() => { setIcon(e); setShowEmojiPicker(false) }}
                  style={{
                    width: 36, height: 36, borderRadius: 8, border: icon === e ? '2px solid #D4AF37' : '1px solid transparent',
                    background: icon === e ? '#FDF8ED' : 'transparent', fontSize: 18, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#FFF5F6' }}
                  onMouseLeave={e => { e.currentTarget.style.background = icon === e ? '#FDF8ED' : 'transparent' }}
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginBottom: 28 }}>
          <label style={labelStyle}>DESCRIPCIÓN</label>
          <textarea
            style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
            value={descripcion}
            onChange={e => setDescripcion(e.target.value)}
            placeholder="Breve descripción de la categoría..."
          />
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button type="button" onClick={onCancel} style={{ padding: '10px 24px', borderRadius: 10, border: '1px solid #F5E1E4', background: 'white', color: '#8B3A4F', fontSize: 14, cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.background = '#FFF5F6'}
            onMouseLeave={e => e.currentTarget.style.background = 'white'}
          >Cancelar</button>
          <button type="submit" disabled={saving} style={{ padding: '10px 24px', borderRadius: 10, border: 'none', background: saving ? '#E8A0B4' : 'linear-gradient(135deg, #E8A0B4, #D4AF37)', color: 'white', fontSize: 14, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Crear Categoría'}
          </button>
        </div>
      </form>
    </div>
  )
}