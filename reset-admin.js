// Admin parolini qayta o'rnatadi (ma'lumotlar o'chmaydi).
// Ishlatish:  node reset-admin.js yangi-parol
import { db, hashPassword } from './db.js';

const pw = process.argv[2];
if (!pw || pw.length < 8) {
  console.error('Parol kamida 8 belgidan iborat bo\'lishi kerak.\nMisol:  node reset-admin.js MeningParolim123');
  process.exit(1);
}
const { salt, hash } = hashPassword(pw);
const r = db.prepare("UPDATE users SET salt=?, hash=? WHERE username='admin'").run(salt, hash);
if (!r.changes) db.prepare("INSERT INTO users(username,salt,hash) VALUES('admin',?,?)").run(salt, hash);
console.log("Tayyor. Login: admin   Parol: o'zingiz yozgan parol");
