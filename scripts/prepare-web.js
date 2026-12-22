const fs = require('node:fs');
const path = require('node:path');
const out = path.join(__dirname, '..', 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const file of ['index.html', 'manifest.webmanifest', 'sw.js', 'icon.svg', 'icon.jpg']) {
  const src = path.join(__dirname, '..', file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(out, file));
}
console.log('Web assets copied to www/');
