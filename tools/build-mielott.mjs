// A mielott.src.html-be beilleszti a manager.html portré-sprite-ját, és megírja a mielott.html-t.
// Használat: node tools/build-mielott.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const mgr = readFileSync('manager.html', 'utf8');
const m = mgr.match(/const AV_DATA = '(data:image\/webp;base64,[^']*)'/);
if (!m) throw new Error('Nem találom a portré-sprite-ot a manager.html-ben');
const src = readFileSync('mielott.src.html', 'utf8');
if (!src.includes("'__AV_DATA__'")) throw new Error('Hiányzik a __AV_DATA__ jelölő');
writeFileSync('mielott.html', src.replace("'__AV_DATA__'", () => `'${m[1]}'`));
console.log('mielott.html kész');
