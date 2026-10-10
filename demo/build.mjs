// Demo nusxani yig'adi (GitHub Pages uchun): node demo/build.mjs <chiqish-papka>
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const out = resolve(process.argv[2] || 'demo-dist');
const root = resolve(import.meta.dirname, '..');
if (existsSync(out)) for (const f of readdirSync(out)) if (f !== '.git') rmSync(join(out, f), { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'public'), out, { recursive: true });
cpSync(join(root, 'demo', 'demo-api.js'), join(out, 'demo-api.js'));
writeFileSync(join(out, '.nojekyll'), '');

// GitHub Pages kichik papkada (/repo/) ishlaydi, shuning uchun mutlaq yo'llar nisbiy bo'ladi
for (const f of ['index.html', 'admin.html']) {
  let h = readFileSync(join(out, f), 'utf8');
  h = h.replace(/href="\/"/g, 'href="./"').replace(/(href|src)="\/(?!\/)/g, '$1="');
  h = h.replace('</head>', '<script src="demo-api.js"></script>\n</head>');
  writeFileSync(join(out, f), h);
}
writeFileSync(join(out, 'README.md'), `# Do'kon tizimi: demo

Ishlaydigan demo (server shart emas, ma'lumotlar brauzerda saqlanadi).

- Sayt: https://cubercaat.github.io/dokon-demo/
- Admin panel: https://cubercaat.github.io/dokon-demo/admin.html (login \`admin\`, parol \`demo1234\`)
`);
console.log('Demo tayyor:', out);
