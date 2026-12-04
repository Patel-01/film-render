// art.js — shared rich-art kit for Chill Chacha episodes (from 15-airport): lit + textured shapes, rim light,
// contact shadows, glows, IK, camera + multiplane parallax, bloom/contrast grade, outlined labels.
import * as T from './toon.js';
import { clamp, lerp, seg, eo, eio, TAU } from '/core/lib.js';
const { shape } = T;
export const W = 1080, H = 1920, IMPACT = '"Arial Black", Impact, sans-serif', EMO = '"Segoe UI", "Segoe UI Emoji", Arial', MONO = '"Consolas", "Courier New", monospace';
const G = () => T.g;

function mkTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export const TEX = {
  knit: mkTex(28, 32, (q, w) => { q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, col] of [[0, 'rgba(0,0,0,.22)'], [1.5, 'rgba(255,255,255,.16)']]) { q.strokeStyle = col; for (let x = 0; x < w; x += 14) { q.beginPath(); q.moveTo(x + 2 + x0, 4); q.lineTo(x + 7 + x0, 14); q.lineTo(x + 12 + x0, 4); q.stroke(); q.beginPath(); q.moveTo(x + 2 + x0, 20); q.lineTo(x + 7 + x0, 30); q.lineTo(x + 12 + x0, 20); q.stroke(); } } }),
  wool: mkTex(40, 40, (q, w, h) => { let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { q.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.10)'; q.fillRect(rnd() * w, rnd() * h, 2, 2); } }),
  twill: mkTex(16, 16, (q) => { q.strokeStyle = 'rgba(255,255,255,.07)'; q.lineWidth = 2; for (let i = -16; i < 32; i += 6) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i + 16, 16); q.stroke(); } }),
  wood: mkTex(120, 40, (q, w, h) => { for (let i = 0; i < 14; i++) { q.strokeStyle = i % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,220,170,.08)'; q.lineWidth = 2; q.beginPath(); for (let x = 0; x <= w; x += 6) q.lineTo(x, i * 3 + Math.sin(x * .05 + i) * 2); q.stroke(); } }),
  cotton: mkTex(24, 24, (q) => { q.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < 24; y += 4) q.fillRect(0, y, 24, 1); q.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < 24; x += 4) q.fillRect(x, 0, 1, 24); }),
};
// key light: where the light comes from (screen-space fraction of each shape's box) and its colour
export const LIGHT = { hx: .3, hy: .25, col: '255,236,205', hi: .28, shadow: '60,40,90', rim: 'rgba(255,228,180,.55)', rdx: 7, rdy: 6 };
export function bboxOf(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { const [a, b] = T.tx(p[0], p[1]); x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
export function lit(pts, fill, o = {}) {
  const bb = bboxOf(pts), M = T.getM(), g = G();
  const P = shape(pts, { fill, lw: o.lw, shade: () => {
    if (o.shade) o.shade();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (o.tex) { const pat = g.createPattern(TEX[o.tex], 'repeat'), k = o.ts ?? 1; pat.setTransform(new DOMMatrix([M[0] * k, M[1] * k, M[2] * k, M[3] * k, M[4], M[5]])); g.globalAlpha = o.ta ?? 1; g.fillStyle = pat; g.fillRect(bb.x0, bb.y0, bb.w, bb.h); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'multiply';
    const lx = o.hx ?? LIGHT.hx, ly = o.hy ?? LIGHT.hy;
    const lg = g.createLinearGradient(bb.x0 + bb.w * lx, bb.y0 + bb.h * ly, bb.x0 + bb.w * (1 - lx) + bb.w * .5 * Math.sign(.5 - lx), bb.y0 + bb.h * (1 - ly) + bb.h * .5 * Math.sign(.5 - ly));
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.45, 'rgba(255,255,255,0)'); lg.addColorStop(1, `rgba(${o.shadow ?? LIGHT.shadow},${o.sh ?? .42})`);
    g.fillStyle = lg; g.fillRect(bb.x0, bb.y0, bb.w, bb.h);
    g.globalCompositeOperation = 'screen';
    const r = Math.max(bb.w, bb.h) * .55 + 1, hx = bb.x0 + bb.w * lx, hy = bb.y0 + bb.h * ly, rg = g.createRadialGradient(hx, hy, 0, hx, hy, r);
    rg.addColorStop(0, `rgba(${o.col ?? LIGHT.col},${o.hi ?? LIGHT.hi})`); rg.addColorStop(1, `rgba(${o.col ?? LIGHT.col},0)`); g.fillStyle = rg; g.fillRect(bb.x0, bb.y0, bb.w, bb.h);
    g.restore();
  } });
  if (o.rim !== false) T.rim(P, o.rdx ?? LIGHT.rdx, o.rdy ?? LIGHT.rdy, 13, o.rimCol || LIGHT.rim);
  return P;
}
export function contact(x, y, rx, ry, a = .35, col = '20,18,40') {
  const g = G(), [cx, cy] = T.tx(x, y), z = T.zoom();
  g.save(); g.setTransform(1, 0, 0, 1, cx, cy); g.scale(1, ry / rx);
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx * z); rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx * z, 0, TAU); g.fill(); g.restore();
}
export function glow(x, y, r, col, a = 1, mode = 'screen') {   // round light pool (world coords), col = 'r,g,b'
  const g = G(), [cx, cy] = T.tx(x, y), z = T.zoom();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = mode;
  const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r * z); rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = rg; g.fillRect(cx - r * z, cy - r * z, 2 * r * z, 2 * r * z); g.restore();
}
export function glowRect(x, y, w, h, col, a) { const g = G(), [ax, ay] = T.tx(x, y), [bx, by] = T.tx(x + w, y + h); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.shadowColor = col; g.shadowBlur = 40 * T.zoom(); g.fillStyle = col; g.globalAlpha = a; g.fillRect(ax, ay, bx - ax, by - ay); g.restore(); }
export function screenFill(x, y, w, h, fn) {   // draw raw canvas content into a world-space rect (fn gets ctx, w, h in local px)
  const g = G(), M = T.getM();
  g.save(); g.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]); g.translate(x, y); g.beginPath(); g.roundRect(0, 0, w, h, 10); g.clip(); fn(g, w, h); g.restore();
}
export function ik(s, h, L1, L2) {   // two-bone arm; elbow always away from the body (sign of shoulder x)
  const dx = h[0] - s[0], dy = h[1] - s[1], d = clamp(Math.hypot(dx, dy), 1, L1 + L2 - 1);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), base = Math.atan2(dy, dx);
  const e1 = [s[0] + Math.cos(base + a) * L1, s[1] + Math.sin(base + a) * L1], e2 = [s[0] + Math.cos(base - a) * L1, s[1] + Math.sin(base - a) * L1];
  return (e1[0] - e2[0]) * (Math.sign(s[0]) || 1) > 0 ? e1 : e2;
}
export const CAM = { x: 540, y: 960 };
export function par(d) { T.translate((CAM.x - 540) * (1 - d), (CAM.y - 960) * (1 - d)); }
export function cam(cx, cy, z) { CAM.x = cx; CAM.y = cy; T.translate(540, 960); T.scale(z); T.translate(-cx, -cy); }
export function label(txt, x, y, size, col = '#fff', a = 1, line = T.INK, rot = 0, font = EMO) {
  if (size < 2 || a <= 0) return; const g = G();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.translate(x, y); g.rotate(rot);
  g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * .24; g.strokeStyle = line; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore();
}
export const K = (t, a, b) => eio(seg(t, a, b));
export const blink = (t, seed, every = 3.1) => ((t + seed) % every) < .11;
export const breathe = (t, f = .28) => Math.sin(t * TAU * f);
let BLOOM, COPY, GRAIN;
export function grade(t, o = {}) {
  const g = G();
  if (!BLOOM) { BLOOM = document.createElement('canvas'); BLOOM.width = W / 4; BLOOM.height = H / 4; COPY = document.createElement('canvas'); COPY.width = W; COPY.height = H; }
  { const q = BLOOM.getContext('2d'); q.filter = `brightness(1.1) contrast(${o.bloomC ?? 3.2}) saturate(1.3) blur(6px)`; q.clearRect(0, 0, W / 4, H / 4); q.drawImage(g.canvas, 0, 0, W / 4, H / 4); q.filter = 'none';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = o.bloom ?? .13; g.drawImage(BLOOM, 0, 0, W, H); g.restore(); }
  { const q = COPY.getContext('2d'); q.clearRect(0, 0, W, H); q.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'contrast(1.14) saturate(1.18)'; g.drawImage(COPY, 0, 0); g.filter = 'none'; g.restore(); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.tint) { g.globalCompositeOperation = 'soft-light'; const sl = g.createLinearGradient(0, 0, 0, H); sl.addColorStop(0, o.tint[0]); sl.addColorStop(1, o.tint[1]); g.fillStyle = sl; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(540, 960, o.vin0 ?? 560, 540, 960, 1250); v.addColorStop(0, 'rgba(10,8,20,0)'); v.addColorStop(1, `rgba(10,8,20,${o.vin ?? .38})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
  if (!GRAIN) { GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 256; const q = GRAIN.getContext('2d'), d = q.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const n = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); }
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = o.grain ?? .06; const f = Math.floor(t * 24);
  g.translate(-((f * 97) % 256), -((f * 61) % 256)); g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, W + 256, H + 256);
  g.restore();
}
