/* Admin panel */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Math.round(Number(n) || 0).toLocaleString('ru-RU') + " so'm";
const qty = (n) => String(Math.round((Number(n) || 0) * 100) / 100);
const today = () => new Date().toLocaleDateString('sv');
const localTime = (s) => (s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '');
const ST = { new: 'Yangi', assembling: "Yig'ilmoqda", delivering: "Yo'lda", done: 'Yetkazildi', cancelled: 'Bekor qilindi' };
const PAY = { cash: 'Naqd', card_courier: 'Karta (kuryerda)', card: 'Karta' };

let token = sessionStorage.getItem('tk') || '';
let S = null;           // sozlamalar
let tab = 'dashboard';
let lastNotif = null;

async function api(path, method = 'GET', body) {
  const r = await fetch(path, { method, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/api/login') { showLogin(); throw new Error('Qayta kiring'); }
  if (!r.ok) throw new Error(j.error || 'Xato');
  return j;
}
function toast(msg, ms = 5000) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), ms);
}
const fail = (e) => toast('❌ ' + e.message);
function beep() {
  try { const c = new AudioContext(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = .08; o.start(); o.stop(c.currentTime + .18); } catch { /* ovoz yo'q */ }
}
function modal(html, onSubmit) {
  $('#sheet').innerHTML = html; $('#sheet').style.width = ''; $('#modal').hidden = false;
  const f = $('#sheet form');
  if (f && onSubmit) f.onsubmit = async (e) => { e.preventDefault(); try { await onSubmit(Object.fromEntries(new FormData(f)), f); } catch (err) { fail(err); } };
}
const closeModal = () => { $('#modal').hidden = true; };
$('#modal').onclick = (e) => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); };
const mod = (k) => S?.modules?.[k] !== false;

/* ---------- kirish ---------- */
function showLogin() { token = ''; sessionStorage.removeItem('tk'); $('#app').hidden = true; $('#login').hidden = false; }
$('#loginForm').onsubmit = async (e) => {
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(e.target));
  try {
    const r = await api('/api/login', 'POST', fd);
    token = r.token; sessionStorage.setItem('tk', token); $('#loginErr').textContent = ''; start();
  } catch (err) { $('#loginErr').textContent = err.message; }
};
$('#logout').onclick = showLogin;

async function start() {
  S = await api('/api/admin/settings');
  $('#login').hidden = true; $('#app').hidden = false;
  $('#sName').textContent = S.storeName; document.title = 'Admin · ' + S.storeName;
  buildNav(); go(tab);
  pollNotifs();
}
/* ---------- ikonlar, mavzu, navigatsiya ---------- */
const ICO = {
  promos: '<path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/>',
  customers: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.870M16 3.130a4 4 0 0 1 0 7.750"/>',
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  pos: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h2M14 10h2M8 14h2M14 14h2M8 18h8"/>',
  orders: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  products: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  cash: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14v12H5a2 2 0 0 1-2-2V5"/><path d="M16 13h.01"/>',
  settings: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  revenue: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  profit: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.2 1.7 3 2 3 .8 3 2-1.300 2-3 2c-1.500 0-2.600-.5-3-1.500M12 6v2M12 16v2"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.800z"/>',
};
const ico = (n) => `<svg viewBox="0 0 24 24">${ICO[n] || ''}</svg>`;
const TABS = [
  ['Asosiy', [['dashboard', 'Bosh sahifa'], ['pos', 'Kassa', 'pos'], ['orders', 'Buyurtmalar']]],
  ['Ombor', [['products', 'Tovarlar va ombor']]],
  ['Moliya', [['cash', 'Kassa hisoboti', 'cashReport']]],
  ['Marketing', [['promos', 'Promokodlar'], ['customers', 'Mijozlar']]],
  ['Tizim', [['settings', 'Sozlamalar']]],
];
const TITLES = Object.fromEntries(TABS.flatMap(([, items]) => items.map(([id, l]) => [id, l])));
let newOrders = 0;
function buildNav() {
  $('#nav').innerHTML = TABS.map(([g, items]) => {
    const vis = items.filter((t) => !t[2] || mod(t[2]));
    return vis.length ? `<div class="ngroup">${g}</div>` + vis.map(([id, l]) =>
      `<button data-tab="${id}" class="${id === tab ? 'on' : ''}">${ico(id)}<span>${l}</span>${id === 'orders' && newOrders ? `<span class="dot">${newOrders}</span>` : ''}</button>`).join('') : '';
  }).join('');
  $('#crumb').textContent = TITLES[tab] || '';
}
$('#nav').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) { go(b.dataset.tab); closeSide(); } };
const SKEL = '<div class="cards">' + '<div class="skel" style="height:124px"></div>'.repeat(4) + '</div><div class="skel" style="height:260px"></div>';
function go(id) { tab = id; buildNav(); $('#view').innerHTML = SKEL; ({ dashboard, pos, orders, products, cash, settings, promos, customers })[id]().catch(fail); }
const view = (html) => { $('#view').innerHTML = html; animateNumbers($('#view')); };
const stat = (ic, l, v, s = '', cls = '') => `<div class="stat ${cls}"><div class="top"><span class="l">${l}</span><span class="statico">${ico(ic)}</span></div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`;
const emptyBox = (t, s = '') => `<div class="empty"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div>`;

/* mavzu */
function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch { /* */ } $('#themeIco').innerHTML = t === 'dark' ? ICO.sun : ICO.moon; }
$('#themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
setTheme(document.documentElement.dataset.theme || 'light');

/* mobil yon panel */
const closeSide = () => { $('#side').classList.remove('open'); $('#overlay').classList.remove('on'); };
$('#menuBtn').onclick = () => { $('#side').classList.add('open'); $('#overlay').classList.add('on'); };
$('#overlay').onclick = closeSide;

/* xabarlar qo'ng'irog'i */
const notifLog = [];
function drawBell() {
  $('#bdot').hidden = !notifLog.some((n) => !n.seen);
  $('#bellPop').innerHTML = `<h4>Xabarlar <span class="muted" style="font-weight:400">${notifLog.length}</span></h4>` +
    (notifLog.map((n) => `<div class="item"><span>${esc(n.text)}</span><small>${n.time}</small></div>`).join('') || '<div class="none">Hozircha xabar yo\'q</div>');
}
$('#bellBtn').onclick = (e) => { e.stopPropagation(); const p = $('#bellPop'); p.hidden = !p.hidden; if (!p.hidden) { notifLog.forEach((n) => { n.seen = true; }); drawBell(); } };
document.addEventListener('click', (e) => { if (!e.target.closest('.bellwrap')) $('#bellPop').hidden = true; });

/* qidiruv / buyruqlar palitrasi (Ctrl+K) */
let cmdItems = [], cmdIdx = 0, cmdProducts = null;
async function openCmd() {
  $('#cmd').hidden = false; $('#cmdInput').value = ''; $('#cmdInput').focus(); drawCmd();
  if (!cmdProducts) { try { cmdProducts = await api('/api/admin/products'); drawCmd(); } catch { cmdProducts = []; } }
}
const closeCmd = () => { $('#cmd').hidden = true; };
function drawCmd() {
  const f = $('#cmdInput').value.trim().toLowerCase();
  const pages = TABS.flatMap(([, it]) => it).filter((t) => (!t[2] || mod(t[2])) && t[1].toLowerCase().includes(f)).map(([id, l]) => ({ g: 'Bo\'limlar', l, ic: id, run: () => go(id) }));
  const prods = f ? (cmdProducts || []).filter((p) => `${p.name} ${p.barcode}`.toLowerCase().includes(f)).slice(0, 6).map((p) => ({ g: 'Tovarlar', l: `${p.name} — ${qty(p.stock)} ${p.unit}`, ic: 'products', run: () => { pfilter = p.name; go('products'); } })) : [];
  cmdItems = [...pages, ...prods]; cmdIdx = Math.min(cmdIdx, Math.max(0, cmdItems.length - 1));
  let last = '';
  $('#cmdList').innerHTML = cmdItems.map((it, i) => `${it.g !== last ? `<div class="grp">${last = it.g}</div>` : ''}<button data-ci="${i}" class="${i === cmdIdx ? 'act' : ''}">${ico(it.ic)}<span>${esc(it.l)}</span></button>`).join('') || '<div class="none">Hech narsa topilmadi</div>';
}
$('#cmdBtn').onclick = openCmd;
$('#cmdInput').oninput = () => { cmdIdx = 0; drawCmd(); };
$('#cmdList').onclick = (e) => { const b = e.target.closest('[data-ci]'); if (b) { closeCmd(); cmdItems[b.dataset.ci].run(); } };
$('#cmd').onclick = (e) => { if (e.target.id === 'cmd') closeCmd(); };
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && token) { e.preventDefault(); openCmd(); return; }
  if ($('#cmd').hidden) return;
  if (e.key === 'Escape') closeCmd();
  if (e.key === 'ArrowDown') { e.preventDefault(); cmdIdx = Math.min(cmdItems.length - 1, cmdIdx + 1); drawCmd(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); cmdIdx = Math.max(0, cmdIdx - 1); drawCmd(); }
  if (e.key === 'Enter' && cmdItems[cmdIdx]) { closeCmd(); cmdItems[cmdIdx].run(); }
});

/* ---------- bildirishnomalar ---------- */
async function pollNotifs() {
  clearTimeout(pollNotifs.t);
  if (!token) return;
  try {
    const list = await api('/api/admin/notifications?since=' + (lastNotif ?? 0));
    const hhmm = (s) => localTime(s);
    if (lastNotif === null) {
      lastNotif = list[0]?.id ?? 0;
      for (const n of [...list].reverse()) notifLog.unshift({ text: n.text, time: hhmm(n.created_at), seen: true });
      drawBell();
    } else if (list.length) {
      lastNotif = list[0].id;
      for (const n of list.reverse()) { toast(n.text, 9000); notifLog.unshift({ text: n.text, time: hhmm(n.created_at), seen: false }); }
      drawBell();
      beep();
      if (tab === 'dashboard' || tab === 'orders' || tab === 'products') go(tab);
    }
    const fresh = await api('/api/admin/orders?status=new');
    if (fresh.length !== newOrders) { newOrders = fresh.length; buildNav(); }
  } catch { /* keyingi urinish */ }
  pollNotifs.t = setTimeout(pollNotifs, 12000);
}

/* ---------- bosh sahifa ---------- */
async function dashboard() {
  const d = await api('/api/admin/dashboard');
  const max = Math.max(1, ...d.series.map((x) => x.t));
  const days = [...Array(7)].map((_, i) => { const dt = new Date(Date.now() - (6 - i) * 864e5); return dt.toLocaleDateString('sv'); });
  const byDay = Object.fromEntries(d.series.map((x) => [x.d, x.t]));
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech';
  view(`<div class="pagehead"><h2 class="title">${greet} 👋</h2><p>${esc(S.storeName)} bugun qanday ketyapti — qisqacha ko'rinish.</p></div>
  <div class="cards">
    ${stat('revenue', 'Bugungi savdo', money(d.sales.t), `${d.sales.n} ta buyurtma · naqd ${money(d.sales.cash)} · karta ${money(d.sales.card)}`, 'hl')}
    ${mod('pricing') ? stat('profit', 'Bugungi foyda', money(d.profit), `tannarxdan keyin${mod('expenses') ? ` · xarajat ${money(d.todayExp)}` : ''}`) : ''}
    ${stat('orders', 'Yangi buyurtmalar', d.fresh, `jarayonda jami: ${d.open.n} (${money(d.open.t)})`, d.fresh ? 'alert' : '')}
    ${mod('lowStock') ? stat('alert', 'Kam qolgan tovar', d.low, 'minimal qoldiqdan past', d.low ? 'alert' : '') : ''}
    ${mod('pricing') ? stat('box', 'Ombor qiymati', money(d.value.cost), `sotuv narxida: ${money(d.value.retail)}`) : ''}
  </div>
  <div class="panel"><h3>Oxirgi 7 kun savdosi</h3><div class="chart">${days.map((day) => `<div title="${day}: ${money(byDay[day] || 0)}"><span>${money(byDay[day] || 0).replace(" so'm", '')}</span><i style="height:${Math.max(4, ((byDay[day] || 0) / max) * 130)}px"></i><span>${day.slice(5)}</span></div>`).join('')}</div></div>
  <div class="two">
    ${mod('lowStock') ? `<div class="panel"><h3>⚠️ Buyurtma qilinadigan tovarlar</h3><div class="list" id="lowList">Yuklanmoqda…</div></div>` : ''}
    ${mod('topProducts') ? `<div class="panel"><h3>🔥 Yaxshi ketayotgan (30 kun)</h3><div class="list">${d.top.map((t) => `<div class="li"><span>${esc(t.name)}</span><b>${qty(t.qty)} · ${money(t.revenue)}</b></div>`).join('') || '<span class="muted">Hali sotuv yo\'q</span>'}</div></div>
    <div class="panel"><h3>🐢 Sekin sotilayotgan</h3><div class="list">${d.slow.map((t) => `<div class="li"><span>${esc(t.name)}</span><span class="muted">${qty(t.stock)} ${esc(t.unit)} turibdi</span></div>`).join('') || '<span class="muted">Yo\'q</span>'}</div></div>` : ''}
    ${mod('expiry') ? `<div class="panel"><h3>⏳ Muddati tugayotgan</h3><div class="list">${d.expiring.map((t) => `<div class="li"><span>${esc(t.name)}</span><span class="pill ${t.expiry < today() ? 'low' : 'warn'}">${esc(t.expiry)}</span></div>`).join('') || '<span class="muted">Yo\'q</span>'}</div></div>` : ''}
  </div>`);
  if (mod('lowStock')) {
    const low = await api('/api/admin/lowstock');
    $('#lowList').innerHTML = low.map((p) => `<div class="li"><span>${esc(p.name)}</span><span><span class="pill low">${qty(p.stock)} ${esc(p.unit)}</span> <span class="muted">min ${qty(p.min_stock)}</span></span></div>`).join('') || '<span class="muted">Hammasi yetarli ✅</span>';
  }
}

/* ---------- tovarlar ---------- */
let pcache = [], pfilter = '', plow = false;
async function products() {
  pcache = await api('/api/admin/products');
  view(`<h2 class="title">Tovarlar va ombor</h2>
  <div class="bar"><input class="grow" id="pq" placeholder="Nomi, kategoriya yoki shtrix-kod…" value="${esc(pfilter)}">
    ${mod('lowStock') ? `<label style="display:flex;gap:6px;align-items:center;flex-direction:row"><input type="checkbox" id="plow" ${plow ? 'checked' : ''}> Faqat kam qolgan</label>` : ''}
    <button class="btn" id="varBtn">⊞ Hajmli tovar</button><button class="btn" id="importBtn">⬆️ CSV import</button><button class="btn primary" id="newP">+ Yangi tovar</button></div>
  <div class="tablewrap"><table><thead><tr><th>Tovar</th><th>Kategoriya</th>${mod('pricing') ? '<th class="r">Tannarx</th>' : ''}<th class="r">Narx</th><th class="r">Qoldiq</th><th></th></tr></thead><tbody id="ptb"></tbody></table></div>`);
  drawProducts();
  $('#pq').oninput = (e) => { pfilter = e.target.value; drawProducts(); };
  if ($('#plow')) $('#plow').onchange = (e) => { plow = e.target.checked; drawProducts(); };
  $('#newP').onclick = () => productForm();
  $('#importBtn').onclick = importForm; $('#varBtn').onclick = variantForm;
}
function drawProducts() {
  const f = pfilter.toLowerCase();
  const rows = pcache.filter((p) => (!f || `${p.name} ${p.category} ${p.barcode}`.toLowerCase().includes(f)) && (!plow || p.stock <= p.min_stock));
  $('#ptb').innerHTML = rows.map((p) => `<tr>
    <td style="white-space:nowrap"><span class="pimg">${pic(p)}</span><span class="pname"><b>${esc(p.name)}</b> ${p.group_name ? `<span class="pill gray">${esc(p.group_name)}${p.variant ? ' · ' + esc(p.variant) : ''}</span>` : ''} ${p.active ? '' : '<span class="pill gray">yashirin</span>'} ${p.featured ? '<span class="pill">TOP</span>' : ''}<div class="muted" style="font-size:12px">${esc(p.barcode)}${p.expiry ? ' · muddat ' + esc(p.expiry) : ''}</div></span></td>
    <td>${esc(p.category)}</td>${mod('pricing') ? `<td class="r">${money(p.cost)}</td>` : ''}<td class="r">${money(p.price)}</td>
    <td class="r"><span class="pill ${p.stock <= p.min_stock ? 'low' : ''}">${qty(p.stock)} ${esc(p.unit)}</span></td>
    <td class="r" style="white-space:nowrap"><button class="btn sm" data-in="${p.id}">+ Kirim</button> <button class="btn sm" data-clone="${p.id}" title="Shu tovarning yangi hajmini qo'shish">+ Hajm</button> <button class="btn sm" data-edit="${p.id}">Tahrir</button> <button class="btn sm" data-adj="${p.id}">Qoldiq</button> <button class="btn sm" data-hist="${p.id}">Tarix</button></td></tr>`).join('')
    || `<tr><td colspan="6">${emptyBox('Hech narsa topilmadi', 'Qidiruv yoki filtrni o\'zgartirib ko\'ring')}</td></tr>`;
}
document.addEventListener('click', (e) => {
  const g = (a) => e.target.closest(`[data-${a}]`)?.dataset[a];
  const pid = (a) => pcache.find((p) => p.id === Number(g(a)));
  if (g('in')) receiveForm(pid('in'));
  if (g('edit')) productForm(pid('edit'));
  if (g('adj')) adjustForm(pid('adj'));
  if (g('hist')) history(pid('hist'));
  if (g('clone')) { const b = pid('clone'); if (!b.group_name) toast('Maslahat: asl tovarning ham «Guruh» va «Variant» maydonini to\'ldiring', 7000); productForm(null, { group_name: b.group_name || b.name, variant: '', name: '', category: b.category, emoji: b.emoji, image: b.image, unit: b.unit, description: b.description, featured: b.featured }); }
});
/* Rasmni brauzerda kichraytirib, JPEG qilib beradi */
function resizeImage(file, max = 900) {
  return new Promise((resolve, reject) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => reject(new Error('Rasmni o\'qib bo\'lmadi'));
    img.src = url;
  });
}
const pic = (p) => (p.image ? `<img src="${esc(p.image)}" alt="">` : esc(p.emoji));
function productForm(p, tpl) {
  const v = p || { emoji: '🛒', unit: 'dona', min_stock: S.lowStockDefault, active: 1, featured: 0, image: '', description: '', old_price: 0, ...(tpl || {}) };
  modal(`<h3>${p ? 'Tovarni tahrirlash' : 'Yangi tovar'}</h3><form class="form">
    <div class="imgup"><div class="imgprev" id="imgPrev">${pic(v)}</div>
      <div><b>Tovar rasmi</b><p class="muted" style="margin:2px 0 10px;font-size:12.5px">JPG, PNG yoki WebP. Avtomatik kichraytiriladi. Rasm bo'lmasa emoji ko'rsatiladi.</p>
      <input type="file" id="imgFile" accept="image/*" hidden><button type="button" class="btn sm" id="imgBtn">📷 Rasm tanlash</button> <button type="button" class="btn sm danger" id="imgDel" ${v.image ? '' : 'hidden'}>Olib tashlash</button></div>
      <input type="hidden" name="image" value="${esc(v.image)}"></div>
    <div class="f2"><label>Nomi<input name="name" value="${esc(v.name)}"></label><label>Emoji (rasm bo'lmasa)<input name="emoji" value="${esc(v.emoji)}" maxlength="4"></label></div>
    <div class="f2"><label>Kategoriya<input name="category" value="${esc(v.category)}" list="cats"></label><label>Shtrix-kod<input name="barcode" value="${esc(v.barcode)}"></label></div>
    <div class="f2"><label>Guruh / brend (hajmli tovar uchun)<input name="group_name" value="${esc(v.group_name || '')}" placeholder="Masalan: Coca-Cola"></label><label>Variant / hajm<input name="variant" value="${esc(v.variant || '')}" placeholder="Masalan: 0.5 l"></label></div>
    <datalist id="cats">${[...new Set(pcache.map((x) => x.category).filter(Boolean))].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
    <div class="f3"><label>O'lchov<select name="unit">${['dona', 'kg', 'litr', 'quti', 'metr'].map((u) => `<option ${u === v.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
      ${mod('pricing') ? `<label>Tannarx<input name="cost" type="number" min="0" step="any" value="${v.cost ?? 0}"></label>` : ''}<label>Sotuv narxi<input name="price" type="number" min="0" step="any" required value="${v.price ?? 0}"></label></div>
    <label>Eski narx (aksiya uchun, ixtiyoriy)<input name="old_price" type="number" min="0" step="any" value="${v.old_price || ''}" placeholder="Sotuv narxidan yuqori bo'lsa — saytda chegirma belgisi chiqadi"></label>
    <div class="f3">${p ? '' : `<label>Boshlang'ich qoldiq<input name="stock" type="number" min="0" step="any" value="0"></label>`}
      <label>Minimal qoldiq<input name="min_stock" type="number" min="0" step="any" value="${v.min_stock}"></label>
      ${mod('expiry') ? `<label>Yaroqlilik muddati<input name="expiry" type="date" value="${esc(v.expiry)}"></label>` : ''}</div>
    <label>Tavsif (saytda ko'rinadi)<textarea name="description" rows="3" maxlength="600">${esc(v.description)}</textarea></label>
    <label style="flex-direction:row;display:flex;gap:8px;align-items:center"><input type="checkbox" name="featured" ${v.featured ? 'checked' : ''}> TOP tovar (saytda birinchi chiqadi)</label>
    <label style="flex-direction:row;display:flex;gap:8px;align-items:center"><input type="checkbox" name="active" ${v.active ? 'checked' : ''}> Saytda ko'rinsin</label>
    <div class="bar" style="margin:0;justify-content:space-between">${p ? '<button type="button" class="btn danger" id="delP">🗑 O\'chirish</button>' : '<span></span>'}<span style="display:flex;gap:8px"><button type="button" class="btn" data-close>Bekor</button><button class="btn primary">Saqlash</button></span></div></form>`,
  async (fd) => {
    if (!fd.name.trim()) { if (fd.group_name.trim()) fd.name = (fd.group_name + ' ' + fd.variant).trim(); else throw new Error('Nomini kiriting'); }
    const body = { ...fd, featured: fd.featured === 'on', active: fd.active === 'on' };
    if (!mod('pricing') && !p) body.cost = 0; else if (!mod('pricing')) body.cost = p.cost;
    if (!mod('expiry')) body.expiry = p?.expiry || '';
    if (p) await api('/api/admin/products/' + p.id, 'PUT', body); else await api('/api/admin/products', 'POST', body);
    closeModal(); toast('✅ Saqlandi'); products();
  });
  const hid = $('#sheet [name=image]'), prev = $('#imgPrev');
  $('#imgBtn').onclick = () => $('#imgFile').click();
  $('#imgFile').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      prev.innerHTML = '<span class="muted">Yuklanmoqda…</span>';
      const data = await resizeImage(f);
      const r = await api('/api/admin/upload', 'POST', { data });
      hid.value = r.url; prev.innerHTML = `<img src="${esc(r.url)}" alt="">`; $('#imgDel').hidden = false;
    } catch (err) { prev.innerHTML = pic({ ...v, image: hid.value }); fail(err); }
  };
  $('#imgDel').onclick = () => { hid.value = ''; prev.innerHTML = esc(v.emoji); $('#imgDel').hidden = true; };
  if (p) $('#delP').onclick = async () => {
    if (!confirm(`"${p.name}" o'chirilsinmi?`)) return;
    try { const r = await api('/api/admin/products/' + p.id, 'DELETE'); closeModal(); toast(r.hidden ? 'Buyurtmalarda ishlatilgan — saytdan yashirildi' : '🗑 O\'chirildi'); products(); } catch (err) { fail(err); }
  };
}

/* ---------- hajmli tovar yaratish (Coca-Cola 0.25 / 0.5 / 1 / 1.5 / 2 l ...) ---------- */
const SIZE_PRESETS = {
  'Ichimlik (litr)': ['0.25 l', '0.5 l', '1 l', '1.5 l', '2 l'],
  'Gazak (gramm)': ['50 g', '100 g', '150 g', '200 g'],
  "Og'irlik": ['250 g', '500 g', '1 kg'],
  'Kiyim': ['S', 'M', 'L', 'XL'],
};
function variantForm() {
  const rowHtml = (l = '') => `<div class="vrow"><input data-f="variant" placeholder="Hajm" value="${esc(l)}">${mod('pricing') ? '<input data-f="cost" type="number" min="0" step="any" placeholder="Tannarx">' : ''}<input data-f="price" type="number" min="0" step="any" placeholder="Narx">${mod('inventory') ? '<input data-f="stock" type="number" min="0" step="any" placeholder="Qoldiq" value="0">' : ''}<input data-f="barcode" placeholder="Shtrix-kod"><button type="button" class="btn sm danger" data-vdel aria-label="O'chirish">×</button></div>`;
  modal(`<h3>Hajmli tovar yaratish</h3><p class="muted" style="margin-top:-6px">Masalan Coca-Cola: 0.25, 0.5, 1, 1.5, 2 l. Har hajmning narxi va qoldig'i alohida, saytda bitta kartada chiqadi. Chips, kiyim va boshqalar uchun ham ishlaydi.</p><form class="form">
    <div class="imgup"><div class="imgprev" id="imgPrev">🛒</div>
      <div><b>Umumiy rasm</b><p class="muted" style="margin:2px 0 10px;font-size:12.5px">Hamma hajmlar uchun bitta rasm.</p>
      <input type="file" id="imgFile" accept="image/*" hidden><button type="button" class="btn sm" id="imgBtn">📷 Rasm tanlash</button> <button type="button" class="btn sm danger" id="imgDel" hidden>Olib tashlash</button></div>
      <input type="hidden" name="image" value=""></div>
    <div class="f2"><label>Guruh nomi (brend)<input name="group_name" required placeholder="Masalan: Coca-Cola"></label><label>Kategoriya<input name="category" list="cats2" placeholder="Ichimliklar"></label></div>
    <datalist id="cats2">${[...new Set(pcache.map((x) => x.category).filter(Boolean))].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
    <div class="f3"><label>Emoji<input name="emoji" value="🥤" maxlength="4"></label><label>O'lchov<select name="unit">${['dona', 'kg', 'litr', 'quti', 'metr'].map((u) => `<option>${u}</option>`).join('')}</select></label><label>Minimal qoldiq<input name="min_stock" type="number" min="0" step="any" value="${S.lowStockDefault}"></label></div>
    <div><div class="muted" style="font-size:12.5px;margin-bottom:6px">Tayyor to'plamlar</div><div class="presets">${Object.keys(SIZE_PRESETS).map((k) => `<button type="button" class="chipbtn" data-preset="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>
    <div class="vhead"><span>Hajm</span>${mod('pricing') ? '<span>Tannarx</span>' : ''}<span>Narx</span>${mod('inventory') ? '<span>Qoldiq</span>' : ''}<span>Shtrix-kod</span><span></span></div>
    <div id="vrows">${['0.5 l', '1 l'].map(rowHtml).join('')}</div>
    <div><button type="button" class="btn sm" id="vadd">+ Qator qo'shish</button></div>
    <div class="bar" style="margin:0;justify-content:flex-end"><button type="button" class="btn" data-close>Bekor</button><button class="btn primary">Yaratish</button></div></form>`,
  async (fd) => {
    const rows = [...$('#vrows').querySelectorAll('.vrow')].map((r) => Object.fromEntries([...r.querySelectorAll('[data-f]')].map((i) => [i.dataset.f, i.value.trim()]))).filter((r) => r.variant && Number(r.price) > 0);
    if (!rows.length) throw new Error('Kamida bitta hajm va narx kiriting');
    const group = fd.group_name.trim();
    for (const r of rows) {
      await api('/api/admin/products', 'POST', { name: `${group} ${r.variant}`, group_name: group, variant: r.variant, category: fd.category, emoji: fd.emoji, image: fd.image, unit: fd.unit, min_stock: fd.min_stock, cost: r.cost || 0, price: r.price, stock: r.stock || 0, barcode: r.barcode || '', active: true, featured: false });
    }
    closeModal(); toast(`✅ ${rows.length} ta hajm yaratildi`); products();
  });
  $('#sheet').style.width = 'min(780px,100%)';
  const vrows = $('#vrows');
  $('#vadd').onclick = () => vrows.insertAdjacentHTML('beforeend', rowHtml());
  $('#sheet').addEventListener('click', (e) => {
    if (e.target.closest('[data-vdel]')) e.target.closest('.vrow').remove();
    const pr = e.target.closest('[data-preset]');
    if (pr) vrows.innerHTML = SIZE_PRESETS[pr.dataset.preset].map(rowHtml).join('');
  });
  const hid = $('#sheet [name=image]'), prev = $('#imgPrev');
  $('#imgBtn').onclick = () => $('#imgFile').click();
  $('#imgFile').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      prev.innerHTML = '<span class="muted">Yuklanmoqda…</span>';
      const r = await api('/api/admin/upload', 'POST', { data: await resizeImage(f) });
      hid.value = r.url; prev.innerHTML = `<img src="${esc(r.url)}" alt="">`; $('#imgDel').hidden = false;
    } catch (err) { prev.textContent = '🛒'; fail(err); }
  };
  $('#imgDel').onclick = () => { hid.value = ''; prev.textContent = '🛒'; $('#imgDel').hidden = true; };
}

function receiveForm(p) {
  modal(`<h3>Kirim: ${esc(p.name)}</h3><p class="muted">Hozirgi qoldiq: ${qty(p.stock)} ${esc(p.unit)}</p><form class="form">
    <div class="f2"><label>Miqdor (${esc(p.unit)})<input name="qty" type="number" min="0" step="any" required autofocus></label>
    ${mod('pricing') ? `<label>Olingan narx<input name="cost" type="number" min="0" step="any" value="${p.cost}"></label>` : ''}</div>
    ${mod('expiry') ? `<label>Yaroqlilik muddati<input name="expiry" type="date"></label>` : ''}
    <label>Izoh (yetkazib beruvchi, hisob-faktura)<input name="note"></label>
    <div class="bar" style="margin:0;justify-content:flex-end"><button type="button" class="btn" data-close>Bekor</button><button class="btn primary">Kirim qilish</button></div></form>`,
  async (fd) => { await api(`/api/admin/products/${p.id}/receive`, 'POST', fd); closeModal(); toast('✅ Kirim qilindi'); products(); });
}
function adjustForm(p) {
  modal(`<h3>Qoldiqni tuzatish (inventarizatsiya)</h3><p class="muted">${esc(p.name)} — tizimda: ${qty(p.stock)} ${esc(p.unit)}</p><form class="form">
    <label>Haqiqiy qoldiq<input name="stock" type="number" min="0" step="any" required autofocus value="${p.stock}"></label>
    <label>Sabab<input name="note" placeholder="Masalan: reviziya, yaroqsiz"></label>
    <div class="bar" style="margin:0;justify-content:flex-end"><button type="button" class="btn" data-close>Bekor</button><button class="btn primary">Saqlash</button></div></form>`,
  async (fd) => { await api(`/api/admin/products/${p.id}/adjust`, 'POST', fd); closeModal(); toast('✅ Qoldiq yangilandi'); products(); });
}
async function history(p) {
  const rows = await api(`/api/admin/products/${p.id}/movements`);
  const L = { in: 'Kirim', out: 'Sotuv', adjust: 'Tuzatish', return: 'Qaytdi' };
  modal(`<h3>Harakat tarixi: ${esc(p.name)}</h3><div class="list">${rows.map((m) => `<div class="li"><span>${localTime(m.created_at)} · ${L[m.type]} <span class="muted">${esc(m.note)}</span></span><b>${m.type === 'out' ? '−' : m.qty > 0 ? '+' : ''}${qty(m.qty)}</b></div>`).join('') || '<span class="muted">Bo\'sh</span>'}</div>
    <div class="bar" style="margin:12px 0 0;justify-content:flex-end"><button class="btn" data-close>Yopish</button></div>`);
}
function parseCSV(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];
  const d = [',', ';', '\t'].map((c) => [c, lines[0].split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const split = (l) => { const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === d && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map((x) => x.trim()); };
  const head = split(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((l) => Object.fromEntries(split(l).map((v, i) => [head[i], v])));
}
function importForm() {
  const sample = 'name,category,barcode,unit,cost,price,stock,min_stock,expiry\nNon,Non mahsulotlari,2000001,dona,3000,4500,40,10,\n';
  modal(`<h3>Excel / CSV orqali import</h3><p class="muted">Excel'da "CSV sifatida saqlash" qiling. Ustunlar: name, category, barcode, unit, cost, price, stock, min_stock, expiry. Shtrix-kod (yoki nom) bir xil bo'lsa — tovar yangilanadi va qoldiq ustiga qo'shiladi.</p>
  <form class="form"><a href="data:text/csv;charset=utf-8,${encodeURIComponent(sample)}" download="namuna.csv">Namuna faylni yuklab olish</a>
  <input type="file" id="csvFile" accept=".csv,.txt"><textarea name="text" rows="6" placeholder="yoki shu yerga joylashtiring"></textarea>
  <div class="bar" style="margin:0;justify-content:flex-end"><button type="button" class="btn" data-close>Bekor</button><button class="btn primary">Import qilish</button></div></form>`,
  async (fd) => {
    const rows = parseCSV(fd.text || '');
    if (!rows.length) throw new Error('Ma\'lumot topilmadi');
    const r = await api('/api/admin/products/import', 'POST', { rows });
    closeModal(); toast(`✅ Qo'shildi: ${r.added}, yangilandi: ${r.updated}`); products();
  });
  $('#csvFile').onchange = async (e) => { $('#sheet textarea').value = await e.target.files[0].text(); };
}

/* ---------- buyurtmalar ---------- */
let ofilter = '', ocache = [];
async function orders() {
  ocache = await api('/api/admin/orders' + (ofilter ? '?status=' + ofilter : ''));
  const list = ocache;
  const next = { new: ['assembling', "Yig'ishni boshlash"], assembling: ['delivering', "Yo'lga chiqdi"], delivering: ['done', 'Yetkazildi / to\'landi'] };
  view(`<h2 class="title">Buyurtmalar</h2><div class="bar"><select id="ofilter"><option value="">Hammasi</option>${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${k === ofilter ? 'selected' : ''}>${v}</option>`).join('')}</select><span class="grow"></span><button class="btn" id="expOrders">⬇️ CSV eksport</button></div>
  ${list.map((o) => `<div class="order"><div class="h"><div><b>#${o.code}</b> <span class="pill ${o.status === 'new' ? 'warn' : o.status === 'cancelled' ? 'low' : ''}">${ST[o.status]}</span> <span class="pill gray">${o.source === 'pos' ? 'Kassa' : 'Sayt'}</span></div><span class="muted">${localTime(o.created_at)}</span></div>
    ${o.source === 'web' ? `<div><b>${esc(o.name)}</b> · <a href="tel:${esc(o.phone)}">${esc(o.phone)}</a></div>
    <div class="muted">${o.delivery === 'pickup' ? 'Olib ketish' : `📍 ${esc(o.address)}${o.lat != null ? ` · <a href="https://yandex.com/maps/?pt=${o.lng},${o.lat}&z=17&l=map" target="_blank" rel="noopener">Yandex xarita</a> · <a href="https://www.google.com/maps?q=${o.lat},${o.lng}" target="_blank" rel="noopener">Google</a> <span class="muted">(${Number(o.lat).toFixed(5)}, ${Number(o.lng).toFixed(5)})</span>` : ''}${o.entrance ? ', kirish ' + esc(o.entrance) : ''}${o.floor ? ', qavat ' + esc(o.floor) : ''}${o.apt ? ', xonadon ' + esc(o.apt) : ''}`}${o.note ? ' · 💬 ' + esc(o.note) : ''}</div>` : ''}
    <div style="margin:8px 0">${o.items.map((i) => `${esc(i.name)} × ${qty(i.qty)}`).join(', ')}</div>
    <div><b>${money(o.total)}</b> <span class="muted">· ${PAY[o.payment] || o.payment}${o.fee ? ' · yetkazish ' + money(o.fee) : ''}${o.discount ? ` · chegirma −${money(o.discount)} (${esc(o.promo)})` : ''}</span></div>
    <div class="acts">${next[o.status] ? `<button class="btn primary sm" data-st="${o.id}:${next[o.status][0]}">${next[o.status][1]}</button>` : ''}${next[o.status] || o.status === 'new' ? `<button class="btn danger sm" data-st="${o.id}:cancelled">Bekor qilish</button>` : ''}<button class="btn sm" data-print="${o.id}">🖨 Chek</button></div></div>`).join('')
    || `<div class="panel">${emptyBox('Buyurtmalar yo\'q', 'Mijozlar sayt orqali buyurtma berganda shu yerda chiqadi')}</div>`}`);
  $('#ofilter').onchange = (e) => { ofilter = e.target.value; orders(); };
  $('#expOrders').onclick = () => downloadCSV('buyurtmalar.csv', [['Raqam', 'Sana', 'Manba', 'Holat', 'Mijoz', 'Telefon', 'Manzil', 'To\'lov', 'Tovarlar', 'Chegirma', 'Yetkazish', 'Jami'],
    ...ocache.map((o) => [o.code, localTime(o.created_at), o.source, ST[o.status], o.name, o.phone, o.address, PAY[o.payment] || o.payment, o.items.map((i) => `${i.name} x${i.qty}`).join('; '), o.discount, o.fee, o.total])]);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-print]'); if (b) { const o = ocache.find((x) => x.id === Number(b.dataset.print)); if (o) printReceipt(o); } });

/* ---------- chek chop etish va CSV ---------- */
function printReceipt(o) {
  const w = window.open('', '_blank', 'width=380,height=640');
  if (!w) return toast('Brauzer oynani blokladi — ruxsat bering');
  const rows = o.items.map((i) => `<tr><td>${esc(i.name)}<br><small>${qty(i.qty)} × ${money(i.price)}</small></td><td style="text-align:right">${money(i.price * i.qty)}</td></tr>`).join('');
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Chek #${esc(o.code)}</title><style>
    body{font:13px/1.45 'Courier New',monospace;width:300px;margin:12px auto;color:#000}h1{font-size:16px;text-align:center;margin:0}p{margin:2px 0;text-align:center}
    table{width:100%;border-collapse:collapse;margin:10px 0}td{padding:4px 0;border-bottom:1px dashed #999;vertical-align:top}.t td{border:0;font-weight:bold;font-size:15px}hr{border:0;border-top:1px dashed #000}</style>
    <h1>${esc(S.storeName)}</h1><p>${esc(S.phone)}</p><p>${esc(S.address || '')}</p><hr>
    <p>Chek #${esc(o.code)} · ${esc(localTime(o.created_at) || new Date().toLocaleString('ru-RU'))}</p><hr>
    <table>${rows}</table>
    <table>${o.discount ? `<tr><td>Chegirma</td><td style="text-align:right">−${money(o.discount)}</td></tr>` : ''}${o.fee ? `<tr><td>Yetkazish</td><td style="text-align:right">${money(o.fee)}</td></tr>` : ''}
    <tr class="t"><td>JAMI</td><td style="text-align:right">${money(o.total)}</td></tr></table>
    <p>To'lov: ${esc(PAY[o.payment] || o.payment)}</p><hr><p>Xaridingiz uchun rahmat!</p><script>setTimeout(()=>{print()},250)<\/script>`);
  w.document.close();
}
function downloadCSV(name, rows) {
  const csv = '﻿' + rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- promokodlar ---------- */
async function promos() {
  const list = await api('/api/admin/promos');
  view(`<div class="pagehead"><h2 class="title">Promokodlar</h2><p>Mijozlar savatda kodni kiritib chegirma oladi.</p></div>
  <div class="panel"><h3>Yangi promokod</h3><form class="bar" id="promoForm" style="margin:0">
    <input name="code" placeholder="Kod (masalan YANGI10)" required style="text-transform:uppercase">
    <select name="kind"><option value="percent">Foiz (%)</option><option value="fixed">Summa (so'm)</option></select>
    <input name="value" type="number" min="1" step="any" placeholder="Qiymat" required style="width:120px">
    <input name="min_order" type="number" min="0" placeholder="Minimal buyurtma" style="width:170px"><button class="btn primary">Qo'shish</button></form></div>
  <div class="tablewrap"><table><thead><tr><th>Kod</th><th>Chegirma</th><th class="r">Min. buyurtma</th><th class="r">Ishlatilgan</th><th>Holat</th><th></th></tr></thead><tbody>
  ${list.map((p) => `<tr><td><b>${esc(p.code)}</b></td><td>${p.kind === 'percent' ? p.value + '%' : money(p.value)}</td><td class="r">${p.min_order ? money(p.min_order) : '—'}</td><td class="r">${p.uses}</td>
    <td><label class="sw" style="border:0;padding:0"><input type="checkbox" data-promo-act="${p.id}" ${p.active ? 'checked' : ''}></label></td><td class="r"><button class="btn sm danger" data-promo-del="${p.id}">O'chirish</button></td></tr>`).join('')
    || `<tr><td colspan="6">${emptyBox('Promokod yo\'q', 'Yuqoridagi formadan birinchisini yarating')}</td></tr>`}</tbody></table></div>`);
  $('#promoForm').onsubmit = async (e) => { e.preventDefault(); try { await api('/api/admin/promos', 'POST', Object.fromEntries(new FormData(e.target))); toast('✅ Qo\'shildi'); promos(); } catch (err) { fail(err); } };
}
document.addEventListener('change', async (e) => { const a = e.target.closest('[data-promo-act]'); if (a) { try { await api('/api/admin/promos/' + a.dataset.promoAct, 'PUT', { active: a.checked }); } catch (err) { fail(err); } } });
document.addEventListener('click', async (e) => { const d = e.target.closest('[data-promo-del]'); if (d && confirm('Promokod o\'chirilsinmi?')) { try { await api('/api/admin/promos/' + d.dataset.promoDel, 'DELETE'); promos(); } catch (err) { fail(err); } } });

/* ---------- mijozlar ---------- */
async function customers() {
  const list = await api('/api/admin/customers');
  view(`<div class="pagehead"><h2 class="title">Mijozlar</h2><p>Sayt orqali buyurtma bergan mijozlar bazasi.</p></div>
  <div class="bar"><input class="grow" id="cq" placeholder="Ism yoki telefon…"><button class="btn" id="expCust">⬇️ CSV eksport</button></div>
  <div class="tablewrap"><table><thead><tr><th>Mijoz</th><th>Telefon</th><th class="r">Buyurtmalar</th><th class="r">Jami xarid</th><th>Oxirgi</th></tr></thead><tbody id="ctb"></tbody></table></div>`);
  const draw = () => {
    const f = $('#cq').value.trim().toLowerCase();
    $('#ctb').innerHTML = list.filter((c) => !f || `${c.name} ${c.phone}`.toLowerCase().includes(f)).map((c, i) => `<tr><td><span class="avatar sm">${esc((c.name || '?')[0].toUpperCase())}</span> <b>${esc(c.name)}</b> ${i < 3 && c.spent ? '<span class="pill">VIP</span>' : ''} ${c.kind === 'mehmon' ? '<span class="pill gray">mehmon</span>' : ''}</td>
      <td><a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></td><td class="r">${c.orders}</td><td class="r"><b>${money(c.spent)}</b></td><td>${localTime(c.last_order)}</td></tr>`).join('') || `<tr><td colspan="5">${emptyBox('Mijoz topilmadi')}</td></tr>`;
  };
  $('#cq').oninput = draw; draw();
  $('#expCust').onclick = () => downloadCSV('mijozlar.csv', [['Ism', 'Telefon', 'Buyurtmalar', 'Jami xarid', 'Oxirgi'], ...list.map((c) => [c.name, c.phone, c.orders, c.spent, localTime(c.last_order)])]);
}

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-st]'); if (!b) return;
  const [id, st] = b.dataset.st.split(':');
  if (st === 'cancelled' && !confirm('Buyurtma bekor qilinsinmi? Tovar omborga qaytariladi.')) return;
  try { await api(`/api/admin/orders/${id}/status`, 'PUT', { status: st }); orders(); pollNotifs(); } catch (err) { fail(err); }
});
/* ---------- kassa (POS) ---------- */
let pcart = {}, ppay = 'cash', ppro = [];
async function pos() {
  ppro = (await api('/api/admin/products')).filter((p) => p.active);
  pcart = {};
  view(`<h2 class="title">Kassa</h2><div class="pos"><div><input id="sq" placeholder="Shtrix-kodni skanerlang yoki nom yozing… (Enter)" autofocus style="width:100%;font-size:17px;padding:12px 14px"><div class="pgrid" id="sres"></div></div>
  <div class="ticket"><h3 style="margin:0 0 6px">Chek</h3><div id="tk"></div></div></div>`);
  const draw = () => {
    const f = $('#sq').value.trim().toLowerCase();
    const list = (f ? ppro.filter((p) => `${p.name} ${p.barcode}`.toLowerCase().includes(f)) : ppro.filter((p) => p.featured).concat(ppro.filter((p) => !p.featured))).slice(0, 36);
    $('#sres').innerHTML = list.map((p) => `<button class="pcard" data-add="${p.id}"><div class="e">${pic(p)}</div><b>${esc(p.name)}</b><div class="muted">${money(p.price)} · ${qty(p.stock)} ${esc(p.unit)}</div></button>`).join('');
  };
  $('#sq').oninput = draw;
  $('#sq').onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    const f = $('#sq').value.trim().toLowerCase(); if (!f) return;
    const hit = ppro.find((p) => p.barcode && p.barcode.toLowerCase() === f) || ppro.filter((p) => p.name.toLowerCase().includes(f))[0];
    if (hit) { addPos(hit.id, 1); $('#sq').value = ''; draw(); } else toast('Tovar topilmadi');
  };
  draw(); drawTicket();
}
function addPos(id, d) {
  const p = ppro.find((x) => x.id === Number(id)); if (!p) return;
  const q = Math.max(0, (pcart[id] || 0) + d);
  if (q > p.stock && mod('inventory')) return toast(`Omborda faqat ${qty(p.stock)} ${p.unit}`);
  if (q === 0) delete pcart[id]; else pcart[id] = q;
  drawTicket();
}
function drawTicket() {
  const ids = Object.keys(pcart);
  const total = ids.reduce((a, id) => a + ppro.find((p) => p.id === Number(id)).price * pcart[id], 0);
  $('#tk').innerHTML = `${ids.map((id) => { const p = ppro.find((x) => x.id === Number(id)); return `<div class="tl"><div class="n"><b>${esc(p.name)}</b><div class="muted">${money(p.price)}</div></div><input type="number" min="0" step="any" value="${pcart[id]}" data-qty="${id}"><button class="btn sm" data-add="${id}:-1">×</button></div>`; }).join('') || '<p class="muted">Tovar tanlang</p>'}
  <div class="big"><span>Jami</span><span>${money(total)}</span></div>
  <div class="seg"><button data-ppay="cash" class="${ppay === 'cash' ? 'on' : ''}">💵 Naqd</button><button data-ppay="card" class="${ppay === 'card' ? 'on' : ''}">💳 Karta</button></div>
  <label class="chk"><input type="checkbox" id="autoPrint" ${localStorage.getItem('autoPrint') === '1' ? 'checked' : ''}> 🖨 Chek chop etish</label>
  <button class="btn primary" style="width:100%;padding:13px;font-size:16px" id="sell" ${ids.length ? '' : 'disabled'}>Sotish</button>`;
}
document.addEventListener('click', async (e) => {
  const a = e.target.closest('[data-add]');
  if (a && tab === 'pos') { const [id, d] = a.dataset.add.split(':'); addPos(id, d ? Number(d) : 1); return; }
  const pp = e.target.closest('[data-ppay]'); if (pp) { ppay = pp.dataset.ppay; drawTicket(); return; }
  if (e.target.id === 'sell') {
    try {
      const r = await api('/api/admin/pos', 'POST', { payment: ppay, items: Object.entries(pcart).map(([id, q]) => ({ id: Number(id), qty: q })) });
      const lines = Object.entries(pcart).map(([id, q]) => { const p = ppro.find((x) => x.id === Number(id)); return { name: p.name, price: p.price, qty: q }; });
      toast(`✅ Sotildi #${r.code} — ${money(r.total)}`);
      if ($('#autoPrint')?.checked) printReceipt({ code: r.code, items: lines, discount: 0, fee: 0, total: r.total, payment: ppay, created_at: null });
      pos();
    } catch (err) { fail(err); }
  }
});
document.addEventListener('change', (e) => {
  const q = e.target.closest('[data-qty]');
  if (q) { const id = q.dataset.qty, v = Number(q.value); const p = ppro.find((x) => x.id === Number(id)); if (v <= 0) delete pcart[id]; else if (v > p.stock && mod('inventory')) { toast(`Omborda faqat ${qty(p.stock)}`); } else pcart[id] = v; drawTicket(); }
});

/* ---------- kassa hisoboti ---------- */
let cfrom = today(), cto = today();
async function cash() {
  const c = await api(`/api/admin/cash?from=${cfrom}&to=${cto}`);
  view(`<h2 class="title">Kassa hisoboti</h2>
  <div class="bar"><label>Dan<input type="date" id="cf" value="${cfrom}"></label><label>Gacha<input type="date" id="ct" value="${cto}"></label>
    <button class="btn" id="cToday">Bugun</button><button class="btn" id="cWeek">7 kun</button><button class="btn" id="cMonth">30 kun</button></div>
  <div class="cards">
    ${stat('cash', 'Kassadagi naqd pul', money(c.cashInDrawer), 'naqd savdo − xarajat', 'hl')}
    ${stat('revenue', 'Jami savdo', money(c.total))}
    ${stat('cash', 'Naqd', money(c.cash))}
    ${stat('pos', 'Karta', money(c.card))}
    ${mod('expenses') ? stat('alert', 'Xarajatlar', money(c.expensesTotal)) : ''}
    ${mod('pricing') ? stat('profit', mod('expenses') ? 'Sof foyda' : 'Foyda', money(mod('expenses') ? c.netProfit : c.profit)) : ''}
  </div>
  ${mod('expenses') ? `<div class="panel"><h3>Xarajatlar</h3><form class="bar" id="expForm"><input name="amount" type="number" min="1" placeholder="Summa" required><input class="grow" name="note" placeholder="Izoh: ijara, svet, maosh…"><button class="btn primary">Qo'shish</button></form>
    <div class="list">${c.expenses.map((x) => `<div class="li"><span>${localTime(x.created_at)} · ${esc(x.note)}</span><span><b>${money(x.amount)}</b> <button class="btn sm danger" data-delexp="${x.id}">×</button></span></div>`).join('') || '<span class="muted">Xarajat yo\'q</span>'}</div></div>` : ''}`);
  const set = (f, t) => { cfrom = f; cto = t; cash(); };
  $('#cf').onchange = (e) => set(e.target.value, cto); $('#ct').onchange = (e) => set(cfrom, e.target.value);
  $('#cToday').onclick = () => set(today(), today());
  $('#cWeek').onclick = () => set(new Date(Date.now() - 6 * 864e5).toLocaleDateString('sv'), today());
  $('#cMonth').onclick = () => set(new Date(Date.now() - 29 * 864e5).toLocaleDateString('sv'), today());
  const ef = $('#expForm');
  if (ef) ef.onsubmit = async (e) => { e.preventDefault(); try { await api('/api/admin/expenses', 'POST', Object.fromEntries(new FormData(ef))); cash(); } catch (err) { fail(err); } };
}
document.addEventListener('click', async (e) => {
  const d = e.target.closest('[data-delexp]');
  if (d && confirm('Xarajat o\'chirilsinmi?')) { await api('/api/admin/expenses/' + d.dataset.delexp, 'DELETE'); cash(); }
});

/* ---------- sozlamalar ---------- */
const MODS = [
  ['inventory', 'Ombor qoldig\'ini nazorat qilish'], ['pricing', 'Tannarx va foyda hisobi'], ['lowStock', 'Kam qolgan tovar ogohlantirishi'],
  ['topProducts', 'TOP va sekin tovarlar'], ['cashReport', 'Kassa hisoboti'], ['expenses', 'Xarajatlar'], ['expiry', 'Yaroqlilik muddati'], ['pos', 'Kassa (sotuv oynasi)'],
  ['delivery', 'Yetkazib berish'], ['pickup', 'Olib ketish'], ['payCash', 'Naqd to\'lov'], ['payCardCourier', 'Karta (kuryerda)'],
  ['askEntrance', 'Manzilda "kirish" so\'rash'], ['askFloor', 'Manzilda "qavat" so\'rash'], ['askApartment', 'Manzilda "xonadon" so\'rash'],
];
async function settings() {
  S = await api('/api/admin/settings');
  view(`<h2 class="title">Sozlamalar</h2>
  <form id="setForm"><div class="panel"><h3>Do'kon</h3><div class="form">
    <div class="f2"><label>Nomi<input name="storeName" value="${esc(S.storeName)}"></label><label>Telefon<input name="phone" value="${esc(S.phone)}"></label></div>
    <label>Manzil<input name="address" value="${esc(S.address)}"></label>
    <div class="f2"><label>Ochilish<input name="workFrom" type="time" value="${esc(S.workFrom)}"></label><label>Yopilish<input name="workTo" type="time" value="${esc(S.workTo)}"></label></div></div></div>
  <div class="panel"><h3>Yetkazish va ombor</h3><div class="f3">
    <label>Yetkazish narxi<input name="deliveryFee" type="number" min="0" value="${S.deliveryFee}"></label>
    <label>Bepul yetkazish (dan)<input name="freeDeliveryFrom" type="number" min="0" value="${S.freeDeliveryFrom}"></label>
    <label>Minimal buyurtma<input name="minOrder" type="number" min="0" value="${S.minOrder}"></label></div>
    <label style="margin-top:12px;max-width:260px">Standart minimal qoldiq<input name="lowStockDefault" type="number" min="0" value="${S.lowStockDefault}"></label></div>
  <div class="panel"><h3>Modullar</h3><p class="muted" style="margin-top:0">Kerak bo'lmaganini o'chirib qo'ying — u panel va saytdan yashiriladi.</p><div class="mods">${MODS.map(([k, l]) => `<label class="sw">${l}<input type="checkbox" name="m_${k}" ${S.modules[k] ? 'checked' : ''}></label>`).join('')}</div></div>
  <div class="panel"><h3>Telegram xabarlari</h3><p class="muted" style="margin-top:0">@BotFather orqali bot yarating, token va chat ID kiriting — yangi buyurtma va kam qolgan tovar haqida xabar keladi.</p>
    <div class="f2"><label>Bot token<input name="telegramToken" type="password" autocomplete="off" value="${esc(S.telegramToken)}"></label><label>Chat ID<input name="telegramChat" value="${esc(S.telegramChat)}"></label></div>
    <button type="button" class="btn" id="tgTest" style="margin-top:10px">Test xabar yuborish</button></div>
  <button class="btn primary" style="padding:12px 24px">Saqlash</button></form>
  <div class="panel" style="margin-top:16px"><h3>Parolni almashtirish</h3><form class="bar" id="pwForm"><input type="password" name="password" placeholder="Yangi parol (kamida 8 belgi)" minlength="8" required autocomplete="new-password" class="grow"><button class="btn">Almashtirish</button></form></div>`);
  $('#setForm').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), body = { modules: {} };
    for (const [k, v] of fd.entries()) if (!k.startsWith('m_')) body[k] = v;
    for (const [k] of MODS) body.modules[k] = fd.has('m_' + k);
    try { S = await api('/api/admin/settings', 'PUT', body); $('#sName').textContent = S.storeName; buildNav(); toast('✅ Saqlandi'); } catch (err) { fail(err); }
  };
  $('#tgTest').onclick = async () => { try { await api('/api/admin/settings', 'PUT', { telegramToken: $('[name=telegramToken]').value, telegramChat: $('[name=telegramChat]').value }); await api('/api/admin/telegram-test', 'POST'); toast('Test xabar yuborildi (Telegramni tekshiring)'); } catch (err) { fail(err); } };
  $('#pwForm').onsubmit = async (e) => { e.preventDefault(); try { await api('/api/admin/password', 'POST', Object.fromEntries(new FormData(e.target))); e.target.reset(); toast('✅ Parol almashtirildi'); } catch (err) { fail(err); } };
}


/* ---------- animatsiyalar: raqam sanash, 3D qiyalash, kirish sahnasi ---------- */
function animateNumbers(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('.stat .v').forEach((el) => {
    const m = /^(\d(?:[\d\s ]*\d)?)(.*)$/.exec(el.textContent.trim());
    if (!m) return;
    const end = Number(m[1].replace(/[\s ]/g, '')), suffix = m[2];
    if (!end || end > 1e12) return;
    const t0 = performance.now(), dur = 900;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * e).toLocaleString('ru-RU') + suffix;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
document.addEventListener('change', (e) => { if (e.target.id === 'autoPrint') localStorage.setItem('autoPrint', e.target.checked ? '1' : '0'); });
$('#view').addEventListener('pointermove', (e) => {
  const c = e.target.closest('.stat, .pcard'); if (!c || e.pointerType === 'touch') return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  c.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(1) + 'deg'); c.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(1) + 'deg');
  c.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); c.style.setProperty('--my', (y * 100).toFixed(0) + '%');
});
$('#view').addEventListener('pointerout', (e) => { const c = e.target.closest('.stat, .pcard'); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
let sceneStarted = false;
function startLoginScene() { if (sceneStarted || !window.initScene) return; sceneStarted = true; initScene($('#login3d'), { preset: 'login', pointerHost: $('#login') }); }
new MutationObserver(() => { if (!$('#login').hidden) startLoginScene(); }).observe($('#login'), { attributes: true, attributeFilter: ['hidden'] });
/* ---------- boshlash ---------- */
if (token) start().catch(showLogin); else showLogin();
