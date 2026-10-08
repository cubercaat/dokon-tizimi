import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync } from 'node:crypto';
import { mkdirSync } from 'node:fs';

mkdirSync('data', { recursive: true });
export const db = new DatabaseSync('data/shop.db');
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT DEFAULT '', barcode TEXT DEFAULT '',
  unit TEXT DEFAULT 'dona', cost REAL DEFAULT 0, price REAL DEFAULT 0, stock REAL DEFAULT 0,
  min_stock REAL DEFAULT 5, expiry TEXT DEFAULT '', emoji TEXT DEFAULT '🛒', featured INTEGER DEFAULT 0,
  active INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS movements (
  id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, type TEXT NOT NULL, qty REAL NOT NULL,
  cost REAL DEFAULT 0, note TEXT DEFAULT '', created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, source TEXT DEFAULT 'web', name TEXT DEFAULT '', phone TEXT DEFAULT '',
  address TEXT DEFAULT '', entrance TEXT DEFAULT '', floor TEXT DEFAULT '', apt TEXT DEFAULT '', note TEXT DEFAULT '',
  delivery TEXT DEFAULT 'delivery', payment TEXT DEFAULT 'cash', status TEXT DEFAULT 'new',
  subtotal REAL DEFAULT 0, fee REAL DEFAULT 0, total REAL DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  done_at TEXT
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, product_id INTEGER NOT NULL,
  name TEXT NOT NULL, price REAL NOT NULL, cost REAL DEFAULT 0, qty REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY, amount REAL NOT NULL, note TEXT DEFAULT '', created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL, text TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
`);

/* ---- migratsiyalar (eski bazalar buzilmasligi uchun) ---- */
function addColumn(table, col, def) {
  const has = db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === col);
  if (!has) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
}
addColumn('products', 'image', "TEXT DEFAULT ''");
addColumn('products', 'old_price', 'REAL DEFAULT 0');
addColumn('products', 'description', "TEXT DEFAULT ''");
addColumn('products', 'group_name', "TEXT DEFAULT ''");
addColumn('products', 'variant', "TEXT DEFAULT ''");
addColumn('orders', 'discount', 'REAL DEFAULT 0');
addColumn('orders', 'promo', "TEXT DEFAULT ''");
db.exec(`CREATE TABLE IF NOT EXISTS promos (
  id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, kind TEXT DEFAULT 'percent', value REAL NOT NULL,
  min_order REAL DEFAULT 0, active INTEGER DEFAULT 1, uses INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);

db.exec(`CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);
db.exec(`CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, label TEXT DEFAULT '', address TEXT NOT NULL, entrance TEXT DEFAULT '', floor TEXT DEFAULT '', apt TEXT DEFAULT '',
  lat REAL, lng REAL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);
addColumn('orders', 'customer_id', 'INTEGER');
addColumn('orders', 'lat', 'REAL');
addColumn('orders', 'lng', 'REAL');
export const DEFAULT_SETTINGS = {
  storeName: "Mening do'konim",
  phone: '+998 90 000 00 00',
  address: '',
  workFrom: '08:00',
  workTo: '23:00',
  deliveryFee: 15000,
  freeDeliveryFrom: 200000,
  minOrder: 0,
  lowStockDefault: 5,
  telegramToken: '',
  telegramChat: '',
  modules: {
    inventory: true, pricing: true, lowStock: true, topProducts: true, cashReport: true,
    expenses: true, expiry: true, pos: true,
    delivery: true, pickup: true, payCash: true, payCardCourier: true,
    askEntrance: true, askFloor: true, askApartment: true,
  },
};

export function getSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const s = structuredClone(DEFAULT_SETTINGS);
  for (const r of rows) {
    try {
      const v = JSON.parse(r.value);
      if (r.key === 'modules') Object.assign(s.modules, v);
      else s[r.key] = v;
    } catch { /* ignore */ }
  }
  return s;
}

export function saveSettings(patch) {
  const up = db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value');
  const cur = getSettings();
  for (const k of Object.keys(DEFAULT_SETTINGS)) {
    if (!(k in patch)) continue;
    let v = patch[k];
    if (k === 'modules') v = { ...cur.modules, ...v };
    up.run(k, JSON.stringify(v));
  }
}

export function hashPassword(pw, salt = randomBytes(16).toString('hex')) {
  return { salt, hash: scryptSync(pw, salt, 64).toString('hex') };
}

export function tx(fn) {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { db.exec('ROLLBACK'); throw e; }
}

/** Birinchi ishga tushirishda admin va namunaviy tovarlar yaratiladi. */
export function seed() {
  let firstPassword = null;
  if (!db.prepare('SELECT 1 FROM users LIMIT 1').get()) {
    firstPassword = process.env.ADMIN_PASSWORD || randomBytes(5).toString('hex');
    const { salt, hash } = hashPassword(firstPassword);
    db.prepare('INSERT INTO users(username,salt,hash) VALUES(?,?,?)').run('admin', salt, hash);
  }
  if (!db.prepare('SELECT 1 FROM products LIMIT 1').get()) {
    const demo = [
      ['Non (patir)', 'Non mahsulotlari', '1000001', 'dona', 3000, 4500, 40, 10, '🥖', 1],
      ['Sut 1 litr', 'Sut mahsulotlari', '1000002', 'dona', 9000, 12000, 24, 8, '🥛', 1],
      ['Qatiq 0.5 litr', 'Sut mahsulotlari', '1000003', 'dona', 5000, 7000, 3, 6, '🥣', 0],
      ['Tuxum (10 dona)', 'Oziq-ovqat', '1000004', 'quti', 15000, 19000, 18, 6, '🥚', 1],
      ['Guruch (Lazer)', 'Oziq-ovqat', '1000005', 'kg', 14000, 18000, 60, 15, '🍚', 0],
      ['Qand', 'Oziq-ovqat', '1000006', 'kg', 11000, 14000, 35, 10, '🍬', 0],
      ['Yog\' (kungaboqar) 1 l', 'Oziq-ovqat', '1000007', 'dona', 17000, 21000, 12, 5, '🫒', 0],
      ['Choy qora 100 g', 'Ichimliklar', '1000008', 'dona', 9000, 12500, 30, 8, '🍵', 0],
      ['Coca-Cola 0.25 l', 'Ichimliklar', '1000101', 'dona', 3500, 5000, 36, 10, '🥤', 1, 'Coca-Cola', '0.25 l'],
      ['Coca-Cola 0.5 l', 'Ichimliklar', '1000102', 'dona', 5500, 7500, 40, 10, '🥤', 1, 'Coca-Cola', '0.5 l'],
      ['Coca-Cola 1 l', 'Ichimliklar', '1000103', 'dona', 8000, 10500, 30, 10, '🥤', 1, 'Coca-Cola', '1 l'],
      ['Coca-Cola 1.5 l', 'Ichimliklar', '1000009', 'dona', 9500, 12000, 48, 12, '🥤', 1, 'Coca-Cola', '1.5 l'],
      ['Coca-Cola 2 l', 'Ichimliklar', '1000104', 'dona', 11500, 14500, 24, 8, '🥤', 1, 'Coca-Cola', '2 l'],
      ['Pepsi 0.5 l', 'Ichimliklar', '1000111', 'dona', 5300, 7200, 30, 10, '🥤', 0, 'Pepsi', '0.5 l'],
      ['Pepsi 1 l', 'Ichimliklar', '1000112', 'dona', 7800, 10000, 28, 10, '🥤', 0, 'Pepsi', '1 l'],
      ['Pepsi 1.5 l', 'Ichimliklar', '1000113', 'dona', 9200, 11500, 22, 8, '🥤', 0, 'Pepsi', '1.5 l'],
      ['Pepsi 2 l', 'Ichimliklar', '1000114', 'dona', 11000, 14000, 18, 8, '🥤', 0, 'Pepsi', '2 l'],
      ['Fanta 0.5 l', 'Ichimliklar', '1000121', 'dona', 5300, 7200, 26, 10, '🍊', 0, 'Fanta', '0.5 l'],
      ['Fanta 1 l', 'Ichimliklar', '1000122', 'dona', 7800, 10000, 20, 10, '🍊', 0, 'Fanta', '1 l'],
      ['Fanta 1.5 l', 'Ichimliklar', '1000123', 'dona', 9200, 11500, 16, 8, '🍊', 0, 'Fanta', '1.5 l'],
      ['Lay\'s chips 50 g', 'Snack', '1000131', 'dona', 4500, 6500, 40, 12, '🍟', 1, 'Lay\'s chips', '50 g'],
      ['Lay\'s chips 100 g', 'Snack', '1000132', 'dona', 8000, 11000, 30, 10, '🍟', 1, 'Lay\'s chips', '100 g'],
      ['Lay\'s chips 150 g', 'Snack', '1000133', 'dona', 11000, 15000, 20, 8, '🍟', 1, 'Lay\'s chips', '150 g'],
      ['Mineral suv 1.5 l', 'Ichimliklar', '1000010', 'dona', 3000, 4500, 4, 10, '💧', 0],
      ['Olma', 'Meva va sabzavot', '1000011', 'kg', 8000, 12000, 25, 8, '🍎', 1],
      ['Banan', 'Meva va sabzavot', '1000012', 'kg', 16000, 22000, 14, 5, '🍌', 0],
      ['Pomidor', 'Meva va sabzavot', '1000013', 'kg', 7000, 11000, 20, 6, '🍅', 0],
      ['Tovuq go\'shti', 'Go\'sht', '1000014', 'kg', 32000, 42000, 16, 5, '🍗', 1],
      ['Shokolad', 'Shirinliklar', '1000015', 'dona', 6000, 9000, 50, 10, '🍫', 0],
      ['Sovun', 'Maishiy buyumlar', '1000016', 'dona', 3500, 5500, 22, 6, '🧼', 0],
    ];
    const ins = db.prepare('INSERT INTO products(name,category,barcode,unit,cost,price,stock,min_stock,emoji,featured,group_name,variant) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)');
    const mv = db.prepare("INSERT INTO movements(product_id,type,qty,cost,note) VALUES(?,?,?,?,?)");
    tx(() => {
      for (const d of demo) {
        const r = ins.run(d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9], d[10] || '', d[11] || '');
        mv.run(r.lastInsertRowid, 'in', d[6], d[4], 'Boshlang\'ich qoldiq');
      }
    });
  }
  return firstPassword;
}
