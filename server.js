import http from 'node:http';
import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { db, tx, getSettings, saveSettings, hashPassword, seed } from './db.js';

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = join(process.cwd(), 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json' };

const firstPassword = seed();

/* ---------- yordamchilar ---------- */
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const str = (v, max = 300) => String(v ?? '').trim().slice(0, max);

async function notifyTelegram(text) {
  const { telegramToken: t, telegramChat: c } = getSettings();
  if (!t || !c) return;
  try {
    await fetch(`https://api.telegram.org/bot${t}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: c, text }),
    });
  } catch { /* tarmoq xatosi — e'tiborsiz */ }
}

function addNotification(kind, text) {
  db.prepare('INSERT INTO notifications(kind,text) VALUES(?,?)').run(kind, text);
  notifyTelegram(text);
}

/* ---------- sessiyalar ---------- */
const sessions = new Map();
const failures = new Map();
function login(username, password, ip) {
  const f = failures.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - f.t > 600000) { f.n = 0; f.t = Date.now(); }
  if (f.n >= 10) throw new HttpError(429, 'Juda ko\'p urinish. Keyinroq qayta urinib ko\'ring.');
  const u = db.prepare('SELECT * FROM users WHERE username=?').get(username);
  let ok = false;
  if (u) {
    const h = scryptSync(password, u.salt, 64);
    ok = timingSafeEqual(h, Buffer.from(u.hash, 'hex'));
  }
  if (!ok) { f.n++; failures.set(ip, f); throw new HttpError(401, 'Login yoki parol noto\'g\'ri'); }
  const token = randomBytes(24).toString('hex');
  sessions.set(token, { uid: u.id, exp: Date.now() + 12 * 3600 * 1000 });
  return token;
}
const csessions = new Map();
const cfail = new Map();
function throttle(ip) {
  const f = cfail.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - f.t > 600000) { f.n = 0; f.t = Date.now(); }
  if (f.n >= 15) throw new HttpError(429, 'Juda ko\'p urinish. Keyinroq qayta urinib ko\'ring.');
  return f;
}
function cauthed(req) {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  const s = csessions.get(t);
  if (!s || s.exp < Date.now()) return null;
  return s;
}
function normPhone(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.length === 9) d = '998' + d;
  if (!/^998\d{9}$/.test(d)) throw new HttpError(400, 'Telefon raqamni +998 XX XXX XX XX ko\'rinishida kiriting');
  return d;
}
function newCustomerSession(id) {
  const token = randomBytes(24).toString('hex');
  csessions.set(token, { cid: id, exp: Date.now() + 30 * 24 * 3600 * 1000 });
  return token;
}
function authed(req) {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  const s = sessions.get(t);
  if (!s || s.exp < Date.now()) return null;
  return s;
}

/* ---------- ombor / buyurtma mantig'i ---------- */
function stockOut(pid, qty, note) {
  const p = db.prepare('SELECT stock, min_stock, name, unit FROM products WHERE id=?').get(pid);
  const after = p.stock - qty;
  db.prepare('UPDATE products SET stock=? WHERE id=?').run(after, pid);
  db.prepare("INSERT INTO movements(product_id,type,qty,note) VALUES(?, 'out', ?, ?)").run(pid, qty, note);
  if (p.stock > p.min_stock && after <= p.min_stock) {
    addNotification('lowstock', `⚠️ Kam qoldi: ${p.name} — ${after} ${p.unit} (minimal ${p.min_stock})`);
  }
}

/** Promokodni tekshiradi va chegirma summasini qaytaradi. */
function evalPromo(code, subtotal) {
  const c = str(code, 30).toUpperCase();
  if (!c) return { code: '', discount: 0 };
  const p = db.prepare('SELECT * FROM promos WHERE code=? AND active=1').get(c);
  if (!p) throw new HttpError(404, 'Promokod topilmadi yoki faol emas');
  if (subtotal < p.min_order) throw new HttpError(400, `Bu promokod uchun minimal buyurtma: ${p.min_order.toLocaleString('ru-RU')} so'm`);
  const discount = Math.min(subtotal, Math.round(p.kind === 'percent' ? (subtotal * Math.min(p.value, 100)) / 100 : p.value));
  return { code: c, discount, kind: p.kind, value: p.value };
}

function createOrder({ source, customer, items, delivery, payment, status, promo, customerId = null, lat = null, lng = null }) {
  const S = getSettings();
  if (!Array.isArray(items) || !items.length) throw new HttpError(400, 'Savat bo\'sh');
  return tx(() => {
    const lines = [];
    let subtotal = 0;
    for (const it of items) {
      const p = db.prepare('SELECT * FROM products WHERE id=? AND active=1').get(num(it.id));
      const qty = num(it.qty);
      if (!p || qty <= 0) throw new HttpError(400, 'Tovar topilmadi');
      if (S.modules.inventory && qty > p.stock) throw new HttpError(409, `"${p.name}" yetarli emas (qoldi: ${p.stock} ${p.unit})`);
      lines.push({ p, qty });
      subtotal += p.price * qty;
    }
    const pr = evalPromo(promo, subtotal);
    const discount = pr.discount;
    const fee = delivery === 'delivery' && subtotal - discount < S.freeDeliveryFrom ? S.deliveryFee : 0;
    if (source === 'web' && subtotal < S.minOrder) throw new HttpError(400, `Minimal buyurtma: ${S.minOrder} so'm`);
    const total = subtotal - discount + fee;
    if (pr.code) db.prepare('UPDATE promos SET uses=uses+1 WHERE code=?').run(pr.code);
    let code;
    do { code = String(Math.floor(100000 + Math.random() * 900000)); } while (db.prepare('SELECT 1 FROM orders WHERE code=?').get(code));
    const c = customer || {};
    const done = status === 'done' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null;
    const r = db.prepare(`INSERT INTO orders(code,source,name,phone,address,entrance,floor,apt,note,delivery,payment,status,subtotal,fee,total,done_at,discount,promo,customer_id,lat,lng)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(code, source, str(c.name, 80), str(c.phone, 30), str(c.address, 200), str(c.entrance, 20), str(c.floor, 20), str(c.apt, 20), str(c.note, 300), delivery, payment, status, subtotal, fee, total, done, discount, pr.code, customerId, lat, lng);
    const oid = r.lastInsertRowid;
    for (const { p, qty } of lines) {
      db.prepare('INSERT INTO order_items(order_id,product_id,name,price,cost,qty) VALUES(?,?,?,?,?,?)').run(oid, p.id, p.name, p.price, p.cost, qty);
      stockOut(p.id, qty, `Buyurtma #${code}`);
    }
    if (source === 'web') {
      addNotification('order', `🛒 Yangi buyurtma #${code}: ${c.name || ''} ${c.phone || ''} — ${total.toLocaleString('ru-RU')} so'm`);
    }
    return { id: oid, code, subtotal, discount, fee, total };
  });
}

function setOrderStatus(id, status) {
  const valid = ['new', 'assembling', 'delivering', 'done', 'cancelled'];
  if (!valid.includes(status)) throw new HttpError(400, 'Noto\'g\'ri holat');
  return tx(() => {
    const o = db.prepare('SELECT * FROM orders WHERE id=?').get(id);
    if (!o) throw new HttpError(404, 'Buyurtma topilmadi');
    if (o.status === 'cancelled') throw new HttpError(409, 'Bekor qilingan buyurtmani o\'zgartirib bo\'lmaydi');
    if (status === 'cancelled') {
      for (const it of db.prepare('SELECT * FROM order_items WHERE order_id=?').all(id)) {
        db.prepare('UPDATE products SET stock = stock + ? WHERE id=?').run(it.qty, it.product_id);
        db.prepare("INSERT INTO movements(product_id,type,qty,note) VALUES(?, 'return', ?, ?)").run(it.product_id, it.qty, `Bekor qilindi #${o.code}`);
      }
    }
    const doneAt = status === 'done' ? (o.done_at || new Date().toISOString().slice(0, 19).replace('T', ' ')) : o.done_at;
    db.prepare('UPDATE orders SET status=?, done_at=? WHERE id=?').run(status, status === 'done' ? doneAt : null, id);
    return { ok: true };
  });
}

/* ---------- API marshrutlari ---------- */
const routes = [];
const route = (method, path, handler, auth = false) =>
  routes.push({ method, re: new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), handler, auth });

const publicProduct = (p) => ({ id: p.id, name: p.name, category: p.category, unit: p.unit, price: p.price, old_price: p.old_price, stock: p.stock, emoji: p.emoji, image: p.image, description: p.description, group_name: p.group_name, variant: p.variant, featured: p.featured, sold: p.sold || 0 });

route('GET', '/api/shop', () => {
  const S = getSettings();
  const cats = db.prepare("SELECT DISTINCT category FROM products WHERE active=1 AND category!='' ORDER BY category").all().map((r) => r.category);
  const m = S.modules;
  return {
    storeName: S.storeName, phone: S.phone, address: S.address, workFrom: S.workFrom, workTo: S.workTo,
    deliveryFee: S.deliveryFee, freeDeliveryFrom: S.freeDeliveryFrom, minOrder: S.minOrder, categories: cats,
    modules: { delivery: m.delivery, pickup: m.pickup, payCash: m.payCash, payCardCourier: m.payCardCourier, askEntrance: m.askEntrance, askFloor: m.askFloor, askApartment: m.askApartment },
  };
});

route('GET', '/api/products', (req, res, { query }) => {
  const q = str(query.get('q')).toLowerCase();
  let rows = db.prepare(`SELECT p.*, COALESCE((SELECT SUM(i.qty) FROM order_items i JOIN orders o ON o.id=i.order_id WHERE i.product_id=p.id AND o.status!='cancelled'),0) sold FROM products p WHERE active=1 ORDER BY featured DESC, name`).all();
  if (q) rows = rows.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  return rows.map(publicProduct);
});

route('POST', '/api/register', (req, res, { body, ip }) => {
  const f = throttle(ip);
  const name = str(body.name, 80), pw = String(body.password ?? '');
  if (!name) throw new HttpError(400, 'Ismingizni kiriting');
  const phone = normPhone(body.phone);
  if (pw.length < 6) throw new HttpError(400, 'Parol kamida 6 belgidan iborat bo\'lsin');
  if (db.prepare('SELECT 1 FROM customers WHERE phone=?').get(phone)) { f.n++; cfail.set(ip, f); throw new HttpError(409, 'Bu telefon raqam bilan hisob bor. Kirish bo\'limidan kiring.'); }
  const { salt, hash } = hashPassword(pw);
  const r = db.prepare('INSERT INTO customers(name,phone,salt,hash) VALUES(?,?,?,?)').run(name, phone, salt, hash);
  return { token: newCustomerSession(r.lastInsertRowid), me: { id: r.lastInsertRowid, name, phone } };
});

route('POST', '/api/customer/login', (req, res, { body, ip }) => {
  const f = throttle(ip);
  const phone = normPhone(body.phone);
  const c = db.prepare('SELECT * FROM customers WHERE phone=?').get(phone);
  const ok = c && timingSafeEqual(scryptSync(String(body.password ?? ''), c.salt, 64), Buffer.from(c.hash, 'hex'));
  if (!ok) { f.n++; cfail.set(ip, f); throw new HttpError(401, 'Telefon yoki parol noto\'g\'ri'); }
  return { token: newCustomerSession(c.id), me: { id: c.id, name: c.name, phone: c.phone } };
});

route('GET', '/api/me', (req, res, { session }) => {
  const c = db.prepare('SELECT id,name,phone FROM customers WHERE id=?').get(session.cid);
  if (!c) throw new HttpError(401, 'Hisob topilmadi');
  return c;
}, 'customer');
route('PUT', '/api/me', (req, res, { body, session }) => {
  const name = str(body.name, 80); if (!name) throw new HttpError(400, 'Ismni kiriting');
  db.prepare('UPDATE customers SET name=? WHERE id=?').run(name, session.cid); return { ok: true };
}, 'customer');
route('POST', '/api/me/logout', (req) => { csessions.delete((req.headers.authorization || '').replace('Bearer ', '')); return { ok: true }; }, 'customer');

route('GET', '/api/me/orders', (req, res, { session }) => {
  const rows = db.prepare('SELECT id,code,status,delivery,payment,subtotal,discount,fee,total,address,created_at FROM orders WHERE customer_id=? ORDER BY id DESC LIMIT 50').all(session.cid);
  const it = db.prepare('SELECT name, price, qty FROM order_items WHERE order_id=?');
  return rows.map((o) => ({ ...o, items: it.all(o.id) }));
}, 'customer');

route('GET', '/api/me/addresses', (req, res, { session }) => db.prepare('SELECT * FROM addresses WHERE customer_id=? ORDER BY id DESC').all(session.cid), 'customer');
route('DELETE', '/api/me/addresses/:id', (req, res, { params, session }) => { db.prepare('DELETE FROM addresses WHERE id=? AND customer_id=?').run(num(params.id), session.cid); return { ok: true }; }, 'customer');

const validCoord = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);

route('POST', '/api/orders', (req, res, { body, session }) => {
  const S = getSettings();
  const m = S.modules;
  const acc = db.prepare('SELECT id,name,phone FROM customers WHERE id=?').get(session.cid);
  if (!acc) throw new HttpError(401, 'Hisob topilmadi');
  const delivery = body.delivery === 'pickup' ? 'pickup' : 'delivery';
  if (delivery === 'delivery' && !m.delivery) throw new HttpError(400, 'Yetkazib berish o\'chirilgan');
  if (delivery === 'pickup' && !m.pickup) throw new HttpError(400, 'Olib ketish o\'chirilgan');
  const payment = body.payment === 'card_courier' ? 'card_courier' : 'cash';
  if (payment === 'cash' && !m.payCash) throw new HttpError(400, 'Naqd to\'lov o\'chirilgan');
  if (payment === 'card_courier' && !m.payCardCourier) throw new HttpError(400, 'Karta to\'lovi o\'chirilgan');
  const c = body.customer || {};
  const customer = { name: acc.name, phone: acc.phone, address: c.address, entrance: c.entrance, floor: c.floor, apt: c.apt, note: c.note };
  let lat = null, lng = null;
  if (delivery === 'delivery') {
    if (!str(c.address)) throw new HttpError(400, 'Uy manzilini kiriting');
    lat = Number(body.lat); lng = Number(body.lng);
    if (!validCoord(lat, lng)) throw new HttpError(400, 'Xaritada yetkazish joyini belgilang');
  }
  const out = createOrder({ source: 'web', customer, items: body.items, delivery, payment, status: 'new', promo: body.promo, customerId: acc.id, lat, lng });
  if (delivery === 'delivery' && body.saveAddress) {
    const dup = db.prepare('SELECT 1 FROM addresses WHERE customer_id=? AND address=? AND lat=? AND lng=?').get(acc.id, str(c.address, 200), lat, lng);
    if (!dup) {
      db.prepare('INSERT INTO addresses(customer_id,label,address,entrance,floor,apt,lat,lng) VALUES(?,?,?,?,?,?,?,?)').run(acc.id, str(body.label, 40), str(c.address, 200), str(c.entrance, 20), str(c.floor, 20), str(c.apt, 20), lat, lng);
      db.prepare('DELETE FROM addresses WHERE customer_id=? AND id NOT IN (SELECT id FROM addresses WHERE customer_id=? ORDER BY id DESC LIMIT 10)').run(acc.id, acc.id);
    }
  }
  return out;
}, 'customer');
route('GET', '/api/track', (req, res, { query }) => {
  const code = str(query.get('code'));
  const phone = str(query.get('phone')).replace(/\D/g, '');
  const o = db.prepare('SELECT * FROM orders WHERE code=?').get(code);
  if (!o || !phone || o.phone.replace(/\D/g, '').slice(-9) !== phone.slice(-9)) throw new HttpError(404, 'Buyurtma topilmadi');
  const items = db.prepare('SELECT name, price, qty FROM order_items WHERE order_id=?').all(o.id);
  return { code: o.code, status: o.status, delivery: o.delivery, payment: o.payment, subtotal: o.subtotal, discount: o.discount, fee: o.fee, total: o.total, created_at: o.created_at, items };
});

/* --- admin --- */
route('POST', '/api/promo', (req, res, { body }) => {
  const sub = Math.max(0, num(body.subtotal));
  return evalPromo(body.code, sub);
});

/* --- rasm yuklash (admin) --- */
const UPLOADS = join(process.cwd(), 'data', 'uploads');
route('POST', '/api/admin/upload', async (req, res, { body }) => {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(body.data || ''));
  if (!m) throw new HttpError(400, 'Faqat JPG, PNG yoki WebP rasm yuklash mumkin');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 3_000_000) throw new HttpError(413, 'Rasm juda katta (3 MB gacha)');
  await mkdir(UPLOADS, { recursive: true });
  const name = randomBytes(10).toString('hex') + (m[1] === 'jpeg' ? '.jpg' : '.' + m[1]);
  await writeFile(join(UPLOADS, name), buf);
  return { url: '/uploads/' + name };
}, true);

route('DELETE', '/api/admin/products/:id', (req, res, { params }) => {
  const id = num(params.id);
  const used = db.prepare('SELECT 1 FROM order_items WHERE product_id=? LIMIT 1').get(id);
  if (used) { db.prepare('UPDATE products SET active=0 WHERE id=?').run(id); return { ok: true, hidden: true }; }
  tx(() => { db.prepare('DELETE FROM movements WHERE product_id=?').run(id); db.prepare('DELETE FROM products WHERE id=?').run(id); });
  return { ok: true, hidden: false };
}, true);

/* --- promokodlar --- */
route('GET', '/api/admin/promos', () => db.prepare('SELECT * FROM promos ORDER BY id DESC').all(), true);
route('POST', '/api/admin/promos', (req, res, { body }) => {
  const code = str(body.code, 30).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const kind = body.kind === 'fixed' ? 'fixed' : 'percent';
  const value = num(body.value);
  if (!code || value <= 0 || (kind === 'percent' && value > 100)) throw new HttpError(400, 'Kod va chegirma qiymatini to\'g\'ri kiriting');
  try { db.prepare('INSERT INTO promos(code,kind,value,min_order) VALUES(?,?,?,?)').run(code, kind, value, Math.max(0, num(body.min_order))); }
  catch { throw new HttpError(409, 'Bu kod allaqachon bor'); }
  return { ok: true };
}, true);
route('PUT', '/api/admin/promos/:id', (req, res, { body, params }) => { db.prepare('UPDATE promos SET active=? WHERE id=?').run(body.active ? 1 : 0, num(params.id)); return { ok: true }; }, true);
route('DELETE', '/api/admin/promos/:id', (req, res, { params }) => { db.prepare('DELETE FROM promos WHERE id=?').run(num(params.id)); return { ok: true }; }, true);

/* --- mijozlar bazasi --- */
route('GET', '/api/admin/customers', () => db.prepare(`SELECT c.name, c.phone, 'hisob' kind, COUNT(o.id) orders, COALESCE(SUM(CASE WHEN o.status='done' THEN o.total END),0) spent, COALESCE(MAX(o.created_at), c.created_at) last_order
    FROM customers c LEFT JOIN orders o ON o.customer_id=c.id GROUP BY c.id
    UNION ALL
    SELECT name, phone, 'mehmon' kind, COUNT(*) orders, COALESCE(SUM(CASE WHEN status='done' THEN total END),0) spent, MAX(created_at) last_order
    FROM orders WHERE source='web' AND customer_id IS NULL AND phone!='' GROUP BY substr(replace(replace(replace(phone,' ',''),'+',''),'-',''), -9)
    ORDER BY spent DESC, orders DESC LIMIT 500`).all(), true);
route('POST', '/api/login', (req, res, { body, ip }) => ({ token: login(str(body.username), String(body.password ?? ''), ip) }));

route('GET', '/api/admin/dashboard', () => {
  const S = getSettings();
  const today = "date(done_at,'localtime')=date('now','localtime')";
  const sales = db.prepare(`SELECT COALESCE(SUM(total),0) t, COUNT(*) n,
      COALESCE(SUM(CASE WHEN payment='cash' THEN total END),0) cash,
      COALESCE(SUM(CASE WHEN payment!='cash' THEN total END),0) card
      FROM orders WHERE status='done' AND ${today}`).get();
  const profit = db.prepare(`SELECT COALESCE(SUM((i.price-i.cost)*i.qty),0) p FROM order_items i JOIN orders o ON o.id=i.order_id
      WHERE o.status='done' AND date(o.done_at,'localtime')=date('now','localtime')`).get().p
    - db.prepare(`SELECT COALESCE(SUM(discount),0) d FROM orders WHERE status='done' AND date(done_at,'localtime')=date('now','localtime')`).get().d;
  const open = db.prepare("SELECT COUNT(*) n, COALESCE(SUM(total),0) t FROM orders WHERE status IN ('new','assembling','delivering')").get();
  const fresh = db.prepare("SELECT COUNT(*) n FROM orders WHERE status='new'").get().n;
  const low = db.prepare('SELECT COUNT(*) n FROM products WHERE active=1 AND stock <= min_stock').get().n;
  const top = db.prepare(`SELECT i.name, SUM(i.qty) qty, SUM(i.price*i.qty) revenue FROM order_items i JOIN orders o ON o.id=i.order_id
      WHERE o.status='done' AND o.done_at >= datetime('now','-30 days') GROUP BY i.product_id ORDER BY qty DESC LIMIT 5`).all();
  const slow = db.prepare(`SELECT name, stock, unit FROM products p WHERE active=1 AND stock>0 AND created_at < datetime('now','-30 days')
      AND NOT EXISTS (SELECT 1 FROM order_items i JOIN orders o ON o.id=i.order_id WHERE i.product_id=p.id AND o.status='done' AND o.done_at >= datetime('now','-30 days'))
      ORDER BY stock DESC LIMIT 5`).all();
  const series = db.prepare(`SELECT date(done_at,'localtime') d, SUM(total) t FROM orders WHERE status='done' AND done_at >= datetime('now','-7 days')
      GROUP BY d ORDER BY d`).all();
  const expiring = S.modules.expiry
    ? db.prepare("SELECT name, expiry FROM products WHERE active=1 AND expiry!='' AND expiry <= date('now','+7 days') ORDER BY expiry LIMIT 8").all() : [];
  const todayExp = db.prepare("SELECT COALESCE(SUM(amount),0) t FROM expenses WHERE date(created_at,'localtime')=date('now','localtime')").get().t;
  const value = db.prepare('SELECT COALESCE(SUM(stock*cost),0) cost, COALESCE(SUM(stock*price),0) retail FROM products WHERE active=1').get();
  return { sales, profit, open, fresh, low, top, slow, series, expiring, todayExp, value };
}, true);

route('GET', '/api/admin/products', () => db.prepare('SELECT * FROM products ORDER BY name').all(), true);

function productFields(b) {
  return [str(b.name, 120), str(b.category, 60), str(b.barcode, 40), str(b.unit, 12) || 'dona', num(b.cost), num(b.price), num(b.min_stock, getSettings().lowStockDefault), str(b.expiry, 10), str(b.emoji, 8) || '🛒', b.featured ? 1 : 0, b.active === false || b.active === 0 ? 0 : 1, /^\/uploads\/[\w.-]+$/.test(String(b.image || '')) ? b.image : '', Math.max(0, num(b.old_price)), str(b.description, 600), str(b.group_name, 60), str(b.variant, 30)];
}
route('POST', '/api/admin/products', (req, res, { body }) => {
  if (!str(body.name)) throw new HttpError(400, 'Nomi kerak');
  const f = productFields(body);
  const stock = num(body.stock);
  return tx(() => {
    const r = db.prepare('INSERT INTO products(name,category,barcode,unit,cost,price,min_stock,expiry,emoji,featured,active,image,old_price,description,group_name,variant,stock) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(...f, stock);
    if (stock) db.prepare("INSERT INTO movements(product_id,type,qty,cost,note) VALUES(?, 'in', ?, ?, 'Boshlang''ich qoldiq')").run(r.lastInsertRowid, stock, f[4]);
    return { id: r.lastInsertRowid };
  });
}, true);
route('PUT', '/api/admin/products/:id', (req, res, { body, params }) => {
  const f = productFields(body);
  db.prepare('UPDATE products SET name=?,category=?,barcode=?,unit=?,cost=?,price=?,min_stock=?,expiry=?,emoji=?,featured=?,active=?,image=?,old_price=?,description=?,group_name=?,variant=? WHERE id=?').run(...f, num(params.id));
  return { ok: true };
}, true);
route('POST', '/api/admin/products/:id/receive', (req, res, { body, params }) => {
  const qty = num(body.qty), id = num(params.id);
  if (qty <= 0) throw new HttpError(400, 'Miqdorni kiriting');
  return tx(() => {
    const cost = body.cost !== undefined && body.cost !== '' ? num(body.cost) : db.prepare('SELECT cost FROM products WHERE id=?').get(id).cost;
    const exp = str(body.expiry, 10);
    db.prepare('UPDATE products SET stock=stock+?1, cost=?2, expiry=CASE WHEN ?3 != \'\' THEN ?3 ELSE expiry END WHERE id=?4').run(qty, cost, exp, id);
    db.prepare("INSERT INTO movements(product_id,type,qty,cost,note) VALUES(?, 'in', ?, ?, ?)").run(id, qty, cost, str(body.note) || 'Kirim');
    return { ok: true };
  });
}, true);
route('POST', '/api/admin/products/:id/adjust', (req, res, { body, params }) => {
  const id = num(params.id), real = num(body.stock, NaN);
  if (!Number.isFinite(real) || real < 0) throw new HttpError(400, 'Qoldiqni kiriting');
  return tx(() => {
    const p = db.prepare('SELECT stock FROM products WHERE id=?').get(id);
    db.prepare('UPDATE products SET stock=? WHERE id=?').run(real, id);
    db.prepare("INSERT INTO movements(product_id,type,qty,note) VALUES(?, 'adjust', ?, ?)").run(id, real - p.stock, str(body.note) || 'Inventarizatsiya');
    return { ok: true };
  });
}, true);
route('POST', '/api/admin/products/import', (req, res, { body }) => {
  const rows = Array.isArray(body.rows) ? body.rows : [];
  let added = 0, updated = 0;
  tx(() => {
    for (const r of rows) {
      if (!str(r.name)) continue;
      const ex = str(r.barcode) ? db.prepare('SELECT id FROM products WHERE barcode=?').get(str(r.barcode)) : db.prepare('SELECT id FROM products WHERE name=?').get(str(r.name));
      const f = productFields(r);
      if (ex) {
        db.prepare('UPDATE products SET name=?,category=?,barcode=?,unit=?,cost=?,price=?,min_stock=?,expiry=? WHERE id=?').run(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], ex.id);
        const add = num(r.stock);
        if (add > 0) { db.prepare('UPDATE products SET stock=stock+? WHERE id=?').run(add, ex.id); db.prepare("INSERT INTO movements(product_id,type,qty,cost,note) VALUES(?, 'in', ?, ?, 'Import')").run(ex.id, add, f[4]); }
        updated++;
      } else {
        const st = num(r.stock);
        const ins = db.prepare('INSERT INTO products(name,category,barcode,unit,cost,price,min_stock,expiry,emoji,featured,active,image,old_price,description,group_name,variant,stock) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(...f, st);
        if (st) db.prepare("INSERT INTO movements(product_id,type,qty,cost,note) VALUES(?, 'in', ?, ?, 'Import')").run(ins.lastInsertRowid, st, f[4]);
        added++;
      }
    }
  });
  return { added, updated };
}, true);
route('GET', '/api/admin/products/:id/movements', (req, res, { params }) =>
  db.prepare('SELECT * FROM movements WHERE product_id=? ORDER BY id DESC LIMIT 100').all(num(params.id)), true);

route('GET', '/api/admin/orders', (req, res, { query }) => {
  const st = str(query.get('status'));
  const rows = st ? db.prepare('SELECT * FROM orders WHERE status=? ORDER BY id DESC LIMIT 200').all(st) : db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 200').all();
  const it = db.prepare('SELECT name, price, qty FROM order_items WHERE order_id=?');
  return rows.map((o) => ({ ...o, items: it.all(o.id) }));
}, true);
route('PUT', '/api/admin/orders/:id/status', (req, res, { body, params }) => setOrderStatus(num(params.id), str(body.status)), true);

route('POST', '/api/admin/pos', (req, res, { body }) => {
  const payment = ['cash', 'card'].includes(body.payment) ? body.payment : 'cash';
  return createOrder({ source: 'pos', customer: { name: 'Kassa' }, items: body.items, delivery: 'pickup', payment, status: 'done' });
}, true);

route('GET', '/api/admin/cash', (req, res, { query }) => {
  const from = str(query.get('from')) || new Date().toLocaleDateString('sv');
  const to = str(query.get('to')) || from;
  const sales = db.prepare(`SELECT payment, source, COUNT(*) n, SUM(total) t FROM orders WHERE status='done'
      AND date(done_at,'localtime') BETWEEN ? AND ? GROUP BY payment, source`).all(from, to);
  const expenses = db.prepare("SELECT * FROM expenses WHERE date(created_at,'localtime') BETWEEN ? AND ? ORDER BY id DESC").all(from, to);
  const profit = db.prepare(`SELECT COALESCE(SUM((i.price-i.cost)*i.qty),0) p FROM order_items i JOIN orders o ON o.id=i.order_id
      WHERE o.status='done' AND date(o.done_at,'localtime') BETWEEN ? AND ?`).get(from, to).p
    - db.prepare(`SELECT COALESCE(SUM(discount),0) d FROM orders WHERE status='done' AND date(done_at,'localtime') BETWEEN ? AND ?`).get(from, to).d;
  const cash = sales.filter((s) => s.payment === 'cash').reduce((a, s) => a + s.t, 0);
  const card = sales.filter((s) => s.payment !== 'cash').reduce((a, s) => a + s.t, 0);
  const exp = expenses.reduce((a, e) => a + e.amount, 0);
  return { from, to, cash, card, total: cash + card, expensesTotal: exp, cashInDrawer: cash - exp, profit, netProfit: profit - exp, expenses };
}, true);
route('POST', '/api/admin/expenses', (req, res, { body }) => {
  const a = num(body.amount);
  if (a <= 0) throw new HttpError(400, 'Summani kiriting');
  db.prepare('INSERT INTO expenses(amount,note) VALUES(?,?)').run(a, str(body.note));
  return { ok: true };
}, true);
route('DELETE', '/api/admin/expenses/:id', (req, res, { params }) => { db.prepare('DELETE FROM expenses WHERE id=?').run(num(params.id)); return { ok: true }; }, true);

route('GET', '/api/admin/notifications', (req, res, { query }) => {
  const since = num(query.get('since'));
  return db.prepare('SELECT * FROM notifications WHERE id>? ORDER BY id DESC LIMIT 30').all(since);
}, true);

route('GET', '/api/admin/lowstock', () =>
  db.prepare('SELECT id,name,stock,min_stock,unit,cost FROM products WHERE active=1 AND stock <= min_stock ORDER BY (stock*1.0/NULLIF(min_stock,0)), name').all(), true);

route('GET', '/api/admin/settings', () => getSettings(), true);
route('PUT', '/api/admin/settings', (req, res, { body }) => {
  const patch = {};
  for (const k of ['storeName', 'phone', 'address', 'workFrom', 'workTo', 'telegramToken', 'telegramChat']) if (k in body) patch[k] = str(body[k], 200);
  for (const k of ['deliveryFee', 'freeDeliveryFrom', 'minOrder', 'lowStockDefault']) if (k in body) patch[k] = Math.max(0, num(body[k]));
  if (body.modules && typeof body.modules === 'object') {
    patch.modules = {};
    for (const [k, v] of Object.entries(body.modules)) patch.modules[k] = !!v;
  }
  saveSettings(patch);
  return getSettings();
}, true);
route('POST', '/api/admin/password', (req, res, { body, session }) => {
  const pw = String(body.password ?? '');
  if (pw.length < 8) throw new HttpError(400, 'Parol kamida 8 belgidan iborat bo\'lsin');
  const { salt, hash } = hashPassword(pw);
  db.prepare('UPDATE users SET salt=?, hash=? WHERE id=?').run(salt, hash, session.uid);
  return { ok: true };
}, true);
route('POST', '/api/admin/telegram-test', async () => { await notifyTelegram('✅ Do\'kon tizimi: Telegram ulandi'); return { ok: true }; }, true);

/* ---------- HTTP server ---------- */
async function readBody(req) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 6_000_000) throw new HttpError(413, 'Juda katta so\'rov'); chunks.push(c); }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new HttpError(400, 'JSON xato'); }
}
const send = (res, code, data, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname.startsWith('/api/')) {
      for (const r of routes) {
        if (r.method !== req.method) continue;
        const m = r.re.exec(url.pathname);
        if (!m) continue;
        const session = r.auth === 'customer' ? cauthed(req) : r.auth ? authed(req) : null;
        if (r.auth && !session) throw new HttpError(401, 'Kirish talab qilinadi');
        const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readBody(req) : {};
        const out = await r.handler(req, res, { body, query: url.searchParams, params: m.groups || {}, ip: req.socket.remoteAddress, session });
        return send(res, 200, out ?? { ok: true });
      }
      throw new HttpError(404, 'Topilmadi');
    }
    if (url.pathname.startsWith('/uploads/')) {
      const uf = normalize(join(UPLOADS, url.pathname.slice(9)));
      if (!uf.startsWith(UPLOADS) || !existsSync(uf)) return send(res, 404, 'Topilmadi', 'text/plain; charset=utf-8');
      res.writeHead(200, { 'content-type': MIME[extname(uf)] || 'application/octet-stream', 'cache-control': 'public, max-age=604800', 'x-content-type-options': 'nosniff' });
      return res.end(await readFile(uf));
    }
    let p = url.pathname === '/' ? '/index.html' : url.pathname === '/admin' ? '/admin.html' : url.pathname;
    const file = normalize(join(PUBLIC, p));
    if (!file.startsWith(PUBLIC) || !existsSync(file) || !statSync(file).isFile()) return send(res, 404, 'Topilmadi', 'text/plain; charset=utf-8');
    send(res, 200, await readFile(file), MIME[extname(file)] || 'application/octet-stream');
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.code, { error: e.message });
    console.error(e);
    send(res, 500, { error: 'Server xatosi' });
  }
});

server.listen(PORT, () => {
  console.log(`\n  Do'kon tizimi ishga tushdi:  http://localhost:${PORT}`);
  console.log(`  Admin panel:                 http://localhost:${PORT}/admin`);
  if (firstPassword) console.log(`\n  Birinchi kirish ->  login: admin   parol: ${firstPassword}\n  (Sozlamalar bo'limidan parolni almashtiring)\n`);
});
