import { useState, useEffect, FormEvent } from 'react'

interface Props {
  slug?: string
  onSave: () => void
  onCancel: () => void
}

interface Category { slug: string; title: string }

export default function ProductForm({ slug, onSave, onCancel }: Props) {
  const isEdit = !!slug
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState<Category[]>([])

  const [title, setTitle] = useState('')
  const [precio, setPrecio] = useState('')
  const [categoria, setCategoria] = useState('')
  const [categoriaSlug, setCategoriaSlug] = useState('')
  const [imagen, setImagen] = useState('')
  const [destacado, setDestacado] = useState(false)
  const [presale, setPresale] = useState(false)
  const [agotado, setAgotado] = useState(false)
  const [tipoOferta, setTipoOferta] = useState('')
  const [precioOferta, setPrecioOferta] = useState('')
  const [paqueteTexto, setPaqueteTexto] = useState('')
  const [opcionEtiqueta, setOpcionEtiqueta] = useState('')
  const [opcionValores, setOpcionValores] = useState<string[]>([''])
  const [descripcion, setDescripcion] = useState('')

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(cats => {
      setCategories(cats)
      if (cats.length > 0 && !isEdit) {
        setCategoria(cats[0].title)
        setCategoriaSlug(cats[0].slug)
      }
    }).catch(() => {})

    if (isEdit && slug) {
      fetch(`/api/products/${slug}`).then(r => r.json()).then(p => {
        if (p.error) { setError(p.error); return }
        setTitle(p.title)
        setPrecio(String(p.precio))
        setCategoria(p.categoria)
        setCategoriaSlug(p.categoria_slug)
        setImagen(p.imagen || '')
        setDestacado(!!p.destacado)
        setPresale(!!p.presale)
        setAgotado(!!p.agotado)
        if (p.opciones) {
          try {
            const parsed = JSON.parse(p.opciones)
            setOpcionEtiqueta(parsed.etiqueta || '')
            setOpcionValores(parsed.valores && parsed.valores.length > 0 ? parsed.valores : [''])
          } catch {
            setOpcionEtiqueta('')
            setOpcionValores([''])
          }
        }
        setTipoOferta(p.tipo_oferta || '')
        setPrecioOferta(p.precio_oferta != null ? String(p.precio_oferta) : '')
        setPaqueteTexto(p.paquete_texto || '')
        setDescripcion(p.descripcion || '')
      }).catch(() => setError('Error al cargar producto')).finally(() => setLoading(false))
    }
  }, [slug, isEdit])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const body = {
      title,
      precio: Number(precio),
      categoria,
      categoria_slug: categoriaSlug,
      imagen,
      destacado,
      presale,
      agotado,
      tipo_oferta: tipoOferta,
      precio_oferta: tipoOferta === 'precio' ? Number(precioOferta) : null,
      paquete_texto: tipoOferta === 'paquete' ? paqueteTexto : '',
      opciones: opcionEtiqueta.trim() && opcionValores.some(v => v.trim())
        ? JSON.stringify({ etiqueta: opcionEtiqueta, valores: opcionValores.filter(v => v.trim()) })
        : '',
      descripcion,
    }

    try {
      let res: Response
      if (isEdit && slug) {
        res = await fetch(`/api/products/${slug}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      } else {
        res = await fetch('/api/products', {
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

  const [uploading, setUploading] = useState(false)

  const uploadFile = async (file: File) => {
    if (file.size > 20 * 1024 * 1024) {
      setError('La imagen es demasiado grande. Máximo 20MB')
      return
    }
    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (res.ok && data.url) {
        setImagen(data.url)
      } else {
        setError(data.error || 'Error al subir la imagen')
      }
    } catch {
      setError('Error de conexión al subir la imagen')
    } finally {
      setUploading(false)
    }
  }

  const handleCategoryChange = (catTitle: string) => {
    setCategoria(catTitle)
    const cat = categories.find(c => c.title === catTitle)
    if (cat) setCategoriaSlug(cat.slug)
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #F5E1E4', borderTopColor: '#E8A0B4', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: '#8B3A4F', fontSize: 14 }}>Cargando producto...</p>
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, color: '#8B3A4F' }}>
          {isEdit ? '✏️ Editar Producto' : '➕ Nuevo Producto'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} style={{ background: 'white', borderRadius: 16, border: '1px solid #F5E1E4', padding: 28, maxWidth: 700 }}>
        {error && (
          <div style={{ background: '#FFF0F0', border: '1px solid #FFC0C0', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#D04040' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <div>
            <label style={labelStyle}>NOMBRE DEL PRODUCTO</label>
            <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej: Collar de Perlas" required />
          </div>
          <div>
            <label style={labelStyle}>PRECIO (MXN)</label>
            <input style={inputStyle} type="number" step="0.01" min="0" value={precio} onChange={e => setPrecio(e.target.value)} placeholder="Ej: 149.99" required />
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>CATEGORÍA</label>
          <select style={inputStyle} value={categoria} onChange={e => handleCategoryChange(e.target.value)} required>
            <option value="">Seleccionar categoría</option>
            {categories.map(c => (
              <option key={c.slug} value={c.title}>{c.title}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>IMAGEN DEL PRODUCTO</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = '#D4AF37'; e.currentTarget.style.background = '#FFF5F6' }}
              onDragLeave={e => { e.preventDefault(); e.currentTarget.style.borderColor = '#F5E1E4'; e.currentTarget.style.background = '#FFFCF7' }}
              onDrop={async e => {
                e.preventDefault()
                e.currentTarget.style.borderColor = '#F5E1E4'
                e.currentTarget.style.background = '#FFFCF7'
                const file = e.dataTransfer.files[0]
                if (file) await uploadFile(file)
              }}
              style={{
                border: '2px dashed #F5E1E4', borderRadius: 12, padding: '24px 16px',
                textAlign: 'center', background: '#FFFCF7', cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              {uploading ? (
                <div>
                  <div style={{ width: 32, height: 32, border: '3px solid #F5E1E4', borderTopColor: '#E8A0B4', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 0.5rem' }} />
                  <p style={{ fontSize: 13, color: '#C05A7A' }}>Subiendo imagen...</p>
                </div>
              ) : imagen ? (
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <img src={imagen} alt="Vista previa" style={{ maxHeight: 120, borderRadius: 8, objectFit: 'contain', background: '#FFF5F6' }} />
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); setImagen('') }}
                    style={{ position: 'absolute', top: -8, right: -8, width: 22, height: 22, borderRadius: '50%', border: 'none', background: '#8B3A4F', color: 'white', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >✕</button>
                </div>
              ) : (
                <div>
                  <span style={{ fontSize: 28 }}>📸</span>
                  <p style={{ fontSize: 13, color: '#C05A7A', marginTop: 6 }}>Arrastra una imagen aquí o haz clic para seleccionar</p>
                  <p style={{ fontSize: 11, color: '#C05A7A', opacity: 0.7, marginTop: 4 }}>JPEG, PNG, WebP, GIF o AVIF — Máx 20MB</p>
                </div>
              )}
            </div>
            <input
              id="file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              style={{ display: 'none' }}
              onChange={async e => {
                const file = e.target.files?.[0]
                if (file) await uploadFile(file)
                e.target.value = ''
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, color: '#C05A7A' }}>O pega una URL:</span>
              <input
                style={{ ...inputStyle, flex: 1, fontSize: 12 }}
                value={imagen}
                onChange={e => setImagen(e.target.value)}
                placeholder="https://ejemplo.com/imagen.jpg"
              />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>DESCRIPCIÓN</label>
          <textarea
            style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }}
            value={descripcion}
            onChange={e => setDescripcion(e.target.value)}
            placeholder="Describe tu producto..."
          />
        </div>

        <div style={{ display: 'flex', gap: 28, marginBottom: 20, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={destacado}
              onChange={e => setDestacado(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: '#D4AF37', cursor: 'pointer' }}
            />
            <span style={{ fontSize: 14, color: '#8B3A4F', fontWeight: 500 }}>Destacado ⭐</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={presale}
              onChange={e => setPresale(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: '#8B5CF6', cursor: 'pointer' }}
            />
            <span style={{ fontSize: 14, color: '#8B3A4F', fontWeight: 500 }}>Preventa 🔄</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={agotado}
              onChange={e => setAgotado(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: '#EF4444', cursor: 'pointer' }}
            />
            <span style={{ fontSize: 14, color: '#8B3A4F', fontWeight: 500 }}>Agotado ❌</span>
          </label>
        </div>

        <div style={{ marginBottom: 28, padding: 20, background: '#FFFCF7', borderRadius: 12, border: '1px solid #F5E1E4' }}>
          <label style={{ ...labelStyle, marginBottom: 4 }}>🏷️ OFERTA (opcional)</label>
          <p style={{ fontSize: 11, color: '#C05A7A', marginBottom: 14 }}>Descuentos o promociones especiales para este producto.</p>

          <div style={{ display: 'flex', gap: 24, marginBottom: 16, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#2D2D2D' }}>
              <input type="radio" name="tipo_oferta" checked={tipoOferta === ''} onChange={() => setTipoOferta('')}
                style={{ accentColor: '#C05A7A', cursor: 'pointer' }} />
              Sin oferta
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#2D2D2D' }}>
              <input type="radio" name="tipo_oferta" checked={tipoOferta === 'precio'} onChange={() => setTipoOferta('precio')}
                style={{ accentColor: '#C05A7A', cursor: 'pointer' }} />
              Oferta por precio
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#2D2D2D' }}>
              <input type="radio" name="tipo_oferta" checked={tipoOferta === 'paquete'} onChange={() => setTipoOferta('paquete')}
                style={{ accentColor: '#C05A7A', cursor: 'pointer' }} />
              Oferta por paquete
            </label>
          </div>

          {tipoOferta === 'precio' && (
            <div>
              <label style={{ ...labelStyle, fontSize: 11 }}>PRECIO DE OFERTA (MXN)</label>
              <p style={{ fontSize: 11, color: '#C05A7A', marginBottom: 8 }}>Precio original: ${precio || '0'} — el descuento se calcula automáticamente</p>
              <input
                style={inputStyle}
                type="number" step="0.01" min="0"
                value={precioOferta}
                onChange={e => setPrecioOferta(e.target.value)}
                placeholder="Ej: 35.00"
              />
            </div>
          )}

          {tipoOferta === 'paquete' && (
            <div>
              <label style={{ ...labelStyle, fontSize: 11 }}>TEXTO DE OFERTA</label>
              <p style={{ fontSize: 11, color: '#C05A7A', marginBottom: 8 }}>Ej: "2x1", "3x1", "Lleva 5 paga 3", "Combo familiar"</p>
              <input
                style={inputStyle}
                value={paqueteTexto}
                onChange={e => setPaqueteTexto(e.target.value)}
                placeholder="Ej: 2x1"
              />
              <p style={{ fontSize: 11, color: '#C05A7A', marginTop: 10 }}>El precio del producto se mantiene igual — la oferta es solo informativa sobre la promoción.</p>
            </div>
          )}
        </div>

        <div style={{ marginBottom: 28, padding: 20, background: '#FFFCF7', borderRadius: 12, border: '1px solid #F5E1E4' }}>
          <label style={{ ...labelStyle, marginBottom: 4 }}>📋 OPCIONES DEL PRODUCTO (opcional)</label>
          <p style={{ fontSize: 11, color: '#C05A7A', marginBottom: 14 }}>Ej: tonos de labial, medidas de anillo. Deja vacío si no aplica.</p>
          <div style={{ marginBottom: 12 }}>
            <label style={{ ...labelStyle, fontSize: 11 }}>ETIQUETA DE LA OPCIÓN</label>
            <input style={inputStyle} value={opcionEtiqueta} onChange={e => setOpcionEtiqueta(e.target.value)} placeholder="Ej: Tono, Medida, Talla" />
          </div>
          <div>
            <label style={{ ...labelStyle, fontSize: 11 }}>VALORES</label>
            {opcionValores.map((v, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                <input style={inputStyle} value={v} onChange={e => {
                  const newValores = [...opcionValores]
                  newValores[i] = e.target.value
                  setOpcionValores(newValores)
                }} placeholder="Ej: Rosado" />
                <button type="button" onClick={() => setOpcionValores(opcionValores.filter((_, idx) => idx !== i))}
                  style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #FFC0C0', background: 'white', color: '#D04040', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>−</button>
              </div>
            ))}
            <button type="button" onClick={() => setOpcionValores([...opcionValores, ''])}
              style={{ padding: '8px 16px', borderRadius: 8, border: '1px dashed #E8A0B4', background: 'transparent', color: '#C05A7A', fontSize: 13, cursor: 'pointer', marginTop: 4 }}>
              + Agregar valor
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: '10px 24px', borderRadius: 10, border: '1px solid #F5E1E4',
              background: 'white', color: '#8B3A4F', fontSize: 14, cursor: 'pointer',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#FFF5F6'}
            onMouseLeave={e => e.currentTarget.style.background = 'white'}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '10px 24px', borderRadius: 10, border: 'none',
              background: saving ? '#E8A0B4' : 'linear-gradient(135deg, #E8A0B4, #D4AF37)',
              color: 'white', fontSize: 14, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Crear Producto'}
          </button>
        </div>
      </form>
    </div>
  )
}
