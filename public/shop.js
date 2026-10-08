/* Mijozlar uchun do'kon sayti */
const T = {
  uz: { search: 'Tovar qidirish…', all: 'Hammasi', add: "Qo'shish", cart: 'Savat', empty: "Savat bo'sh", subtotal: 'Tovarlar', delivery: 'Yetkazish', free: 'Bepul', total: 'Jami', checkout: 'Buyurtma berish', name: 'Ismingiz', phone: 'Telefon', address: 'Manzil (ko\'cha, uy)', entrance: 'Kirish', floor: 'Qavat', apt: 'Xonadon', note: 'Izoh (ixtiyoriy)', how: 'Qanday olasiz?', courier: 'Yetkazib berish', pickup: 'Olib ketish', pay: "To'lov usuli", cash: 'Naqd pul', card: 'Karta (kuryerda)', place: 'Buyurtmani tasdiqlash', track: 'Buyurtmani kuzatish', code: 'Buyurtma raqami', check: 'Tekshirish', out: 'Tugagan', left: 'qoldi', minOrder: 'Minimal buyurtma', none: 'Hech narsa topilmadi', freeFrom: 'dan bepul yetkazish', thanks: 'Buyurtmangiz qabul qilindi!', yourCode: 'Buyurtma raqamingiz', saveCode: 'Kuzatish uchun raqamni saqlab qo\'ying.', close: 'Yopish', heroEyebrow: 'Tez va ishonchli', heroSub: 'Kerakli tovarlarni tanlang — biz eshigingizgacha olib boramiz.', hours: 'Ish vaqti', st: { new: 'Qabul qilindi', assembling: "Yig'ilmoqda", delivering: "Yo'lda", done: 'Yetkazildi', cancelled: 'Bekor qilindi' }, notFound: 'Buyurtma topilmadi', sum: "so'm",
    pop: 'Mashhur', cheap: 'Avval arzon', pricey: 'Avval qimmat', az: 'Nomi bo\'yicha', sale: 'Aksiya', favs: 'Sevimlilar', promo: 'Promokod', apply: "Qo'llash", discount: 'Chegirma', details: 'Batafsil', added: 'Savatga qo\'shildi', shopNow: 'Xarid qilish', desc: 'Tavsif', sort: 'Saralash', stock: 'Omborda', remove: 'Olib tashlash', moreFree: 'qoldi — yetkazish bepul', heroTitle: 'Yangi, sifatli va tez', from: 'dan', sizes: 'Hajmi', choose: 'Tanlash' },
  uzc: { search: 'Товар қидириш…', all: 'Ҳаммаси', add: 'Қўшиш', cart: 'Сават', empty: 'Сават бўш', subtotal: 'Товарлар', delivery: 'Етказиш', free: 'Бепул', total: 'Жами', checkout: 'Буюртма бериш', name: 'Исмингиз', phone: 'Телефон', address: 'Манзил (кўча, уй)', entrance: 'Кириш', floor: 'Қават', apt: 'Хонадон', note: 'Изоҳ (ихтиёрий)', how: 'Қандай оласиз?', courier: 'Етказиб бериш', pickup: 'Олиб кетиш', pay: 'Тўлов усули', cash: 'Нақд пул', card: 'Карта (курьерда)', place: 'Буюртмани тасдиқлаш', track: 'Буюртмани кузатиш', code: 'Буюртма рақами', check: 'Текшириш', out: 'Тугаган', left: 'қолди', minOrder: 'Минимал буюртма', none: 'Ҳеч нарса топилмади', freeFrom: 'дан бепул етказиш', thanks: 'Буюртмангиз қабул қилинди!', yourCode: 'Буюртма рақамингиз', saveCode: 'Кузатиш учун рақамни сақлаб қўйинг.', close: 'Ёпиш', heroEyebrow: 'Тез ва ишончли', heroSub: 'Керакли товарларни танланг — биз эшигингизгача олиб борамиз.', hours: 'Иш вақти', st: { new: 'Қабул қилинди', assembling: 'Йиғилмоқда', delivering: 'Йўлда', done: 'Етказилди', cancelled: 'Бекор қилинди' }, notFound: 'Буюртма топилмади', sum: 'сўм',
    pop: 'Машҳур', cheap: 'Аввал арзон', pricey: 'Аввал қиммат', az: 'Номи бўйича', sale: 'Акция', favs: 'Севимлилар', promo: 'Промокод', apply: 'Қўллаш', discount: 'Чегирма', details: 'Батафсил', added: 'Саватга қўшилди', shopNow: 'Харид қилиш', desc: 'Тавсиф', sort: 'Сараш', stock: 'Омборда', remove: 'Олиб ташлаш', moreFree: 'қолди — етказиш бепул', heroTitle: 'Янги, сифатли ва тез', from: 'дан', sizes: 'Ҳажми', choose: 'Танлаш' },
  ru: { search: 'Поиск товаров…', all: 'Все', add: 'В корзину', cart: 'Корзина', empty: 'Корзина пуста', subtotal: 'Товары', delivery: 'Доставка', free: 'Бесплатно', total: 'Итого', checkout: 'Оформить заказ', name: 'Ваше имя', phone: 'Телефон', address: 'Адрес (улица, дом)', entrance: 'Подъезд', floor: 'Этаж', apt: 'Квартира', note: 'Комментарий (необязательно)', how: 'Как получить?', courier: 'Доставка', pickup: 'Самовывоз', pay: 'Способ оплаты', cash: 'Наличные', card: 'Картой (курьеру)', place: 'Подтвердить заказ', track: 'Отследить заказ', code: 'Номер заказа', check: 'Проверить', out: 'Нет в наличии', left: 'осталось', minOrder: 'Минимальный заказ', none: 'Ничего не найдено', freeFrom: 'бесплатная доставка от', thanks: 'Ваш заказ принят!', yourCode: 'Номер вашего заказа', saveCode: 'Сохраните номер для отслеживания.', close: 'Закрыть', heroEyebrow: 'Быстро и надёжно', heroSub: 'Выберите нужные товары — мы привезём к вашей двери.', hours: 'Время работы', st: { new: 'Принят', assembling: 'Собирается', delivering: 'В пути', done: 'Доставлен', cancelled: 'Отменён' }, notFound: 'Заказ не найден', sum: 'сум',
    pop: 'Популярные', cheap: 'Сначала дешёвые', pricey: 'Сначала дорогие', az: 'По названию', sale: 'Акции', favs: 'Избранное', promo: 'Промокод', apply: 'Применить', discount: 'Скидка', details: 'Подробнее', added: 'Добавлено в корзину', shopNow: 'За покупками', desc: 'Описание', sort: 'Сортировка', stock: 'В наличии', remove: 'Убрать', moreFree: 'до бесплатной доставки', heroTitle: 'Свежее, качественное и быстро', from: 'от', sizes: 'Объём', choose: 'Выбрать' },
  en: { search: 'Search products…', all: 'All', add: 'Add', cart: 'Cart', empty: 'Your cart is empty', subtotal: 'Items', delivery: 'Delivery', free: 'Free', total: 'Total', checkout: 'Checkout', name: 'Your name', phone: 'Phone', address: 'Address (street, house)', entrance: 'Entrance', floor: 'Floor', apt: 'Apartment', note: 'Note (optional)', how: 'How to receive?', courier: 'Delivery', pickup: 'Pickup', pay: 'Payment', cash: 'Cash', card: 'Card (to courier)', place: 'Place order', track: 'Track order', code: 'Order number', check: 'Check', out: 'Out of stock', left: 'left', minOrder: 'Minimum order', none: 'Nothing found', freeFrom: 'free delivery from', thanks: 'Your order is placed!', yourCode: 'Your order number', saveCode: 'Keep it to track your order.', close: 'Close', heroEyebrow: 'Fast & reliable', heroSub: 'Pick what you need — we bring it to your door.', hours: 'Hours', st: { new: 'Received', assembling: 'Packing', delivering: 'On the way', done: 'Delivered', cancelled: 'Cancelled' }, notFound: 'Order not found', sum: 'UZS',
    pop: 'Popular', cheap: 'Price: low to high', pricey: 'Price: high to low', az: 'By name', sale: 'On sale', favs: 'Favorites', promo: 'Promo code', apply: 'Apply', discount: 'Discount', details: 'Details', added: 'Added to cart', shopNow: 'Shop now', desc: 'Description', sort: 'Sort', stock: 'In stock', remove: 'Remove', moreFree: 'more for free delivery', heroTitle: 'Fresh, quality and fast', from: 'from', sizes: 'Size', choose: 'Choose' },
};

const X = {
  uz: { login: 'Kirish', register: "Ro'yxatdan o'tish", logout: 'Chiqish', loginTitle: 'Hisobga kirish', regTitle: "Ro'yxatdan o'tish", pass: 'Parol (kamida 6 belgi)', haveAcc: 'Hisobim bor — kirish', noAcc: "Hisobim yo'q — ro'yxatdan o'tish", needLogin: "Buyurtma berish uchun hisobga kiring yoki ro'yxatdan o'ting. Tovarlarni ko'rish uchun hisob shart emas.", welcome: 'Xush kelibsiz', myOrders: 'Mening buyurtmalarim', noOrders: "Hali buyurtma yo'q", addrBook: 'Saqlangan manzillar', noAddr: "Saqlangan manzil yo'q", saveAddr: 'Manzilni keyingi buyurtmalar uchun saqlash', myLoc: 'Mening joylashuvim', tapMap: "Xaritada yetkazish joyini belgilang (bosing yoki surib qo'ying)", locSet: 'Joy belgilandi', locNeeded: 'Xaritada joyni belgilang', locDenied: "Joylashuvni aniqlab bo'lmadi. Xaritadan qo'lda belgilang.", mapFail: 'Xarita yuklanmadi (internet kerak)', useSaved: 'Saqlangan manzil' },
  uzc: { login: 'Кириш', register: 'Рўйхатдан ўтиш', logout: 'Чиқиш', loginTitle: 'Ҳисобга кириш', regTitle: 'Рўйхатдан ўтиш', pass: 'Парол (камида 6 белги)', haveAcc: 'Ҳисобим бор — кириш', noAcc: 'Ҳисобим йўқ — рўйхатдан ўтиш', needLogin: 'Буюртма бериш учун ҳисобга киринг ёки рўйхатдан ўтинг. Товарларни кўриш учун ҳисоб шарт эмас.', welcome: 'Хуш келибсиз', myOrders: 'Менинг буюртмаларим', noOrders: 'Ҳали буюртма йўқ', addrBook: 'Сақланган манзиллар', noAddr: 'Сақланган манзил йўқ', saveAddr: 'Манзилни кейинги буюртмалар учун сақлаш', myLoc: 'Менинг жойлашувим', tapMap: 'Харитада етказиш жойини белгиланг (босинг ёки суриб қўйинг)', locSet: 'Жой белгиланди', locNeeded: 'Харитада жойни белгиланг', locDenied: 'Жойлашувни аниқлаб бўлмади. Харитадан қўлда белгиланг.', mapFail: 'Харита юкланмади (интернет керак)', useSaved: 'Сақланган манзил' },
  ru: { login: 'Войти', register: 'Регистрация', logout: 'Выйти', loginTitle: 'Вход в аккаунт', regTitle: 'Регистрация', pass: 'Пароль (минимум 6 символов)', haveAcc: 'Есть аккаунт — войти', noAcc: 'Нет аккаунта — регистрация', needLogin: 'Чтобы оформить заказ, войдите или зарегистрируйтесь. Просматривать товары можно без аккаунта.', welcome: 'Добро пожаловать', myOrders: 'Мои заказы', noOrders: 'Заказов пока нет', addrBook: 'Сохранённые адреса', noAddr: 'Нет сохранённых адресов', saveAddr: 'Сохранить адрес для следующих заказов', myLoc: 'Моё местоположение', tapMap: 'Отметьте место доставки на карте (нажмите или перетащите)', locSet: 'Место отмечено', locNeeded: 'Отметьте место на карте', locDenied: 'Не удалось определить местоположение. Отметьте на карте вручную.', mapFail: 'Карта не загрузилась (нужен интернет)', useSaved: 'Сохранённый адрес' },
  en: { login: 'Sign in', register: 'Sign up', logout: 'Sign out', loginTitle: 'Sign in', regTitle: 'Create account', pass: 'Password (min 6 characters)', haveAcc: 'I have an account — sign in', noAcc: "No account — sign up", needLogin: 'Sign in or sign up to place an order. Browsing products needs no account.', welcome: 'Welcome', myOrders: 'My orders', noOrders: 'No orders yet', addrBook: 'Saved addresses', noAddr: 'No saved addresses', saveAddr: 'Save this address for next orders', myLoc: 'My location', tapMap: 'Mark the delivery spot on the map (tap or drag)', locSet: 'Location set', locNeeded: 'Mark the spot on the map', locDenied: "Couldn't get your location. Mark it on the map manually.", mapFail: 'Map failed to load (internet needed)', useSaved: 'Saved address' },
};
for (const k of Object.keys(X)) Object.assign(T[k], X[k]);
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } } };
let lang = store.get('lang', 'uz');
let shop = null, products = [], cat = '', query = '', sort = 'pop', onlySale = false, onlyFav = false;
let cart = store.get('cart', {});
let favs = new Set(store.get('favs', []));
let promo = null; // { code, discount }
const t = (k) => T[lang][k] ?? T.uz[k] ?? k;
const money = (n) => Math.round(n).toLocaleString('ru-RU') + ' ' + t('sum');
const stepOf = (p) => (p.unit === 'kg' || p.unit === 'litr' ? 0.5 : 1);
const fmtQty = (q) => String(Math.round(q * 100) / 100);
const pct = (p) => (p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0);
const visual = (p, cls = '') => (p.image ? `<img class="${cls}" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : `<span class="emo ${cls}">${esc(p.emoji)}</span>`);

async function api(path, opts) {
  const r = await fetch(path, opts && { ...opts, headers: { 'content-type': 'application/json' }, body: opts.body && JSON.stringify(opts.body) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Xato');
  return j;
}
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2400); }
const saveCart = () => store.set('cart', cart);
const byId = (id) => products.find((p) => p.id === Number(id));
const subtotal = () => Object.entries(cart).reduce((a, [id, q]) => { const p = byId(id); return a + (p ? p.price * q : 0); }, 0);
const feeFor = (sub, mode) => (mode === 'delivery' && sub < shop.freeDeliveryFrom ? shop.deliveryFee : 0);

/* ---------- mavzu ---------- */
function setTheme(v) { document.documentElement.dataset.theme = v; store.set('theme', v); $('#themeBtn').textContent = v === 'dark' ? '☀️' : '🌙'; }

/* ---------- til va statik matnlar ---------- */
function applyLang() {
  document.documentElement.lang = lang === 'uzc' ? 'uz-Cyrl' : lang;
  $('#lang').value = lang;
  $('#q').placeholder = t('search');
  $('#trackBtn').textContent = t('track'); updateAcc();
  $('#heroEyebrow').textContent = t('heroEyebrow');
  $('#heroSub').textContent = t('heroSub');
  $('#heroCta').textContent = t('shopNow') + ' →';
  $('#cartTitle').textContent = t('cart');
  $('#sortSel').innerHTML = [['pop', 'pop'], ['cheap', 'cheap'], ['pricey', 'pricey'], ['az', 'az']].map(([v, k]) => `<option value="${v}" ${v === sort ? 'selected' : ''}>${t(k)}</option>`).join('');
  if (shop) {
    $('#heroTitle').textContent = shop.storeName;
    $('#storeName').textContent = shop.storeName;
    document.title = shop.storeName;
    $('#heroStrip').innerHTML = [
      shop.modules.delivery && shop.freeDeliveryFrom ? `<span><i>🚚</i> ${money(shop.freeDeliveryFrom)} ${t('freeFrom')}</span>` : '',
      `<span><i>🕒</i> ${esc(shop.workFrom)}–${esc(shop.workTo)}</span>`,
      shop.modules.payCash || shop.modules.payCardCourier ? `<span><i>💳</i> ${t('cash')} · ${t('card')}</span>` : '',
    ].join('');
    $('#footInfo').innerHTML = `<b>${esc(shop.storeName)}</b> · ${esc(shop.phone)}${shop.address ? ' · ' + esc(shop.address) : ''} · ${t('hours')}: ${esc(shop.workFrom)}–${esc(shop.workTo)}`;
  }
  renderChips(); renderGrid(); renderCart(); updateFavCount();
}
function renderChips() {
  if (!shop) return;
  const hasSale = products.some((p) => pct(p));
  const all = [['', t('all'), ''], ...(hasSale ? [['__sale', '🔥 ' + t('sale'), onlySale ? 'on' : '']] : []), ...shop.categories.map((c) => [c, c, ''])];
  $('#chips').innerHTML = all.map(([v, l]) => `<button class="chip ${v === '__sale' ? (onlySale ? 'on' : '') : (v === cat && !onlySale ? 'on' : '')}" data-cat="${esc(v)}">${esc(l)}</button>`).join('');
}

/* ---------- katalog (hajmli tovarlar guruhlanadi) ---------- */
function groupsOf(list) {
  const map = new Map();
  for (const p of list) {
    const key = p.group_name ? 'g:' + p.group_name.toLowerCase() : 'p:' + p.id;
    if (!map.has(key)) map.set(key, { key, name: p.group_name || p.name, items: [] });
    map.get(key).items.push(p);
  }
  const gs = [...map.values()];
  for (const g of gs) g.items.sort((a, b) => a.price - b.price);
  return gs;
}
const gMin = (g) => Math.min(...g.items.map((p) => p.price));
const gMax = (g) => Math.max(...g.items.map((p) => p.price));
const gSold = (g) => g.items.reduce((a, p) => a + (p.sold || 0), 0);
const gFeat = (g) => (g.items.some((p) => p.featured) ? 1 : 0);
function visibleGroups() {
  const list = products.filter((p) => (!cat || p.category === cat) && (!query || `${p.name} ${p.group_name}`.toLowerCase().includes(query)));
  let gs = groupsOf(list);
  if (onlySale) gs = gs.filter((g) => g.items.some((p) => pct(p)));
  if (onlyFav) gs = gs.filter((g) => g.items.some((p) => favs.has(p.id)));
  const by = { pop: (a, b) => gFeat(b) - gFeat(a) || gSold(b) - gSold(a), cheap: (a, b) => gMin(a) - gMin(b), pricey: (a, b) => gMax(b) - gMax(a), az: (a, b) => a.name.localeCompare(b.name) }[sort];
  return gs.sort(by);
}
function cardHtml(g, i) {
  const multi = g.items.length > 1;
  const rep = g.items.find((p) => p.stock > 0) || g.items[0];
  const img = g.items.find((p) => p.image)?.image;
  const vis = visual(img && !rep.image ? { ...rep, image: img } : rep);
  const allOut = g.items.every((p) => p.stock <= 0);
  const d = Math.max(...g.items.map(pct));
  const heart = g.items.some((p) => favs.has(p.id));
  let price, action;
  if (multi) {
    price = `<span class="from">${t('from')}</span> ${money(gMin(g))}`;
    action = allOut ? `<button class="add" disabled>${t('out')}</button>` : `<button class="add ghost-add" tabindex="-1">${t('choose')}</button>`;
  } else {
    const p = rep, q = cart[p.id] || 0;
    price = `${money(p.price)}${p.old_price > p.price ? ` <s>${money(p.old_price)}</s>` : ''} <small>/ ${esc(p.unit)}</small>`;
    action = p.stock <= 0 ? `<button class="add" disabled>${t('out')}</button>`
      : q ? `<div class="stepper act"><button data-dec="${p.id}" aria-label="−">−</button><span>${fmtQty(q)}</span><button data-inc="${p.id}" aria-label="+">+</button></div>`
        : `<button class="add act" data-inc="${p.id}">${t('add')}</button>`;
  }
  const sizes = multi ? `<div class="sizes">${g.items.slice(0, 5).map((p) => `<span class="sz ${p.stock <= 0 ? 'off' : ''}">${esc(p.variant || p.name)}</span>`).join('')}${g.items.length > 5 ? `<span class="sz">+${g.items.length - 5}</span>` : ''}</div>` : '';
  const low = !multi && rep.stock > 0 && rep.stock <= 5 ? `<span class="badge">${fmtQty(rep.stock)} ${esc(rep.unit)} ${t('left')}</span>` : esc(rep.category);
  return `<article class="card" style="--d:${Math.min(i, 12) * 40}ms" data-open="${rep.id}">
    <div class="thumb">${vis}
      <button class="heart ${heart ? 'on' : ''}" data-fav="${rep.id}" aria-label="${t('favs')}">${heart ? '♥' : '♡'}</button>
      <div class="badges">${gFeat(g) ? '<span class="tag">TOP</span>' : ''}${d ? `<span class="tag sale">−${d}%</span>` : ''}</div></div>
    <div class="price">${price}</div>
    <h3>${esc(g.name)}</h3>
    ${sizes || `<div class="meta">${low}</div>`}
    ${action}</article>`;
}
function renderGrid() {
  const gs = visibleGroups();
  $('#noResults').hidden = gs.length > 0;
  $('#noResults').textContent = t('none');
  $('#grid').innerHTML = gs.map(cardHtml).join('');
  observeReveal();
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -30px 0px' }) : null;
function observeReveal() { document.querySelectorAll('.card:not(.in)').forEach((c) => (io ? io.observe(c) : c.classList.add('in'))); }

/* savatga uchish animatsiyasi */
function fly(fromEl) {
  if (!fromEl || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = fromEl.getBoundingClientRect(), b = $('#cartBtn').getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'fly'; el.innerHTML = fromEl.innerHTML;
  Object.assign(el.style, { left: a.left + a.width / 2 - 28 + 'px', top: a.top + a.height / 2 - 28 + 'px' });
  document.body.appendChild(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = el.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 90}px) scale(.8) rotate(160deg)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px,${dy}px) scale(.15) rotate(360deg)`, opacity: 0.4 },
  ], { duration: 650, easing: 'cubic-bezier(.4,.1,.3,1)' });
  anim.onfinish = () => { el.remove(); const cb = $('#cartBtn'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); };
}
function change(id, dir, src) {
  const p = byId(id); if (!p) return;
  const q = Math.max(0, (cart[id] || 0) + dir * stepOf(p));
  if (q > p.stock) return toast(`${p.name}: ${fmtQty(p.stock)} ${p.unit} ${t('left')}`);
  if (q <= 0) delete cart[id]; else cart[id] = q;
  if (dir > 0 && src) fly(src.closest('.card')?.querySelector('.thumb') || src.closest('.pd')?.querySelector('.pvis'));
  saveCart(); renderGrid(); renderCart(); syncPromo();
  if (!$('#modal').hidden && $('#modal').dataset.pd) openProduct(Number($('#modal').dataset.pd), true);
}

/* sevimlilar */
function updateFavCount() { $('#favCount').textContent = favs.size; $('#favBtn').classList.toggle('on', onlyFav); }
function toggleFav(id) { id = Number(id); favs.has(id) ? favs.delete(id) : favs.add(id); store.set('favs', [...favs]); updateFavCount(); renderGrid(); }

/* ---------- mahsulot oynasi (hajm tanlash) ---------- */
const groupOf = (p) => (p.group_name ? products.filter((x) => x.group_name === p.group_name).sort((a, b) => a.price - b.price) : [p]);
function openProduct(id) {
  const p = byId(id); if (!p) return;
  const items = groupOf(p), multi = items.length > 1, q = cart[id] || 0, d = pct(p);
  const img = p.image || items.find((x) => x.image)?.image;
  $('#modal').dataset.pd = id;
  $('#sheet').className = 'sheet wide';
  $('#sheet').innerHTML = `<div class="pd"><div class="pvis">${visual(img && !p.image ? { ...p, image: img } : p)}</div>
    <div class="pinfo"><button class="x pclose" data-close aria-label="${t('close')}">×</button>
    <p class="eyebrow dark">${esc(p.category)}</p><h2>${esc(p.group_name || p.name)}</h2>
    ${multi ? `<div class="vlabel">${t('sizes')}</div><div class="vchips">${items.map((x) => `<button class="vchip ${x.id === p.id ? 'on' : ''} ${x.stock <= 0 ? 'off' : ''}" data-var="${x.id}"><b>${esc(x.variant || x.name)}</b><small>${money(x.price)}</small></button>`).join('')}</div>` : ''}
    <div class="pprice">${money(p.price)}${p.old_price > p.price ? ` <s>${money(p.old_price)}</s> <span class="tag sale">−${d}%</span>` : ''} <small>/ ${esc(p.unit)}</small></div>
    ${p.description ? `<p class="pdesc">${esc(p.description)}</p>` : ''}
    <p class="hint">${t('stock')}: ${p.stock > 0 ? fmtQty(p.stock) + ' ' + esc(p.unit) : t('out')}</p>
    <div class="pact">${p.stock <= 0 ? `<button class="add" disabled>${t('out')}</button>` : q ? `<div class="stepper big"><button data-dec="${p.id}">−</button><span>${fmtQty(q)}</span><button data-inc="${p.id}">+</button></div>` : `<button class="primary" data-inc="${p.id}">${t('add')} · ${money(p.price)}</button>`}</div></div></div>`;
  $('#sheet').onclick = (e) => { if (e.target.closest('[data-close]')) closeModal(); };
  $('#sheet').onsubmit = null;
  $('#modal').hidden = false;
}

/* ---------- savat ---------- */
function renderCart() {
  const ids = Object.keys(cart).filter((id) => byId(id));
  $('#cartCount').textContent = ids.length;
  if (!ids.length) { $('#cartBody').innerHTML = `<div class="empty"><div class="bigem">🛒</div>${t('empty')}</div>`; $('#cartFoot').innerHTML = ''; return; }
  $('#cartBody').innerHTML = ids.map((id) => {
    const p = byId(id), q = cart[id];
    return `<div class="line"><div class="em">${p.image ? `<img src="${esc(p.image)}" alt="">` : esc(p.emoji)}</div><div class="nm"><b>${esc(p.name)}</b><span class="hint">${money(p.price)} × ${fmtQty(q)} ${esc(p.unit)}</span></div>
      <div class="stepper"><button data-dec="${p.id}">−</button><span>${fmtQty(q)}</span><button data-inc="${p.id}">+</button></div></div>`;
  }).join('');
  const sub = subtotal(), disc = promo ? Math.min(promo.discount, sub) : 0;
  const nudge = shop.modules.delivery && sub - disc < shop.freeDeliveryFrom ? `<span class="hint">🚚 ${money(shop.freeDeliveryFrom - (sub - disc))} ${t('moreFree')}</span>` : '';
  const prog = shop.modules.delivery && shop.freeDeliveryFrom ? `<div class="prog"><i style="width:${Math.min(100, ((sub - disc) / shop.freeDeliveryFrom) * 100)}%"></i></div>` : '';
  $('#cartFoot').innerHTML = `${prog}${nudge}
    <div class="promo"><input id="promoIn" placeholder="${t('promo')}" value="${esc(promo?.code || '')}" ${promo ? 'readonly' : ''}><button class="ghost sm" id="promoBtn">${promo ? t('remove') : t('apply')}</button></div>
    <div class="sum"><span>${t('subtotal')}</span><b>${money(sub)}</b></div>
    ${disc ? `<div class="sum free"><span>${t('discount')} (${esc(promo.code)})</span><b>−${money(disc)}</b></div>` : ''}
    ${shop.minOrder > sub ? `<span class="hint">${t('minOrder')}: ${money(shop.minOrder)}</span>` : ''}
    <button class="primary" id="goCheckout" ${shop.minOrder > sub ? 'disabled' : ''}>${t('checkout')}</button>`;
}
async function applyPromo(code) {
  try { const r = await api('/api/promo', { method: 'POST', body: { code, subtotal: subtotal() } }); promo = { code: r.code, discount: r.discount }; toast('✓ ' + t('discount') + ': −' + money(r.discount)); }
  catch (e) { promo = null; toast(e.message); }
  renderCart();
}
async function syncPromo() { if (!promo) return; try { const r = await api('/api/promo', { method: 'POST', body: { code: promo.code, subtotal: subtotal() } }); promo = { code: r.code, discount: r.discount }; } catch { promo = null; } renderCart(); }
function openCart(v) { $('#drawer').classList.toggle('open', v); $('#scrim').hidden = !v; $('#drawer').setAttribute('aria-hidden', String(!v)); document.body.classList.toggle('lock', v); }

/* ---------- buyurtma ---------- */
function openModal(html, wide) { $('#modal').dataset.pd = ''; $('#sheet').className = 'sheet' + (wide ? ' wide' : ''); $('#sheet').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal').dataset.pd = ''; }
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#34D399', '#FBBF24', '#38BDF8', '#F472B6', '#FFFFFF'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i'); c.className = 'conf';
    const x = Math.random() * 100;
    Object.assign(c.style, { left: x + 'vw', background: colors[i % colors.length], width: 6 + Math.random() * 6 + 'px', height: 10 + Math.random() * 8 + 'px' });
    document.body.appendChild(c);
    c.animate([{ transform: 'translateY(-10vh) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 200}px,105vh) rotate(${Math.random() * 900}deg)`, opacity: 0.9 }], { duration: 1800 + Math.random() * 1600, easing: 'cubic-bezier(.2,.6,.4,1)', delay: Math.random() * 400 }).onfinish = () => c.remove();
  }
}

/* ---------- hisob (akkaunt) ---------- */
let me = store.get('me', null), ctoken = store.get('ctoken', '');
async function capi(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + ctoken }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && ctoken) { logout(); throw new Error(t('needLogin')); }
  if (!r.ok) throw new Error(j.error || 'Xato');
  return j;
}
function setAuth(token, user) { ctoken = token; me = user; store.set('ctoken', token); store.set('me', user); updateAcc(); }
function logout() {
  if (ctoken) fetch('/api/me/logout', { method: 'POST', headers: { authorization: 'Bearer ' + ctoken } }).catch(() => {});
  ctoken = ''; me = null; store.set('ctoken', ''); store.set('me', null); updateAcc();
}
function updateAcc() { $('#accBtn').textContent = me ? '👤 ' + me.name.split(' ')[0] : '👤 ' + t('login'); }

function authModal(next, mode = 'login') {
  const login = mode === 'login';
  openModal(`<h2>${login ? t('loginTitle') : t('regTitle')}</h2>${next ? `<p class="hint">${t('needLogin')}</p>` : ''}
    <form class="form" id="authForm" autocomplete="on">
      ${login ? '' : `<label>${t('name')}<input name="name" required autocomplete="name"></label>`}
      <label>${t('phone')}<input name="phone" type="tel" required placeholder="+998 __ ___ __ __" autocomplete="tel"></label>
      <label>${t('pass')}<input name="password" type="password" required minlength="6" autocomplete="${login ? 'current-password' : 'new-password'}"></label>
      <div class="err" id="authErr"></div>
      <button class="primary" type="submit">${login ? t('login') : t('register')}</button>
      <button class="ghost" type="button" data-switch>${login ? t('noAcc') : t('haveAcc')}</button>
    </form>`);
  $('#sheet').onclick = (e) => { if (e.target.closest('[data-switch]')) authModal(next, login ? 'register' : 'login'); };
  $('#sheet').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('.primary'); btn.disabled = true;
    try {
      const r = await api(login ? '/api/customer/login' : '/api/register', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      setAuth(r.token, r.me); closeModal(); toast(t('welcome') + ', ' + r.me.name.split(' ')[0]);
      if (next) next();
    } catch (err) { $('#authErr').textContent = err.message; btn.disabled = false; }
  };
}

async function accountModal() {
  if (!me) return authModal(null);
  openModal(`<h2>${esc(me.name)}</h2><p class="hint">+${esc(me.phone)}</p><div id="accBody"><p class="hint">…</p></div>
    <div class="accfoot"><button class="ghost" data-close>${t('close')}</button><button class="ghost" id="logoutBtn">${t('logout')}</button></div>`, true);
  $('#sheet').onsubmit = null;
  const draw = async () => {
    try {
      const [orders, addrs] = await Promise.all([capi('/api/me/orders'), capi('/api/me/addresses')]);
      const flow = ['new', 'assembling', 'delivering', 'done'];
      $('#accBody').innerHTML = `<h3 class="sec">${t('myOrders')}</h3>` + (orders.map((o) => {
        const idx = flow.indexOf(o.status);
        return `<div class="ordcard"><div class="sum"><b>#${esc(o.code)}</b><span class="st st-${o.status}">${t('st')[o.status]}</span></div>
          <div class="steps">${flow.map((s, i) => `<i class="${o.status !== 'cancelled' && i <= idx ? 'on' : ''}"></i>`).join('')}</div>
          <div class="hint">${o.items.map((i) => esc(i.name) + ' × ' + fmtQty(i.qty)).join(', ')}</div>
          <div class="sum"><span class="hint">${new Date(o.created_at.replace(' ', 'T') + 'Z').toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</span><b>${money(o.total)}</b></div></div>`;
      }).join('') || `<p class="hint">${t('noOrders')}</p>`)
        + `<h3 class="sec">${t('addrBook')}</h3>` + (addrs.map((a) => `<div class="addr"><div><b>${esc(a.label || a.address)}</b><div class="hint">${esc(a.address)}${a.entrance ? ', ' + t('entrance') + ' ' + esc(a.entrance) : ''}${a.floor ? ', ' + t('floor') + ' ' + esc(a.floor) : ''}${a.apt ? ', ' + t('apt') + ' ' + esc(a.apt) : ''}</div></div><button class="x" data-deladdr="${a.id}" aria-label="${t('remove')}">×</button></div>`).join('') || `<p class="hint">${t('noAddr')}</p>`);
    } catch (e) { $('#accBody').innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  };
  draw();
  $('#sheet').onclick = async (e) => {
    if (e.target.closest('[data-close]')) return closeModal();
    if (e.target.closest('#logoutBtn')) { logout(); closeModal(); return; }
    const d = e.target.closest('[data-deladdr]');
    if (d) { try { await capi('/api/me/addresses/' + d.dataset.deladdr, { method: 'DELETE' }); draw(); } catch (err) { toast(err.message); } }
  };
}

/* ---------- xarita (Leaflet + OpenStreetMap) ---------- */
let leafletP, mapApi = null, loc = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve();
  if (leafletP) return leafletP;
  leafletP = new Promise((res, rej) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
    const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = res; s.onerror = () => { leafletP = null; rej(new Error('leaflet')); }; document.head.appendChild(s);
  });
  return leafletP;
}
async function setupMap() {
  const el = $('#map'); if (!el) return;
  try { await loadLeaflet(); } catch { el.innerHTML = `<p class="hint" style="padding:18px">${t('mapFail')}</p>`; return; }
  if (mapApi) { try { mapApi.map.remove(); } catch { /* */ } mapApi = null; }
  const start = loc || { lat: 41.3111, lng: 69.2797 };
  const map = L.map(el).setView([start.lat, start.lng], loc ? 16 : 12);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
  const icon = L.divIcon({ className: 'pin', html: '<span>📍</span>', iconSize: [34, 34], iconAnchor: [17, 32] });
  let marker = null;
  const put = (lat, lng, zoom) => {
    loc = { lat, lng };
    if (!marker) { marker = L.marker([lat, lng], { icon, draggable: true }).addTo(map); marker.on('dragend', () => { const p = marker.getLatLng(); loc = { lat: p.lat, lng: p.lng }; }); }
    else marker.setLatLng([lat, lng]);
    if (zoom) map.setView([lat, lng], zoom);
    const info = $('#locInfo'); if (info) { info.textContent = '✓ ' + t('locSet'); info.classList.add('ok'); }
  };
  if (loc) put(loc.lat, loc.lng);
  map.on('click', (e) => put(e.latlng.lat, e.latlng.lng));
  $('#locBtn').onclick = () => {
    if (!navigator.geolocation) return toast(t('locDenied'));
    navigator.geolocation.getCurrentPosition((pos) => put(pos.coords.latitude, pos.coords.longitude, 17), () => toast(t('locDenied')), { enableHighAccuracy: true, timeout: 12000 });
  };
  mapApi = { map, put };
  setTimeout(() => map.invalidateSize(), 250);
}

/* ---------- buyurtma ---------- */
function startCheckout() { if (!me) { openCart(false); authModal(checkout); } else checkout(); }
async function checkout() {
  openCart(false);
  const m = shop.modules;
  const modes = [m.delivery && 'delivery', m.pickup && 'pickup'].filter(Boolean);
  const pays = [m.payCash && 'cash', m.payCardCourier && 'card_courier'].filter(Boolean);
  let addrs = [];
  try { addrs = await capi('/api/me/addresses'); } catch { if (!me) return authModal(checkout); }
  const saved = {};
  let mode = modes[0] || 'pickup', pay = pays[0] || 'cash';
  if (addrs[0]) { Object.assign(saved, { address: addrs[0].address, entrance: addrs[0].entrance, floor: addrs[0].floor, apt: addrs[0].apt }); if (addrs[0].lat != null) loc = { lat: addrs[0].lat, lng: addrs[0].lng }; }
  const draw = () => {
    const sub = subtotal(), disc = promo ? Math.min(promo.discount, sub) : 0, fee = feeFor(sub - disc, mode);
    const showAddr = mode === 'delivery';
    openModal(`<h2>${t('checkout')}</h2>
      <form class="form" id="ckForm" autocomplete="on">
        <div class="who">👤 <b>${esc(me.name)}</b> · +${esc(me.phone)}</div>
        ${modes.length > 1 ? `<div><div class="hint" style="margin-bottom:6px">${t('how')}</div><div class="seg">${modes.map((x) => `<button type="button" data-mode="${x}" class="${x === mode ? 'on' : ''}">${t(x === 'delivery' ? 'courier' : 'pickup')}</button>`).join('')}</div></div>` : ''}
        ${showAddr ? `${addrs.length ? `<label>${t('useSaved')}<select id="savedSel"><option value="">—</option>${addrs.map((a) => `<option value="${a.id}">${esc(a.label || a.address)}</option>`).join('')}</select></label>` : ''}
          <div><div class="hint" style="margin-bottom:6px">📍 ${t('tapMap')}</div><div class="mapbox" id="map"></div>
          <div class="maprow"><button type="button" class="ghost sm" id="locBtn">📍 ${t('myLoc')}</button><span class="hint locinfo ${loc ? 'ok' : ''}" id="locInfo">${loc ? '✓ ' + t('locSet') : t('locNeeded')}</span></div></div>
          <label>${t('address')}<input name="address" required value="${esc(saved.address || '')}" autocomplete="street-address"></label>
          <div class="grid2">${m.askEntrance ? `<label>${t('entrance')}<input name="entrance" value="${esc(saved.entrance || '')}"></label>` : ''}
          ${m.askFloor ? `<label>${t('floor')}<input name="floor" value="${esc(saved.floor || '')}"></label>` : ''}
          ${m.askApartment ? `<label>${t('apt')}<input name="apt" value="${esc(saved.apt || '')}"></label>` : ''}</div>
          <label class="chkrow"><input type="checkbox" name="saveAddr" ${saved.saveAddr === 'on' ? 'checked' : ''}> ${t('saveAddr')}</label>` : ''}
        <label>${t('note')}<textarea name="note" rows="2">${esc(saved.note || '')}</textarea></label>
        ${pays.length > 1 ? `<div><div class="hint" style="margin-bottom:6px">${t('pay')}</div><div class="seg">${pays.map((x) => `<button type="button" data-pay="${x}" class="${x === pay ? 'on' : ''}">${t(x === 'cash' ? 'cash' : 'card')}</button>`).join('')}</div></div>` : ''}
        <div class="sum"><span>${t('subtotal')}</span><b>${money(sub)}</b></div>
        ${disc ? `<div class="sum free"><span>${t('discount')} (${esc(promo.code)})</span><b>−${money(disc)}</b></div>` : ''}
        ${showAddr ? `<div class="sum"><span>${t('delivery')}</span><b class="${fee ? '' : 'free'}">${fee ? money(fee) : t('free')}</b></div>` : ''}
        <div class="sum big"><span>${t('total')}</span><span>${money(sub - disc + fee)}</span></div>
        <div class="err" id="ckErr"></div>
        <button class="primary" type="submit">${t('place')}</button>
        <button class="ghost" type="button" data-close>${t('close')}</button>
      </form>`);
    if (showAddr) setupMap();
  };
  draw();
  const keep = () => Object.assign(saved, Object.fromEntries(new FormData($('#ckForm'))), { saveAddr: $('#ckForm').saveAddr?.checked ? 'on' : '' });
  const sheet = $('#sheet');
  sheet.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mode || b.dataset.pay) {
      keep();
      if (b.dataset.mode) mode = b.dataset.mode;
      if (b.dataset.pay) pay = b.dataset.pay;
      draw();
    }
    if ('close' in b.dataset) closeModal();
  };
  sheet.onchange = (e) => {
    if (e.target.id !== 'savedSel') return;
    const a = addrs.find((x) => x.id === Number(e.target.value)); if (!a) return;
    const f = $('#ckForm');
    f.address.value = a.address; if (f.entrance) f.entrance.value = a.entrance; if (f.floor) f.floor.value = a.floor; if (f.apt) f.apt.value = a.apt;
    if (a.lat != null && mapApi) mapApi.put(a.lat, a.lng, 17);
  };
  sheet.onsubmit = async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    const btn = e.target.querySelector('.primary');
    if (mode === 'delivery' && !loc) { $('#ckErr').textContent = t('locNeeded'); $('#map')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    btn.disabled = true;
    try {
      const r = await capi('/api/orders', { method: 'POST', body: { customer: fd, delivery: mode, payment: pay, promo: promo?.code || '', lat: loc?.lat, lng: loc?.lng, saveAddress: fd.saveAddr === 'on', label: '', items: Object.entries(cart).map(([id, qty]) => ({ id: Number(id), qty })) } });
      cart = {}; promo = null; saveCart(); await loadProducts(); renderCart(); renderGrid(); renderChips();
      openModal(`<div class="done"><div class="check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg></div><h2>${t('thanks')}</h2><p class="hint">${t('yourCode')}</p><p class="ocode">#${r.code}</p>
        <p><b>${t('total')}: ${money(r.total)}</b></p><button class="primary" id="seeOrders">${t('myOrders')}</button><button class="ghost" data-close>${t('close')}</button></div>`);
      confetti();
      $('#sheet').onclick = (ev) => { if (ev.target.closest('#seeOrders')) accountModal(); else if (ev.target.closest('[data-close]')) closeModal(); };
      $('#sheet').onsubmit = null;
    } catch (err) { $('#ckErr').textContent = err.message; btn.disabled = false; }
  };
}

function trackModal() {
  const saved = store.get('cust', {});
  openModal(`<h2>${t('track')}</h2><form class="form" id="trForm">
    <label>${t('code')}<input name="code" inputmode="numeric" required></label>
    <label>${t('phone')}<input name="phone" type="tel" required value="${esc(saved.phone || '')}"></label>
    <div class="err" id="trErr"></div><div id="trRes"></div>
    <button class="primary" type="submit">${t('check')}</button><button type="button" class="ghost" data-close>${t('close')}</button></form>`);
  $('#sheet').onclick = (e) => { if (e.target.closest('[data-close]')) closeModal(); };
  $('#sheet').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    $('#trErr').textContent = ''; $('#trRes').innerHTML = '';
    try {
      const o = await api(`/api/track?code=${encodeURIComponent(fd.get('code'))}&phone=${encodeURIComponent(fd.get('phone'))}`);
      const order = ['new', 'assembling', 'delivering', 'done'];
      const idx = order.indexOf(o.status);
      $('#trRes').innerHTML = `<div class="steps">${order.map((s, i) => `<i class="${o.status !== 'cancelled' && i <= idx ? 'on' : ''}"></i>`).join('')}</div>
        <p><b>${t('st')[o.status]}</b> · #${esc(o.code)}</p>
        ${o.items.map((i) => `<div class="sum"><span>${esc(i.name)} × ${fmtQty(i.qty)}</span><span>${money(i.price * i.qty)}</span></div>`).join('')}
        ${o.discount ? `<div class="sum free"><span>${t('discount')}</span><span>−${money(o.discount)}</span></div>` : ''}
        <div class="sum big"><span>${t('total')}</span><span>${money(o.total)}</span></div>`;
    } catch { $('#trErr').textContent = t('notFound'); }
  };
}

/* ---------- ishga tushirish ---------- */
async function loadProducts() { products = await api('/api/products'); }
async function init() {
  setTheme(store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  [shop] = await Promise.all([api('/api/shop'), loadProducts()]);
  for (const id of Object.keys(cart)) if (!byId(id)) delete cart[id];
  applyLang(); updateAcc();
  if (window.initScene) initScene($('#hero3d'), { pointerHost: $('.hero') });
}
$('#lang').onchange = (e) => { lang = e.target.value; store.set('lang', lang); applyLang(); };
$('#q').oninput = (e) => { query = e.target.value.trim().toLowerCase(); renderGrid(); };
$('#sortSel').onchange = (e) => { sort = e.target.value; renderGrid(); };
$('#themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
$('#favBtn').onclick = () => { onlyFav = !onlyFav; updateFavCount(); renderGrid(); $('#catalog').scrollIntoView({ behavior: 'smooth' }); };
$('#catBtn').onclick = (e) => { e.stopPropagation(); const m = $('#catMenu'); m.hidden = !m.hidden; if (!m.hidden && shop) m.innerHTML = [['', t('all')], ...shop.categories.map((c) => [c, c])].map(([v, l]) => `<button data-cat="${esc(v)}">${esc(l)}</button>`).join(''); };
document.addEventListener('click', (e) => { const b = e.target.closest('#catMenu [data-cat]'); if (b) { cat = b.dataset.cat; onlySale = false; renderChips(); renderGrid(); $('#catalog').scrollIntoView({ behavior: 'smooth' }); } if (!e.target.closest('.catwrap')) $('#catMenu').hidden = true; });
$('#heroCta').onclick = () => $('#catalog').scrollIntoView({ behavior: 'smooth' });
$('#chips').onclick = (e) => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  if (b.dataset.cat === '__sale') { onlySale = !onlySale; } else { cat = b.dataset.cat; onlySale = false; }
  renderChips(); renderGrid();
};
document.addEventListener('click', (e) => {
  const vr = e.target.closest('[data-var]'); if (vr) return openProduct(Number(vr.dataset.var));
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), fav = e.target.closest('[data-fav]');
  if (fav) { e.stopPropagation(); return toggleFav(fav.dataset.fav); }
  if (inc) { e.stopPropagation(); return change(inc.dataset.inc, 1, inc); }
  if (dec) { e.stopPropagation(); return change(dec.dataset.dec, -1, dec); }
  if (e.target.closest('#goCheckout')) return startCheckout();
  if (e.target.closest('#promoBtn')) { if (promo) { promo = null; renderCart(); } else { const v = $('#promoIn').value.trim(); if (v) applyPromo(v); } return; }
  const card = e.target.closest('[data-open]');
  if (card && !e.target.closest('.act')) openProduct(card.dataset.open);
});
$('#cartBtn').onclick = () => openCart(true);
$('#closeCart').onclick = $('#scrim').onclick = () => openCart(false);
$('#trackBtn').onclick = trackModal;
$('#accBtn').onclick = () => (me ? accountModal() : authModal(null));
$('#modal').onclick = (e) => { if (e.target.id === 'modal') closeModal(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); openCart(false); } });
window.addEventListener('scroll', () => $('.top').classList.toggle('scrolled', scrollY > 8), { passive: true });
init().catch((e) => { document.body.insertAdjacentHTML('beforeend', `<p class="empty">${esc(e.message)}</p>`); });
