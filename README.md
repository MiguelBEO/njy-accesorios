# N&J Accesorios y Belleza

E-commerce de accesorios y belleza con catálogo, carrito y checkout por WhatsApp, más un panel de administración propio.

[![En vivo](https://img.shields.io/badge/demo-en%20vivo-E8A0B4)](https://njy-accesorios.pages.dev)
![Astro](https://img.shields.io/badge/Astro-5-BC52EE)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Cloudflare](https://img.shields.io/badge/Cloudflare-D1%20%2B%20Pages-F38020)

![Captura de la tienda](docs/screenshot-home.png)

## Características

- Catálogo con categorías, filtros y búsqueda.
- Carrito persistente en `localStorage` y checkout por WhatsApp.
- Páginas de producto con galería, tallas/stock y productos relacionados.
- Panel admin con login, dashboard y CRUD de productos, categorías y configuración.
- Subida de imágenes a Cloudflare D1 (BLOB) y servido con caché inmutable.
- Diseño mobile-first con tab bar, drawer de carrito y estética de marca.

## Stack

| Capa | Tecnologías |
|---|---|
| Framework | Astro 5 (SSR) + React 19 |
| Estilos | Tailwind CSS 3 + DaisyUI |
| Datos | Cloudflare D1 (SQLite serverless) |
| API | Astro Pages Functions (`/api/*`) |
| Auth | Cookie de sesión + hash SHA-256 con salt |
| Hosting | Cloudflare Pages |

## Estructura

```
src/
├── lib/
│   ├── db.ts          # Consultas a D1
│   └── auth.ts        # Login, sesión y hash de contraseña
├── pages/
│   ├── index.astro
│   ├── productos.astro
│   ├── producto/[slug].astro
│   ├── sobre-nosotros.astro
│   ├── api/           # auth, products, categories, settings, upload, images
│   └── admin/         # Shell del panel
├── components/
│   ├── admin/         # Login, dashboard, CRUDs
│   └── ...            # Navbar, Footer, CartDrawer, ProductCard
└── layouts/
db/schema.sql          # Esquema D1
wrangler.toml          # Binding de D1
```

## Cómo correrlo

```bash
npm install
npm run dev        # http://localhost:4321
npm run build
npm run preview
```

### Base de datos local

El proyecto usa el binding `DB` de Cloudflare D1 definido en `wrangler.toml`.

```bash
# Aplicar el esquema a la base local
npx wrangler d1 execute njy-db --local --file=db/schema.sql

# Aplicar el esquema a la base remota
npm run db:migrate
```

### Deploy

```bash
npm run build
npx wrangler pages deploy dist --project-name njy-accesorios --branch main
```

## Panel admin

- URL: `/admin`
- Las credenciales se guardan en la tabla `settings` de D1 (`admin_user`, `admin_pass`).
- La contraseña se hashea en el primer login. **No se publican credenciales en el repositorio.**
- Cambiar la contraseña desde **Configuración** después del primer ingreso.

## Seguridad

- Sesiones con cookie `HttpOnly`, `SameSite=Lax` y expiración de 7 días.
- Hash de contraseña con salt (SHA-256; para producción se recomienda PBKDF2/Argon2).
- Validación de tipo y tamaño en la subida de imágenes (máx. 5 MB).
- Consultas parametrizadas en D1.

## Roadmap

- [ ] Migrar el hash de contraseña a Argon2/PBKDF2.
- [ ] Tests de los endpoints principales.
- [ ] CI con GitHub Actions.
- [ ] Panel de pedidos (hoy el checkout es por WhatsApp).

## Licencia

MIT. Ver [LICENSE](LICENSE).
