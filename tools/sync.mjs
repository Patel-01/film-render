// Copy one film from D:/films into this repo (films/<same relative path>), with only what the page needs to render.
// usage: node tools/sync.mjs <absolute film dir> [films root, default D:/films]
// Also copies sibling folders the film imports through '../name/' (e.g. Corporate Chacha's ../cast/), recursively.
// Leaves out renders, backups, audio and scripts: out/, *.mp4, *.wav, *.bak.*, KEYFRAMES*, *.py, node_modules.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const film = path.resolve(process.argv[2] || ''), ROOT = path.resolve(process.argv[3] || 'D:/films');
const rel = path.relative(ROOT, film);
if (!process.argv[2] || rel.startsWith('..') || path.isAbsolute(rel)) { console.error(`film must be inside ${ROOT}`); process.exit(2); }
if (!fs.existsSync(path.join(film, 'index.html'))) { console.error(`no index.html in ${film}`); process.exit(2); }

const KEEP = /\.(html|js|mjs|json|css|png|jpe?g|webp|gif|svg|woff2?|ttf|otf|glb|gltf|bin|hdr|txt)$/i;
const SKIP_DIR = new Set(['out', 'node_modules', '.git', '__pycache__', 'vendor-src']);
const SKIP_FILE = /(\.bak\.|^KEYFRAMES|^chk|_REJECTED)/i;
const done = new Set(); let bytes = 0, files = 0;

function copyDir(src) {
  if (done.has(src)) return; done.add(src);
  const dst = path.join(REPO, 'films', path.relative(ROOT, src));
  fs.rmSync(dst, { recursive: true, force: true });   // a re-sync drops files deleted locally
  walk(src, dst);
  // follow '../name/' imports to sibling folders
  for (const f of listFiles(src).filter(f => /\.(m?js|html)$/.test(f))) {
    const txt = fs.readFileSync(f, 'utf8');
    for (const m of txt.matchAll(/['"(](\.\.\/[^'")?#]+)/g)) {
      const target = path.resolve(path.dirname(f), m[1]);
      const sib = path.relative(ROOT, target).startsWith('..') ? null : path.dirname(target);
      if (sib && !sib.startsWith(src) && fs.existsSync(target)) copyDir(sib);
    }
  }
}
function listFiles(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? (SKIP_DIR.has(e.name) ? [] : listFiles(path.join(d, e.name))) : [path.join(d, e.name)]);
}
function walk(src, dst) {
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) { if (!SKIP_DIR.has(e.name)) walk(s, d); continue; }
    if (!KEEP.test(e.name) || SKIP_FILE.test(e.name)) continue;
    const size = fs.statSync(s).size;
    if (size > 50e6) { console.warn(`skipped (over 50 MB, too big for git): ${s}`); continue; }
    fs.mkdirSync(dst, { recursive: true }); fs.copyFileSync(s, d); bytes += size; files++;
  }
}
copyDir(film);
console.log(`synced ${files} files, ${(bytes / 1e6).toFixed(1)} MB: ${[...done].map(d => path.relative(ROOT, d)).join(', ')}`);
console.log('films/' + rel.split(path.sep).join('/'));
