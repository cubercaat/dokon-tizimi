# Do'kon tizimi

Onlayn do'kon + ombor boshqaruvi: mijozlar uchun sayt (Uzum uslubida minimalistik, 3D hero, hajmli tovarlar, hisob va xaritali buyurtma) va admin panel (ombor, narx/foyda, kassa, buyurtmalar, promokodlar, mijozlar, hisobotlar).
Tashqi kutubxonasiz: faqat Node.js 22.5+ (SQLite `node:sqlite` ichiga o'rnatilgan).

## Ishga tushirish

```bash
npm start
```

- Sayt: http://localhost:3000
- Admin: http://localhost:3000/admin  (login: `admin`)

Birinchi ishga tushishda parol konsolda chiqadi yoki o'zingiz belgilang:

```bash
ADMIN_PASSWORD=MeningParolim123 npm start        # Linux/Mac
$env:ADMIN_PASSWORD="MeningParolim123"; npm start   # Windows PowerShell
```

Parolni unutsangiz (ma'lumot o'chmaydi):

```bash
node reset-admin.js YangiParol123
```

## Imkoniyatlar

- **Sayt:** katalog, qidiruv, hajm tanlash (Coca-Cola 0.25 / 0.5 / 1 / 1.5 / 2 l), sevimlilar, promokod, 4 til (o'zbek lotin/kirill, rus, ingliz), qorong'u rejim, 3D hero.
- **Hisob:** ko'rish hamma uchun ochiq, buyurtma faqat ro'yxatdan o'tgan mijozga. Har buyurtmada xaritada joy (OpenStreetMap) va uy manzili majburiy; manzillar saqlanadi.
- **Admin:** ombor va kirim, minimal qoldiq ogohlantirishi, tannarx/foyda, kassa (shtrix-kod), kassa hisoboti, xarajatlar, buyurtmalar (xarita havolasi bilan), promokodlar, mijozlar, CSV import/eksport, chek chop etish, Telegram xabarlari, modullarni yoqish-o'chirish.

## Internetga joylash (demo)

**Render.com** (eng oson): GitHub'dagi shu repozitoriyni ulang → *New → Blueprint* → `render.yaml` o'zi sozlaydi. Admin paroli *Environment* bo'limida (`ADMIN_PASSWORD`).
Bepul tarifda ma'lumotlar server qayta ishga tushganda tozalanadi (demo uchun mos). Doimiy ishlash uchun pullik tarif va *Disk* (`/opt/render/project/src/data`) kerak.

**Docker:** `docker build -t dokon .` va `docker run -p 3000:3000 -e ADMIN_PASSWORD=... -v dokon-data:/app/data dokon`

## Tuzilma

- `server.js` — API va statik fayllar · `db.js` — SQLite sxema va namunaviy tovarlar · `reset-admin.js` — parolni tiklash
- `public/` — sayt (`index.html`, `shop.js`, `shop.css`), admin (`admin.html`, `admin.js`, `admin.css`), 3D (`scene3d.js`)

## Hali yo'q

Onlayn to'lov (Click/Payme/Uzum), SMS tasdiqlash va parol tiklash, mobil ilova, push-xabarlar, bonus tizimi, kuryer paneli.
