/* DEMO rejimi: server o'rniga brauzerning ichida ishlaydigan "soxta" API.
   Ma'lumotlar faqat shu brauzerning localStorage'ida saqlanadi. Haqiqiy server (server.js) mantig'idan ko'chirilgan. */
(function () {
  window.__DEMO__ = true;
  const KEY = 'dokon_demo_v1';
  const nowStr = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
  const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
  const str = (v, m = 300) => String(v ?? '').trim().slice(0, m);
  const localDate = (s) => (s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('sv') : '');
  const todayStr = () => new Date().toLocaleDateString('sv');
  const addDays = (d, n) => new Date(Date.now() + n * 864e5).toLocaleDateString('sv');
  class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

  const DEFAULT_SETTINGS = {
    storeName: "Mening do'konim", phone: '+998 90 000 00 00', address: '', workFrom: '08:00', workTo: '23:00',
    deliveryFee: 15000, freeDeliveryFrom: 200000, minOrder: 0, lowStockDefault: 5, telegramToken: '', telegramChat: '',
    modules: { inventory: true, pricing: true, lowStock: true, topProducts: true, cashReport: true, expenses: true, expiry: true, pos: true,
      delivery: true, pickup: true, payCash: true, payCardCourier: true, askEntrance: true, askFloor: true, askApartment: true },
  };

  async function sha(s) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('dokon-demo:' + s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  function seed() {
    const rows = [
      ['Non (patir)', 'Non mahsulotlari', '1000001', 'dona', 3000, 4500, 40, 10, '🥖', 1],
      ['Sut 1 litr', 'Sut mahsulotlari', '1000002', 'dona', 9000, 12000, 24, 8, '🥛', 1],
      ['Qatiq 0.5 litr', 'Sut mahsulotlari', '1000003', 'dona', 5000, 7000, 3, 6, '🥣', 0],
      ['Tuxum (10 dona)', 'Oziq-ovqat', '1000004', 'quti', 15000, 19000, 18, 6, '🥚', 1],
      ['Guruch (Lazer)', 'Oziq-ovqat', '1000005', 'kg', 14000, 18000, 60, 15, '🍚', 0],
      ['Qand', 'Oziq-ovqat', '1000006', 'kg', 11000, 14000, 35, 10, '🍬', 0],
      ["Yog' (kungaboqar) 1 l", 'Oziq-ovqat', '1000007', 'dona', 17000, 21000, 12, 5, '🫒', 0],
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
      ["Lay's chips 50 g", 'Snack', '1000131', 'dona', 4500, 6500, 40, 12, '🍟', 1, "Lay's chips", '50 g'],
      ["Lay's chips 100 g", 'Snack', '1000132', 'dona', 8000, 11000, 30, 10, '🍟', 1, "Lay's chips", '100 g'],
      ["Lay's chips 150 g", 'Snack', '1000133', 'dona', 11000, 15000, 20, 8, '🍟', 1, "Lay's chips", '150 g'],
      ['Mineral suv 1.5 l', 'Ichimliklar', '1000010', 'dona', 3000, 4500, 4, 10, '💧', 0],
      ['Olma', 'Meva va sabzavot', '1000011', 'kg', 8000, 12000, 25, 8, '🍎', 1],
      ['Banan', 'Meva va sabzavot', '1000012', 'kg', 16000, 22000, 14, 5, '🍌', 0],
      ['Pomidor', 'Meva va sabzavot', '1000013', 'kg', 7000, 11000, 20, 6, '🍅', 0],
      ["Tovuq go'shti", "Go'sht", '1000014', 'kg', 32000, 42000, 16, 5, '🍗', 1],
      ['Shokolad', 'Shirinliklar', '1000015', 'dona', 6000, 9000, 50, 10, '🍫', 0],
      ['Sovun', 'Maishiy buyumlar', '1000016', 'dona', 3500, 5500, 22, 6, '🧼', 0],
    ];
    const db = { seq: { p: 0, o: 0, m: 0, n: 0, e: 0, c: 0, a: 0, pr: 0 }, settings: DEFAULT_SETTINGS, adminHash: null, products: [], movements: [], orders: [], items: [], expenses: [], notifications: [], promos: [], customers: [], addresses: [], sessions: {} };
    for (const d of rows) {
      const p = { id: ++db.seq.p, name: d[0], category: d[1], barcode: d[2], unit: d[3], cost: d[4], price: d[5], stock: d[6], min_stock: d[7], expiry: '', emoji: d[8], featured: d[9], active: 1, created_at: nowStr(), image: '', old_price: 0, description: '', group_name: d[10] || '', variant: d[11] || '' };
      db.products.push(p);
      db.movements.push({ id: ++db.seq.m, product_id: p.id, type: 'in', qty: d[6], cost: d[4], note: "Boshlang'ich qoldiq", created_at: nowStr() });
    }
    const olma = db.products.find((p) => p.name === 'Olma'); olma.old_price = 15000;
    db.promos.push({ id: ++db.seq.pr, code: 'YANGI10', kind: 'percent', value: 10, min_order: 0, active: 1, uses: 0, created_at: nowStr() });
    return db;
  }

  let DB;
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch { DB = null; }
  if (!DB) DB = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch { /* joy yetmadi */ } };
  window.__demoReset = () => { try { localStorage.removeItem(KEY); } catch { /* */ } location.reload(); };

  const S = () => DB.settings;
  const mods = () => ({ ...DEFAULT_SETTINGS.modules, ...DB.settings.modules });
  const getProduct = (id) => DB.products.find((p) => p.id === id);
  const itemsOf = (oid) => DB.items.filter((i) => i.order_id === oid);

  function addNotification(kind, text) { DB.notifications.push({ id: ++DB.seq.n, kind, text, created_at: nowStr() }); }
  function stockOut(pid, qty, note) {
    const p = getProduct(pid); const after = p.stock - qty;
    const before = p.stock; p.stock = after;
    DB.movements.push({ id: ++DB.seq.m, product_id: pid, type: 'out', qty, cost: 0, note, created_at: nowStr() });
    if (before > p.min_stock && after <= p.min_stock) addNotification('lowstock', `⚠️ Kam qoldi: ${p.name} — ${after} ${p.unit} (minimal ${p.min_stock})`);
  }
  function evalPromo(code, subtotal) {
    const c = str(code, 30).toUpperCase();
    if (!c) return { code: '', discount: 0 };
    const p = DB.promos.find((x) => x.code === c && x.active);
    if (!p) throw new HttpError(404, 'Promokod topilmadi yoki faol emas');
    if (subtotal < p.min_order) throw new HttpError(400, `Bu promokod uchun minimal buyurtma: ${p.min_order.toLocaleString('ru-RU')} so'm`);
    const discount = Math.min(subtotal, Math.round(p.kind === 'percent' ? (subtotal * Math.min(p.value, 100)) / 100 : p.value));
    return { code: c, discount, kind: p.kind, value: p.value };
  }
  function createOrder({ source, customer, items, delivery, payment, status, promo, customerId = null, lat = null, lng = null }) {
    if (!Array.isArray(items) || !items.length) throw new HttpError(400, "Savat bo'sh");
    const snapshot = JSON.stringify(DB);
    try {
      const lines = []; let subtotal = 0;
      for (const it of items) {
        const p = getProduct(num(it.id)); const qty = num(it.qty);
        if (!p || !p.active || qty <= 0) throw new HttpError(400, 'Tovar topilmadi');
        if (mods().inventory && qty > p.stock) throw new HttpError(409, `"${p.name}" yetarli emas (qoldi: ${p.stock} ${p.unit})`);
        lines.push({ p, qty }); subtotal += p.price * qty;
      }
      const pr = evalPromo(promo, subtotal); const discount = pr.discount;
      const fee = delivery === 'delivery' && subtotal - discount < S().freeDeliveryFrom ? S().deliveryFee : 0;
      if (source === 'web' && subtotal < S().minOrder) throw new HttpError(400, `Minimal buyurtma: ${S().minOrder} so'm`);
      const total = subtotal - discount + fee;
      if (pr.code) DB.promos.find((x) => x.code === pr.code).uses++;
      let code; do { code = String(Math.floor(100000 + Math.random() * 900000)); } while (DB.orders.some((o) => o.code === code));
      const c = customer || {};
      const o = { id: ++DB.seq.o, code, source, name: str(c.name, 80), phone: str(c.phone, 30), address: str(c.address, 200), entrance: str(c.entrance, 20), floor: str(c.floor, 20), apt: str(c.apt, 20), note: str(c.note, 300),
        delivery, payment, status, subtotal, fee, total, created_at: nowStr(), done_at: status === 'done' ? nowStr() : null, discount, promo: pr.code, customer_id: customerId, lat, lng };
      DB.orders.push(o);
      for (const { p, qty } of lines) { DB.items.push({ id: DB.items.length + 1, order_id: o.id, product_id: p.id, name: p.name, price: p.price, cost: p.cost, qty }); stockOut(p.id, qty, `Buyurtma #${code}`); }
      if (source === 'web') addNotification('order', `🛒 Yangi buyurtma #${code}: ${c.name || ''} ${c.phone || ''} — ${total.toLocaleString('ru-RU')} so'm`);
      return { id: o.id, code, subtotal, discount, fee, total };
    } catch (e) { DB = JSON.parse(snapshot); throw e; }
  }
  function setOrderStatus(id, status) {
    if (!['new', 'assembling', 'delivering', 'done', 'cancelled'].includes(status)) throw new HttpError(400, "Noto'g'ri holat");
    const o = DB.orders.find((x) => x.id === id);
    if (!o) throw new HttpError(404, 'Buyurtma topilmadi');
    if (o.status === 'cancelled') throw new HttpError(409, "Bekor qilingan buyurtmani o'zgartirib bo'lmaydi");
    if (status === 'cancelled') for (const it of itemsOf(id)) { getProduct(it.product_id).stock += it.qty; DB.movements.push({ id: ++DB.seq.m, product_id: it.product_id, type: 'return', qty: it.qty, cost: 0, note: `Bekor qilindi #${o.code}`, created_at: nowStr() }); }
    o.status = status; o.done_at = status === 'done' ? (o.done_at || nowStr()) : null;
    return { ok: true };
  }
  const normPhone = (p) => {
    let d = String(p || '').replace(/\D/g, ''); if (d.length === 9) d = '998' + d;
    if (!/^998\d{9}$/.test(d)) throw new HttpError(400, "Telefon raqamni +998 XX XXX XX XX ko'rinishida kiriting");
    return d;
  };
  const newToken = (kind, id) => { const t = kind + '-' + Math.random().toString(36).slice(2) + Date.now().toString(36); DB.sessions[t] = { kind, id }; return t; };
  const publicProduct = (p) => ({ id: p.id, name: p.name, category: p.category, unit: p.unit, price: p.price, old_price: p.old_price, stock: p.stock, emoji: p.emoji, image: p.image, description: p.description, group_name: p.group_name, variant: p.variant, featured: p.featured, sold: DB.items.filter((i) => i.product_id === p.id && DB.orders.find((o) => o.id === i.order_id)?.status !== 'cancelled').reduce((a, i) => a + i.qty, 0) });
  const productFields = (b) => ({
    name: str(b.name, 120), category: str(b.category, 60), barcode: str(b.barcode, 40), unit: str(b.unit, 12) || 'dona', cost: num(b.cost), price: num(b.price),
    min_stock: num(b.min_stock, S().lowStockDefault), expiry: str(b.expiry, 10), emoji: str(b.emoji, 8) || '🛒', featured: b.featured ? 1 : 0, active: b.active === false || b.active === 0 ? 0 : 1,
    image: /^(data:image\/|\/uploads\/)/.test(String(b.image || '')) ? b.image : '', old_price: Math.max(0, num(b.old_price)), description: str(b.description, 600), group_name: str(b.group_name, 60), variant: str(b.variant, 30),
  });
  const sumBy = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const doneIn = (pred) => DB.orders.filter((o) => o.status === 'done' && pred(localDate(o.done_at)));
  const profitOf = (orders) => sumBy(orders, (o) => sumBy(itemsOf(o.id), (i) => (i.price - i.cost) * i.qty) - o.discount);

  /* ---------- marshrutlar ---------- */
  const routes = [];
  const route = (method, path, handler, auth = false) => routes.push({ method, re: new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), handler, auth });

  route('GET', '/api/shop', () => {
    const m = mods();
    return { storeName: S().storeName, phone: S().phone, address: S().address, workFrom: S().workFrom, workTo: S().workTo, deliveryFee: S().deliveryFee, freeDeliveryFrom: S().freeDeliveryFrom, minOrder: S().minOrder,
      categories: [...new Set(DB.products.filter((p) => p.active && p.category).map((p) => p.category))].sort(),
      modules: { delivery: m.delivery, pickup: m.pickup, payCash: m.payCash, payCardCourier: m.payCardCourier, askEntrance: m.askEntrance, askFloor: m.askFloor, askApartment: m.askApartment } };
  });
  route('GET', '/api/products', ({ query }) => {
    const q = str(query.get('q')).toLowerCase();
    let rows = DB.products.filter((p) => p.active).sort((a, b) => b.featured - a.featured || a.name.localeCompare(b.name));
    if (q) rows = rows.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    return rows.map(publicProduct);
  });
  route('POST', '/api/promo', ({ body }) => evalPromo(body.code, Math.max(0, num(body.subtotal))));

  route('POST', '/api/register', async ({ body }) => {
    const name = str(body.name, 80), pw = String(body.password ?? '');
    if (!name) throw new HttpError(400, 'Ismingizni kiriting');
    const phone = normPhone(body.phone);
    if (pw.length < 6) throw new HttpError(400, "Parol kamida 6 belgidan iborat bo'lsin");
    if (DB.customers.some((c) => c.phone === phone)) throw new HttpError(409, "Bu telefon raqam bilan hisob bor. Kirish bo'limidan kiring.");
    const c = { id: ++DB.seq.c, name, phone, hash: await sha(pw), created_at: nowStr() };
    DB.customers.push(c);
    return { token: newToken('c', c.id), me: { id: c.id, name, phone } };
  });
  route('POST', '/api/customer/login', async ({ body }) => {
    const phone = normPhone(body.phone);
    const c = DB.customers.find((x) => x.phone === phone);
    if (!c || c.hash !== (await sha(String(body.password ?? '')))) throw new HttpError(401, "Telefon yoki parol noto'g'ri");
    return { token: newToken('c', c.id), me: { id: c.id, name: c.name, phone: c.phone } };
  });
  route('GET', '/api/me', ({ session }) => { const c = DB.customers.find((x) => x.id === session.id); if (!c) throw new HttpError(401, 'Hisob topilmadi'); return { id: c.id, name: c.name, phone: c.phone }; }, 'c');
  route('PUT', '/api/me', ({ body, session }) => { const n = str(body.name, 80); if (!n) throw new HttpError(400, 'Ismni kiriting'); DB.customers.find((x) => x.id === session.id).name = n; return { ok: true }; }, 'c');
  route('POST', '/api/me/logout', ({ token }) => { delete DB.sessions[token]; return { ok: true }; }, 'c');
  route('GET', '/api/me/orders', ({ session }) => DB.orders.filter((o) => o.customer_id === session.id).sort((a, b) => b.id - a.id).slice(0, 50).map((o) => ({ ...o, items: itemsOf(o.id).map(({ name, price, qty }) => ({ name, price, qty })) })), 'c');
  route('GET', '/api/me/addresses', ({ session }) => DB.addresses.filter((a) => a.customer_id === session.id).sort((a, b) => b.id - a.id), 'c');
  route('DELETE', '/api/me/addresses/:id', ({ params, session }) => { DB.addresses = DB.addresses.filter((a) => !(a.id === num(params.id) && a.customer_id === session.id)); return { ok: true }; }, 'c');

  route('POST', '/api/orders', ({ body, session }) => {
    const m = mods(); const acc = DB.customers.find((x) => x.id === session.id);
    if (!acc) throw new HttpError(401, 'Hisob topilmadi');
    const delivery = body.delivery === 'pickup' ? 'pickup' : 'delivery';
    if (delivery === 'delivery' && !m.delivery) throw new HttpError(400, "Yetkazib berish o'chirilgan");
    if (delivery === 'pickup' && !m.pickup) throw new HttpError(400, "Olib ketish o'chirilgan");
    const payment = body.payment === 'card_courier' ? 'card_courier' : 'cash';
    if (payment === 'cash' && !m.payCash) throw new HttpError(400, "Naqd to'lov o'chirilgan");
    if (payment === 'card_courier' && !m.payCardCourier) throw new HttpError(400, "Karta to'lovi o'chirilgan");
    const c = body.customer || {};
    let lat = null, lng = null;
    if (delivery === 'delivery') {
      if (!str(c.address)) throw new HttpError(400, 'Uy manzilini kiriting');
      lat = Number(body.lat); lng = Number(body.lng);
      if (!(Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0))) throw new HttpError(400, 'Xaritada yetkazish joyini belgilang');
    }
    const out = createOrder({ source: 'web', customer: { name: acc.name, phone: acc.phone, address: c.address, entrance: c.entrance, floor: c.floor, apt: c.apt, note: c.note }, items: body.items, delivery, payment, status: 'new', promo: body.promo, customerId: acc.id, lat, lng });
    if (delivery === 'delivery' && body.saveAddress && !DB.addresses.some((a) => a.customer_id === acc.id && a.address === str(c.address, 200) && a.lat === lat && a.lng === lng)) {
      DB.addresses.push({ id: ++DB.seq.a, customer_id: acc.id, label: str(body.label, 40), address: str(c.address, 200), entrance: str(c.entrance, 20), floor: str(c.floor, 20), apt: str(c.apt, 20), lat, lng, created_at: nowStr() });
      const mine = DB.addresses.filter((a) => a.customer_id === acc.id).sort((a, b) => b.id - a.id).slice(10).map((a) => a.id);
      DB.addresses = DB.addresses.filter((a) => !mine.includes(a.id));
    }
    return out;
  }, 'c');
  route('GET', '/api/track', ({ query }) => {
    const code = str(query.get('code')); const phone = str(query.get('phone')).replace(/\D/g, '');
    const o = DB.orders.find((x) => x.code === code);
    if (!o || !phone || o.phone.replace(/\D/g, '').slice(-9) !== phone.slice(-9)) throw new HttpError(404, 'Buyurtma topilmadi');
    return { code: o.code, status: o.status, delivery: o.delivery, payment: o.payment, subtotal: o.subtotal, discount: o.discount, fee: o.fee, total: o.total, created_at: o.created_at, items: itemsOf(o.id).map(({ name, price, qty }) => ({ name, price, qty })) };
  });

  /* --- admin --- */
  route('POST', '/api/login', async ({ body }) => {
    const h = DB.adminHash || (await sha('demo1234'));
    if (str(body.username) !== 'admin' || (await sha(String(body.password ?? ''))) !== h) throw new HttpError(401, "Login yoki parol noto'g'ri");
    return { token: newToken('a', 1) };
  });
  route('GET', '/api/admin/dashboard', () => {
    const t = todayStr();
    const today = doneIn((d) => d === t);
    const sales = { t: sumBy(today, (o) => o.total), n: today.length, cash: sumBy(today.filter((o) => o.payment === 'cash'), (o) => o.total), card: sumBy(today.filter((o) => o.payment !== 'cash'), (o) => o.total) };
    const openO = DB.orders.filter((o) => ['new', 'assembling', 'delivering'].includes(o.status));
    const d30 = doneIn((d) => d >= addDays(t, -30));
    const agg = {};
    for (const o of d30) for (const i of itemsOf(o.id)) { const a = (agg[i.product_id] ||= { name: i.name, qty: 0, revenue: 0 }); a.qty += i.qty; a.revenue += i.price * i.qty; }
    const sold30 = new Set(Object.keys(agg).map(Number));
    const slow = DB.products.filter((p) => p.active && p.stock > 0 && !sold30.has(p.id) && localDate(p.created_at) < addDays(t, -30)).sort((a, b) => b.stock - a.stock).slice(0, 5).map(({ name, stock, unit }) => ({ name, stock, unit }));
    const bySeries = {};
    for (const o of doneIn((d) => d >= addDays(t, -7))) bySeries[localDate(o.done_at)] = (bySeries[localDate(o.done_at)] || 0) + o.total;
    return {
      sales, profit: profitOf(today), open: { n: openO.length, t: sumBy(openO, (o) => o.total) }, fresh: DB.orders.filter((o) => o.status === 'new').length,
      low: DB.products.filter((p) => p.active && p.stock <= p.min_stock).length,
      top: Object.values(agg).sort((a, b) => b.qty - a.qty).slice(0, 5), slow,
      series: Object.entries(bySeries).sort().map(([d, tt]) => ({ d, t: tt })),
      expiring: mods().expiry ? DB.products.filter((p) => p.active && p.expiry && p.expiry <= addDays(t, 7)).sort((a, b) => a.expiry.localeCompare(b.expiry)).slice(0, 8).map(({ name, expiry }) => ({ name, expiry })) : [],
      todayExp: sumBy(DB.expenses.filter((e) => localDate(e.created_at) === t), (e) => e.amount),
      value: { cost: sumBy(DB.products.filter((p) => p.active), (p) => p.stock * p.cost), retail: sumBy(DB.products.filter((p) => p.active), (p) => p.stock * p.price) },
    };
  }, 'a');
  route('GET', '/api/admin/products', () => [...DB.products].sort((a, b) => a.name.localeCompare(b.name)), 'a');
  route('POST', '/api/admin/products', ({ body }) => {
    if (!str(body.name)) throw new HttpError(400, 'Nomi kerak');
    const p = { id: ++DB.seq.p, ...productFields(body), stock: num(body.stock), created_at: nowStr() };
    DB.products.push(p);
    if (p.stock) DB.movements.push({ id: ++DB.seq.m, product_id: p.id, type: 'in', qty: p.stock, cost: p.cost, note: "Boshlang'ich qoldiq", created_at: nowStr() });
    return { id: p.id };
  }, 'a');
  route('PUT', '/api/admin/products/:id', ({ body, params }) => { const p = getProduct(num(params.id)); if (p) Object.assign(p, productFields(body)); return { ok: true }; }, 'a');
  route('DELETE', '/api/admin/products/:id', ({ params }) => {
    const id = num(params.id);
    if (DB.items.some((i) => i.product_id === id)) { getProduct(id).active = 0; return { ok: true, hidden: true }; }
    DB.products = DB.products.filter((p) => p.id !== id); DB.movements = DB.movements.filter((m) => m.product_id !== id);
    return { ok: true, hidden: false };
  }, 'a');
  route('POST', '/api/admin/products/:id/receive', ({ body, params }) => {
    const qty = num(body.qty), p = getProduct(num(params.id));
    if (qty <= 0) throw new HttpError(400, 'Miqdorni kiriting');
    const cost = body.cost !== undefined && body.cost !== '' ? num(body.cost) : p.cost;
    p.stock += qty; p.cost = cost; if (str(body.expiry, 10)) p.expiry = str(body.expiry, 10);
    DB.movements.push({ id: ++DB.seq.m, product_id: p.id, type: 'in', qty, cost, note: str(body.note) || 'Kirim', created_at: nowStr() });
    return { ok: true };
  }, 'a');
  route('POST', '/api/admin/products/:id/adjust', ({ body, params }) => {
    const real = num(body.stock, NaN), p = getProduct(num(params.id));
    if (!Number.isFinite(real) || real < 0) throw new HttpError(400, 'Qoldiqni kiriting');
    DB.movements.push({ id: ++DB.seq.m, product_id: p.id, type: 'adjust', qty: real - p.stock, cost: 0, note: str(body.note) || 'Inventarizatsiya', created_at: nowStr() });
    p.stock = real; return { ok: true };
  }, 'a');
  route('POST', '/api/admin/products/import', ({ body }) => {
    let added = 0, updated = 0;
    for (const r of Array.isArray(body.rows) ? body.rows : []) {
      if (!str(r.name)) continue;
      const f = productFields(r);
      const ex = str(r.barcode) ? DB.products.find((p) => p.barcode === str(r.barcode)) : DB.products.find((p) => p.name === str(r.name));
      const st = num(r.stock);
      if (ex) { Object.assign(ex, { name: f.name, category: f.category, barcode: f.barcode, unit: f.unit, cost: f.cost, price: f.price, min_stock: f.min_stock, expiry: f.expiry }); if (st > 0) { ex.stock += st; DB.movements.push({ id: ++DB.seq.m, product_id: ex.id, type: 'in', qty: st, cost: f.cost, note: 'Import', created_at: nowStr() }); } updated++; }
      else { const p = { id: ++DB.seq.p, ...f, stock: st, created_at: nowStr() }; DB.products.push(p); if (st) DB.movements.push({ id: ++DB.seq.m, product_id: p.id, type: 'in', qty: st, cost: f.cost, note: 'Import', created_at: nowStr() }); added++; }
    }
    return { added, updated };
  }, 'a');
  route('GET', '/api/admin/products/:id/movements', ({ params }) => DB.movements.filter((m) => m.product_id === num(params.id)).sort((a, b) => b.id - a.id).slice(0, 100), 'a');
  route('POST', '/api/admin/upload', ({ body }) => {
    const d = String(body.data || '');
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(d)) throw new HttpError(400, 'Faqat JPG, PNG yoki WebP rasm yuklash mumkin');
    if (d.length > 700000) throw new HttpError(413, 'Demo uchun rasm juda katta');
    return { url: d };
  }, 'a');

  route('GET', '/api/admin/orders', ({ query }) => {
    const st = str(query.get('status'));
    return DB.orders.filter((o) => !st || o.status === st).sort((a, b) => b.id - a.id).slice(0, 200).map((o) => ({ ...o, items: itemsOf(o.id).map(({ name, price, qty }) => ({ name, price, qty })) }));
  }, 'a');
  route('PUT', '/api/admin/orders/:id/status', ({ body, params }) => setOrderStatus(num(params.id), str(body.status)), 'a');
  route('POST', '/api/admin/pos', ({ body }) => createOrder({ source: 'pos', customer: { name: 'Kassa' }, items: body.items, delivery: 'pickup', payment: ['cash', 'card'].includes(body.payment) ? body.payment : 'cash', status: 'done' }), 'a');
  route('GET', '/api/admin/cash', ({ query }) => {
    const from = str(query.get('from')) || todayStr(), to = str(query.get('to')) || from;
    const ords = doneIn((d) => d >= from && d <= to);
    const cash = sumBy(ords.filter((o) => o.payment === 'cash'), (o) => o.total), card = sumBy(ords.filter((o) => o.payment !== 'cash'), (o) => o.total);
    const expenses = DB.expenses.filter((e) => localDate(e.created_at) >= from && localDate(e.created_at) <= to).sort((a, b) => b.id - a.id);
    const exp = sumBy(expenses, (e) => e.amount), profit = profitOf(ords);
    return { from, to, cash, card, total: cash + card, expensesTotal: exp, cashInDrawer: cash - exp, profit, netProfit: profit - exp, expenses };
  }, 'a');
  route('POST', '/api/admin/expenses', ({ body }) => { const a = num(body.amount); if (a <= 0) throw new HttpError(400, 'Summani kiriting'); DB.expenses.push({ id: ++DB.seq.e, amount: a, note: str(body.note), created_at: nowStr() }); return { ok: true }; }, 'a');
  route('DELETE', '/api/admin/expenses/:id', ({ params }) => { DB.expenses = DB.expenses.filter((e) => e.id !== num(params.id)); return { ok: true }; }, 'a');
  route('GET', '/api/admin/notifications', ({ query }) => DB.notifications.filter((n) => n.id > num(query.get('since'))).sort((a, b) => b.id - a.id).slice(0, 30), 'a');
  route('GET', '/api/admin/lowstock', () => DB.products.filter((p) => p.active && p.stock <= p.min_stock).sort((a, b) => a.stock / (a.min_stock || 1) - b.stock / (b.min_stock || 1)).map(({ id, name, stock, min_stock, unit, cost }) => ({ id, name, stock, min_stock, unit, cost })), 'a');
  route('GET', '/api/admin/settings', () => ({ ...DB.settings, modules: mods() }), 'a');
  route('PUT', '/api/admin/settings', ({ body }) => {
    for (const k of ['storeName', 'phone', 'address', 'workFrom', 'workTo', 'telegramToken', 'telegramChat']) if (k in body) DB.settings[k] = str(body[k], 200);
    for (const k of ['deliveryFee', 'freeDeliveryFrom', 'minOrder', 'lowStockDefault']) if (k in body) DB.settings[k] = Math.max(0, num(body[k]));
    if (body.modules) for (const [k, v] of Object.entries(body.modules)) DB.settings.modules[k] = !!v;
    return { ...DB.settings, modules: mods() };
  }, 'a');
  route('POST', '/api/admin/password', async ({ body }) => { const pw = String(body.password ?? ''); if (pw.length < 8) throw new HttpError(400, "Parol kamida 8 belgidan iborat bo'lsin"); DB.adminHash = await sha(pw); return { ok: true }; }, 'a');
  route('POST', '/api/admin/telegram-test', () => ({ ok: true }), 'a');
  route('GET', '/api/admin/promos', () => [...DB.promos].sort((a, b) => b.id - a.id), 'a');
  route('POST', '/api/admin/promos', ({ body }) => {
    const code = str(body.code, 30).toUpperCase().replace(/[^A-Z0-9_-]/g, ''), kind = body.kind === 'fixed' ? 'fixed' : 'percent', value = num(body.value);
    if (!code || value <= 0 || (kind === 'percent' && value > 100)) throw new HttpError(400, "Kod va chegirma qiymatini to'g'ri kiriting");
    if (DB.promos.some((p) => p.code === code)) throw new HttpError(409, 'Bu kod allaqachon bor');
    DB.promos.push({ id: ++DB.seq.pr, code, kind, value, min_order: Math.max(0, num(body.min_order)), active: 1, uses: 0, created_at: nowStr() });
    return { ok: true };
  }, 'a');
  route('PUT', '/api/admin/promos/:id', ({ body, params }) => { const p = DB.promos.find((x) => x.id === num(params.id)); if (p) p.active = body.active ? 1 : 0; return { ok: true }; }, 'a');
  route('DELETE', '/api/admin/promos/:id', ({ params }) => { DB.promos = DB.promos.filter((p) => p.id !== num(params.id)); return { ok: true }; }, 'a');
  route('GET', '/api/admin/customers', () => {
    const acc = DB.customers.map((c) => { const os = DB.orders.filter((o) => o.customer_id === c.id); return { name: c.name, phone: c.phone, kind: 'hisob', orders: os.length, spent: sumBy(os.filter((o) => o.status === 'done'), (o) => o.total), last_order: os.length ? os[os.length - 1].created_at : c.created_at }; });
    const guests = {};
    for (const o of DB.orders.filter((x) => x.source === 'web' && x.customer_id == null && x.phone)) { const k = o.phone.replace(/\D/g, '').slice(-9); const g = (guests[k] ||= { name: o.name, phone: o.phone, kind: 'mehmon', orders: 0, spent: 0, last_order: o.created_at }); g.orders++; if (o.status === 'done') g.spent += o.total; g.last_order = o.created_at; }
    return [...acc, ...Object.values(guests)].sort((a, b) => b.spent - a.spent || b.orders - a.orders).slice(0, 500);
  }, 'a');

  /* ---------- fetch'ni ushlab olish ---------- */
  const realFetch = window.fetch.bind(window);
  const json = (code, data) => new Response(JSON.stringify(data), { status: code, headers: { 'content-type': 'application/json; charset=utf-8' } });
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (!url.pathname.includes('/api/')) return realFetch(input, init);
    const path = '/api/' + url.pathname.split('/api/')[1];
    const method = (init.method || (typeof input !== 'string' && input.method) || 'GET').toUpperCase();
    const h = init.headers || {};
    const token = String(h.authorization || h.Authorization || '').replace('Bearer ', '');
    await new Promise((r) => setTimeout(r, 60));
    try {
      for (const r of routes) {
        if (r.method !== method) continue;
        const m = r.re.exec(path); if (!m) continue;
        let session = null;
        if (r.auth) {
          const s = DB.sessions[token];
          if (!s || s.kind !== r.auth) throw new HttpError(401, 'Kirish talab qilinadi');
          session = s;
        }
        let body = {};
        if (init.body) { try { body = JSON.parse(init.body); } catch { throw new HttpError(400, 'JSON xato'); } }
        const out = await r.handler({ body, query: url.searchParams, params: m.groups || {}, session, token });
        save();
        return json(200, out ?? { ok: true });
      }
      throw new HttpError(404, 'Topilmadi');
    } catch (e) {
      if (e instanceof HttpError) return json(e.code, { error: e.message });
      console.error(e); return json(500, { error: 'Demo xatosi' });
    }
  };

  /* ---------- demo belgisi ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const isAdmin = /admin(\.html)?$/.test(location.pathname);
    const bar = document.createElement('div');
    bar.className = 'demo-bar';
    bar.innerHTML = `<span><b>DEMO</b> · ma'lumotlar faqat shu telefonda saqlanadi</span><span class="demo-links">${isAdmin ? '<a href="./">Sayt</a>' : '<a href="admin.html">Admin panel</a>'}<button type="button" id="demoReset">Qayta boshlash</button></span>`;
    document.body.prepend(bar);
    bar.querySelector('#demoReset').onclick = () => { if (confirm("Demo ma'lumotlari tozalansinmi?")) window.__demoReset(); };
    if (isAdmin) {
      const hint = document.createElement('p');
      hint.className = 'demo-hint';
      hint.innerHTML = 'Demo kirish: login <b>admin</b>, parol <b>demo1234</b>';
      document.querySelector('#loginForm')?.insertBefore(hint, document.querySelector('#loginErr'));
    }
  });
  const css = document.createElement('style');
  css.textContent = `.demo-bar{position:relative;z-index:200;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:#111;color:#f3f4f6;font:500 12.5px/1.3 Inter,system-ui,sans-serif;padding:7px 14px}
  .demo-bar b{background:#34D399;color:#04130D;border-radius:4px;padding:1px 6px;margin-right:4px}.demo-links{display:flex;gap:12px;align-items:center}
  .demo-bar a{color:#34D399;text-decoration:none;font-weight:600}.demo-bar button{background:transparent;border:1px solid #444;color:#ddd;border-radius:6px;padding:3px 9px;font:inherit;cursor:pointer}
  .demo-hint{margin:0;padding:8px 12px;border-radius:10px;background:#E7F5EE;color:#065F46;font-size:13px}`;
  document.head.appendChild(css);
})();
