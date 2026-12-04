// Render one slice of a film: node tools/shard.mjs <filmDir> --shard i --of n [--fps 24] [--size 1080x1920] [--q 'k=v'] [--out seg.mp4]
// The film has frames 0..round(DUR*fps)-1; shard i of n renders its contiguous block. Encoder settings match core/render/video.mjs,
// so the shard files join losslessly with `ffmpeg -f concat -c copy`.
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
import { openDemo, closeServer, takeSize, glLost, GL_LOST_HELP } from '../core/render/page.mjs';

const args = process.argv.slice(2), { w: W, h: H } = takeSize(args);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0], I = +opt('--shard', 0), N = +opt('--of', 1), FPS = +opt('--fps', 24), Q = opt('--q', '');
const out = path.resolve(opt('--out', `seg_${String(I).padStart(3, '0')}.mp4`));
if (!(N >= 1 && I >= 0 && I < N && FPS > 0)) { console.error('bad --shard/--of/--fps'); process.exit(2); }

const { browser, page } = await openDemo(dir, { w: W, h: H, q: Q });
const DUR = await page.evaluate(() => window.DUR);
if (!(DUR > 0)) { console.error(`window.DUR must be a positive number (got ${DUR})`); process.exit(1); }
const TOTAL = Math.round(DUR * FPS), per = Math.ceil(TOTAL / N), a = I * per, b = Math.min(TOTAL, a + per);
console.log(`film ${dir}: ${DUR}s, ${TOTAL} frames; shard ${I}/${N} renders ${a}..${b - 1}`);
if (a >= b) { console.log('nothing to render in this shard'); await browser.close(); closeServer(); process.exit(0); }

fs.mkdirSync(path.dirname(out), { recursive: true });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const closed = new Promise(r => ff.on('close', r));
// Fast path: our films draw into one full-size <canvas>; reading it with toDataURL skips the compositor (page.screenshot is
// very slow, and can time out, on runners without a GPU). Pages without a single canvas fall back to screenshots.
const CANVAS = await page.evaluate(() => { const c = document.querySelectorAll('canvas'); return c.length === 1 && c[0].width % 2 === 0 && c[0].height % 2 === 0; });
console.log(CANVAS ? 'capture: canvas.toDataURL' : 'capture: page.screenshot');
page.setDefaultTimeout(180000);
const grab = CANVAS
  ? async t => Buffer.from(await page.evaluate(t => { window.render(t); return document.querySelector('canvas').toDataURL('image/jpeg', 0.95).split(',')[1]; }, t), 'base64')
  : async t => { await page.evaluate(t => window.render(t), t); return page.screenshot({ type: 'jpeg', quality: 95 }); };
const t0 = Date.now();
for (let f = a; f < b; f++) {
  const buf = await grab(f / FPS);
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if ((f - a) % 48 === 0) console.log(`${f - a}/${b - a}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  if ((f - a) % 60 === 59 && await glLost(page)) { console.error(`WebGL context lost: ${GL_LOST_HELP}`); process.exit(1); }
}
ff.stdin.end();
const code = await closed; await browser.close(); closeServer();
if (code !== 0) { console.error(`ffmpeg exited ${code}`); process.exit(1); }
console.log(`done ${out}: ${b - a} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
