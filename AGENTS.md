# N&J Accesorios y Belleza — Proyecto Completo

## Sesión: 2026-07-06

### Stack
- **Framework:** Astro 5 + Tailwind CSS 3 + React
- **Backend:** Cloudflare D1 (SQLite serverless) + Pages Functions
- **Auth:** Sesión por cookie (usuario/clave en DB)
- **Admin:** React SPA en `/admin` con login, dashboard, CRUDs
- **Carrito:** localStorage + checkout WhatsApp
- **WhatsApp:** +52 618 157 8134
- **Instagram:** @accesoriosnyv
- **Hosting:** Cloudflare Pages (https://njy-accesorios.pages.dev)

### Admin Panel
- **URL:** https://njy-accesorios.pages.dev/admin
- **Credenciales:** se guardan en la tabla `settings` de D1 (`admin_user`, `admin_pass`). No se versionan.
- Cambiar la contraseña desde **Configuración** después del primer login.
- Secciones: Dashboard, Productos (CRUD+imágenes), Categorías (CRUD), Configuración (CRUD+imágenes+WhatsApp)
- Sidebar siempre visible en desktop (fijo a la izquierda), drawer deslizante en mobile
- Top bar solo muestra hamburger + brand + logout; logout label oculto en mobile (solo icono)
- En desktop, top bar tiene `margin-left: 260px` para no solaparse con el sidebar

### Imágenes
- Subida drag-and-drop desde ProductForm y SettingsPage → `POST /api/upload` → guarda BLOB en tabla `images` de D1
- Sirve por `GET /api/images/[id]` con `Cache-Control: public, max-age=31536000, immutable`
- Tipos permitidos: JPEG, PNG, WebP, GIF, AVIF — Máx 5MB
- Fallback a URL externa si se pega una URL directamente
- Fondos: `object-contain` + gradiente rose/cream para transparentes y PNGs
- `saveImage` almacena como `ArrayBuffer` (vía `.buffer.slice()`) para compatibilidad D1
- `GET /api/images/[id]` convierte robustamente: `ArrayBuffer` → `Uint8Array`, maneja `byteOffset`

### Estructura del proyecto
```
njy-accesorios/
├── src/
│   ├── lib/
│   │   ├── db.ts           # Funciones D1 (productos, categorías, settings, imágenes)
│   │   └── auth.ts         # Login/logout/validación de sesión
│   ├── pages/
│   │   ├── index.astro     # Inicio (SSR, datos desde D1)
│   │   ├── productos.astro # Catálogo con filtros
│   │   ├── producto/[slug].astro  # Detalle de producto
│   │   ├── sobre-nosotros.astro   # Sobre la marca
│   │   ├── api/
│   │   │   ├── auth/login.ts, logout.ts, me.ts
│   │   │   ├── products/index.ts, [slug].ts
│   │   │   ├── categories/index.ts, [slug].ts
│   │   │   ├── settings/index.ts
│   │   │   ├── upload.ts           # POST: subir imagen a D1
│   │   │   └── images/[id].ts      # GET: servir imagen con cache
│   │   └── admin/[...path].astro  # Admin SPA shell
│   ├── components/
│   │   ├── admin/          # React components del admin (9 archivos)
│   │   ├── Navbar, Footer, CartDrawer, etc.
│   │   └── ProductCard, ProductGrid
│   ├── layouts/Layout.astro
│   └── styles/global.css
├── db/schema.sql           # Esquema D1 (products, categories, settings, sessions, images)
├── wrangler.toml           # Config Cloudflare (binding D1)
├── astro.config.mjs        # output: 'server', adapter: @astrojs/cloudflare
└── package.json
```

### Diseño Visual
- **Paleta:** Rosa pálido #F5E1E4, Rosa medio #E8A0B4, Dorado #D4AF37, Marfil #FFF8F0, Rosa profundo #8B3A4F
- **Tipografía:** Playfair Display (títulos), Montserrat (cuerpo), Great Vibes (script)
- **Mobile-first:** Tab bar inferior en móvil, drawer carrito, filtros swipe

### Comandos
- `npm run dev` — desarrollo local
- `npm run build` — build local
- `npm run db:migrate` — ejecutar schema.sql en D1 remoto
- `npx wrangler pages deploy dist --project-name njy-accesorios --branch main` — deploy directo

### D1 Database
- **Nombre:** njy-db
- **ID:** 6dc110f1-5390-4fb8-8ae3-61396f104def
- **Tablas:** products, categories, settings, sessions, images
- **Binding:** DB (configurado en Pages dashboard)

### Build
- Comando: `npm run build`
- Output: `dist/` (contiene `_worker.js/` para SSR)
- Adapter: `@astrojs/cloudflare` con `output: 'server'`
