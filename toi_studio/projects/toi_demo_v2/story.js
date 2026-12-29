// "Level One" (TOI-Histoire style 55s demo) - pure function of t per frame
const E = '../../engine/';
const L = '../../library/';
const { W, H, INK, TAU, clamp, lerp, ease, ramp, kf, kick, noise, hash, layer, poly, seg, vgrad, rgba } = require(E + 'core');
const C = require(E + 'character');
const S = require(E + 'sets');
const F = require(E + 'fx');
const Q = require(L + 'world5');
const { place, blend, blink, walkFront, walkSide, UNIT } = C;

const DUR = 55.0;
const T = {
  walk1: 0.00,
  walk2: 2.10,
  lowone: 3.90,
  leoIn: 6.30,
  slam: 8.05,
  taunt: 10.60,
  scanner: 14.55,
  sorry: 17.55,
  fist: 19.65,
  phones: 22.40,
  eye: 24.80,
  pickup: 27.10,
  notebook: 30.50,
  mirror: 34.15,
  steel: 36.40,
  rewind: 38.75,
  flashback: 40.80,
  meter: 43.20,
  sub1: 46.05,
  overload: 50.90
};
const HIT = 9.00;
const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 5 * k, sy: noise(t * 0.8, 2) * 4 * k, roll: noise(t * 0.5, 3) * 0.004 * k });
const cam = o => new (require(E + 'core').Camera)(o);
const ol = (c, w = 5) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };

// Clean diegetic power level pill over a character head in screen space
function powerBadge(c, X, label, col = '#38d2ff', bg = '#151c48', pulse = 1, yOff = -990) {
  if (!X || X.d < 0.35 || X.x < -120 || X.x > W + 120) return;
  const p = C.toScreen(X, [0, yOff]);
  const sc = clamp(X.s * 0.95, 0.32, 1.55);
  c.save();
  c.translate(p[0], p[1] - 26 * sc);
  c.scale(sc * (0.96 + 0.04 * pulse), sc * (0.96 + 0.04 * pulse));
  const w = 64 + label.length * 24, h = 44;
  c.shadowColor = rgba(col, 0.55);
  c.shadowBlur = 18;
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 22);
  c.fillStyle = bg;
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = col;
  c.lineWidth = 4.5;
  c.stroke();
  Q.text(c, label, 0, 1, 28, '#ffffff', { w: 900, f: 'DejaVu Sans', st: 4, sc: INK });
  c.restore();
}

// Speech window activity for subtle animated mouth opening
const SPEAK = [
  [0.10, 3.84], [3.96, 6.24], [6.42, 10.55], [10.65, 14.49], [14.63, 17.54],
  [17.64, 19.51], [19.73, 22.34], [22.44, 27.05], [27.20, 30.49], [30.61, 34.02],
  [34.24, 38.75], [38.87, 40.74], [40.90, 45.97], [46.15, 50.87], [50.95, 54.00]
];
function talkAmp(t, lo, hi) {
  if (t < lo || t > hi) return 0;
  return 0.5 + 0.5 * Math.sin(t * 24);
}

// 1. Low sunlit corridor: hero walks forward past powered students
function walk1(c, t) {
  const k = ramp(t, 0, 2.1, 'lin');
  const cm = new (require(E + 'core').Camera)({ x: lerp(-0.24, 0.04, k), y: lerp(0.44, 0.90, ramp(t, 0.3, 2.1)), z: lerp(0.18, 0.0, k), yaw: lerp(0.05, 0.01, k), pitch: lerp(0.16, 0.04, k), f: 1.04, ...hand(t) });
  S.corridor(c, cm, { farR: 360 });
  const z = 3.45 - 0.65 * t, w = walkFront(t * 1.9 + 0.2);
  const crowd = [
    ['rohan', 1.65, 5.4, 'smile', -1, '640', '#ffb838'],
    ['sana', -1.42, 5.1, 'soft', 1, '215', '#52e0c8'],
    ['zoya', 1.68, 4.1, 'sly', -1, '380', '#70b8ff'],
    ['dev', -1.16, 4.1, 'smile', 1, '510', '#8ef078'],
    ['meera', -1.46, 3.4, 'sly', 1, '142', '#70d4ff']
  ];
  for (const [n, x, zz, e, side, num, col] of crowd) {
    const X = place(c, cm, n, { x, z: zz, blur: zz > 5.0 ? 1.5 : 0 }, {
      exp: e, yaw: side * 0.65, bodyYaw: side * 0.45, blink: blink(t, [zz * 0.3, zz * 0.3 + 1.5]),
      bob: 2 * Math.sin(t * 2.2 + zz)
    }, { sun: 0.35, shade: 0.2 });
    powerBadge(c, X, num, col, '#182052', 0.95 + 0.05 * Math.sin(t * 4 + zz));
  }
  const Xh = place(c, cm, 'hero', { x: 0.10, z }, {
    exp: blend('sad', 'neutral', 0.3), ...w,
    armL: { hand: [-126 + w.aL * 0.3, -198 + w.bob + w.aL * 0.4] },
    armR: { hand: [126 + w.aR * 0.3, -198 + w.bob + w.aR * 0.4] },
    headY: -w.bob * 0.35, pack: 1, pitch: -0.08, yaw: 0.08 * Math.sin(t * 1.5), blink: blink(t, [1.2])
  }, { sun: 0.9, shade: 0.14 });
  powerBadge(c, Xh, '1', '#6ee7ff', '#1b265c', 0.9);
  const px = lerp(0.45, 2.05, ramp(t, 0.25, 1.05, 'lin'));
  if (px < 1.95) {
    const pw = walkSide((px - 0.45) / UNIT, 1, 230, C.BODY.kid);
    place(c, cm, 'arjun', { x: px, z: 1.55, blur: 6, reflect: false }, { yaw: 1.15, bodyYaw: 1.25, ...pw }, { shade: 0.34, tint: '#3a1a50', amt: 0.14 });
  }
  F.motes(c, t);
}

// 2. Side truck across students showing off glowing numbers
function walk2(c, t) {
  const u = t - T.walk2;
  const cm = new (require(E + 'core').Camera)({ x: 0.65, y: 1.16, z: lerp(3.0, 4.5, ramp(u, 0, 1.8, 'io')), yaw: -1.48, pitch: 0.07, f: 1.32, ...hand(t, 0.8) });
  S.corridor(c, cm, { blur: 2.8 });
  const row = [
    ['meera', 3.05, 'smile', '142', '#70d4ff', 1],
    ['dev', 3.72, 'smirk', '510', '#8ef078', -1],
    ['rohan', 4.42, 'smile', '640', '#ffb838', 1],
    ['sana', 5.12, 'sly', '215', '#52e0c8', -1]
  ];
  for (const [n, zz, e, num, col, sd] of row) {
    const X = place(c, cm, n, { x: -1.68, z: zz }, {
      exp: e, yaw: 0.18 * sd, bodyYaw: 0.12 * sd, bob: 2.5 * Math.sin(t * 2.4 + zz),
      blink: blink(u, [0.4 + zz * 0.1]), lookX: 0.3 * sd
    }, { shade: 0.2, sun: 0.25 });
    powerBadge(c, X, num, col, '#182052', 0.92 + 0.08 * Math.sin(t * 6 + zz));
  }
  F.motes(c, t, 22);
}

// 3. Close-up push on hero with flickering "1"
function lowone(c, t) {
  const u = t - T.lowone, k = ramp(u, 0, 2.3, 'io');
  const cm = new (require(E + 'core').Camera)({ x: -0.04, y: 0.98, z: 2.0 - lerp(1.55, 1.18, k), yaw: 0.08, pitch: 0.04, f: 1.40, ...hand(t, 0.7) });
  S.corridor(c, cm, { blur: 8.5 });
  const X = place(c, cm, 'hero', { x: 0.10, z: 2.0 }, {
    exp: blend('neutral', 'worried', ramp(u, 0.3, 1.0)), pack: 1,
    yaw: lerp(-0.08, 0.14, k), pitch: -0.04, tilt: -0.04 + 0.03 * k,
    bob: 2 * Math.sin(t * 2.2), blink: blink(u, [0.55, 1.75]), string: kick(u, 0.2, 0.4, 2, 4)
  }, { sun: 0.55, shade: 0.15 });
  const flick = 0.75 + 0.25 * Math.sin(t * 14);
  powerBadge(c, X, '1', rgba('#7cebff', flick), '#172356', flick);
  F.motes(c, t, 18, '180,235,255', 0.55);
}

// 4. Leo ("kabir") power entrance down the corridor
function leoIn(c, t) {
  const u = t - T.leoIn, k = ramp(u, 0, 1.7);
  const cm = new (require(E + 'core').Camera)({ x: 0.05, y: 0.62, z: lerp(-0.1, -0.35, k), yaw: 0.04, pitch: 0.22, f: 1.24, ...hand(t, 0.8) });
  S.corridor(c, cm, { farR: 340 });
  const z = 3.2 - 0.9 * u, w = walkFront(u * 2.0 + 0.2, 1.05);
  const side = [['meera', -1.25, 2.9, 1], ['arjun', 1.25, 2.7, -1], ['zoya', 1.5, 3.8, -1], ['dev', -1.4, 3.9, 1]];
  for (const [n, x, zz, s] of side) {
    const sc = ramp(u, 0.15, 0.55, 'back');
    place(c, cm, n, { x: x - s * 0.22 * sc, z: zz, blur: zz > 3.5 ? 1.2 : 0 }, {
      exp: 'scared', yaw: s * 0.85, bodyYaw: s * 0.45, lean: -s * 0.08 * sc, bob: 8 * sc, blink: blink(u, [0.4])
    }, { shade: 0.22, sun: 0.3 });
  }
  const Xk = place(c, cm, 'kabir', { x: 0.06, z }, {
    exp: blend('smirk', 'angry', ramp(u, 0.6, 1.2)), ...w,
    armL: { hand: [-156 + w.aL * 0.5, -370 + w.bob + w.aL * 0.7], pose: 'fist' },
    armR: { hand: [156 + w.aR * 0.5, -370 + w.bob + w.aR * 0.7], pose: 'fist' },
    pitch: -0.06, blink: blink(u, [0.9])
  }, { sun: 0.85, shade: 0.2, sunY: 0.3 });
  powerBadge(c, Xk, '900', '#ffaa2b', '#4d1328', 1.0 + 0.06 * Math.sin(t * 7), -1140);
  F.motes(c, t, 20);
}

// 5. Locker slam two-shot (HIT = 9.00)
const ZC = 6.2, sx2z = x => ZC - x;
function slam(c, t) {
  const a = kick(t, HIT, 1, 11, 9), push = ramp(t, HIT, T.taunt, 'io');
  const cm = new (require(E + 'core').Camera)({ x: lerp(-0.58, -0.28, push), y: lerp(1.0, 1.06, push), z: ZC - lerp(0.06, 0.0, push), yaw: 1.57 - 0.10 + 0.05 * push, pitch: 0.03, f: lerp(1.22, 1.40, push), ...hand(t, 0.7), sx: a * 16, sy: a * 24 });
  S.corridor(c, cm, { blur: 1.2, farBlur: 0 });
  const stop = HIT + 0.04, x0 = -1.20, x1 = -0.35;
  const k = t < stop ? 1 - Math.pow(1 - clamp((t - T.slam + 0.2) / (stop - T.slam + 0.2)), 1.5) : 1;
  const hx = lerp(x0, x1, k) - 0.06 * ramp(t, HIT, HIT + 0.16, 'out');
  const hw = walkSide((hx - x0) / UNIT, 1, 120, C.BODY.hero), rec = ramp(t, HIT, HIT + 0.12, 'out'), set = ramp(t, stop - 0.1, stop + 0.15);
  const kx = lerp(1.38, 0.56, ramp(t, 8.15, 8.82, 'io')), kw = walkSide((1.38 - kx) / UNIT, -1, 215), ks = ramp(t, 8.68, 8.88);
  const up = kf(t, [[8.45, [-20, -400]], [8.72, [150, -700], 'io'], [HIT, [0, 0], 'in']]);
  const kp = { x: 1.98, z: sx2z(kx) }, KX = C.xform(cm, 'kabir', kp.x, kp.z);
  const wall = C.local(cm, KX, [S.HX - 0.03, 1.12, sx2z(-0.035)]), sw = ramp(t, 8.72, HIT, 'in');
  const hnd = t < 8.72 ? up : [lerp(150, wall[0], sw), lerp(-700, wall[1], sw)];
  if (t >= HIT && t < HIT + 0.32) {
    const p = cm.pt([S.HX - 0.03, 1.12, sx2z(-0.035)]), v = (t - HIT) / 0.32;
    c.save(); c.translate(p[0], p[1]); c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const an = i / 9 * 6.283 + 0.3, r0 = lerp(58, 130, ease.out(v)), r1 = lerp(74, 196, ease.out(Math.min(1, v * 1.4)));
      c.globalAlpha = 1 - v;
      for (const [w, col] of [[15, INK], [7, '#fff6dc']]) {
        c.strokeStyle = col; c.lineWidth = w * (1 - v * 0.5); c.beginPath(); c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); c.stroke();
      }
    }
    c.restore();
  }
  const Xk = place(c, cm, 'kabir', kp, {
    exp: blend('angry', 'smirk', ramp(t, 9.5, 9.8)), lidTilt: 0.22, yaw: -1.0, bodyYaw: -0.95,
    lean: lerp(-0.03, -0.09, sw) - a * 0.02, bob: kw.bob * (1 - ks),
    legL: { foot: [lerp(kw.legL.foot[0], -78, ks), kw.legL.foot[1] * (1 - ks)], rot: kw.legL.rot * (1 - ks) },
    legR: { foot: [lerp(kw.legR.foot[0], 70, ks), kw.legR.foot[1] * (1 - ks)], rot: kw.legR.rot * (1 - ks) },
    armL: { hand: hnd, bend: lerp(1, -0.55, ramp(t, 8.64, 8.88)), pose: t > 8.72 ? 'flat' : 'rest', ang: t > 8.8 ? -1.9 : undefined },
    armR: { hand: [84 + kw.swing * 30 * (1 - ks), -372], pose: 'fist' }, blink: blink(t, [9.9])
  }, { shade: 0.22, sun: 0.5, sunY: 0.3 });
  const Xh = place(c, cm, 'hero', { x: 1.86, z: sx2z(hx) }, {
    exp: blend(blend('sad', 'shock', rec), 'worried', ramp(t, HIT + 0.35, HIT + 0.75)),
    yaw: lerp(0.72, 0.92, rec), bodyYaw: 0.9, pack: 1,
    lean: 0.04 - 0.13 * rec + 0.07 * ramp(t, HIT + 0.2, HIT + 0.7) + kick(t, HIT, 0.03, 3, 6),
    pitch: lerp(-0.1, 0.16, ramp(t, HIT + 0.2, HIT + 0.5)),
    bob: hw.bob * 0.4 * (1 - set), sway: hw.sway + kick(t, HIT, 14, 2.6, 5),
    string: hw.swing * 0.4 * (1 - set) + kick(t, HIT, 1.3, 2.4, 4),
    legL: { foot: [lerp(hw.legL.foot[0] * 0.8, -40, set), hw.legL.foot[1] * 0.6 * (1 - set)], rot: hw.legL.rot * (1 - set) },
    legR: { foot: [lerp(hw.legR.foot[0] * 0.8, 44, set), hw.legR.foot[1] * 0.6 * (1 - set)], rot: hw.legR.rot * (1 - set) },
    armL: { hand: [lerp(-70 + hw.swing * 34 * (1 - set), -10, rec), lerp(-214, -330, rec)], pose: rec > 0.4 ? 'open' : 'rest', bend: 1 },
    armR: { hand: [lerp(80, 128, rec), lerp(-214, -360, rec)], bend: 1, pose: 'rest' }, blink: blink(t, [8.3, 9.7])
  }, { shade: 0.16, sun: 0.5 });
  powerBadge(c, Xk, '900', '#ffaa2b', '#4d1328', 1, -1140);
  powerBadge(c, Xh, '1', '#6ee7ff', '#172356', 0.9);
}

// 6. Low-angle Leo taunt against windows
function taunt(c, t) {
  const u = t - T.taunt, k = ramp(u, 0, 3.8);
  const cm = new (require(E + 'core').Camera)({ x: lerp(0.32, 0.16, k), y: lerp(0.62, 0.78, k), z: lerp(0.28, 0.58, k), yaw: lerp(0.14, 0.22, k), pitch: lerp(0.32, 0.27, k), roll: lerp(-0.05, -0.015, k), f: 1.44, ...hand(t, 0.75) });
  S.corridor(c, cm, { blur: 1.8 });
  const amp = talkAmp(t, 10.65, 14.49);
  const Xk = place(c, cm, 'kabir', { x: 0.70, z: 2.32 }, {
    exp: blend('angry', 'smirk', 0.5 + 0.35 * amp), lidTilt: 0.25, yaw: 0.04 + 0.08 * Math.sin(u * 2.5), pitch: 0.08,
    bob: 3 * Math.sin(t * 2.4), tilt: 0.04 * Math.sin(u * 1.9), blink: blink(u, [0.4, 2.6]),
    armL: { hand: [-136, -420 + amp * 16], bend: 1, pose: 'point', ang: -1.1 },
    armR: { hand: [134, -412], bend: -1, pose: 'fist', ang: 2.2 }
  }, { shade: 0.2, sun: 0.45, sunY: 0.3 });
  powerBadge(c, Xk, '900', '#ffaa2b', '#4d1328', 1 + 0.05 * amp, -1140);
  F.motes(c, t, 20);
}

// 7. Flashback insert: broken power scanner (OVERLOAD)
function scannerShot(c, t) {
  const u = t - T.scanner;
  Q.voidBg(c, t, '#3552a8', '#1d286e', '#0d0636', '#7ad9ff');
  const k = clamp(u / 1.4), sp = kick(u, 1.35, 1, 14, 7);
  c.save();
  c.translate(W / 2 + sp * 20, H / 2 + sp * 16);
  c.rotate(-0.04 + 0.03 * sp);
  const sc = lerp(0.95, 1.08, ease.out(clamp(u / 2.8)));
  c.scale(sc, sc);
  // Hand-held scanner housing
  c.shadowColor = 'rgba(10,0,40,0.5)'; c.shadowBlur = 32; c.shadowOffsetY = 18;
  c.beginPath(); c.roundRect(-270, -195, 540, 390, 44);
  const hg = c.createLinearGradient(0, -195, 0, 195); hg.addColorStop(0, '#5a6394'); hg.addColorStop(1, '#2b2d52');
  c.fillStyle = hg; c.fill(); c.shadowColor = 'transparent'; ol(c, 12);
  // Screen
  c.beginPath(); c.roundRect(-222, -145, 444, 240, 22);
  const over = u > 1.35;
  c.fillStyle = over ? (Math.sin(t * 28) > 0 ? '#3a0e2e' : '#181040') : '#0b223e';
  c.fill(); ol(c, 8);
  // Power bar
  const fillW = over ? 390 : lerp(40, 390, ease.in(k));
  c.beginPath(); c.roundRect(-195, 24, 390, 38, 12); c.fillStyle = '#1c2648'; c.fill(); ol(c, 5);
  c.beginPath(); c.roundRect(-195, 24, fillW, 38, 12);
  c.fillStyle = over ? '#ff3a5e' : '#4be8ff'; c.fill();
  const val = over ? 'ERROR!' : String(Math.round(lerp(12, 999, ease.in(k))));
  Q.text(c, val, 0, -44, 78, over ? '#ff556e' : '#6df0ff', { w: 900, f: 'DejaVu Sans', st: 6, sc: INK });
  // Screen crack & sparks when overloaded
  if (over) {
    c.strokeStyle = '#ffffff'; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-40, -145); c.lineTo(14, -40); c.lineTo(-22, 18); c.lineTo(54, 94);
    c.moveTo(14, -40); c.lineTo(132, -88); c.moveTo(-22, 18); c.lineTo(-140, 50); c.stroke();
    for (let i = 0; i < 6; i++) {
      const ang = i * 1.05 + t * 4, r = 240 + 40 * Math.sin(t * 18 + i);
      Q.spark(c, Math.cos(ang) * r, Math.sin(ang) * r * 0.72, 22 + 12 * Math.sin(t * 12 + i), ang, '#7df2ff');
    }
  }
  Q.text(c, 'POWER SCANNER v4', 0, 146, 26, '#c7d2ff', { w: 800, f: 'DejaVu Sans' });
  c.restore();
  F.motes(c, t, 28, '120,235,255', 0.7);
}

// 8. Tight close-up hero apologizing
function sorryShot(c, t) {
  const u = t - T.sorry, k = ramp(u, 0, 2.0, 'io');
  const cm = new (require(E + 'core').Camera)({ x: 0.04, y: 1.04, z: 2.0 - lerp(1.38, 1.15, k), yaw: 0.06, pitch: 0.03, f: 1.48, ...hand(t, 0.6) });
  S.corridor(c, cm, { blur: 7 });
  const amp = talkAmp(t, 17.64, 19.51);
  place(c, cm, 'hero', { x: 0.10, z: 2.0 }, {
    exp: blend('worried', 'smile', 0.55 + 0.25 * amp), pack: 1,
    yaw: lerp(0.14, 0.02, k), pitch: 0.06, tilt: -0.05 + 0.03 * Math.sin(u * 4),
    bob: 2 * Math.sin(t * 2.2), blink: blink(u, [0.35, 1.35]),
    armL: { hand: [-76, -340], pose: 'open', bend: 1, ang: -0.5 },
    armR: { hand: [80, -340], pose: 'open', bend: -1, ang: 3.6 }
  }, { sun: 0.55, shade: 0.14 });
  F.motes(c, t, 18);
}

// 9. Macro hand clenching into a trembling fist
function fistShot(c, t) {
  const u = t - T.fist, cl = ease.io(clamp(u / 1.5)), tr = cl > 0.7 ? Math.sin(t * 48) * 5 * ((cl - 0.7) / 0.3) : 0;
  const g = c.createRadialGradient(W * 0.5, H * 0.5, 60, W * 0.5, H * 0.5, W * 0.68);
  g.addColorStop(0, '#5a3875'); g.addColorStop(1, '#1d1244'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save();
  c.translate(W * 0.5 + tr, H * 0.58 + tr * 0.6);
  const sc = lerp(1.0, 1.16, cl); c.scale(sc, sc); c.rotate(lerp(0.14, -0.06, cl));
  // Blue hoodie sleeve forearm from bottom-left
  c.beginPath(); c.moveTo(-480, 520); c.lineTo(-130, 80); c.lineTo(130, 150); c.lineTo(-180, 580); c.closePath();
  c.fillStyle = '#0049cf'; c.fill(); ol(c, 15);
  // Ribbed cuff
  c.beginPath(); c.roundRect(-142, 48, 286, 84, 24); c.fillStyle = '#003299'; c.fill(); ol(c, 13);
  // Palm & 4 curling fingers + thumb
  c.beginPath(); c.roundRect(-124, -145, 250, 215, 68); c.fillStyle = '#f8f6fc'; c.fill(); ol(c, 14);
  for (let i = 0; i < 4; i++) {
    const fx = -96 + i * 64, openH = lerp(142, 74, cl), fy = -132 - openH * 0.35 + i * 5;
    c.beginPath(); c.roundRect(fx - 26, fy - openH * 0.5, 52, openH, 24);
    c.fillStyle = i % 2 ? '#ffffff' : '#ede8f7'; c.fill(); ol(c, 11);
  }
  // Thumb folding across
  c.save(); c.translate(lerp(-140, -54, cl), lerp(10, -48, cl)); c.rotate(lerp(-0.5, 0.35, cl));
  c.beginPath(); c.roundRect(-36, -68, 72, 136, 30); c.fillStyle = '#ffffff'; c.fill(); ol(c, 12);
  c.restore();
  if (cl > 0.65) for (let i = 0; i < 6; i++) {
    const ang = i * 1.05 + t * 5, r = 190 + 34 * Math.sin(t * 20 + i);
    Q.spark(c, Math.cos(ang) * r, -60 + Math.sin(ang) * r * 0.7, 16, ang, '#75ebff');
  }
  c.restore();
  F.motes(c, t, 24, '160,235,255', 0.6);
}

// 10. Over Leo's shoulder: three guys holding recording phones
function phonesShot(c, t) {
  const u = t - T.phones, k = ramp(u, 0, 2.3);
  const cm = new (require(E + 'core').Camera)({ x: 0.32, y: 1.12, z: lerp(1.0, 1.35, k), yaw: 0.14, pitch: 0.02, f: 1.38, ...hand(t, 0.7) });
  S.corridor(c, cm, { blur: 2.0 });
  const raise = ramp(u, 0.25, 0.85, 'back');
  const guys = [['rohan', -0.92, 4.1, -0.35], ['dev', -0.18, 4.35, 0.0], ['arjun', 0.56, 4.05, 0.32]];
  for (const [n, x, zz, yw] of guys) {
    const phoneProp = (cc, ink, w) => {
      if (w !== 'top') return;
      cc.save(); cc.translate(20, lerp(-280, -490, raise)); cc.scale(0.85, 0.85);
      cc.beginPath(); cc.roundRect(-24, -44, 48, 88, 10); cc.fillStyle = '#25294c'; cc.fill(); ol(cc, ink * 0.7);
      cc.beginPath(); cc.roundRect(-17, -35, 34, 66, 4); cc.fillStyle = '#75ddf0'; cc.fill();
      if (Math.sin(t * 10) > -0.2) { cc.fillStyle = '#f0384e'; cc.beginPath(); cc.arc(-7, -23, 6, 0, 7); cc.fill(); }
      cc.restore();
    };
    place(c, cm, n, { x, z: zz, blur: 0.4 }, {
      exp: 'smirk', yaw: yw, bodyYaw: yw * 0.5, blink: blink(u, [0.4 + zz * 0.1]),
      bob: 2 * Math.sin(t * 2.2 + zz),
      armR: { hand: [42, lerp(-220, -485, raise)], bend: -1, pose: 'grip', ang: -1.6 },
      front: { armR: 'over' }, prop: phoneProp
    }, { shade: 0.18, sun: 0.3 });
  }
  place(c, cm, 'kabir', { x: 0.95, z: 2.05, blur: 10, reflect: false, shadow: false }, {
    yaw: -2.6, bodyYaw: Math.PI, armL: { hand: [-140, -370] }, bob: 2 * Math.sin(t * 2)
  }, { shade: 0.35, tint: '#2a1040', amt: 0.25 });
  F.motes(c, t, 20);
}

// 11. Extreme eye macro reflecting Leo + REC phone
function eyeShot(c, t) {
  const u = t - T.eye, z = kf(u, [[0, 0.98], [1.2, 1.24, 'io'], [2.25, 1.45, 'in']]);
  const op = kf(u, [[0, 0.88], [0.15, 0.28, 'io'], [0.32, 1.02, 'out'], [1.8, 1.05, 'io']]);
  F.eyeShot(c, {
    zoom: z, open: op, brow: ramp(u, 0.1, 0.6), rot: lerp(0.015, -0.01, u / 2.3),
    reflect: q => {
      q.save(); q.translate(16, 224 + u * 4); q.globalAlpha = 0.92; q.scale(0.28, 0.28);
      C.figure(q, 'kabir', { exp: 'smirk', yaw: -0.1, bodyYaw: -0.1, armL: { hand: [-300, -760], pose: 'flat', ang: -1.6 } }, 0.28);
      q.restore();
      // Glowing REC red dot reflection
      q.fillStyle = '#ff3858'; q.beginPath(); q.arc(-56, 36, 13, 0, 7); q.fill();
      q.fillStyle = 'rgba(255,255,255,0.85)'; q.fillRect(-70, 56, 30, 7);
    }
  });
  F.motes(c, t, 14, '170,235,255', 0.45);
}

// 12. Open hand, grab notebook from floor, head away
function pickupShot(c, t) {
  const u = t - T.pickup;
  const cm = new (require(E + 'core').Camera)({ x: -0.15, y: 0.86, z: lerp(0.25, 0.55, ramp(u, 0, 3.3)), yaw: 0.06, pitch: 0.08, f: 1.18, ...hand(t, 0.7) });
  S.corridor(c, cm, { farR: 340 });
  const bend = ramp(u, 0.3, 1.1, 'io') * (1 - ramp(u, 1.4, 2.2, 'io'));
  const walkAway = ramp(u, 2.1, 3.4, 'lin');
  const w = walkFront(walkAway * 3.0);
  // Notebook on floor until grabbed
  if (u < 1.3) {
    const p = cm.pt([0.14, 0.02, 2.55]), s = cm.F / p[2] * 0.25;
    c.save(); c.translate(p[0], p[1]); c.rotate(-0.18);
    c.fillStyle = '#3876e8'; c.beginPath(); c.roundRect(-s * 0.7, -s * 0.5, s * 1.4, s * 0.9, 6); c.fill(); ol(c, 4);
    c.restore();
  }
  place(c, cm, 'hero', { x: 0.05 + walkAway * 0.2, z: lerp(2.8, 4.4, walkAway) }, {
    exp: 'neutral', yaw: lerp(0.2, Math.PI, ramp(u, 1.9, 2.6, 'io')), bodyYaw: lerp(0.2, Math.PI, ramp(u, 1.9, 2.6, 'io')),
    lean: 0.24 * bend, bob: 80 * bend + w.bob * walkAway, pack: 1,
    legL: u > 2.0 ? w.legL : { foot: [-48, 0] }, legR: u > 2.0 ? w.legR : { foot: [48, 0] },
    armL: { hand: [-70, lerp(-210, -80, bend)], bend: 1, pose: u > 1.3 ? 'grip' : 'open' },
    armR: { hand: [80, -210], pose: 'rest' }, blink: blink(u, [0.8, 2.3])
  }, { sun: 0.7, shade: 0.16 });
  F.motes(c, t, 20);
}

// 13. Open notebook top-down insert: shoe print stamped "46"
function notebookShot(c, t) {
  const u = t - T.notebook;
  const dg = c.createLinearGradient(0, 0, W, H); dg.addColorStop(0, '#c28c56'); dg.addColorStop(1, '#8c5a30');
  c.fillStyle = dg; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2, H / 2); c.rotate(lerp(-0.04, 0.015, ramp(u, 0, 3.7)));
  const sc = lerp(0.96, 1.09, ease.out(clamp(u / 3.7))); c.scale(sc, sc);
  // Blue cover + ruled pages
  c.shadowColor = 'rgba(20,0,20,0.45)'; c.shadowBlur = 28; c.shadowOffsetY = 16;
  c.beginPath(); c.roundRect(-560, -370, 1120, 740, 20); c.fillStyle = '#2552b8'; c.fill(); c.shadowColor = 'transparent'; ol(c, 12);
  c.beginPath(); c.roundRect(-520, -334, 1040, 668, 10); c.fillStyle = '#fffaf0'; c.fill(); ol(c, 8);
  for (let y = -260; y <= 290; y += 54) { c.strokeStyle = '#c4d4f0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-490, y); c.lineTo(490, y); c.stroke(); }
  c.strokeStyle = '#e07a8a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-340, -330); c.lineTo(-340, 330); c.stroke();
  // Spiral wire rings on left
  for (let y = -280; y <= 280; y += 64) { c.beginPath(); c.roundRect(-568, y - 10, 66, 20, 9); c.fillStyle = '#b4b8cc'; c.fill(); ol(c, 4.5); }
  // Muddy sneaker tread imprint across right/center
  c.save(); c.translate(60, -10); c.rotate(-0.34); c.globalAlpha = 0.78;
  c.fillStyle = '#4c3e5a';
  c.beginPath(); c.ellipse(-90, 0, 140, 92, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(115, 4, 96, 74, 0, 0, 7); c.fill();
  c.fillStyle = '#fffaf0';
  for (let x = -190; x <= 180; x += 28) c.fillRect(x, -95, 10, 190);
  c.globalAlpha = 1;
  Q.text(c, '46', -50, 12, 132, '#e8364e', { w: 900, f: 'DejaVu Sans', st: 10, sc: INK });
  c.restore();
  Q.text(c, 'PAGE 1', 340, -280, 34, '#6e6a8f', { w: 800, f: 'DejaVu Sans' });
  c.restore();
  // Hero finger entering bottom-right to touch the 46
  const pt = ease.io(clamp((u - 0.5) / 3.2));
  c.save(); c.translate(lerp(W * 0.96, W * 0.63, pt), lerp(H * 1.15, H * 0.72, pt)); c.rotate(-0.55);
  c.beginPath(); c.roundRect(-42, 0, 84, 420, 38); c.fillStyle = '#ffffff'; c.fill(); ol(c, 12);
  c.restore();
}

// 14. Bathroom mirror shot
function mirrorShot(c, t) {
  const u = t - T.mirror;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c2dce4'); g.addColorStop(1, '#8fb2c0');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Bathroom wall tile grid
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 4;
  for (let x = 0; x < W; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 100) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // Sink counter foreground bottom
  c.fillStyle = '#e8eef2'; c.fillRect(0, H * 0.78, W, H * 0.22); ol(c, 10);
  // Rectangular framed mirror
  c.save(); c.beginPath(); c.roundRect(W * 0.26, H * 0.08, W * 0.48, H * 0.60, 24);
  c.fillStyle = '#dceff6'; c.fill(); ol(c, 14); c.clip();
  // Mirror glass gradient + reflection of hero inside mirror
  const mg = c.createLinearGradient(0, H * 0.08, 0, H * 0.68); mg.addColorStop(0, '#89b9d6'); mg.addColorStop(1, '#5884a8');
  c.fillStyle = mg; c.fillRect(W * 0.26, H * 0.08, W * 0.48, H * 0.60);
  c.save(); c.translate(W * 0.50, H * 0.85); const ms = 0.72 + 0.06 * ramp(u, 0, 2.2); c.scale(ms, ms);
  C.figure(c, 'hero', { exp: blend('sad', 'angry', ramp(u, 0.8, 1.8)), yaw: 0.04, blink: blink(u, [0.9]), bob: 2 * Math.sin(t * 2) }, ms);
  c.restore();
  // Diagonal glass reflection streaks
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.beginPath(); c.moveTo(W * 0.30, H * 0.08); c.lineTo(W * 0.42, H * 0.08); c.lineTo(W * 0.30, H * 0.46); c.closePath(); c.fill();
  c.restore();
  // Real foreground hero (back of head & shoulders on left-center)
  c.save(); c.translate(W * 0.28, H * 1.15); c.scale(1.18, 1.18);
  C.figure(c, 'hero', { bodyYaw: Math.PI - 0.25, yaw: Math.PI - 0.25, bob: 2 * Math.sin(t * 2) }, 1.18);
  c.restore();
}

// 15. Cool blue silhouette shot: bending thick steel bar with bare hands
function steelShot(c, t) {
  const u = t - T.steel, b = ease.io(clamp((u - 0.3) / 1.5)), sh = kick(u, 0.65, 1, 16, 6);
  Q.voidBg(c, t, '#3560c4', '#1f2e84', '#0e0738', '#8ad6ff');
  c.save(); c.translate(W * 0.5 + sh * 14, H * 0.62);
  // Glowing radial energy behind hero
  const rg = c.createRadialGradient(0, -140, 20, 0, -140, 380);
  rg.addColorStop(0, 'rgba(110,235,255,0.45)'); rg.addColorStop(1, 'rgba(110,235,255,0)');
  c.fillStyle = rg; c.beginPath(); c.arc(0, -140, 380, 0, 7); c.fill();
  // Bent steel bar prop
  const steelBar = (cc, ink, w) => {
    if (w !== 'top') return;
    cc.save();
    const g = cc.createLinearGradient(-280, 0, 280, 0);
    g.addColorStop(0, '#787e9e'); g.addColorStop(0.3, '#f2f5ff'); g.addColorStop(0.7, '#9ea4c4'); g.addColorStop(1, '#585e7e');
    cc.lineCap = 'round';
    const curve = () => { cc.beginPath(); cc.moveTo(-260, -320 + b * 120); cc.quadraticCurveTo(0, -320 - b * 240, 260, -320 + b * 120); };
    curve(); cc.strokeStyle = INK; cc.lineWidth = 44 + ink * 2; cc.stroke();
    curve(); cc.strokeStyle = g; cc.lineWidth = 44; cc.stroke();
    cc.restore();
  };
  const s = 0.85; c.save(); c.scale(s, s);
  C.figure(c, 'hero', {
    exp: 'angry', lidTilt: 0.25, bob: 3 * Math.sin(t * 24) * b,
    armL: { hand: [-210, -330 + b * 105], bend: 1, pose: 'grip', ang: -0.4 },
    armR: { hand: [210, -330 + b * 105], bend: -1, pose: 'grip', ang: 3.5 },
    prop: steelBar
  }, s);
  c.restore();
  for (let i = 0; i < 6; i++) {
    const ang = i * 1.05 + t * 5, r = 240 + 40 * Math.sin(t * 14 + i);
    Q.spark(c, Math.cos(ang) * r, -160 + Math.sin(ang) * r * 0.65, 18 * b, ang, '#75ebff');
  }
  c.restore();
  F.motes(c, t, 28, '160,235,255', 0.7);
}

// 16. Rewind 3 years graphic
function rewindShot(c, t) {
  const u = t - T.rewind;
  Q.voidBg(c, t, '#6f42b8', '#442480', '#1d0d4a', '#e0aaff');
  c.save(); c.translate(W / 2, H * 0.45);
  const sc = lerp(0.92, 1.08, ease.out(clamp(u / 2.0))); c.scale(sc, sc);
  Q.clock(c, 195, 12 - u * 4.5, 60 - u * 54, { rim: '#5fe0f5' });
  c.restore();
  Q.text(c, '<<  3 YEARS EARLIER  <<', W / 2, H * 0.80, 52, '#ffffff', { w: 900, f: 'DejaVu Sans', st: 8, sc: INK });
}

// 17. Flashback warm morning kitchen: dad + young hero around table
function flashbackShot(c, t) {
  const u = t - T.flashback, k = ramp(u, 0, 2.3);
  const cm = new (require(E + 'core').Camera)({ x: lerp(-0.3, 0.1, k), y: 1.32, z: lerp(-0.4, -0.05, k), yaw: 0.04, pitch: -0.06, f: 1.32, ...hand(t, 0.6) });
  Q.kitchen(c, cm, t);
  place(c, cm, 'papa', { x: -0.45, z: 3.15, shadow: false, reflect: false }, {
    exp: 'worried', yaw: 0.25, pitch: -0.1, bob: 2 * Math.sin(t * 2), blink: blink(u, [0.7, 1.8]), noLegs: true,
    armL: { hand: [-80, -340], pose: 'point', ang: -0.5 }, armR: { hand: [95, -330], pose: 'rest' }
  }, { sun: 0.8, shade: 0.15 });
  place(c, cm, 'hero', { x: 0.45, z: 3.1, scale: 0.82, shadow: false, reflect: false }, {
    exp: 'shock', yaw: -0.32, pitch: -0.05, bob: 2 * Math.sin(t * 2 + 1), blink: blink(u, [1.1]), noLegs: true,
    armL: { hand: [-80, -310], pose: 'rest' }
  }, { sun: 0.8, shade: 0.12 });
  Q.table(c, cm, -1.1, 1.1, 2.2, 3.0);
  // Small glowing wrist meter on table
  const mp = cm.pt([0.05, 0.78, 2.6]);
  c.save(); c.translate(mp[0], mp[1]); c.fillStyle = '#252850'; c.beginPath(); c.roundRect(-40, -24, 80, 48, 10); c.fill(); ol(c, 5);
  Q.text(c, '999', 0, 2, 22, '#6df0ff', { w: 900, f: 'DejaVu Sans' }); c.restore();
  F.motes(c, t, 22, '255,235,190', 0.6);
}

// 18. Meter overflow insert: 998 -> 999 -> 1000 -> RESET 1
function meterShot(c, t) {
  const u = t - T.meter;
  Q.voidBg(c, t, '#354ea4', '#1d276b', '#0c0530', '#ffd080');
  const stage = u < 0.7 ? '998' : u < 1.35 ? '999' : u < 1.95 ? '1000' : 'RESET: 1';
  const reset = u >= 1.95, flash = u >= 1.35 && u < 1.95;
  const sp = kick(u, 1.35, 1, 14, 7) + kick(u, 1.95, 1.2, 16, 6);
  c.save(); c.translate(W / 2 + sp * 16, H / 2 + sp * 12); c.scale(1.12, 1.12);
  c.beginPath(); c.roundRect(-340, -170, 680, 340, 42);
  c.fillStyle = '#282c4e'; c.fill(); ol(c, 14);
  c.beginPath(); c.roundRect(-295, -125, 590, 250, 24);
  c.fillStyle = reset ? '#3d0e2a' : flash ? '#124a5e' : '#0b1e3b'; c.fill(); ol(c, 9);
  Q.text(c, stage, 0, 0, reset ? 92 : 124, reset ? '#ff4f6a' : '#5ef2ff', { w: 900, f: 'DejaVu Sans', st: 8, sc: INK });
  c.restore();
  F.motes(c, t, 22);
}

// 19. Back to corridor: 4th-wall Subscribe card + HUD counter jumping 999 -> 1000
function sub1Shot(c, t) {
  const u = t - T.sub1, clicked = u >= 2.15;
  const cm = new (require(E + 'core').Camera)({ x: 0.0, y: 1.0, z: lerp(0.5, 0.75, ramp(u, 0, 4.8)), yaw: 0.04, pitch: 0.04, f: 1.32, ...hand(t, 0.6) });
  S.corridor(c, cm, { blur: 4.5 });
  const amp = talkAmp(t, 46.15, 50.87);
  place(c, cm, 'hero', { x: -0.22, z: 2.3 }, {
    exp: clicked ? 'shock' : blend('neutral', 'worried', 0.4 + 0.3 * amp), pack: 1,
    yaw: 0.1, bob: 2 * Math.sin(t * 2.2), blink: blink(u, [0.7, 3.0]),
    armR: { hand: [165, lerp(-320, -610, ramp(u, 0.2, 0.7, 'back'))], bend: -1, pose: 'point', ang: -1.1 },
    armL: { hand: [-110, -240], pose: 'open', bend: 1 }
  }, { sun: 0.6, shade: 0.14 });
  // Top-right Power Limit Counter
  const cnt = clicked ? '1000' : '999', pPop = kick(u, 2.15, 0.22, 6, 7);
  c.save(); c.translate(W - 260, 120); c.scale(1 + pPop, 1 + pPop);
  c.beginPath(); c.roundRect(-200, -68, 400, 136, 26); c.fillStyle = '#141c4a'; c.fill();
  c.strokeStyle = clicked ? '#ff556e' : '#52e4ff'; c.lineWidth = 7; c.stroke();
  Q.text(c, 'POWER LIMIT', 0, -30, 24, '#9eeeff', { w: 800, f: 'DejaVu Sans' });
  Q.text(c, cnt, 0, 20, 58, clicked ? '#ff556e' : '#ffffff', { w: 900, f: 'DejaVu Sans', st: 5, sc: INK });
  c.restore();
  // Bottom-right Subscribe Card
  const sSlide = ease.back(clamp((u - 0.8) / 0.6)), sPress = clicked ? (1 - 0.08 * Math.exp(-8 * (u - 2.15))) : 1;
  if (sSlide > 0.01) {
    c.save(); c.translate(W - 320, H - 150 + (1 - sSlide) * 260); c.scale(sPress, sPress);
    c.beginPath(); c.roundRect(-210, -56, 420, 112, 56);
    c.fillStyle = clicked ? '#42466e' : '#e6243a'; c.fill(); ol(c, 8);
    Q.text(c, clicked ? 'SUBSCRIBED  ✓' : 'SUBSCRIBE', 0, 2, 38, '#ffffff', { w: 900, f: 'DejaVu Sans', st: 4, sc: INK });
    c.restore();
  }
  if (clicked) {
    const ty = lerp(240, 210, ramp(u, 2.15, 2.7));
    c.save(); c.translate(W - 260, ty);
    c.beginPath(); c.roundRect(-160, -28, 320, 56, 18); c.fillStyle = '#fffaf0'; c.fill(); ol(c, 5);
    Q.text(c, '@Alex_99  +1', 0, 2, 26, '#e6243a', { w: 900, f: 'DejaVu Sans' });
    c.restore();
  }
  F.motes(c, t, 22);
}

// 20. Overload finale: rapid subscribe toasts + cracks + panic
function overloadShot(c, t) {
  const u = t - T.overload;
  const shakes = kick(u, 0.15, 1, 14, 7) + kick(u, 0.95, 1.2, 16, 6) + kick(u, 1.75, 1.5, 18, 5);
  const cm = new (require(E + 'core').Camera)({ x: 0, y: 0.96, z: lerp(0.75, 0.25, ramp(u, 0, 4.0)), yaw: 0.02, pitch: 0.06, f: 1.26, sx: shakes * 14, sy: shakes * 18 });
  S.corridor(c, cm, { blur: 2.5 });
  // Glowing blue cracks on floor beneath hero
  const fp = cm.pt([0, 0.01, 2.3]);
  c.save(); c.translate(fp[0], fp[1]); c.strokeStyle = '#6cf0ff'; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const an = i * TAU / 8 + 0.2, len = lerp(40, 280, clamp(u / 2.2));
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * len * 0.6, Math.sin(an) * len * 0.22); c.lineTo(Math.cos(an + 0.2) * len, Math.sin(an + 0.2) * len * 0.36); c.stroke();
  }
  c.restore();
  const Xh = place(c, cm, 'hero', { x: 0.0, z: 2.3 }, {
    exp: 'shock', pack: 1, bob: Math.sin(t * 38) * 6, hipX: Math.sin(t * 42) * 5,
    armL: { hand: [-145, -620], bend: 1, pose: 'open' },
    armR: { hand: [145, -620], bend: -1, pose: 'open' },
    blink: blink(u, [1.2])
  }, { sun: 0.6, shade: 0.14, tint: '#7cebff', amt: 0.14 });
  const num = u < 0.8 ? '1001' : u < 1.6 ? '1002' : u < 2.4 ? '1003' : '1004!';
  powerBadge(c, Xh, num, '#ff4564', '#380e28', 1.15);
  // Top-right counter + toast cascade
  c.save(); c.translate(W - 260, 120);
  c.beginPath(); c.roundRect(-210, -70, 420, 140, 26); c.fillStyle = '#380e28'; c.fill();
  c.strokeStyle = '#ff4f6a'; c.lineWidth = 8; c.stroke();
  Q.text(c, 'OVERLOAD!', 0, -32, 26, '#ff8aa0', { w: 900, f: 'DejaVu Sans' });
  Q.text(c, num, 0, 20, 62, '#ffffff', { w: 900, f: 'DejaVu Sans', st: 6, sc: INK });
  c.restore();
  const toasts = [['@Maya_K  +1', 0.1], ['@Sam_Dev  +1', 0.9], ['@Kai_YT  +1', 1.7]];
  toasts.forEach(([txt, dt], i) => {
    if (u >= dt) {
      c.save(); c.translate(W - 260, 232 + i * 68);
      c.beginPath(); c.roundRect(-165, -26, 330, 52, 16); c.fillStyle = '#fffaf0'; c.fill(); ol(c, 5);
      Q.text(c, txt, 0, 2, 25, '#e6243a', { w: 900, f: 'DejaVu Sans' });
      c.restore();
    }
  });
  F.motes(c, t, 32, '140,240,255', 0.85);
}

const SHOTS = [
  [T.walk1, walk1],
  [T.walk2, walk2],
  [T.lowone, lowone, { bloom: 0.10 }],
  [T.leoIn, leoIn],
  [T.slam, slam],
  [T.taunt, taunt],
  [T.scanner, scannerShot, { bloom: 0.14 }],
  [T.sorry, sorryShot],
  [T.fist, fistShot, { bloom: 0.10 }],
  [T.phones, phonesShot],
  [T.eye, eyeShot, { bloom: 0.08 }],
  [T.pickup, pickupShot],
  [T.notebook, notebookShot],
  [T.mirror, mirrorShot, { bloom: 0.10 }],
  [T.steel, steelShot, { bloom: 0.16 }],
  [T.rewind, rewindShot, { bloom: 0.12 }],
  [T.flashback, flashbackShot, { tone: 'rgba(200,130,80,.28)', bloom: 0.14 }],
  [T.meter, meterShot, { bloom: 0.14 }],
  [T.sub1, sub1Shot],
  [T.overload, overloadShot, { bloom: 0.16 }]
];

function draw(cv, c, f) {
  const t = f / 30;
  let s = SHOTS[0];
  for (const q of SHOTS) if (t >= q[0] - 1e-6) s = q;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.filter = 'none';
  c.clearRect(0, 0, W, H);
  s[1](c, t);
  F.grade(cv, c, f, s[2]);
}

module.exports = { DUR, T, HIT, SHOTS, draw };
