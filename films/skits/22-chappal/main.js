// main.js — Chill Chacha Ep22 "His chappal left without him" (user's script, as written). KEY FRAMES first (?kf: render(i) = key frame i).
// Kit = Ep21 code rig (toon/art/cast/rig). Daytime market street, code-drawn.
// Feet reading of the script: Chacha wears grey socks WITH blue chappals (desi-uncle style). Foot A's chappal flies off -> grey sock;
// foot B keeps its chappal until the twist, when it is gone too.
import * as T from './toon.js';
import * as G from './cast.js';
import * as A from './art.js';
import * as R from './rig.js';
import { clamp, lerp, hash, TAU, seg, eo, eio } from '/core/lib.js';
const { ell, rr, rect, spline, noodle, quad, arc, shape, fillOnly, stroke, dot, push, pop, translate, rotate, scale, INK } = T;
const { lit, contact, glow, ik, cam, par, label, LIGHT, W, H, EMO, IMPACT } = A;
const g = T.init(document.getElementById('c'));

const BLUE = '#3aa0d8', BLUE_D = '#1d6f9e', SOCK = '#9b9ea6', MUD = 'rgba(92,64,38,.85)';
function dayLight() { Object.assign(LIGHT, { hx: .3, hy: .2, col: '255,236,200', hi: .3, shadow: '70,45,80', rim: 'rgba(255,226,170,.6)', rdx: 7, rdy: 6 }); }
function sg(x, y, r, col, a, mode = 'screen') { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = mode; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); }
function blurOn(px) { g.filter = `blur(${px}px)`; }
function blurOff() { g.filter = 'none'; }
function fitLabel(txt, x, y, size, maxW, col, line = INK, rot = 0) {
  g.save(); g.font = `900 ${size}px ${IMPACT}`; const w = g.measureText(txt).width; g.restore();
  label(txt, x, y, w > maxW ? size * maxW / w : size, col, 1, line, rot, IMPACT);
}

// ---------------- the market street (world 0..1080 x 0..1920, ground from y 1180) ----------------
const SHOPS = [
  { w: 300, h: 760, col: '#e7a2a0', sign: 'SHARMA STORES', sc: '#c0392b' },
  { w: 280, h: 640, col: '#9fcfb8', sign: 'MOBILE REPAIR', sc: '#1f5f8b' },
  { w: 320, h: 820, col: '#ecc35c', sign: 'KIRANA', sc: '#7a3b2a' },
  { w: 260, h: 700, col: '#8fb4d6', sign: 'PHOTO STUDIO', sc: '#5a2a6e' },
  { w: 300, h: 760, col: '#d9b38c', sign: 'SWEETS', sc: '#b02e58' },
];
function facades(x0) {   // a repeating row of 2-3 storey shop buildings
  let x = x0;
  for (let k = 0; k < 9; k++) {
    const S = SHOPS[((k % SHOPS.length) + SHOPS.length) % SHOPS.length], top = 1180 - S.h;
    lit(rect(x, top, S.w, S.h), S.col, { tex: 'cotton', ta: .6, rim: false, sh: .3 });
    fillOnly(rect(x, top, S.w, 22), 'rgba(0,0,0,.12)', { boil: 0 });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {   // windows with grilles
      const wx = x + 40 + c * (S.w / 2 - 10), wy = top + 60 + r * 170;
      if (wy > 840) continue;
      lit(rr(wx, wy, S.w / 2 - 70, 110, 6), '#3c4a5c', { rim: false, hi: .2 });
      for (let i = 1; i < 4; i++) stroke([[wx + i * (S.w / 2 - 70) / 4, wy], [wx + i * (S.w / 2 - 70) / 4, wy + 110]], 3, { line: '#1d232c' });
    }
    if (k % 2 === 0) {   // balcony with railing + drying clothes
      lit(rect(x + 20, top + 300, S.w - 40, 16), '#6b5a4a', { rim: false });
      for (let i = 0; i < 9; i++) stroke([[x + 30 + i * (S.w - 60) / 8, top + 316], [x + 30 + i * (S.w - 60) / 8, top + 380]], 4, { line: '#3a2f26' });
      stroke([[x + 20, top + 380], [x + S.w - 20, top + 380]], 6, { line: '#3a2f26' });
      ['#e84a5f', '#f6dc96', '#4b6b9a'].forEach((c, i) => lit(rr(x + 50 + i * 70, top + 318, 54, 70, 6), c, { rim: false }));
    }
    // AC unit
    if (k % 3 === 1) { lit(rr(x + S.w - 110, top + 90, 80, 56, 6), '#e8e6df', { rim: false }); for (let i = 0; i < 4; i++) stroke([[x + S.w - 102, top + 104 + i * 10], [x + S.w - 38, top + 104 + i * 10]], 2, { line: 'rgba(0,0,0,.3)' }); }
    // signboard
    lit(rr(x + 14, 1180 - 300, S.w - 28, 70, 6), '#f8f1e0', { rim: false });
    T.text(S.sign, x + S.w / 2, 1180 - 265, { font: `900 ${Math.min(34, (S.w - 50) / S.sign.length * 1.7)}px ${IMPACT}`, fill: S.sc });
    // shop opening: shutter half up, goods inside
    lit(rect(x + 20, 1180 - 220, S.w - 40, 220), '#3a2c26', { rim: false, sh: .2 });
    for (let i = 0; i < 6; i++) stroke([[x + 20, 1180 - 214 + i * 7], [x + S.w - 20, 1180 - 214 + i * 7]], 2, { line: '#8c8a86' });
    for (let i = 0; i < 5; i++) lit(rr(x + 34 + i * (S.w - 70) / 5, 1180 - 150, (S.w - 90) / 5, 60, 4), ['#e9b23a', '#d0503a', '#5aa06a', '#f2e6c0', '#4b6b9a'][(i + k) % 5], { rim: false, hi: .2 });
    x += S.w;
  }
}
function wires(t) { for (let i = 0; i < 4; i++) stroke(quad([-200, 210 + i * 46], [540, 330 + i * 60 + Math.sin(t + i) * 4], [1300, 190 + i * 52]), 3, { line: 'rgba(30,25,25,.75)' }); }
function ground(o = {}) {
  lit(rect(-1400, 1180, 4000, 900), '#b9a58a', { tex: 'cotton', ta: .8, rim: false, sh: .35, hi: .15 });
  fillOnly(rect(-1400, 1180, 4000, 26), '#8c7a62', { boil: 0 });   // kerb
  for (let i = 0; i < 26; i++) fillOnly(ell(-1300 + hash(i * 3) * 3800, 1240 + hash(i * 7) * 640, 18 + hash(i) * 40, 6 + hash(i * 5) * 10), 'rgba(90,70,50,.22)', { boil: 0 });
  if (o.puddle) puddle(...o.puddle);
}
function puddle(x, y, rx = 170, ry = 46) {
  lit(ell(x, y, rx, ry), '#6f8fa8', { rim: false, hi: .55, col: '220,240,255', sh: .25 });
  fillOnly(ell(x - rx * .25, y - ry * .2, rx * .45, ry * .25), 'rgba(255,255,255,.35)', { boil: 0 });
  stroke(arc(x, y, rx, ry, .2, Math.PI - .2, 20), 4, { line: 'rgba(60,50,40,.5)' });
}
function chaiStall(x, y, t) {   // cart, kettle with steam, glasses on a tray, a cloth awning
  push(); translate(x, y);
  lit(rr(-150, -170, 300, 150, 8), '#5a7fa0', { tex: 'wood', ts: 1.2 });
  for (const s of [-1, 1]) { lit(ell(s * 110, -10, 34, 34), '#2a2420'); dot(s * 110, -10, 8, '#8c8a86'); }
  lit(rr(-60, -250, 90, 84, 20), '#c9ccd2', { hi: .45 }); stroke(arc(-15, -250, 34, 30, Math.PI, TAU, 10), 6);
  for (let i = 0; i < 5; i++) lit(rr(50 + (i % 3) * 30, -212 - Math.floor(i / 3) * 34, 22, 32, 4), 'rgba(235,225,200,.9)', { rim: false });
  for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1; g.globalAlpha = .5 * (1 - ph); shape(ell(-20 + Math.sin(ph * 6 + i) * 20, -270 - ph * 200, 24 + ph * 30, 18 + ph * 20), { fill: '#f4efe6', stroke: false }); g.globalAlpha = 1; }
  T.text('CHAI', 0, -95, { font: `900 54px ${IMPACT}`, fill: '#f8e7b0' });
  pop();
}
function market(t, o = {}) {
  const sx = o.scroll || 0;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#f6dcae'); sky.addColorStop(1, '#e9a978');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = sky; g.fillRect(0, 0, W, H); g.restore();
  push(); par(.6); translate(-sx * .6, 0); facades(-900); pop();
  push(); par(.8); wires(t); pop();
  ground(o);
}

// ---------------- Chacha, standing / walking (Ep15 rig: head centre = (0,0), soles at y≈1100) ----------------
function toothpick(t, a = -.35) { push(); translate(30, 118); rotate(a + Math.sin(t * 1.3) * .08); shape(rr(0, -4, 90, 8, 4), { fill: '#e8c98a', lw: 3 }); pop(); }
// a front-view foot at (x, y=sole). kind: 'chappal' (grey sock on a blue chappal) | 'sock' (grey sock, no chappal). mud 0..1
function foot(x, y, kind, mud = 0, wet = 0) {
  push(); translate(x, y); scale(1.5); translate(-x, -y);
  if (kind === 'chappal') { lit(rr(x - 62, y - 16, 124, 26, 12), BLUE, { hi: .35 }); fillOnly(rr(x - 56, y - 14, 112, 8, 4), 'rgba(255,255,255,.35)', { boil: 0 }); }
  const s = spline([[x - 46, y - 18 - (kind === 'chappal' ? 12 : 0)], [x - 38, y - 70], [x + 38, y - 70], [x + 48, y - 18 - (kind === 'chappal' ? 12 : 0)]], true, 6);
  lit(s, SOCK, { tex: 'knit', ts: .5, ta: .7 });
  for (let i = 0; i < 4; i++) dot(x - 30 + i * 20, y - 30 - (kind === 'chappal' ? 12 : 0), 9, 'rgba(255,255,255,.18)');   // toe bumps
  if (mud > 0) for (let i = 0; i < 2 + Math.round(mud * 6); i++) fillOnly(ell(x - 34 + hash(i * 3) * 70, y - 26 - hash(i * 7) * 34 - (kind === 'chappal' ? 12 : 0), 8 + hash(i) * 14 * mud, 6 + hash(i * 5) * 8), MUD, { boil: 0 });
  if (wet > 0) for (let i = 0; i < 3; i++) dot(x - 20 + i * 22, y + 6 + i % 2 * 8, 5, 'rgba(160,200,230,.8)');
  if (kind === 'chappal') { stroke(quad([x - 40, y - 34], [x, y - 64], [x + 40, y - 34]), 13, { line: BLUE_D }); stroke(quad([x - 40, y - 34], [x, y - 64], [x + 40, y - 34]), 7, { line: BLUE }); }
  pop();
}
// o: { feet: ['sock'|'chappal', 'sock'|'chappal'] (screen-left, screen-right), lift: [l, r] px, mud, hands: [[x,y],[x,y]], ex, look, tp, heldR() }
function chacha(t, o = {}) {
  const br = A.breathe(t, .3), feet = o.feet || ['chappal', 'chappal'], lift = o.lift || [0, 0], fx = o.fx || [-64, 64];
  contact(0, 1100, 260, 30, .45);
  for (const [i, s] of [[0, -1], [1, 1]]) {   // legs: navy track pants with white side stripes
    const fy = 1100 - lift[i], hem = [fx[i], fy - 90];
    lit(noodle([s * 55, 560], hem, -s * 8, 102, 84), G.PANTS, { tex: 'twill', rimCol: 'rgba(255,226,170,.45)' });
    stroke([[s * 94, 600], [fx[i] + s * 38, fy - 110]], 5, { line: '#e9e6dc' });
    foot(fx[i], fy, feet[i], (o.mud || [0, 0])[i], (o.wet || [0, 0])[i]);
  }
  push(); translate(0, 600); scale(1 + br * .01, 1 - br * .01); translate(0, -600);
  lit(spline([[-150, 200], [-80, 170], [-50, 250], [0, 270], [50, 250], [80, 170], [150, 200], [170, 420], [150, 610], [-150, 610], [-170, 420]], true, 6), G.TANK, { tex: 'knit', ts: .7, ta: .5, shade: () => { fillOnly(rect(40, 150, 200, 500), G.TANK_D, { boil: 0 }); if (o.smudge) fillOnly(ell(60, 470, 70, 40), MUD, { boil: 0 }); } });
  lit(rr(-40, 110, 80, 90, 20), G.SKIN, { sh: .5 });
  pop();
  push(); translate(0, br * 4);
  G.head(t, { ex: o.ex || { lid: [.5, .5] }, look: o.look || [0, 0] });
  if (o.tp !== false) toothpick(t, o.tpA ?? -.35);
  pop();
  const sh = [[-150, 215], [150, 215]], hands = o.hands || [[-180, 560], [180, 560]];
  hands.forEach((h, i) => { const e = ik(sh[i], h, 200, 190); R.limb(sh[i], h, e, 72, 52, G.SKIN); if (i === 1 && o.heldR) { push(); translate(h[0], h[1]); o.heldR(); pop(); } R.hand(h, i ? 1 : -1); });
}

// ---------------- bystanders (local: head centre (0,0), soles at y≈1100) ----------------
// o: { skin, shirt, pants, hair: 'short'|'bun'|'cap'|'kid', look:[x,y], mouth:'flat'|'laugh'|'o', phone: bool, point: [x,y], brows }
function bhead(t, o) {
  const sk = o.skin;
  if (o.hair === 'bun') lit(ell(0, -150, 70, 60), '#1a1412');
  for (const s of [-1, 1]) shape(ell(s * 96, 10, 16, 26), { fill: sk });
  lit(spline([[0, -150], [76, -130], [98, -40], [92, 60], [64, 140], [0, 165], [-64, 140], [-92, 60], [-98, -40], [-76, -130]], true, 6), sk, { sh: .35 });
  if (o.hair === 'cap') { lit(spline([[-104, -40], [-96, -140], [0, -175], [96, -140], [104, -40], [150, -30], [150, -10], [-104, -20]], true, 4), o.capCol || '#c0392b'); }
  else if (o.hair === 'bun' || o.hair === 'long') lit(spline([[-100, 20], [-104, -100], [-60, -160], [0, -172], [60, -160], [104, -100], [100, 20], [80, -60], [0, -110], [-80, -60]], true, 4), '#1a1412');
  else lit(spline([[-98, -30], [-100, -120], [-50, -170], [20, -176], [80, -150], [102, -90], [98, -30], [70, -100], [0, -120], [-70, -100]], true, 4), o.hairCol || '#211a16');
  const [lx, ly] = o.look || [0, 0], eo_ = o.eyesOpen ?? 1;
  for (const x of [-42, 42]) {
    shape(ell(x, -14, 22, 16 * eo_), { fill: '#f6f3ea', lw: 4 }); dot(x + lx * 10, -12 + ly * 6, 7, INK);
    const by = -46 + (o.brows || 0);
    shape(rr(x - 26, by - 6, 52, 12, 5), { fill: '#1a1412', lw: 2 });
  }
  shape(spline([[-4, -20], [-16, 44], [-8, 56], [10, 56], [18, 44], [6, -20]], true, 5), { fill: sk });
  if (o.mouth === 'laugh') shape(spline([[-40, 90], [40, 90], [26, 132], [0, 142], [-26, 132]], true, 5), { fill: '#4a1414', lw: 5, shade: () => fillOnly(rect(-40, 88, 80, 14), '#ffffff', { boil: 0 }) });
  else if (o.mouth === 'o') shape(ell(0, 104, 14, 18), { fill: '#4a1414', lw: 5 });
  else stroke(quad([-26, 100], [0, 104 + (o.smile || 0) * 10], [26, 100]), 6);
}
function phoneBackLocal(k = 1) {   // phone held up, back to camera (lenses) — real size, smaller than a head
  if (k > 0) glow(0, -10, 200, '220,235,255', .25 * k);
  lit(rr(-50, -96, 100, 192, 20), '#1b1c22', { hi: .35 });
  lit(rr(-42, -86, 50, 58, 14), '#2c2e35', { hi: .3 });
  for (const [cx, cy] of [[-28, -71], [-28, -44], [-6, -57]]) { shape(ell(cx, cy, 9, 9), { fill: '#0d0e12', lw: 3 }); dot(cx - 2, cy - 2, 2.5, 'rgba(200,220,255,.7)'); }
  dot(26, -76, 5, '#ff3b30');   // recording light
}
function gripHands(skin) { for (const s of [-1, 1]) { lit(ell(s * 54, 34, 24, 54), skin, { sh: .35 }); for (let i = 0; i < 3; i++) lit(rr(s > 0 ? 54 - 46 : -54, -10 + i * 24, 46, 20, 10), skin, { sh: .3 }); } }
function person(t, o) {
  const k = o.kid ? .78 : 1;
  contact(0, 1100, 200, 26, .35);
  for (const s of [-1, 1]) {
    lit(noodle([s * 50, 560 * k + (1 - k) * 600], [s * 58, 1060], 0, 92, 76), o.pants, { tex: 'twill' });
    lit(rr(s * 58 - 48, 1060, 96, 40, 16), o.shoe || '#3a2e2a');
  }
  push(); if (o.kid) { translate(0, 280); scale(.82); translate(0, -100); }
  lit(spline([[-140, 190], [-70, 165], [0, 200], [70, 165], [140, 190], [160, 420], [150, 640], [-150, 640], [-160, 420]], true, 6), o.shirt, { tex: o.tex || 'cotton', ta: .8 });
  if (o.collar) stroke(quad([-60, 170], [0, 230], [60, 170]), 6);
  lit(rr(-36, 110, 72, 80, 20), o.skin, { sh: .5 });
  const sh = [[-140, 210], [140, 210]];
  if (o.phone) {   // both hands up, holding the phone in front of the chest/face
    const ph = [0, o.phoneY ?? 60];
    sh.forEach((s, i) => { const h = [ph[0] + (i ? 50 : -50), ph[1] + 60], e = ik(s, h, 180, 170); R.limb(s, h, e, 62, 46, o.skin); });
  } else {
    const hl = o.handL || [-170, 560], hr = o.point || o.handR || [170, 560];
    [hl, hr].forEach((h, i) => { const e = ik(sh[i], h, 190, 180); R.limb(sh[i], h, e, 62, 46, o.skin); if (!(i === 1 && o.point)) R.hand(h, i ? 1 : -1); });
    if (o.point) { push(); translate(...hr); rotate(Math.atan2(hr[1] - sh[1][1], hr[0] - sh[1][0])); lit(rr(-30, -26, 60, 52, 20), o.skin, { sh: .3 }); lit(rr(20, -12, 70, 22, 11), o.skin, { sh: .3 }); pop(); }
  }
  pop();
  push(); if (o.kid) { translate(0, 280); scale(.82); translate(0, -100); }
  bhead(t, o);
  if (o.phone) { push(); translate(0, o.phoneY ?? 60); phoneBackLocal(); gripHands(o.skin); pop(); }
  pop();
}
const CROWD = {
  aunty:   { skin: '#d9a47c', shirt: '#b02e58', pants: '#e8c05a', hair: 'bun', shoe: '#8a4a2a' },
  uncle:   { skin: '#b98060', shirt: '#e9e2cf', pants: '#5a4a3a', hair: 'short', collar: true, hairCol: '#6b6560' },
  bro:     { skin: '#c99272', shirt: '#2b6e9a', pants: '#2d2f38', hair: 'cap', capCol: '#e84a5f' },
  student: { skin: '#e0b08c', shirt: '#f2c94c', pants: '#3a4f6e', hair: 'long' },
  kid:     { skin: '#d6a07a', shirt: '#e84a5f', pants: '#2b6e9a', hair: 'short', kid: true },
  chaiwala:{ skin: '#a8714f', shirt: '#f4efe6', pants: '#7a6a5a', hair: 'short', collar: false },
};
function crowd(t, list) { for (const p of list) { push(); translate(p.x, p.y); scale(p.s); if (p.flip) scale(-1, 1); person(t, { ...CROWD[p.who], ...p }); pop(); } }

// ---------------- the dog + props ----------------
function dog(t, x, y, s = 1, o = {}) {   // stray, side view facing left, head down sniffing
  push(); translate(x, y); scale(s); if (o.flip) scale(-1, 1);
  contact(0, 120, 200, 18, .4);
  const tail = Math.sin(t * 9) * .4;
  push(); translate(150, -40); rotate(-.9 + tail); lit(noodle([0, 0], [0, -110], 20, 22, 10), '#c9955a'); pop();
  for (const [j, lx] of [-100, -60, 90, 130].entries()) { const sw = (o.walk || 0) * Math.sin(t * 14 + j * 1.6) * 24; lit(noodle([lx, 0], [lx + 4 + sw, 118 - Math.max(0, sw) * .5], 0, 30, 24), '#b8854e'); }
  lit(ell(20, -20, 150, 70), '#d4a067', { shade: () => fillOnly(ell(60, 10, 70, 40), '#f0d6b0', { boil: 0 }) });
  push(); translate(-130, 0); rotate(.5 + Math.sin(t * 12) * .05);
  lit(ell(-40, 20, 70, 54), '#d4a067'); lit(ell(-96, 40, 40, 30), '#e8c49a'); dot(-130, 36, 12, INK);
  dot(-50, 6, 8, INK); lit(spline([[-10, -20], [30, -60], [30, 10]], true, 3), '#8a5a30');
  if (o.sniff) for (let i = 0; i < 3; i++) stroke(arc(-150 - i * 16, 60, 10 + i * 6, 10 + i * 6, Math.PI * .6, Math.PI * 1.4, 8), 3, { line: 'rgba(40,30,20,.5)' });
  pop();
  pop();
}
function chappalTop(x, y, rot, s = 1, o = {}) {   // a blue chappal seen from above / tumbling: foot-shaped sole + V strap
  push(); translate(x, y); rotate(rot); scale(s);
  if (o.side) {   // edge-on mid-tumble
    lit(rr(-130, -18, 260, 36, 18), BLUE, { hi: .4 }); fillOnly(rr(-124, 4, 248, 10, 5), BLUE_D, { boil: 0 });
    stroke(quad([-40, -18], [20, -86], [80, -18]), 15, { line: BLUE_D }); stroke(quad([-40, -18], [20, -86], [80, -18]), 8, { line: BLUE });
  } else {
    const sole = spline([[0, -150], [56, -132], [70, -60], [56, 20], [62, 110], [36, 156], [-36, 156], [-62, 110], [-56, 20], [-70, -60], [-56, -132]], true, 6);
    lit(sole, BLUE, { hi: .4, shade: () => { fillOnly(spline([[0, -128], [40, -114], [50, -60], [40, 20], [44, 104], [24, 136], [-24, 136], [-44, 104], [-40, 20], [-50, -60], [-40, -114]], true, 6), '#5ab8e6', { boil: 0 }); if (o.mud) for (let i = 0; i < 5; i++) fillOnly(ell(-30 + hash(i * 3) * 60, -60 + hash(i * 7) * 180, 14, 10), MUD, { boil: 0 }); } });
    stroke(quad([-58, -30], [0, -110], [58, -30]), 18, { line: BLUE_D }); stroke(quad([-58, -30], [0, -110], [58, -30]), 10, { line: '#2b8cc4' });
    dot(0, -104, 10, BLUE_D);
  }
  pop();
}
function scooterWheel(x, y, r, rot) { push(); translate(x, y); lit(ell(0, 0, r, r), '#1c1c20', { hi: .2 }); lit(ell(0, 0, r * .62, r * .62), '#9a9ea6', { hi: .5 }); push(); rotate(rot); for (let i = 0; i < 5; i++) { rotate(TAU / 5); stroke([[0, 0], [r * .6, 0]], 10, { line: '#6a6e76' }); } pop(); dot(0, 0, r * .14, '#3a3c42'); lit(arc(0, 0, r * 1.12, r * 1.12, Math.PI * 1.05, Math.PI * 1.95, 20).concat(arc(0, 0, r * 1.02, r * 1.02, Math.PI * 1.95, Math.PI * 1.05, 20)), '#c0392b', { hi: .4 }); pop(); }
function cowEar(x, y, rot) { push(); translate(x, y); rotate(rot); lit(spline([[0, 0], [120, -60], [260, -40], [300, 10], [240, 60], [100, 60]], true, 6), '#e9e4da', { shade: () => fillOnly(spline([[40, 4], [130, -30], [240, -18], [260, 12], [220, 36], [110, 36]], true, 6), '#e8a3a3', { boil: 0 }) }); pop(); }
function speedLines(cx, cy, n, len, col = 'rgba(255,255,255,.55)', ang = -.5) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const off = (hash(i * 9) - .5) * 900, L = len * (.5 + hash(i * 3)), x0 = cx + Math.cos(ang + Math.PI / 2) * off, y0 = cy + Math.sin(ang + Math.PI / 2) * off; g.lineWidth = 3 + hash(i) * 7; g.beginPath(); g.moveTo(x0 - Math.cos(ang) * L * .2, y0 - Math.sin(ang) * L * .2); g.lineTo(x0 - Math.cos(ang) * L, y0 - Math.sin(ang) * L); g.stroke(); } g.restore(); }

// ---------------- KEY FRAMES ----------------
// 0 HOOK (0:01.5) · 1 SETUP (0:05) · 2 INDIGNITY (0:12) · 3 WALK OF SHAME (0:20) · 4 TWIST (0:27) · 5 BUTTON (0:29.5)
const KFS = [
  { name: 'hook', t: 1.5, tint: ['rgba(255,220,170,.12)', 'rgba(60,20,40,.3)'], vin: .45,
    draw(t) {
      dayLight();
      push(); cam(540, 1100, 1.9);   // tight on the street from just above head height, everything below is blurred chaos
      blurOn(9); market(t, { scroll: 120 });
      crowd(t, [{ who: 'uncle', x: 200, y: 900, s: .55 }, { who: 'aunty', x: 860, y: 930, s: .55 }]);
      blurOff(); pop();
      push(); blurOn(5);
      for (const [x, s] of [[150, -1], [330, 1]]) { lit(noodle([x, 1180], [x + s * 30, 1980], 0, 120, 110), s > 0 ? '#3a4f6e' : '#5a4a3a', { tex: 'twill' }); }   // passing legs
      scooterWheel(120, 1760, 230, t * 3);
      blurOn(3); cowEar(800, 1620, -.5); blurOff(); pop();
      speedLines(540, 900, 26, 520, 'rgba(255,250,235,.5)', -.55);
      chappalTop(560, 860, 2.35, 2.0);
      sg(560, 860, 520, '255,240,210', .25);
    },
    post() {
      fitLabel('CHILL CHACHA vs.', 540, 300, 64, 880, '#ffd23a');
      fitLabel('PUBLIC', 540, 392, 104, 900, '#ffffff');
      fitLabel('EMBARRASSMENT', 540, 490, 92, 940, '#ffffff');
    } },
  { name: 'setup', t: 5, tint: ['rgba(255,220,170,.1)', 'rgba(60,30,50,.3)'], vin: .35,
    draw(t) {
      dayLight();
      push(); cam(540, 880, 1.18);
      market(t, { scroll: 0 });
      // 3 people already filming, behind him (farther = smaller, higher)
      crowd(t, [{ who: 'bro', x: 170, y: 760, s: .5, phone: true, phoneY: 190 }, { who: 'student', x: 900, y: 770, s: .5, phone: true, phoneY: 190 }, { who: 'uncle', x: 690, y: 740, s: .44, phone: true, phoneY: 190 }]);
      // Chacha frozen mid-stride, centre, ~42% of the frame
      push(); translate(500, 640); scale(.62);
      chacha(t, { feet: ['sock', 'chappal'], lift: [70, 0], fx: [-90, 70], ex: { lid: [.52, .52] }, look: [0, .1], hands: [[-200, 520], [210, 600]] });
      pop();
      pop();
    },
    post() { label('...and kept walking', 880, 1500, 40, '#ffffff', .95, INK, 0, EMO); } },
  { name: 'indignity', t: 12, tint: ['rgba(255,220,170,.1)', 'rgba(60,30,50,.32)'], vin: .4,
    draw(t) {
      dayLight();
      push(); cam(560, 1260, 1.3);
      market(t, { scroll: 260, puddle: [440, 1470, 210, 56] });
      crowd(t, [{ who: 'chaiwala', x: 840, y: 1010, s: .34, look: [-1, .6], mouth: 'o' }]);
      chaiStall(820, 1420, t);
      chappalTop(420, 1462, .35, .55, { mud: true });
      for (let i = 0; i < 6; i++) { const a = -Math.PI * .15 - i * .55; dot(420 + Math.cos(a) * 160, 1440 + Math.sin(a) * 70 - 20, 10, 'rgba(150,190,220,.85)'); }   // splash
      dog(t, 640, 1380, .62, { sniff: true });
      pop();
      // Chacha's face inset? no: the twitch is its own CU in the animatic. Key frame shows the indignity tableau.
    },
    post() {
      label('CHAPPAL: gone', 540, 330, 78, '#ffffff', 1, INK, -.03, IMPACT);
      label('→ DIGNITY: gone', 540, 430, 78, '#ff5a4a', 1, INK, -.03, IMPACT);
    } },
  { name: 'walk', t: 20, tint: ['rgba(255,220,170,.1)', 'rgba(60,30,50,.3)'], vin: .35,
    draw(t) {
      dayLight();
      push(); cam(560, 860, 1.12);
      market(t, { scroll: 700 });
      crowd(t, [
        { who: 'aunty', x: 110, y: 640, s: .58, look: [.6, 1], brows: -6 },                  // looks down at the foot
        { who: 'uncle', x: 900, y: 650, s: .58, look: [-.8, -.2], brows: -10, mouth: 'o' }, // and back up
        { who: 'bro', x: 990, y: 820, s: .4, phone: true, phoneY: 190 },
        { who: 'kid', x: 330, y: 930, s: .52, mouth: 'laugh', look: [1, 0], point: [330, 190] },
      ]);
      push(); translate(620, 600); scale(.62);
      chacha(t, { feet: ['sock', 'chappal'], lift: [0, 46], fx: [-70, 80], mud: [.9, 0], ex: { lid: [.55, .55] }, look: [-.2, 0], hands: [[-150, 600], [220, 520]] });
      pop();
      pop();
    },
    post() {
      label('23 steps', 860, 290, 70, '#ffd23a', 1, INK, .04, IMPACT);
      label('everyone saw. everyone.', 540, 400, 56, '#ffffff', 1, INK, 0, EMO);
    } },
  { name: 'twist', t: 27, tint: ['rgba(255,220,170,.1)', 'rgba(60,30,50,.35)'], vin: .45,
    draw(t) {
      dayLight();
      push(); cam(540, 1300, 1.7);
      market(t, { scroll: 900, puddle: [380, 1500, 220, 50] });
      pop();
      // CU on his feet: the left one back in its wiped chappal, the right one now just a grey sock
      push(); translate(540, -160); scale(1.6);
      for (const [i, s] of [[0, -1], [1, 1]]) {
        const fx = s * 120, fy = 1100;
        lit(noodle([s * 80, 640], [fx, fy - 60], -s * 8, 110, 92), G.PANTS, { tex: 'twill', rimCol: 'rgba(255,226,170,.45)' });
        stroke([[s * 124, 660], [fx + s * 42, fy - 80]], 6, { line: '#e9e6dc' });
        foot(fx, fy, i === 0 ? 'chappal' : 'sock', i === 0 ? .9 : .25);
      }
      contact(0, 1104, 300, 24, .45);
      pop();
    },
    post() { label("...where's the other one", 540, 420, 70, '#ffffff', 1, INK, 0, EMO); } },
  { name: 'button', t: 29.5, tint: ['rgba(255,220,170,.06)', 'rgba(40,20,40,.4)'], vin: .55,
    draw(t) {
      dayLight();
      push(); cam(540, 900, 1.9); blurOn(6); market(t, { scroll: 900 }); blurOff(); pop();
      push(); translate(540, 820); scale(1.9);
      chacha(t, { feet: ['chappal', 'sock'], ex: { lid: [.8, .48], brow: [8, -4] }, look: [0, .05], hands: [[-200, 560], [200, 560]] });
      for (let i = 0; i < 3; i++) { const a = Math.PI + .5 - i * .5; stroke([[-54 + Math.cos(a) * 60, -22 + Math.sin(a) * 50], [-54 + Math.cos(a) * 90, -22 + Math.sin(a) * 76]], 7); }
      pop();
      // freeze-frame: a thin white flash border
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); g.restore();
    },
    post() { label('😐💥', 540, 1520, 130, '#ffffff', 1, INK, 0, EMO); } },
];


// ================= ANIMATIC (30 s) — shot starts kept in step with mix_temp.py =================
const pp = (t, a, d = .25) => { const u = clamp((t - a) / d, 0, 1); return u <= 0 ? 0 : 1 + Math.sin(u * Math.PI) * .18 * (1 - u) + (eo(u) - 1); };   // pop-in scale with a little overshoot
const fade = (t, a, d = .2) => clamp((t - a) / d, 0, 1);
const blinkAt = (t, list) => list.some(b => t >= b && t < b + .11);
function freeze(a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = `rgba(255,255,255,${.85 * a})`; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); g.restore(); }
function ticks(x, y, s = 1) { for (let i = 0; i < 3; i++) { const a = Math.PI + .5 - i * .5; stroke([[x + Math.cos(a) * 60 * s, y + Math.sin(a) * 50 * s], [x + Math.cos(a) * 92 * s, y + Math.sin(a) * 78 * s]], 7); } }
function labelS(k, txt, x, y, size, col, font = IMPACT, rot = 0) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); label(txt, x, y, size, col, 1, INK, rot, font); g.restore(); }

// --- 0.0–3.0 HOOK: slow-mo tumble, SNAP to real speed at 2.2, chappal whips out
function s0(t, lt) {
  dayLight(); const snap = lt >= 2.2, sp = snap ? (lt - 2.2) : 0;
  const scroll = 120 + lt * 30 + sp * 900;
  push(); cam(540, 1100, 1.9);
  blurOn(snap ? 14 : 9); market(t, { scroll });
  crowd(t, [{ who: 'uncle', x: 200 - lt * 20 - sp * 500, y: 900, s: .55 }, { who: 'aunty', x: 860 - lt * 20 - sp * 500, y: 930, s: .55 }]);
  blurOff(); pop();
  push(); blurOn(snap ? 10 : 5);
  for (const [x, s] of [[150, -1], [330, 1]]) lit(noodle([x - lt * 40 - sp * 1200, 1180], [x + s * 30 - lt * 40 - sp * 1200, 1980], 0, 120, 110), s > 0 ? '#3a4f6e' : '#5a4a3a', { tex: 'twill' });
  scooterWheel(120 - lt * 30 - sp * 800, 1760, 230, t * (snap ? 14 : 2));
  blurOn(3); cowEar(800 - lt * 15, 1620 + Math.sin(lt * 3) * 20, -.5 + Math.sin(lt * 5) * .12); blurOff(); pop();
  speedLines(540, 900, snap ? 40 : 26, snap ? 900 : 520, 'rgba(255,250,235,.5)', -.55);
  const u = lt / 2.2, x = snap ? 620 + sp * 2600 : lerp(380, 620, u), y = snap ? 820 - sp * 2200 : lerp(1080, 820, eo(u)), rot = snap ? 3.4 + sp * 40 : 1.5 + u * 1.9;
  chappalTop(x, y, rot, 2.0);
  if (!snap) sg(x, y, 520, '255,240,210', .25);
}
function s0post(lt) {
  if (lt > 2.95) return;
  labelS(pp(lt, .2), 'CHILL CHACHA vs.', 540, 300, 64, '#ffd23a');
  labelS(pp(lt, .35), 'PUBLIC', 540, 392, 104, '#ffffff');
  labelS(pp(lt, .5), 'EMBARRASSMENT', 540, 490, 92, '#ffffff');
}
// --- 3.0–9.0 SETUP: frozen mid-stride, the phones come up, he glances down at the sock
function s1(t, lt) {
  dayLight();
  push(); cam(540, 880, 1.18 + lt * .012);
  market(t, { scroll: 0 });
  const up = d => lerp(560, 190, eo(clamp((lt - d) / .35, 0, 1)));
  crowd(t, [{ who: 'bro', x: 170, y: 760, s: .5, phone: true, phoneY: up(.3) }, { who: 'student', x: 900, y: 770, s: .5, phone: true, phoneY: up(.7) }, { who: 'uncle', x: 690, y: 740, s: .44, phone: true, phoneY: up(1.1) }]);
  const down = clamp((lt - 3.6) / .3, 0, 1) - clamp((lt - 5.0) / .3, 0, 1), bl = blinkAt(lt, [1.6, 3.0, 5.4]);
  push(); translate(500, 640); scale(.62);
  chacha(t, { feet: ['sock', 'chappal'], lift: [70, 0], fx: [-90, 70], ex: { lid: bl ? [1, 1] : [.52 + down * .1, .52 + down * .1] }, look: [-.3 * down, .1 + down * .9], tpA: -.35 + (lt > 2.4 ? .25 : 0), hands: [[-200, 520], [210, 600]] });
  pop();
  pop();
}
function s1post(lt) { const a = fade(lt, 1.5, .3); if (a > 0) label('...and kept walking', 880, 1500, 40, '#ffffff', a, INK, 0, EMO); }
// --- 9.0–12.2 the chappal lands in the puddle, the dog trots in and sniffs
function s2(t, lt) {
  dayLight();
  push(); cam(560, 1260, 1.3 + lt * .01);
  market(t, { scroll: 260, puddle: [440, 1470, 210, 56] });
  crowd(t, [{ who: 'chaiwala', x: 840, y: 1010, s: .34, look: lt > .5 ? [-1, .6] : [0, 0], mouth: lt > .5 ? 'o' : 'flat' }]);
  chaiStall(820, 1420, t);
  const land = .35, f = clamp(lt / land, 0, 1);
  chappalTop(420, lerp(500, 1462, f * f), lerp(-2, .35, f), .55, { mud: lt > land });
  if (lt > land) { const k = clamp((lt - land) / .5, 0, 1); for (let i = 0; i < 7; i++) { const a = -Math.PI * .1 - i * .45; g.globalAlpha = 1 - k; dot(420 + Math.cos(a) * (60 + 140 * k), 1440 + Math.sin(a) * (30 + 90 * k) - 60 * Math.sin(k * Math.PI), 10, 'rgba(150,190,220,.9)'); g.globalAlpha = 1; } }
  const dx = lerp(1250, 640, eo(clamp((lt - 1.0) / 1.0, 0, 1))), walking = lt > 1.0 && lt < 2.0;
  if (lt > .95) dog(t, dx, 1380 + (walking ? Math.abs(Math.sin(t * 14)) * -8 : 0), .62, { sniff: lt > 2.0, walk: walking ? 1 : 0 });
  pop();
}
function s2post(lt) { labelS(pp(lt, .55), 'CHAPPAL: gone', 540, 330, 78, '#ffffff', IMPACT, -.03); }
// --- 12.2–15.0 CU: the one twitch
function s2b(t, lt) {
  dayLight();
  push(); cam(540, 900, 1.9); blurOn(7); market(t, { scroll: 300 }); blurOff(); pop();
  const tw = lt > .8 && lt < 1.05, bl = blinkAt(lt, [.3, 2.2]);
  push(); translate(540, 900); scale(1.75 + lt * .03);
  chacha(t, { feet: ['sock', 'chappal'], ex: { lid: bl ? [1, 1] : tw ? [.85, .5] : [.52, .52], brow: tw ? [8, 0] : [0, 0] }, look: [0, .05], hands: [[-200, 560], [200, 560]] });
  if (tw) ticks(-54, -22);
  pop();
}
function s2bpost(lt) { label('CHAPPAL: gone', 540, 330, 78, '#ffffff', 1, INK, -.03, IMPACT); labelS(pp(lt, 1.0), '→ DIGNITY: gone', 540, 430, 78, '#ff5a4a', IMPACT, -.03); }
// --- 15.0–24.0 WALK OF SHAME: side-scroll, heads follow the foot, counter 8 → 23 → 41
const PASS = [
  { who: 'uncle', x: 1150, y: 600, s: .5 }, { who: 'aunty', x: 1550, y: 600, s: .5 }, { who: 'bro', x: 1900, y: 820, s: .4, phone: true, phoneY: 190 },
  { who: 'kid', x: 2270, y: 930, s: .52, kid: true }, { who: 'student', x: 2900, y: 600, s: .5 }, { who: 'chaiwala', x: 3300, y: 600, s: .5 }, { who: 'uncle', x: 3700, y: 820, s: .42, phone: true, phoneY: 190 },
];
function s3(t, lt) {
  dayLight(); const SPD = 260, scroll = lt * SPD, ph = lt * TAU * 1.6, sw = Math.sin(ph);
  push(); cam(560, 860, 1.12);
  market(t, { scroll: 700 + scroll });
  const CX = 620;
  const list = PASS.map(p => { const x = p.x - scroll, d = x - CX, near = Math.abs(d) < 320;
    const o = { ...p, x, look: near ? [clamp(-d / 300, -1, 1), 1] : [d < 0 ? 1 : -1, -.2], brows: near ? -8 : 0, mouth: p.mouth };
    if (p.who === 'kid') Object.assign(o, { flip: d > 0, mouth: d < 750 ? 'laugh' : 'flat', point: d < 750 && d > 180 ? [330, 190] : null, look: [1, .5] });   // mirrored: points back at him with his right hand
    return o; }).filter(p => p.x > -300 && p.x < 1400);
  crowd(t, list.filter(p => p.y < 800));
  push(); translate(CX, 600 - Math.abs(sw) * 10); scale(.62); rotate(sw * .03);
  chacha(t, { feet: ['sock', 'chappal'], lift: [Math.max(0, sw) * 50, Math.max(0, -sw) * 50], fx: [-70, 80], mud: [clamp(lt / 7, .1, 1), 0], ex: { lid: blinkAt(lt, [1.2, 3.9, 6.6]) ? [1, 1] : [.55, .55] }, look: [lt > 4.6 && lt < 5.6 ? .8 : -.1, 0], hands: [[-170 - sw * 40, 600], [190 + sw * 40, 560]] });
  pop();
  crowd(t, list.filter(p => p.y >= 800));
  pop();
}
function s3post(lt) {
  const n = lt < 3.5 ? 8 : lt < 6.8 ? 23 : 41, a = lt < 3.5 ? .5 : lt < 6.8 ? 3.5 : 6.8;
  labelS(pp(lt, a, .2), `${n} steps`, 860, 290, 70 + (n > 30 ? 14 : 0), '#ffd23a', IMPACT, .04);
  labelS(pp(lt, 6.0), 'everyone saw. everyone.', 540, 400, 56, '#ffffff', EMO);
}
// --- 24.0–29.0 PAYOFF + TWIST
function feetCU(t, left, right, o = {}) {
  dayLight();
  push(); cam(540, 1300, 1.7); market(t, { scroll: 900, puddle: [380, 1500, 220, 50] }); pop();
  push(); translate(540, -160); scale(1.6);
  for (const [i, s] of [[0, -1], [1, 1]]) {
    const fx = s * 120, fy = 1100 - ((o.lift || [0, 0])[i]);
    lit(noodle([s * 80, 640], [fx, fy - 90], -s * 8, 110, 92), G.PANTS, { tex: 'twill', rimCol: 'rgba(255,226,170,.45)' });
    stroke([[s * 124, 660], [fx + s * 42, fy - 110]], 6, { line: '#e9e6dc' });
    foot(fx, fy, i === 0 ? left : right, i === 0 ? .9 : .25);
  }
  contact(0, 1104, 300, 24, .45);
  if (o.slide != null) chappalTop(-120 - (1 - o.slide) * 420, 1112, 0, .7, { side: true });
  pop();
}
function s4a(t, lt) {   // CU: his hand comes down into the puddle and lifts the chappal out
  dayLight();
  push(); cam(480, 1400, 2.1); market(t, { scroll: 900, puddle: [440, 1470, 210, 56] });
  const down = eo(clamp(lt / .6, 0, 1)), upk = eio(clamp((lt - .7) / .5, 0, 1)), hy = lerp(900, 1440, down) - upk * 500, hx = 470;
  if (upk <= 0) chappalTop(420, 1462, .35, .55, { mud: true });
  const sh = [900, 500], e = ik(sh, [hx, hy], 420, 420); R.limb(sh, [hx, hy], e, 80, 60, G.SKIN);
  if (upk > 0) { chappalTop(hx - 20, hy + 40, .35 + upk * .8, .55, { mud: true }); for (let i = 0; i < 4; i++) dot(hx - 30 + i * 20, hy + 120 + ((lt * 3 + i * .3) % 1) * 160, 8, 'rgba(150,190,220,.9)'); }
  R.hand([hx, hy], 1);
  pop();
}
function s4b(t, lt) {   // medium: wipes it on his tank top, two strokes, completely unbothered
  dayLight();
  push(); cam(540, 900, 1.6); blurOn(6); market(t, { scroll: 900 }); blurOff(); pop();
  const wipe = Math.sin(clamp(lt / .9, 0, 1) * Math.PI * 2), hx = 40 + wipe * 90, hy = 470;
  push(); translate(540, 760); scale(1.55);
  chacha(t, { feet: ['sock', 'chappal'], ex: { lid: blinkAt(lt, [.55]) ? [1, 1] : [.55, .55] }, look: [0, .9], smudge: lt > .35, hands: [[-200, 560], [hx, hy]], heldR: () => chappalTop(-40, 0, Math.PI / 2 + .1, .45, { mud: lt < .5 }) });
  pop();
}
function s4c(t, lt) { const k = eo(clamp(lt / .4, 0, 1)); feetCU(t, k >= 1 ? 'chappal' : 'sock', 'chappal', { lift: [k < 1 ? 30 : 0, 0], slide: k < 1 ? k : null }); }
function s4d(t, lt) {   // he looks up, satisfied
  dayLight();
  push(); cam(540, 900, 1.9); blurOn(7); market(t, { scroll: 900 }); blurOff(); pop();
  const up = eo(clamp(lt / .3, 0, 1));
  push(); translate(540, 900); scale(1.8);
  chacha(t, { feet: ['chappal', 'chappal'], ex: { lid: [.55, .55], smirk: .4 * up }, look: [0, lerp(.9, -.9, up)], smudge: true, hands: [[-200, 560], [200, 560]] });
  pop();
}
function s4e(t, lt) {   // the OTHER foot: just a grey sock now. FWIP of the second chappal leaving off-screen
  feetCU(t, 'chappal', 'sock');
  if (lt > .2 && lt < .45) { const k = (lt - .2) / .25; push(); translate(lerp(760, 1300, k), lerp(1500, 900, k)); g.globalAlpha = 1 - k; chappalTop(0, 0, k * 12, .9); g.globalAlpha = 1; pop(); speedLines(1000, 1200, 10, 400, 'rgba(255,255,255,.6)', -.75); }
}
function s4epost(lt) { labelS(pp(lt, .35), "...where's the other one", 540, 420, 70, '#ffffff', EMO); }
// --- 29.0–30.0 BUTTON: freeze, eye twitches twice, cut to black
function s5(t, lt) {
  dayLight();
  push(); cam(540, 900, 1.9); blurOn(6); market(t, { scroll: 900 }); blurOff(); pop();
  const tw = (lt > .15 && lt < .3) || (lt > .5 && lt < .65);
  push(); translate(540, 820); scale(1.9);
  chacha(29, { feet: ['chappal', 'sock'], ex: { lid: tw ? [.85, .48] : [.55, .5], brow: tw ? [8, -4] : [0, 0] }, look: [0, .05], smudge: true, hands: [[-200, 560], [200, 560]] });
  if (tw) ticks(-54, -22);
  pop();
  freeze(1);
}
function s5post(lt) { labelS(pp(lt, .05, .2), '😐💥', 540, 1520, 130, '#ffffff', EMO); }

// shot starts: 0, 3.0, 9.0, 12.2, 15.0, 24.0, 25.2, 26.2, 26.9, 27.4, 29.0; black at 29.9
const TINT = ['rgba(255,220,170,.1)', 'rgba(60,30,50,.32)'];
const SHOTS = [[0, 3.0, s0, s0post, .45], [3.0, 9.0, s1, s1post, .35], [9.0, 12.2, s2, s2post, .4], [12.2, 15.0, s2b, s2bpost, .5],
  [15.0, 24.0, s3, s3post, .35], [24.0, 25.2, s4a, null, .45], [25.2, 26.2, s4b, null, .45], [26.2, 26.9, s4c, null, .45],
  [26.9, 27.4, s4d, null, .5], [27.4, 29.0, s4e, s4epost, .45], [29.0, 30.0, s5, s5post, .55]];
function anim(t) {
  T.frame(t, { amp: 1.6 }); T.S.lw = 7; T.reset();
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (t >= 29.9) return;
  const sh = SHOTS.find(x => t < x[1]) || SHOTS[SHOTS.length - 1], lt = t - sh[0];
  sh[2](t, lt); T.reset(); blurOff();
  A.grade(t, { tint: TINT, vin: sh[4], bloom: .16 });
  sh[3] && sh[3](lt);
}
function kfRender(i) {
  const k = KFS[clamp(i, 0, KFS.length - 1)], t = k.t;
  T.frame(t, { amp: 1.6 }); T.S.lw = 7; T.reset();
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  k.draw(t);
  T.reset(); blurOff();
  A.grade(t, { tint: k.tint, vin: k.vin, bloom: k.bloom ?? .16 });
  k.post && k.post();
}
export const DUR = 30.0;
window.DUR = DUR; window.TEXTS = () => []; window.EV = [];
window.KF_NAMES = KFS.map(k => k.name);
const KFMODE = /kf/.test(location.search);
window.render = t => KFMODE ? kfRender(Math.round(t)) : anim(t);
document.fonts.ready.then(() => { window.READY = true; });
