// rig.js — Chacha's arms/hands + Chachi from behind (ported from 16-battery/main.js, Ep16 final look: low bun + jasmine gajra, mustard floral nighty).
import * as T from './toon.js';
import * as G from './cast.js';
import * as A from './art.js';
import { lerp, hash, TAU } from '/core/lib.js';
const { ell, rr, rect, spline, noodle, quad, shape, fillOnly, stroke, dot, push, pop, translate, rotate, scale } = T;
const { lit, ik } = A;
const g = () => T.g;
export function limb(s0, h, e, w0, w1, col) {   // shoulder-to-hand as ONE curved tube bowed through the elbow: no mannequin joint
  const dx = h[0] - s0[0], dy = h[1] - s0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = [(s0[0] + h[0]) / 2, (s0[1] + h[1]) / 2];
  lit(noodle(s0, h, ((e[0] - m[0]) * nx + (e[1] - m[1]) * ny) * 1.6, w0, w1), col, { sh: .35 });
}
export function hand(h, side) {   // a mitten hand with a thumb, not a ball
  lit(ell(h[0] - side * 26, h[1] - 18, 15, 24), G.SKIN, { sh: .3 });
  lit(rr(h[0] - 38, h[1] - 30, 76, 66, 26), G.SKIN, { sh: .35 });
  for (let k = 0; k < 3; k++) stroke([[h[0] - 18 + k * 18, h[1] + 30], [h[0] - 18 + k * 18, h[1] + 14]], 3, { line: 'rgba(60,30,20,.45)' });
}
// CHACHI — always from behind, never her face. Night: long braid with a red paranda, mustard floral cotton nighty with half sleeves, bangles
export const CHI = { nighty: '#d99a2b', flower: '#b02e58', frill: '#f6dc96', skin: '#c98d66', hair: '#15100e' };
export function chachiBack(t, o = {}) {
  const NT = CHI.nighty, hp = o.hip || 0;
  const flowers = () => { for (let r = 0; r < 11; r++) for (let c = -4; c <= 4; c++) { const x = c * 58 + (r % 2) * 29, y = 250 + r * 84; if (Math.abs(x) > 140 + (y - 250) * .18) continue;
      for (let k = 0; k < 5; k++) dot(x + Math.cos(k * 1.26) * 11, y + Math.sin(k * 1.26) * 11, 8, CHI.flower); dot(x, y, 5, CHI.frill); } };
  // body: sloped shoulders into an A-line nighty
  lit(spline([[-46, 168], [46, 168], [126, 200], [158, 252], [112 + hp * .3, 440], [200 + hp * .7, 560], [250 + hp, 690], [232 + hp, 860], [205 + hp, 1060], [-205 + hp, 1060], [-232 + hp, 860], [-250 + hp, 690], [-200 + hp * .7, 560], [-112 + hp * .3, 440], [-158, 252], [-126, 200]], true, 4), NT,
    { tex: 'cotton', shade: () => { flowers(); for (let i = -3; i <= 3; i++) stroke([[i * 36, 560], [i * 64 + hp, 1050]], 3, { line: 'rgba(90,40,10,.3)' });
      for (const sd of [-1, 1]) stroke(spline([[sd * 225 + hp, 760], [sd * 120 + hp, 830], [sd * 12 + hp, 800]], false, 6), 4, { line: 'rgba(80,30,10,.35)' });   // cloth pulling under the seat
      stroke(quad([hp * .4, 590], [hp * 1.1, 700], [hp * .9, 800]), 4, { line: 'rgba(80,30,10,.3)' }); } });
  lit(spline([[-207 + hp, 1040], [207 + hp, 1040], [216 + hp, 1112], [-216 + hp, 1112]], true, 3), CHI.frill, { shade: () => { for (let i = -5; i <= 5; i++) stroke([[i * 44 + hp, 1046], [i * 46 + hp, 1108]], 3, { line: 'rgba(120,60,20,.35)' }); } });
  stroke(spline([[-140, 520], [0, 540], [140, 520]], false, 6), 3, { line: 'rgba(90,40,10,.4)' });
  // the braid down her back, ending in a red paranda tassel
  // arms: half sleeves, tapering skin, small hands, bangles
  const sh = [[-138, 228], [138, 228]];
  o.hands.forEach((h, i) => { const e = ik(sh[i], h, 190, 180);
    limb(sh[i], h, e, 54, 30, CHI.skin);
    const sl = [lerp(sh[i][0], e[0], .6), lerp(sh[i][1], e[1], .6)];
    lit(noodle([sh[i][0] * .88, sh[i][1] - 14], sl, 0, 78, 64), NT, { tex: 'cotton', shade: flowers });   // half sleeve hides the shoulder joint
    for (let k = 0; k < 4; k++) { const f = .62 + k * .07; push(); translate(lerp(e[0], h[0], f), lerp(e[1], h[1], f)); rotate(Math.atan2(h[1] - e[1], h[0] - e[0]) + Math.PI / 2); shape(ell(0, 0, 28, 9), { fill: o.sil ? (k % 2 ? '#a82020' : '#24703a') : (k % 2 ? '#d91e1e' : '#2a7a3a'), lw: 4 }); pop(); }
    if (o.held && o.held[i]) { push(); translate(h[0], h[1]); o.held[i](); pop(); }
    push(); translate(h[0], h[1]); rotate(Math.atan2(h[1] - e[1], h[0] - e[0]) - Math.PI / 2); lit(rr(-22, -8, 44, 42, 18), CHI.skin, { sh: .35 });   // palm
    lit(spline([[-22, 20], [22, 20], [21, 44], [12, 62], [-2, 66], [-15, 60], [-22, 44]], true, 6), CHI.skin, { sh: .3 });   // fingers together, relaxed
    for (let j = -1; j <= 1; j++) stroke([[j * 10, 36], [j * 9, 58]], 2.5, { line: 'rgba(60,30,20,.55)' });   // finger gaps
    pop(); });
  // head: neck, ears, egg-shaped head, hair combed back into the braid, a clip
  push(); translate(0, 160); rotate(o.tilt || 0); translate(0, -160);
  lit(rr(-30, 110, 60, 80, 20), CHI.skin, { sh: .4 });
  for (const s of [-1, 1]) shape(ell(s * 104, 20, 14, 24), { fill: CHI.skin });
  lit(spline([[0, -150], [80, -138], [112, -70], [108, 10], [84, 90], [40, 135], [-40, 135], [-84, 90], [-108, 10], [-112, -70], [-80, -138]], true, 6), CHI.hair, { hi: .25 });
  for (let i = -3; i <= 3; i++) stroke(quad([i * 26, -140], [i * 34, -30], [-28 + i * 8, 70]), 3, { line: o.sil ? 'rgba(120,140,120,.25)' : 'rgba(120,110,140,.3)' });   // combed sleek into the bun
  lit(ell(-28, 112, 62, 58), CHI.hair, { hi: .3 });                                                              // the low bun at the nape
  stroke(spline([[-70, 100], [-40, 80], [0, 96], [-10, 140], [-50, 146]], false, 6), 3, { line: o.sil ? 'rgba(120,140,120,.3)' : 'rgba(120,110,140,.35)' });   // its twist
  if (o.gaj !== 0) gajra(o.sil);
  pop();
}
function gajra(sil) {   // a fat crescent of jasmine buds hugging the bun's top and right side, two green tassels below
  const bud = (x, y, r) => { shape(ell(x, y, r, r * .92), { fill: '#fbf7e6', lw: 2.5, line: sil ? 'rgba(255,240,220,.45)' : '#b8ad8a' });
    shape(ell(x + r * .25, y + r * .3, r * .62, r * .5), { fill: 'rgba(170,160,130,.45)', stroke: false }); dot(x - r * .35, y - r * .35, r * .28, '#ffffff'); };   // puffy: shadow underneath, catch-light on top
  const tas = sil ? '#4f7a2c' : '#6fb53a';
  for (const dx of [-38, -14]) { stroke([[-26, 200], [dx, 262]], 5, { line: tas }); shape(ell(dx, 258, 8, 7), { fill: tas, lw: 3 }); shape([[dx - 5, 262], [dx + 5, 262], [dx + 13, 314], [dx - 13, 314]], { fill: tas, lw: 3 }); for (let j = -2; j <= 2; j++) stroke([[dx + j * 2, 268], [dx + j * 5, 310]], 2, { line: 'rgba(20,50,10,.5)' }); }
  g().save(); if (sil) { g().shadowColor = 'rgba(255,236,220,.45)'; g().shadowBlur = 5; }
  stroke(ell(-28, 112, 76, 72).concat([]), 3, { line: 'rgba(110,150,70,.7)', closed: true });   // the thread showing between buds
  { const n = 36;   // one zigzag strand: buds alternate in and out, a little air between them
    for (let k = 0; k < n; k++) { const an = -Math.PI / 2 + k / n * TAU, R = 76 + (k % 2 ? 7 : -7) + (hash(k * 3) - .5) * 3;
      bud(-28 + Math.cos(an) * R, 112 + Math.sin(an) * R * .95, 10 + hash(k * 9) * 1.8); } }
  g().restore();
}
