import { useState, useEffect, FormEvent } from 'react'

interface Props {
  onSaved: () => void
}

export default function SettingsPage({ onSaved }: Props) {
  const [loading, setLoading] = useState(true)

  // General settings state
  const [siteName, setSiteName] = useState('')
  const [siteTagline, setSiteTagline] = useState('')
  const [siteLogo, setSiteLogo] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [waChannelUrl, setWaChannelUrl] = useState('')
  const [genSaving, setGenSaving] = useState(false)
  const [genError, setGenError] = useState('')
  const [genSuccess, setGenSuccess] = useState('')

  // About content state
  const [aboutContent1, setAboutContent1] = useState('')
  const [aboutContent2, setAboutContent2] = useState('')
  const [aboutMision, setAboutMision] = useState('')
  const [aboutVision, setAboutVision] = useState('')
  const [aboutValores, setAboutValores] = useState('')
  const [aboutQuote, setAboutQuote] = useState('')
  const [aboutSaving, setAboutSaving] = useState(false)
  const [aboutError, setAboutError] = useState('')
  const [aboutSuccess, setAboutSuccess] = useState('')

  // Shipping/Payment content state
  const [envioInfo, setEnvioInfo] = useState('')
  const [pagoInfo, setPagoInfo] = useState('')
  const [presaleInfo, setPresaleInfo] = useState('')
  const [envioSaving, setEnvioSaving] = useState(false)
  const [envioError, setEnvioError] = useState('')
  const [envioSuccess, setEnvioSuccess] = useState('')

  // Password state
  const [pwCurrent, setPwCurrent] = useState('')
  const [pwNew, setPwNew] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')
  const [pwSaving, setPwSaving] = useState(false)

  // Logo upload
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(data => {
      setSiteName(data.site_name || 'N&J Accesorios y Belleza')
      setSiteTagline(data.site_tagline || 'Detalles que te hacen brillar')
      setSiteLogo(data.site_logo || '/images/placeholder.svg')
      setWhatsapp(data.whatsapp || '526181578134')
      setWaChannelUrl(data.wa_channel_url || '')
      setAboutContent1(data.about_content_1 || '')
      setAboutContent2(data.about_content_2 || '')
      setAboutMision(data.about_mision || '')
      setAboutVision(data.about_vision || '')
      setAboutValores(data.about_valores || '')
      setAboutQuote(data.about_quote || '')
      setEnvioInfo(data.envio_info || '')
      setPagoInfo(data.pago_info || '')
      setPresaleInfo(data.presale_info || '')
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const uploadFile = async (file: File) => {
    if (file.size > 20 * 1024 * 1024) {
      setGenError('La imagen es demasiado grande. Máximo 20MB')
      return
    }
    setUploading(true)
    setGenError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (res.ok && data.url) {
        setSiteLogo(data.url)
      } else {
        setGenError(data.error || 'Error al subir la imagen')
      }
    } catch {
      setGenError('Error de conexión al subir la imagen')
    } finally {
      setUploading(false)
    }
  }

  const handleGeneralSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setGenSaving(true)
    setGenError('')
    setGenSuccess('')
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          site_name: siteName,
          site_tagline: siteTagline,
          site_logo: siteLogo,
          whatsapp: whatsapp,
          wa_channel_url: waChannelUrl,
        }),
      })
      if (res.ok) {
        setGenSuccess('Datos guardados correctamente ✨')
        onSaved()
      } else {
        setGenError('Error al guardar')
      }
    } catch {
      setGenError('Error de conexión')
    } finally {
      setGenSaving(false)
    }
  }

  const handleAboutSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setAboutSaving(true)
    setAboutError('')
    setAboutSuccess('')
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          about_content_1: aboutContent1,
          about_content_2: aboutContent2,
          about_mision: aboutMision,
          about_vision: aboutVision,
          about_valores: aboutValores,
          about_quote: aboutQuote,
        }),
      })
      if (res.ok) {
        setAboutSuccess('Contenido guardado correctamente ✨')
        onSaved()
      } else {
        setAboutError('Error al guardar')
      }
    } catch {
      setAboutError('Error de conexión')
    } finally {
      setAboutSaving(false)
    }
  }

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault()
    setPwSaving(true)
    setPwError('')
    setPwSuccess('')
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      })
      const data = await res.json()
      if (res.ok) {
        setPwSuccess('Contraseña cambiada correctamente ✨')
        setPwCurrent('')
        setPwNew('')
      } else {
        setPwError(data.error || 'Error al cambiar contraseña')
      }
    } catch {
      setPwError('Error de conexión')
    } finally {
      setPwSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #F5E1E4', borderTopColor: '#E8A0B4', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: '#8B3A4F', fontSize: 14 }}>Cargando configuración...</p>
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
  const sectionStyle: React.CSSProperties = {
    background: 'white', borderRadius: 16, border: '1px solid #F5E1E4', padding: 28, maxWidth: 600, marginBottom: 24,
  }
  const saveBtnStyle = (saving: boolean): React.CSSProperties => ({
    padding: '12px 28px', borderRadius: 12, border: 'none',
    background: saving ? '#E8A0B4' : 'linear-gradient(135deg, #E8A0B4, #D4AF37)',
    color: 'white', fontSize: 14, fontWeight: 600,
    cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1,
  })

  return (
    <div style={{ maxWidth: 640 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, color: '#8B3A4F', marginBottom: 4 }}>⚙️ Configuración</h1>
        <p style={{ color: '#C05A7A', fontSize: 14 }}>Personaliza los datos de tu tienda</p>
      </div>

      {/* Section 1: General Data */}
      <form onSubmit={handleGeneralSubmit} style={sectionStyle}>
        <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18, color: '#8B3A4F', marginBottom: 16 }}>📋 Datos Generales</h2>
        {genError && (
          <div style={{ background: '#FFF0F0', border: '1px solid #FFC0C0', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#D04040' }}>{genError}</div>
        )}
        {genSuccess && (
          <div style={{ background: '#F0FFF4', border: '1px solid #C0FFD0', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#208040' }}>{genSuccess}</div>
        )}
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>NOMBRE DE LA TIENDA</label>
          <input style={inputStyle} value={siteName} onChange={e => setSiteName(e.target.value)} placeholder="N&J Accesorios y Belleza" required />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>ESLOGAN / TAGLINE</label>
          <input style={inputStyle} value={siteTagline} onChange={e => setSiteTagline(e.target.value)} placeholder="Detalles que te hacen brillar" />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>LOGO DE LA TIENDA</label>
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
              onClick={() => document.getElementById('logo-file-input')?.click()}
            >
              {uploading ? (
                <div>
                  <div style={{ width: 32, height: 32, border: '3px solid #F5E1E4', borderTopColor: '#E8A0B4', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 0.5rem' }} />
                  <p style={{ fontSize: 13, color: '#C05A7A' }}>Subiendo imagen...</p>
                </div>
              ) : siteLogo && siteLogo !== '/images/placeholder.svg' ? (
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <img src={siteLogo} alt="Vista previa" style={{ maxHeight: 100, borderRadius: 8, objectFit: 'contain', background: '#FFF5F6' }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); setSiteLogo('/images/placeholder.svg') }}
                    style={{ position: 'absolute', top: -8, right: -8, width: 22, height: 22, borderRadius: '50%', border: 'none', background: '#8B3A4F', color: 'white', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >✕</button>
                </div>
              ) : (
                <div>
                  <span style={{ fontSize: 28 }}>🖼️</span>
                  <p style={{ fontSize: 13, color: '#C05A7A', marginTop: 6 }}>Arrastra un logo aquí o haz clic para seleccionar</p>
                  <p style={{ fontSize: 11, color: '#C05A7A', opacity: 0.7, marginTop: 4 }}>JPEG, PNG, WebP, GIF o AVIF — Máx 20MB</p>
                </div>
              )}
            </div>
            <input
              id="logo-file-input"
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
                value={siteLogo}
                onChange={e => setSiteLogo(e.target.value)}
                placeholder="/images/placeholder.svg"
              />
            </div>
            {siteLogo && siteLogo !== '/images/placeholder.svg' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, background: '#FFF5F6', borderRadius: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', background: '#FFF8F0', border: '1px solid #F5E1E4', flexShrink: 0 }}>
                  <img src={siteLogo} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 2 }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                </div>
                <span style={{ fontSize: 12, color: '#8B3A4F' }}>Así se verá en el encabezado</span>
              </div>
            )}
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>NÚMERO DE WHATSAPP</label>
          <input style={inputStyle} value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="526181578134" />
          <p style={{ fontSize: 11, color: '#C05A7A', marginTop: 4 }}>Número con código de país, sin + ni espacios (ej: 526181578134)</p>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>CANAL DE WHATSAPP</label>
          <input style={inputStyle} value={waChannelUrl} onChange={e => setWaChannelUrl(e.target.value)} placeholder="https://whatsapp.com/channel/0029Va..." />
          <p style={{ fontSize: 11, color: '#C05A7A', marginTop: 4 }}>URL de tu canal de WhatsApp. Crea uno desde WhatsApp → Novedades → Crear canal</p>
        </div>
        <button type="submit" disabled={genSaving} style={saveBtnStyle(genSaving)}>
          {genSaving ? 'Guardando...' : 'Guardar Datos Generales'}
        </button>
      </form>

      {/* Section 2: About Content */}
      <form onSubmit={handleAboutSubmit} style={sectionStyle}>
        <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18, color: '#8B3A4F', marginBottom: 4 }}>📝 Contenido de Sobre Nosotros</h2>
        <p style={{ color: '#C05A7A', fontSize: 13, marginBottom: 16 }}>Personaliza el texto de la página "Sobre Nosotros"</p>
        {aboutError && (
          <div style={{ background: '#FFF0F0', border: '1px solid #FFC0C0', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#D04040' }}>{aboutError}</div>
        )}
        {aboutSuccess && (
          <div style={{ background: '#F0FFF4', border: '1px solid #C0FFD0', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#208040' }}>{aboutSuccess}</div>
        )}
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>PÁRRAFO 1</label>
          <textarea style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} value={aboutContent1} onChange={e => setAboutContent1(e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>PÁRRAFO 2</label>
          <textarea style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} value={aboutContent2} onChange={e => setAboutContent2(e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>MISIÓN</label>
          <textarea style={{ ...inputStyle, minHeight: 50, resize: 'vertical' }} value={aboutMision} onChange={e => setAboutMision(e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>VISIÓN</label>
          <textarea style={{ ...inputStyle, minHeight: 50, resize: 'vertical' }} value={aboutVision} onChange={e => setAboutVision(e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>VALORES</label>
          <textarea style={{ ...inputStyle, minHeight: 50, resize: 'vertical' }} value={aboutValores} onChange={e => setAboutValores(e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>FRASE / CITA</label>
          <textarea style={{ ...inputStyle, minHeight: 50, resize: 'vertical' }} value={aboutQuote} onChange={e => setAboutQuote(e.target.value)} />
        </div>
        <button type="submit" disabled={aboutSaving} style={saveBtnStyle(aboutSaving)}>
          {aboutSaving ? 'Guardando...' : 'Guardar Contenido'}
        </button>
      </form>

      {/* Section 3: Shipping/Payment */}
      <form onSubmit={async (e) => {
        e.preventDefault()
        setEnvioSaving(true)
        setEnvioError('')
        setEnvioSuccess('')
        try {
          const res = await fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              envio_info: envioInfo,
              pago_info: pagoInfo,
              presale_info: presaleInfo,
            }),
          })
          if (res.ok) {
            setEnvioSuccess('Información guardada correctamente ✨')
            onSaved()
          } else {
            setEnvioError('Error al guardar')
          }
        } catch {
          setEnvioError('Error de conexión')
        } finally {
          setEnvioSaving(false)
        }
      }} style={sectionStyle}>
        <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18, color: '#8B3A4F', marginBottom: 4 }}>📦 Envío y Pagos</h2>
        <p style={{ color: '#C05A7A', fontSize: 13, marginBottom: 16 }}>Personaliza la página de envíos y pagos</p>
        {envioError && (
          <div style={{ background: '#FFF0F0', border: '1px solid #FFC0C0', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#D04040' }}>{envioError}</div>
        )}
        {envioSuccess && (
          <div style={{ background: '#F0FFF4', border: '1px solid #C0FFD0', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#208040' }}>{envioSuccess}</div>
        )}
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>INFO DE ENVÍO</label>
          <p style={{ fontSize: 11, color: '#C05A7A', marginBottom: 4 }}>Puntos de entrega, domicilio, condiciones — usa **negritas** y - para listas</p>
          <textarea style={{ ...inputStyle, minHeight: 120, resize: 'vertical' }} value={envioInfo} onChange={e => setEnvioInfo(e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>INFO DE PAGO</label>
          <p style={{ fontSize: 11, color: '#C05A7A', marginBottom: 4 }}>Métodos de pago — usa **negritas**</p>
          <textarea style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} value={pagoInfo} onChange={e => setPagoInfo(e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>INFO DE PREVENTA</label>
          <p style={{ fontSize: 11, color: '#C05A7A', marginBottom: 4 }}>Texto sobre preventa — usa **negritas** y - para listas</p>
          <textarea style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }} value={presaleInfo} onChange={e => setPresaleInfo(e.target.value)} />
        </div>
        <button type="submit" disabled={envioSaving} style={saveBtnStyle(envioSaving)}>
          {envioSaving ? 'Guardando...' : 'Guardar Información'}
        </button>
      </form>

      {/* Section 4: Password */}
      <div style={{ ...sectionStyle, marginBottom: 0 }}>
        <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18, color: '#8B3A4F', marginBottom: 16 }}>🔐 Cambiar Contraseña</h2>
        {pwError && (
          <div style={{ background: '#FFF0F0', border: '1px solid #FFC0C0', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#D04040' }}>{pwError}</div>
        )}
        {pwSuccess && (
          <div style={{ background: '#F0FFF4', border: '1px solid #C0FFD0', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#208040' }}>{pwSuccess}</div>
        )}
        <form onSubmit={handlePasswordChange} style={{ maxWidth: 400 }}>
          <div style={{ marginBottom: 12 }}>
            <label style={labelStyle}>CONTRASEÑA ACTUAL</label>
            <input style={inputStyle} type="password" value={pwCurrent} onChange={e => setPwCurrent(e.target.value)} required />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={labelStyle}>NUEVA CONTRASEÑA</label>
            <input style={inputStyle} type="password" value={pwNew} onChange={e => setPwNew(e.target.value)} required minLength={6} />
          </div>
          <button type="submit" disabled={pwSaving} style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: pwSaving ? '#E8A0B4' : '#8B3A4F', color: 'white', fontSize: 13, fontWeight: 600, cursor: pwSaving ? 'not-allowed' : 'pointer', opacity: pwSaving ? 0.7 : 1 }}>
            {pwSaving ? 'Cambiando...' : 'Cambiar Contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}
