// Render one share of a film's frames: node tools/shard.mjs <filmDir> --shard i --of n [--fps 24] [--size 1080x1920] [--q 'k=v'] [--dir frames]
// Frames are dealt out round-robin (shard i gets frames i, i+n, i+2n, ...), so heavy scenes are spread over every runner instead of
// landing on one. Each frame is written as <dir>/f_00000.jpg; the join job encodes the whole sequence once.
import fs from 'fs'; import path from 'path';
import { openDemo, closeServer, takeSize, glLost, GL_LOST_HELP } from '../core/render/page.mjs';

const args = process.argv.slice(2), { w: W, h: H } = takeSize(args);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0], I = +opt('--shard', 0), N = +opt('--of', 1), FPS = +opt('--fps', 24), Q = opt('--q', '');
const OUT = path.resolve(opt('--dir', 'frames'));
if (!(N >= 1 && I >= 0 && I < N && FPS > 0)) { console.error('bad --shard/--of/--fps'); process.exit(2); }

const { browser, page } = await openDemo(dir, { w: W, h: H, q: Q });
page.setDefaultTimeout(600000);
const DUR = await page.evaluate(() => window.DUR);
if (!(DUR > 0)) { console.error(`window.DUR must be a positive number (got ${DUR})`); process.exit(1); }
const TOTAL = Math.round(DUR * FPS), mine = [];
for (let f = I; f < TOTAL; f += N) mine.push(f);
console.log(`film ${dir}: ${DUR}s, ${TOTAL} frames; shard ${I}/${N} renders ${mine.length} of them`);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, `total_${I}.txt`), String(TOTAL));   // the join job checks every frame arrived

// Fast path: our films draw into one full-size <canvas>; toDataURL skips the compositor (page.screenshot is very slow,
// and can time out, on runners without a GPU). Pages without exactly one canvas fall back to screenshots.
const CANVAS = await page.evaluate(() => { const c = document.querySelectorAll('canvas'); return c.length === 1 && c[0].width % 2 === 0 && c[0].height % 2 === 0; });
console.log(CANVAS ? 'capture: canvas.toDataURL' : 'capture: page.screenshot');
const grab = CANVAS
  ? async t => Buffer.from(await page.evaluate(t => { window.render(t); return document.querySelector('canvas').toDataURL('image/jpeg', 0.95).split(',')[1]; }, t), 'base64')
  : async t => { await page.evaluate(t => window.render(t), t); return page.screenshot({ type: 'jpeg', quality: 95 }); };

const t0 = Date.now();
for (let k = 0; k < mine.length; k++) {
  const f = mine[k], s = Date.now();
  fs.writeFileSync(path.join(OUT, `f_${String(f).padStart(5, '0')}.jpg`), await grab(f / FPS));
  const ms = Date.now() - s;
  if (k % 10 === 0 || ms > 10000) console.log(`${k + 1}/${mine.length}  frame ${f}  ${ms}ms  total ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  if (k % 30 === 29 && await glLost(page)) { console.error(`WebGL context lost: ${GL_LOST_HELP}`); process.exit(1); }
}
await browser.close(); closeServer();
console.log(`done: ${mine.length} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
