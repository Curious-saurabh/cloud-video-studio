// shared.js - Shared sets, 5s future-shadow projector, lip-sync helper, and camera utilities for "What If Your SHADOW Moved 5 Seconds BEFORE You Did?"
const E = '../../engine/';
const L = '../../library/';
const core = require(E + 'core');
const { W, H, INK, TAU, clamp, lerp, ease, ramp, kf, kick, noise, hash, layer, poly, seg, trace, vgrad, rgba, Camera } = core;
const C = require(E + 'character');
const S = require(E + 'sets');
const F = require(E + 'fx');
const Q = require(L + 'world5');
const { place, blend, blink, walkFront, walkSide, UNIT } = C;

const ol = (c, w = 5) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
const cam = o => new Camera(o);
const handDrift = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 5 * k, sy: noise(t * 0.8, 2) * 4 * k, roll: noise(t * 0.5, 3) * 0.004 * k });

// Read 30fps RMS loudness [0..1] from env.json for crisp character lip-sync
function mouthAt(envArr, t, active = true) {
  if (!active || !envArr || !envArr.length) return 0;
  const idx = clamp(Math.floor(t * 30), 0, envArr.length - 1);
  return envArr[idx] || 0;
}

// Render real jointed character silhouette (hoodie + goggles + moving limbs) projected flat on floor or wall
function castShadowFloor(ctx, camObj, who, at, pose, opts = {}) {
  const X = C.xform(camObj, who, at.x, at.z, at.y || 0);
  if (X.d < 0.25) return;
  const s = X.s * (at.scale || 1);
  const shL = layer('shad_f');
  const c = shL.c;
  c.save();
  c.translate(X.x, X.y);
  c.rotate(X.rot);
  c.scale(s, s);
  C.figure(c, who, { ...pose, blink: 1 }, s);
  c.restore();
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = opts.col || '#1d0d3d';
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';

  ctx.save();
  if (opts.blur) ctx.filter = `blur(${opts.blur}px)`;
  ctx.globalAlpha = opts.alpha ?? 0.44;
  // Project horizontally onto floor plane away from left window light (+x, slight skew)
  const fx = X.x + (opts.dx || 0), fy = X.y + (opts.dy || 0);
  const sk = opts.skew ?? 0.85, sy = opts.scaleY ?? 0.34, sx = opts.scaleX ?? 1.02;
  ctx.translate(fx, fy);
  ctx.transform(sx, opts.tiltY || 0.08, sk, -sy, 0, 0);
  ctx.translate(-X.x, -X.y);
  ctx.drawImage(shL.cv, 0, 0);
  ctx.restore();
}

// Wall-projected silhouette (used on bedroom wallpaper, lockers, brick alleys)
function castShadowWall(ctx, x, y, s, who, pose, opts = {}) {
  const shL = layer('shad_w');
  const c = shL.c;
  c.save();
  c.translate(x, y);
  c.rotate(opts.rot || 0);
  c.scale(s * (opts.scaleX || 1), s * (opts.scaleY || 1));
  C.figure(c, who, { ...pose, blink: 1 }, s);
  c.restore();
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = opts.col || '#241247';
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';

  ctx.save();
  if (opts.blur !== 0) ctx.filter = `blur(${opts.blur ?? 2.5}px)`;
  ctx.globalAlpha = opts.alpha ?? 0.56;
  ctx.drawImage(shL.cv, 0, 0);
  ctx.restore();
}

// Draw 3D perspective bedroom with large sunlit left window, wooden bed, desk & wallpaper
function bedroom(c, cmObj, t, o = {}) {
  const Lx = -2.8, Rx = 2.8, Zn = -1.2, B = 4.6, HI = 3.1;
  c.fillStyle = '#f2dec2'; c.fillRect(0, 0, W, H);
  // Ceiling & warm hardwood floor
  poly(c, cmObj, [[Lx, HI, Zn], [Lx, HI, B], [Rx, HI, B], [Rx, HI, Zn]], q => vgrad(c, q, '#edd4b6', '#fae8cf'));
  poly(c, cmObj, [[Lx, 0, Zn], [Lx, 0, B], [Rx, 0, B], [Rx, 0, Zn]], q => vgrad(c, q, '#d9a472', '#a87148'));
  for (let x = Lx; x <= Rx; x += 0.55) seg(c, cmObj, [x, 0, Zn], [x, 0, B], 'rgba(100,48,25,0.28)', 0.014, 0.5);
  for (let z = Zn; z <= B; z += 0.9) seg(c, cmObj, [Lx, 0, z], [Rx, 0, z], 'rgba(100,48,25,0.18)', 0.010, 0.4);
  // Walls
  poly(c, cmObj, [[Lx, 0, Zn], [Lx, HI, Zn], [Lx, HI, B], [Lx, 0, B]], q => vgrad(c, q, '#ebbea4', '#d89b7e'));
  poly(c, cmObj, [[Rx, 0, Zn], [Rx, HI, Zn], [Rx, HI, B], [Rx, 0, B]], q => vgrad(c, q, '#e3ad92', '#cc8d72'));
  poly(c, cmObj, [[Lx, 0, B], [Lx, HI, B], [Rx, HI, B], [Rx, 0, B]], q => vgrad(c, q, '#f5d2b8', '#e6b496'));
  // Subtle diamond wallpaper stars on back wall
  for (let x = Lx + 0.45; x < Rx - 0.3; x += 0.65) {
    for (let y = 0.55; y < HI - 0.3; y += 0.55) {
      const p = cmObj.pt([x, y, B - 0.01]);
      if (cmObj.view([x, y, B - 0.01])[2] < 0.3) continue;
      const r = cmObj.F / p[2] * 0.04;
      c.fillStyle = 'rgba(255,244,230,0.34)';
      c.beginPath(); c.moveTo(p[0], p[1] - r); c.lineTo(p[0] + r, p[1]); c.lineTo(p[0], p[1] + r); c.lineTo(p[0] - r, p[1]); c.closePath(); c.fill();
    }
  }
  // Left window with trees + sky + optional broken glass crack lines
  const wA = 1.2, wB = 3.2, wy0 = 1.0, wy1 = 2.45;
  const wq = core.clip3(cmObj, [[Lx, wy0, wA], [Lx, wy1, wA], [Lx, wy1, wB], [Lx, wy0, wB]]);
  if (wq) {
    c.save(); trace(c, wq); c.clip();
    const sky = c.createLinearGradient(0, wq.y0, 0, wq.y1);
    sky.addColorStop(0, o.night ? '#2c3678' : '#7ec5ed'); sky.addColorStop(1, o.night ? '#5a60aa' : '#e6f5e6');
    c.fillStyle = sky; c.fillRect(wq.x0, wq.y0, wq.w, wq.h);
    c.fillStyle = o.night ? '#2b3e42' : '#74b65c';
    c.fillRect(wq.x0, wq.y0 + wq.h * 0.65, wq.w, wq.h * 0.4);
    c.restore();
    for (const [p0, p1] of [
      [[Lx + 0.02, wy0, wA], [Lx + 0.02, wy1, wA]], [[Lx + 0.02, wy0, wB], [Lx + 0.02, wy1, wB]],
      [[Lx + 0.02, wy1, wA], [Lx + 0.02, wy1, wB]], [[Lx + 0.02, wy0, wA], [Lx + 0.02, wy0, wB]],
      [[Lx + 0.02, wy0, (wA + wB) / 2], [Lx + 0.02, wy1, (wA + wB) / 2]],
      [[Lx + 0.02, (wy0 + wy1) / 2, wA], [Lx + 0.02, (wy0 + wy1) / 2, wB]]
    ]) seg(c, cmObj, p0, p1, '#f4e6d2', 0.065, 2);
  }
  // Wooden bed on back-left
  Q.box(c, cmObj, -2.55, -0.7, 0, 0.48, 2.75, 4.45, '#5982d8', '#3c5ea8', '#2f4b8c');
  Q.box(c, cmObj, -2.55, -0.7, 0.48, 0.56, 3.85, 4.45, '#ffffff', '#e4dced', '#cfc4e0');
  Q.box(c, cmObj, -2.6, -0.65, 0.35, 1.05, 4.42, 4.56, '#965e36', '#7a4826', '#663a1d');
  // Wooden study desk on right
  Q.table(c, cmObj, 0.85, 2.55, 3.1, 4.35, 0.78);
  // Rug under bed/center
  poly(c, cmObj, [[-1.1, 0.005, 1.3], [-1.1, 0.005, 3.2], [1.2, 0.005, 3.2], [1.2, 0.005, 1.3]], '#3b73b8', INK, 2);
  // Warm sunlight grid cast onto back wall & floor
  if (!o.night) {
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.28;
    poly(c, cmObj, [[-0.2, 0.65, B - 0.02], [-0.2, 2.15, B - 0.02], [1.9, 2.15, B - 0.02], [1.9, 0.65, B - 0.02]], '#ffe3a8');
    poly(c, cmObj, [[-1.5, 0.01, 1.4], [-1.5, 0.01, 3.3], [1.4, 0.01, 3.6], [1.4, 0.01, 1.7]], '#ffe6b3');
    c.restore();
  }
}

// Night rooftop / alley with brick parapet, starry skyline, and glowing water tank
function rooftopNight(c, cmObj, t, o = {}) {
  const sky = c.createLinearGradient(0, 0, 0, H * 0.72);
  sky.addColorStop(0, '#0c0d2e'); sky.addColorStop(0.55, '#1d225c'); sky.addColorStop(1, '#3b3278');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // Twinkling stars & crescent moon
  c.fillStyle = '#fffce6';
  for (let i = 0; i < 42; i++) {
    c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i));
    c.beginPath(); c.arc(hash(i * 3) * W, hash(i * 7 + 11) * H * 0.45, 1.6 + 2 * hash(i), 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  c.beginPath(); c.arc(1540, 190, 58, 0, 7); c.fillStyle = '#fff4c2'; c.fill();
  // Distant illuminated city skyline
  for (let i = 0; i < 16; i++) {
    const bw = 95 + hash(i) * 70, bh = 150 + hash(i + 19) * 260, bx = i * 130 - 40, by = H * 0.66 - bh;
    c.fillStyle = i % 2 ? '#16183d' : '#1d2152'; c.fillRect(bx, by, bw, bh + 120);
    c.fillStyle = 'rgba(255,214,120,0.65)';
    for (let wx = bx + 16; wx < bx + bw - 18; wx += 24)
      for (let wy = by + 22; wy < H * 0.64; wy += 34)
        if (hash(wx * 3 + wy) > 0.52) c.fillRect(wx, wy, 10, 14);
  }
  // 3D rooftop gravel floor & parapet wall
  poly(c, cmObj, [[-4.5, 0, -2], [-4.5, 0, 12], [4.5, 0, 12], [4.5, 0, -2]], q => vgrad(c, q, '#353258', '#1d1938'));
  poly(c, cmObj, [[-4.5, 0, 8.5], [-4.5, 0.95, 8.5], [4.5, 0.95, 8.5], [4.5, 0, 8.5]], '#4a3c64', INK, 3);
  poly(c, cmObj, [[-4.5, 0.95, 8.2], [-4.5, 1.05, 8.2], [4.5, 1.05, 8.2], [4.5, 0.95, 8.2]], '#6d5b8a', INK, 2);
}

// Futuristic/clean neon HUD badge ("5s", "+$100", "5... 4... 3...")
function hudPill(c, x, y, title, val, col = '#56e6ff', bg = '#151946', sc = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  const w = Math.max(200, val.length * 34 + 60), h = title ? 92 : 66;
  c.shadowColor = rgba(col, 0.45); c.shadowBlur = 20;
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 20); c.fillStyle = bg; c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = col; c.lineWidth = 5; c.stroke();
  if (title) {
    Q.text(c, title, 0, -22, 20, col, { w: 800, f: 'DejaVu Sans' });
    Q.text(c, val, 0, 16, 38, '#ffffff', { w: 900, f: 'DejaVu Sans', st: 4, sc: INK });
  } else {
    Q.text(c, val, 0, 2, 36, '#ffffff', { w: 900, f: 'DejaVu Sans', st: 4, sc: INK });
  }
  c.restore();
}

// Goggles flashlight beam in dark scenes
function goggleBeam(c, x0, y0, ang, len = 1100, spread = 0.28, a = 0.42) {
  c.save();
  c.translate(x0, y0); c.rotate(ang);
  const g = c.createRadialGradient(0, 0, 10, 0, 0, len);
  g.addColorStop(0, `rgba(170,248,255,${a})`);
  g.addColorStop(0.5, `rgba(110,220,255,${a * 0.45})`);
  g.addColorStop(1, 'rgba(90,200,255,0)');
  c.globalCompositeOperation = 'screen';
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(len, -Math.tan(spread) * len); c.lineTo(len, Math.tan(spread) * len); c.closePath(); c.fill();
  c.restore();
}

module.exports = {
  W, H, INK, TAU, clamp, lerp, ease, ramp, kf, kick, noise, hash, layer, poly, seg, trace, vgrad, rgba,
  C, S, F, Q, place, blend, blink, walkFront, walkSide, UNIT, ol, cam, handDrift,
  mouthAt, castShadowFloor, castShadowWall, bedroom, rooftopNight, hudPill, goggleBeam
};
