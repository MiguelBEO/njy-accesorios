-- N&J Accesorios - Database Schema

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  precio REAL NOT NULL,
  categoria TEXT NOT NULL DEFAULT '',
  categoria_slug TEXT NOT NULL DEFAULT '',
  imagen TEXT DEFAULT '',
  galeria TEXT DEFAULT '[]',
  destacado INTEGER DEFAULT 0,
  presale INTEGER DEFAULT 0,
  agotado INTEGER DEFAULT 0,
  tipo_oferta TEXT DEFAULT '',
  precio_oferta REAL DEFAULT NULL,
  paquete_texto TEXT DEFAULT '',
  opciones TEXT DEFAULT '',
  descripcion TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  descripcion TEXT DEFAULT '',
  icon TEXT DEFAULT '💎',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  expires_at TEXT NOT NULL DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  data BLOB NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS newsletter (
  email TEXT PRIMARY KEY,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS newsletter_wa (
  telefono TEXT PRIMARY KEY,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Default settings
INSERT OR IGNORE INTO settings VALUES ('admin_user', 'NoraWrite');
INSERT OR IGNORE INTO settings VALUES ('admin_pass', 'lcdll22');
INSERT OR IGNORE INTO settings VALUES ('site_logo', '/images/placeholder.svg');
INSERT OR IGNORE INTO settings VALUES ('site_name', 'N&J Accesorios y Belleza');
INSERT OR IGNORE INTO settings VALUES ('site_tagline', 'Detalles que te hacen brillar');
INSERT OR IGNORE INTO settings VALUES ('whatsapp', '526181578134');
INSERT OR IGNORE INTO settings VALUES ('about_content_1', 'Somos una marca personal mexicana. Seleccionamos cuidadosamente cada accesorio y producto de belleza pensando en ti, trabajando con proveedores de confianza para traerte lo mejor en estilo y calidad.');
INSERT OR IGNORE INTO settings VALUES ('about_content_2', 'Desde collares y anillos hasta labiales y más, cada pieza en nuestro catálogo es elegida especialmente para que encuentres esos detalles que te hacen brillar. Creemos que la verdadera belleza está en los pequeños detalles.');
INSERT OR IGNORE INTO settings VALUES ('about_mision', 'Seleccionar y ofrecer accesorios y productos de belleza accesibles y de calidad que realcen tu estilo único, con el toque cálido y personal que nos caracteriza.');
INSERT OR IGNORE INTO settings VALUES ('about_vision', 'Ser la marca personal de accesorios y belleza de referencia en México, reconocida por nuestra curaduría cuidadosa y el amor que ponemos en cada detalle.');
INSERT OR IGNORE INTO settings VALUES ('about_valores', 'Calidad en cada selección, amor por los detalles, calidez mexicana y la convicción de que todos merecen sentirse especiales.');
INSERT OR IGNORE INTO settings VALUES ('about_quote', 'La verdadera belleza está en los pequeños detalles — esos que te hacen brillar y te recuerdan lo increíble que eres.');
INSERT OR IGNORE INTO settings VALUES ('envio_info', '📍 **Puntos de entrega en Durango:**\n- CBTIS #89\n- Juan Lira / Lucio Cabañas\n- SEP / Zona Centro\n\n🚚 **A domicilio:**\n- Disponible a partir de las 4:00 pm\n- Costo extra dependiendo de la zona\n- Cerca de Blvd. Durango y zonas aledañas\n\n💰 **Pedido mínimo:** $100 MXN');
INSERT OR IGNORE INTO settings VALUES ('pago_info', '💵 **Efectivo** — Al recibir tu pedido\n📱 **Transferencia** — SPEI / Mercado Pago\n💳 **Tarjetas** — Débito / Crédito');
INSERT OR IGNORE INTO settings VALUES ('presale_info', '🔄 **Preventa**\nLos productos nuevos se lanzan en preventa con 2 a 3 semanas de anticipación. Esto nos permite asegurar tu talla, evitar inventario muerto y ofrecer los mejores precios.\n\nAl comprar en preventa, apartas tu producto y lo recibes apenas llegue a nuestro taller.');

-- Default categories
INSERT OR IGNORE INTO categories (slug, title, descripcion, icon) VALUES
  ('collares', 'Collares', 'Collares elegantes y delicados', '💎'),
  ('anillos', 'Anillos', 'Anillos para toda ocasi��n', '💍'),
  ('labiales', 'Labiales', 'Labiales de larga duraci��n', '💄'),
  ('aretes', 'Aretes', 'Aretes que complementan tu look', '✨'),
  ('pulseras', 'Pulseras', 'Pulseras artesanales', '📿'),
  ('sets', 'Sets', 'Sets completos de accesorios', '🎀');
