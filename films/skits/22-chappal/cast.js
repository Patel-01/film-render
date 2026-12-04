// cast.js — the deadpan guy and everything he blows up. Ink engine: toon.js. Local units: his head centre = (0,0).
import * as T from './toon.js';
import { lerp, clamp, hash, TAU } from '/core/lib.js';
const { ell, spline, rr, rect, noodle, quad, arc, shape, fillOnly, stroke, dot, push, pop, translate, rotate, scale, INK } = T;

export const SKIN = '#c78c63', SKIN_D = '#a86f4b', STUB = 'rgba(60,40,32,.55)', HAIR = '#141110';
export const TANK = '#3b3f46', TANK_D = '#2c2f35', PANTS = '#25304f';

// ---------- head: long tired face. o: { eyes: 'bored'|'shut'|'alert'|'side'|'twitch', look:[x,y], toothpick, mouth: 'flat'|'smirk'|'open'|'pin', char (soot) } ----------
export function head(t, o = {}) {
  const sk = o.char ? '#2a2422' : SKIN;
  shape(ell(-108, 10, 20, 32), { fill: sk }); shape(ell(108, 10, 20, 32), { fill: sk });
  const face = spline([[0, -165], [80, -150], [108, -60], [104, 50], [92, 130], [56, 178], [0, 186], [-56, 178], [-92, 130], [-104, 50], [-108, -60], [-80, -150]]);
  const FP = shape(face, { fill: sk, shade: () => { if (!o.char) { const [hx, hy] = T.tx(-40, -40), z = T.zoom(), hg = T.g.createRadialGradient(hx, hy, 0, hx, hy, 170 * z); hg.addColorStop(0, 'rgba(255,225,190,.35)'); hg.addColorStop(1, 'rgba(255,225,190,0)'); T.g.fillStyle = hg; T.g.fillRect(hx - 400 * z, hy - 400 * z, 800 * z, 800 * z); fillOnly(ell(-60, 60, 26, 14), 'rgba(200,90,70,.18)', { boil: 0 }); fillOnly(ell(60, 60, 26, 14), 'rgba(200,90,70,.18)', { boil: 0 }); fillOnly(spline([[-104, 40], [-60, 70], [0, 62], [60, 70], [104, 40], [96, 140], [50, 190], [-50, 190], [-96, 140]]), STUB, { boil: 0 }); fillOnly(ell(70, -20, 40, 140), 'rgba(80,40,20,.15)', { boil: 0 }); } } });
  if (!o.char) T.rim(FP, 7, 6, 12, 'rgba(255,214,160,.5)');
  // messy flat-top hair with strands over the forehead
  if (o.char) {   // smoking afro
    shape(spline([[-150, -60], [-170, -150], [-120, -230], [-40, -260], [40, -262], [120, -232], [172, -150], [150, -60], [100, -110], [0, -120], [-100, -110]], true, 4), { fill: '#1a1514' });
  } else {
    shape(spline([[-112, -40], [-118, -130], [-80, -190], [-10, -205], [60, -196], [110, -150], [116, -40], [96, -96], [60, -118], [30, -86], [0, -120], [-40, -92], [-70, -116], [-96, -96]], true, 4), { fill: HAIR });
  }
  if (o.ex && !o.char) { faceEx(t, o.ex, o.look || [0, 0], sk); return; }
  // thick flat brows
  const bt = o.eyes === 'alert' ? -16 : 0;
  shape(rr(-86, -64 + bt, 64, 16, 6), { fill: HAIR, lw: 3 }); shape(rr(22, -64 + bt, 64, 16, 6), { fill: HAIR, lw: 3 });
  eyes(o.eyes || 'bored', o.look || [0, 0], t, !!o.char);
  // long nose
  shape(spline([[-6, -30], [-22, 50], [-14, 66], [10, 68], [22, 52], [8, -30]], true, 5), { fill: sk });
  mouth(o.mouth || 'flat', o.toothpick, t);
}
// continuous face: ex = { lid:[l,r] 0 open..1 shut, open (eye height x), pupil, brow:[l,r] y offset (neg = up), sad (inner brow up 0..1), angry (inner down 0..1),
//   mouthO 0..1 (jaw open), smile -1..1 (frown..smile), smirk 0..1 (one corner up), twitch 0..1 (left lid flutter) }
function faceEx(t, ex, [lx, ly], sk) {
  const L = ex.lid || [.5, .5], op = ex.open ?? 1, pr = ex.pupil ?? 8, BR = ex.brow || [0, 0], sad = ex.sad || 0, ang = ex.angry || 0;
  for (const [i, x] of [[0, -54], [1, 54]]) {   // brows: outer end, inner end
    const side = x < 0 ? -1 : 1, base = -56 + BR[i] - (op - 1) * 14;
    const yo = base + sad * 8 - ang * 6, yi = base - sad * 16 + ang * 14, xo = x + side * 34, xi = x - side * 30;
    shape([[xo, yo - 8], [xi, yi - 8], [xi, yi + 8], [xo, yo + 8]], { fill: HAIR, lw: 3 });
  }
  for (const [i, x] of [[0, -54], [1, 54]]) {
    const ry = 18 * op;
    let lid = L[i]; if (i === 0 && ex.twitch) lid = clamp(lid + Math.max(0, Math.sin(t * 46)) * .45 * ex.twitch, 0, 1);
    if (lid >= .97) { stroke([[x - 28, -22], [x + 26, -21]], 7); continue; }
    shape(ell(x, -22, 28, ry), { fill: '#f6f3ea', lw: 5 });
    dot(x + lx * 12, -20 + ly * 5 * op, pr, INK);
    if (pr >= 6) dot(x + lx * 12 - pr * .35, -20 + ly * 5 * op - pr * .35, pr * .28, '#ffffff');   // catch-light
    if (lid > .02) {
      const yl = -22 - ry + ry * 2 * lid;
      fillOnly([[x - 31, -22 - ry - 4], [x + 31, -22 - ry - 4], [x + 31, yl], [x - 31, yl]], sk, { boil: 0 });
      stroke([[x - 30, yl - 2], [x + 30, yl - 2]], 6);
    }
    stroke(arc(x, -10 + (op - 1) * 10, 22, 10, .3, Math.PI - .3, 10), 3, { line: 'rgba(14,13,12,.45)' });
  }
  shape(spline([[-6, -30], [-22, 50], [-14, 66], [10, 68], [22, 52], [8, -30]], true, 5), { fill: sk });
  const mo = ex.mouthO || 0, sm = ex.smile || 0, sk_ = ex.smirk || 0;
  if (mo > .05) {
    const rx = lerp(20, 30, mo), ry = lerp(5, 34, mo);
    shape(ell(0, 118 + ry * .45, rx, ry), { fill: '#4a1414', lw: 6, shade: () => fillOnly(ell(0, 118 + ry * 1.1, rx * .7, ry * .45), '#b8505a', { boil: 0 }) });
  } else {
    stroke(quad([-34, 118 - sm * 10 + sm * 0], [0, 118 + sm * 8], [36, 118 - sm * 10 - sk_ * 14]), 7);
  }
}
function eyes(kind, [lx, ly], t, char) {
  const W = char ? '#ffffff' : '#f6f3ea';
  if (kind === 'shut') { stroke([[-80, -24], [-28, -22]], 7); stroke([[28, -22], [80, -24]], 7); return; }
  const tw = kind === 'twitch' ? Math.max(0, Math.sin(t * 40)) : 0;
  for (const x of [-54, 54]) {
    const ry = kind === 'alert' ? 26 : char ? 16 : 18;
    shape(ell(x, -22, 28, ry), { fill: W, lw: 5 });
    dot(x + lx * 12, -20 + ly * 5, char ? 6 : 8, INK);
    if (kind === 'bored' || kind === 'side' || kind === 'twitch') {   // heavy lid down to the pupil
      const lid = kind === 'twitch' && x > 0 ? .25 + tw * .5 : .5;
      fillOnly([[x - 31, -44], [x + 31, -44], [x + 31, -42 + ry * 2 * lid], [x - 31, -42 + ry * 2 * lid]], char ? '#2a2422' : SKIN, { boil: 0 });
      stroke([[x - 30, -42 + ry * 2 * lid - 2], [x + 30, -42 + ry * 2 * lid - 2]], 6);
    }
    if (!char) stroke(arc(x, -10, 22, 10, .3, Math.PI - .3, 10), 3, { line: 'rgba(14,13,12,.45)' });   // eye bags
  }
}
function mouth(kind, pick, t) {
  if (kind === 'open') shape(ell(0, 120, 24, 18), { fill: '#4a1414' });
  else if (kind === 'smirk') stroke(quad([-34, 118], [0, 126], [36, 110]), 7);
  else if (kind === 'pin') { stroke([[-30, 118], [30, 118]], 7); }
  else stroke([[-34, 118], [34, 118]], 7);
  if (pick) { push(); translate(30, 118); rotate(-.35 + Math.sin(t * 1.3) * .08); shape(rr(0, -4, 90, 8, 4), { fill: '#e8c98a', lw: 3 }); pop(); }
}

// ---------- body, lying flat seen from above (bed / sofa). o: { arms: 'behind'|'reach'|'phone'|'launcher', reach: 0..1, char } ----------
export function lying(t, o = {}) {
  const arms = o.arms || 'behind', R = o.reach || 0;
  // legs: track pants, crossed at the ankles, bare feet
  shape(noodle([-60, 560], [10, 1080], 40, 120, 80), { fill: PANTS });
  shape(noodle([60, 560], [-20, 1060], -50, 120, 80), { fill: PANTS });
  for (const [a, b] of [[[-90, 600], [-20, 1030]], [[92, 600], [10, 1010]]]) stroke([a, b], 5, { line: '#e9e6dc' });
  shape(ell(14, 1130, 44, 60), { fill: SKIN }); shape(ell(-30, 1110, 44, 60), { fill: SKIN });
  // left arm (screen left): behind the head, or sliding under the pillow / holding something
  if (arms === 'behind' || arms === 'phone') shape(noodle([-140, 220], [-250, -40], -20, 56, 48), { fill: SKIN }), shape(noodle([-250, -40], [-70, -110], 20, 48, 42), { fill: SKIN });
  // right arm
  if (arms === 'behind') shape(noodle([140, 220], [250, -40], 20, 56, 48), { fill: SKIN }), shape(noodle([250, -40], [70, -110], -20, 48, 42), { fill: SKIN });
  // torso: tank top
  shape(spline([[-150, 200], [-80, 170], [-50, 250], [0, 270], [50, 250], [80, 170], [150, 200], [170, 420], [150, 600], [-150, 600], [-170, 420]], true, 6), { fill: TANK, shade: () => fillOnly(rect(40, 150, 200, 500), TANK_D, { boil: 0 }) });
  shape(rr(-40, 110, 80, 90, 20), { fill: SKIN });
  shape(ell(-150, 215, 40, 36), { fill: SKIN }); shape(ell(150, 215, 40, 36), { fill: SKIN });
  stroke([[-150, 590], [150, 590]], 6);
  // arms in front
  if (arms === 'reach' || arms === 'launcher') {
    const hand = arms === 'launcher' ? [200, 360] : [lerp(250, 330, R), lerp(300, -60, R)];
    shape(noodle([140, 220], hand, 30, 56, 46), { fill: SKIN });
    shape(ell(hand[0], hand[1], 34, 30), { fill: SKIN });
    if (arms === 'launcher') shape(noodle([-140, 220], [130, 420], -40, 56, 46), { fill: SKIN }), shape(ell(130, 420, 34, 30), { fill: SKIN });
    else shape(noodle([-140, 220], [-250, -40], -20, 56, 48), { fill: SKIN }), shape(noodle([-250, -40], [-70, -110], 20, 48, 42), { fill: SKIN });
  }
  if (arms === 'phone') shape(noodle([140, 220], [110, -20], 40, 56, 46), { fill: SKIN });
}

// ---------- standing, full body front view. o: { walk, armR: [x,y] hand, holding: 'grenade'|null } ----------
export function standing(t, o = {}) {
  const w = o.walk ? Math.sin(t * TAU * 1.4) : 0;
  shape(noodle([-55, 560], [-60 + w * 30, 1080 - Math.max(0, w) * 30], 10, 110, 80), { fill: PANTS });
  shape(noodle([55, 560], [60 - w * 30, 1080 - Math.max(0, -w) * 30], -10, 110, 80), { fill: PANTS });
  for (const s of [-1, 1]) { const fx = s * 60 - s * w * 30 * -s; shape(rr(fx - 50, 1070 - (s < 0 ? Math.max(0, w) : Math.max(0, -w)) * 30, 100, 36, 16), { fill: '#3aa0d8' }); }   // blue slippers
  const rh = o.armR || [190, 520], lh = o.armL || [-180, 520 + w * 20];
  shape(noodle([-150, 220], lh, -20, 56, 46), { fill: SKIN }); shape(ell(lh[0], lh[1], 32, 30), { fill: SKIN });
  shape(spline([[-150, 200], [-80, 170], [-50, 250], [0, 270], [50, 250], [80, 170], [150, 200], [170, 420], [150, 600], [-150, 600], [-170, 420]], true, 6), { fill: TANK, shade: () => fillOnly(rect(40, 150, 200, 500), TANK_D, { boil: 0 }) });
  shape(rr(-40, 110, 80, 90, 20), { fill: SKIN });
  shape(ell(-150, 215, 40, 36), { fill: SKIN }); shape(ell(150, 215, 40, 36), { fill: SKIN });
  shape(noodle([150, 220], rh, 20, 56, 46), { fill: SKIN });
  if (o.holding === 'grenade') grenade(rh[0], rh[1] - 30, 1, o.pin !== false);
  shape(ell(rh[0], rh[1], 32, 30), { fill: SKIN });
}

// ---------- props ----------
export function pillow(x, y, w = 330, h = 150) { shape(ell(x, y, w, h), { fill: '#d9dde6', shade: () => fillOnly(ell(x + 40, y + 40, w, h), 'rgba(0,0,0,.08)', { boil: 0 }) }); }
export function launcher(len = 640) {   // along +x from the grip at (0,0)
  shape(rr(-260, -46, len, 92, 30), { fill: '#4d6b2e', shade: () => fillOnly(rr(-260, 6, len, 40, 0), '#3b5422', { boil: 0 }) });
  shape(rr(len - 290, -64, 60, 128, 16), { fill: '#2b3a1a' }); shape(rr(-290, -62, 60, 124, 16), { fill: '#2b3a1a' });
  shape(rr(-40, 30, 40, 90, 10), { fill: '#222' });
  shape([[len - 240, -46], [len - 160, -46], [len - 160, 46], [len - 240, 46]], { fill: '#c23b22' });   // the warhead peeking out
  T.text('DANGER', 60, 0, { font: '900 40px "Arial Black", Impact', fill: '#e8d36a' });
}
export function grenade(x, y, s = 1, pin = true) {
  push(); translate(x, y); scale(s);
  shape(ell(0, 0, 40, 48), { fill: '#55702e', shade: () => { for (const yy of [-20, 0, 20]) stroke([[-40, yy], [40, yy]], 3, { line: 'rgba(0,0,0,.35)', boil: 0 }); } });
  shape(rr(-16, -66, 32, 24, 6), { fill: '#666' });
  shape([[14, -60], [56, -30], [48, -20], [10, -48]], { fill: '#888', lw: 4 });
  if (pin) shape(ell(-20, -68, 16, 16), { fill: 'rgba(0,0,0,0)', lw: 5 });
  pop();
}
export function phone(x, y, rot = 0, screen = 'unknown', ring = 0, t = 0) {
  push(); translate(x + (ring ? Math.sin(t * 90) * 6 : 0), y); rotate(rot);
  shape(rr(-70, -130, 140, 260, 22), { fill: '#151515' });
  const col = screen === 'mom' ? '#2a7a3a' : '#2b3a66';
  fillOnly(rr(-60, -118, 120, 236, 14), col, { boil: 0 });
  if (screen === 'mom') { T.text('MOM', 0, -40, { font: '900 38px "Arial Black", Impact', fill: '#fff' }); T.text('♥', 0, 10, { font: '900 44px "Segoe UI Symbol"', fill: '#ff4d6d' }); }
  else { T.text('Unknown', 0, -50, { font: '800 22px "Segoe UI", Arial', fill: '#fff' }); T.text('+91 140…', 0, -20, { font: '700 20px "Segoe UI", Arial', fill: '#cfd8ff' }); T.text('SPAM?', 0, 20, { font: '900 22px "Arial Black", Impact', fill: '#ff8a8a' }); }
  dot(-30, 80, 16, '#2fd15a'); dot(30, 80, 16, '#ff3b3b');
  pop();
}

// ---------- explosion: boiling cloud of puffs. k: 0..1 lifetime ----------
export function boom(x, y, k, size = 1, seed = 1) {
  if (k <= 0 || k >= 1) return;
  push(); translate(x, y); scale(size);
  const grow = 1 - Math.pow(1 - Math.min(1, k * 2.2), 3), fade = 1 - Math.max(0, (k - .55) / .45);
  if (k < .12) fillOnly(ell(0, 0, 900, 900), `rgba(255,255,230,${1 - k / .12})`, { boil: 0 });   // flash
  stroke(arc(0, 0, 200 + grow * 700, 140 + grow * 500, 0, TAU, 40), 10 * fade, { line: `rgba(255,255,255,${.7 * fade})` });   // shockwave
  const puffs = 16;
  for (let layer = 0; layer < 3; layer++) {
    const col = ['#2a2222', '#ff6a1a', '#ffd23f'][layer], r0 = [1, .72, .45][layer];
    for (let i = 0; i < puffs; i++) {
      const a = i / puffs * TAU + seed, d = (120 + hash(i * 7.1 + seed) * 160) * grow * r0, rr_ = (90 + hash(i * 3.3 + seed) * 90) * grow * r0 * (layer === 0 ? 1 : fade);
      shape(ell(Math.cos(a) * d, Math.sin(a) * d * .8 - grow * 60, rr_, rr_ * .9), { fill: col, lw: layer ? 0 : 7, line: layer ? null : INK });
    }
  }
  // debris
  for (let i = 0; i < 10; i++) {
    const a = hash(i * 2.2 + seed) * TAU, d = grow * (500 + hash(i + seed) * 400);
    push(); translate(Math.cos(a) * d, Math.sin(a) * d - 200 * grow + k * k * 900); rotate(k * 12 + i);
    shape(rect(-22, -14, 44, 28), { fill: '#5a3a28', lw: 4 }); pop();
  }
  pop();
}
export function smoke(x, y, t, n = 5, s = 1) {
  for (let i = 0; i < n; i++) {
    const u = (t * .5 + i / n) % 1;
    fillOnly(ell(x + Math.sin(u * 6 + i) * 30 * s, y - u * 300 * s, (30 + u * 60) * s, (30 + u * 60) * s), `rgba(60,60,60,${.55 * (1 - u)})`, { boil: .5 });
  }
}

// ---------- charred victim (soot black, white eyes blink, afro smoking). (0,0) = head ----------
export function charred(t, o = {}) {
  shape(spline([[-130, 180], [130, 180], [150, 600], [-150, 600]], true, 4), { fill: '#221c1a' });
  if (o.headset) { stroke(arc(0, -40, 120, 140, Math.PI, TAU, 16), 9, { line: '#555' }); shape(ell(-118, 0, 22, 34), { fill: '#444' }); stroke(quad([-118, 30], [-90, 120], [-30, 120]), 6, { line: '#555' }); }
  head(t, { char: true, eyes: Math.floor(t * 1.7) % 4 === 0 ? 'shut' : 'alert', mouth: o.mouth || 'flat', look: o.look });
}
