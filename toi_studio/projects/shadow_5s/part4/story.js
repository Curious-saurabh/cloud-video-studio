// Part 4: Porch Floodlight Rescue -> Classroom Tape -> Sunset Twin-Shadow Coin Paradox -> Auditorium Alert (214.5s)
const SH = require('../shared');
const { W, H, INK, TAU, clamp, lerp, ease, ramp, kf, kick, noise, hash, layer, poly, seg, vgrad, rgba,
  C, S, F, Q, place, blend, blink, walkFront, walkSide, UNIT, ol, cam, handDrift,
  mouthAt, castShadowFloor, castShadowWall, hudPill, goggleBeam } = SH;

const ENV = require('./env.json').env;
const TM = require('./timings.json').lines;
const DUR = 214.5;
const mAt = (t, spkList) => {
  for (const l of TM) if (t >= l.start && t <= l.end && (!spkList || spkList.includes(l.speaker))) return mouthAt(ENV, t, true);
  return 0;
};

const T = {
  frontHall: 0.00,
  kaiChallenge: 21.80,
  floodlightOn: 25.25,
  sirensFlash: 33.20,
  vanceFlee: 52.10,
  momHug: 59.10,
  policeMorning: 66.65,
  doubtNight: 72.80,
  schoolTape: 79.20,
  rooftopSunset: 93.30,
  coinFlip: 115.85,
  twoShadows: 121.65,
  chooseLeft: 139.75,
  phoneAlert: 149.70,
  audBeacon: 173.55,
  catwalkPlan: 195.40,
  kickDoors: 207.80
};

// 1. 0.00-66.65: Front hallway confrontation -> Halogen Floodlight -> Police Sirens -> Mom rescue
function hallwayRescue(c, t) {
  const lit = t >= T.floodlightOn, sirens = t >= T.sirensFlash, fled = t >= T.vanceFlee;
  const cm = cam({ x: -0.2, y: 1.08, z: lerp(-0.2, 0.7, ramp(t, 0, 66.0)), yaw: 0.22, pitch: 0.03, f: 1.24, ...handDrift(t, 0.7) });
  // Painted home front hallway + open front door
  c.fillStyle = lit ? '#eddac4' : '#1b1d36'; c.fillRect(0, 0, W, H);
  poly(c, cm, [[-3.2, 0, -1], [-3.2, 0, 9], [3.2, 0, 9], [3.2, 0, -1]], q => vgrad(c, q, lit ? '#cfa278' : '#2a2444', lit ? '#966646' : '#141226'));
  poly(c, cm, [[-3.2, 0, 7], [-3.2, 3.2, 7], [3.2, 3.2, 7], [3.2, 0, 7]], lit ? '#f2d8bc' : '#252646', INK, 2);
  // Stairs & open doorway right
  Q.box(c, cm, 1.4, 3.0, 0.0, 1.8, 4.0, 6.5, lit ? '#b87e4c' : '#3a2a3e', '#8c5a34', '#704426');
  // Police siren red/blue flash through doorway
  if (sirens) {
    const rb = Math.sin(t * 14) > 0;
    c.save(); c.globalCompositeOperation = 'screen';
    c.fillStyle = rb ? 'rgba(255,40,70,0.22)' : 'rgba(40,140,255,0.22)';
    c.fillRect(0, 0, W, H);
    c.restore();
  }
  place(c, cm, 'mom', { x: -1.1, z: 4.3 }, { exp: fled ? 'worried' : 'scared', mouth: mAt(t, ['mom']), yaw: 0.45, blink: blink(t, [10.0, 32.0, 60.0]) }, { sun: lit ? 0.8 : 0.2, shade: 0.2 });
  if (!fled) {
    place(c, cm, 'dr', { x: 0.2, z: 4.6 }, {
      exp: lit ? 'shock' : 'angry', mouth: mAt(t, ['dr']), yaw: -0.25,
      armR: lit ? { hand: [80, -640], pose: 'open' } : { hand: [120, -470], pose: 'grip' },
      blink: blink(t, [14.0, 38.0])
    }, { sun: lit ? 0.9 : 0.2, tint: lit ? '#ffffff' : '#9040e0', amt: lit ? 0.3 : 0.25 });
  }
  place(c, cm, 'kai', { x: fled ? -0.45 : 0.45, z: 2.9 }, {
    exp: fled ? 'smile' : 'smirk', mouth: mAt(t, ['kai']), gogglesDown: fled ? 0 : 1, yaw: fled ? -0.6 : -0.2,
    armL: t >= T.kaiChallenge && !lit ? { hand: [-120, -450], pose: 'point' } : { hand: [-90, -240] },
    blink: blink(t, [6.0, 24.0, 49.0])
  }, { sun: lit ? 0.95 : 0.25, shade: 0.14 });
  if (lit && t < T.momHug) {
    c.save(); c.globalCompositeOperation = 'screen';
    const fg = c.createRadialGradient(W * 0.65, H * 0.2, 20, W * 0.5, H * 0.5, W * 0.85);
    fg.addColorStop(0, 'rgba(255,252,230,0.65)'); fg.addColorStop(1, 'rgba(255,252,230,0)');
    c.fillStyle = fg; c.fillRect(0, 0, W, H); c.restore();
  }
}

// 2. 66.65-93.30: Police photos -> Bedroom doubt -> Classroom yellow police tape!
function aftermathAndTape(c, t) {
  if (t < T.doubtNight) {
    const u = t - T.policeMorning;
    const cm = cam({ x: -0.2, y: 1.1, z: lerp(0.5, 0.9, ramp(u, 0, 6.1)), yaw: 0.2, f: 1.24, ...handDrift(t, 0.6) });
    c.fillStyle = '#202648'; c.fillRect(0, 0, W, H);
    poly(c, cm, [[-4, 0, 0], [-4, 0, 10], [4, 0, 10], [4, 0, 0]], '#3c4260');
    place(c, cm, 'guard', { x: -0.6, z: 3.4 }, { exp: 'neutral', yaw: 0.4, armR: { hand: [120, -450], pose: 'grip' } }, { sun: 0.5, shade: 0.2 });
    place(c, cm, 'kai', { x: 0.6, z: 3.2 }, { exp: 'worried', yaw: -0.35, blink: blink(u, [2.0]) }, { sun: 0.5, shade: 0.16 });
    if (Math.sin(t * 9) > 0.7) { c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(0, 0, W, H); }
  } else if (t < T.schoolTape) {
    const u = t - T.doubtNight;
    const cm = cam({ x: 0.05, y: 1.12, z: lerp(1.4, 1.85, ramp(u, 0, 6.4)), yaw: 0.12, pitch: 0.03, f: 1.44, ...handDrift(t, 0.5) });
    Q.voidBg(c, t, '#2d3f8f', '#1a2359', '#0c0628', '#7cd6ff');
    place(c, cm, 'kai', { x: 0.05, z: 2.8, shadow: false, reflect: false }, { exp: 'worried', yaw: -0.1, blink: blink(u, [1.5, 4.5]) }, { sun: 0.6, shade: 0.18 });
  } else {
    const u = t - T.schoolTape;
    const cm = cam({ x: -0.45, y: 1.24, z: lerp(0.4, 0.9, ramp(u, 0, 14.0)), yaw: 0.22, pitch: 0.0, f: 1.30, ...handDrift(t, 0.6) });
    Q.classroom(c, cm, t);
    // Yellow CAUTION tape stretched diagonally across teacher's desk!
    c.save(); c.strokeStyle = '#ffd23f'; c.lineWidth = 28;
    c.beginPath(); c.moveTo(220, 440); c.lineTo(1560, 520); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    Q.text(c, 'DO NOT CROSS', 880, 480, 22, INK, { w: 900, f: 'DejaVu Sans' });
    c.restore();
    place(c, cm, 'claire', { x: -0.8, z: 3.1 }, { exp: 'worried', mouth: mAt(t, ['claire']), yaw: 0.4, blink: blink(u, [3.0, 9.0]) }, { sun: 0.7, shade: 0.16 });
    place(c, cm, 'milo', { x: 0.15, z: 3.0 }, { exp: 'shock', mouth: mAt(t, ['milo']), yaw: 0.35, blink: blink(u, [5.0, 11.0]) }, { sun: 0.7, shade: 0.16 });
    place(c, cm, 'kai', { x: 1.0, z: 3.15 }, { exp: 'neutral', yaw: -0.45, blink: blink(u, [4.0, 10.5]) }, { sun: 0.75, shade: 0.14 });
  }
  F.motes(c, t, 18);
}

// 3. 93.30-149.70: SUNSET ROOFTOP COIN FLIP PARADOX -> SHADOW SPLITS IN TWO!!
function coinTwinShadow(c, t) {
  const u = t - T.rooftopSunset;
  const flipped = t >= T.coinFlip, split = t >= T.twoShadows, picked = t >= T.chooseLeft;
  const dr = handDrift(t, 0.65);
  c.save(); c.translate(dr.sx, dr.sy);
  Q.terrace(c, t, { k: 0.65, sx: 1450 });
  // Twin artificial floodlight tripods on left & right parapet casting opposing beams!
  for (const [lx, dir] of [[240, 1], [1680, -1]]) {
    c.fillStyle = '#2d3252'; c.fillRect(lx - 12, 560, 24, 340); ol(c, 6);
    c.fillStyle = '#fff5bd'; c.beginPath(); c.arc(lx, 560, 32, 0, 7); c.fill(); ol(c, 6);
    goggleBeam(c, lx, 560, dir > 0 ? 0.25 : Math.PI - 0.25, 1150, 0.22, 0.36);
  }
  // TWO FUTURE SHADOWS ON FLOOR/WALL DURING COIN FLIP!
  const sh2Alpha = picked ? Math.max(0, 0.56 * (1 - ramp(t, T.chooseLeft, T.chooseLeft + 1.2))) : (split ? 0.56 : 0);
  if (split) {
    castShadowWall(c, 740, 880, 0.62, 'kai', { lean: -0.24, armL: { hand: [-150, -520], pose: 'open' } }, { alpha: 0.58, col: '#140b30', blur: 2 });
    if (sh2Alpha > 0.02)
      castShadowWall(c, 1210, 880, 0.62, 'kai', { lean: 0.26, armR: { hand: [150, -520], pose: 'open' } }, { alpha: sh2Alpha, col: '#140b30', blur: 2 });
  } else {
    castShadowWall(c, 960, 880, 0.62, 'kai', {}, { alpha: 0.48, col: '#140b30', blur: 2 });
  }
  const kaiStep = picked ? ramp(t, T.chooseLeft, T.chooseLeft + 1.6, 'io') : 0;
  c.save(); c.translate(lerp(960, 830, kaiStep), 940); c.scale(0.66, 0.66);
  C.figure(c, 'kai', {
    exp: picked ? 'smile' : split ? 'shock' : 'smirk', mouth: mAt(t, ['kai']),
    lean: -0.15 * kaiStep, yaw: 0.08, blink: blink(u, [8.0, 22.0, 38.0, 50.0]),
    armR: flipped && !picked ? { hand: [120, -640], pose: 'open' } : { hand: [110, -290], pose: 'rest' }
  }, 0.66);
  c.restore();
  c.save(); c.translate(380, 960); c.scale(0.64, 0.64);
  C.figure(c, 'claire', { exp: split ? 'shock' : 'neutral', mouth: mAt(t, ['claire']), yaw: 0.6, blink: blink(u, [12.0, 34.0]) }, 0.64);
  c.restore();
  c.save(); c.translate(1540, 960); c.scale(0.64, 0.64);
  C.figure(c, 'milo', { exp: picked ? 'shock' : 'smile', mouth: mAt(t, ['milo']), yaw: -0.6, blink: blink(u, [15.0, 41.0]) }, 0.64);
  c.restore();
  // Spinning silver quarter overhead!
  if (flipped && !picked) {
    const cu = (t - T.coinFlip) / 4.2, cy = 620 - Math.sin(clamp(cu) * Math.PI) * 440;
    c.save(); c.translate(960, cy); c.scale(1, Math.abs(Math.cos(t * 22)) + 0.15);
    c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fillStyle = '#e2e8f6'; c.fill(); ol(c, 5);
    c.restore();
  }
  if (split && !picked) hudPill(c, W * 0.80, H * 0.16, 'PARALLEL LIGHTS', '2 FUTURES DETECTED', '#ffd23f', '#261448', 0.88);
  c.restore();
}

// 4. 149.70-214.50: Emergency Phone Alert -> Purple Auditorium Beacon -> Plan -> Kick Open Doors!
function auditoriumAlert(c, t) {
  if (t < T.audBeacon) {
    const u = t - T.phoneAlert, alertOn = u >= 5.5;
    Q.voidBg(c, t, '#3a2268', '#22144a', '#10082c', '#ff5970');
    // Phone screen close-up insert with EMERGENCY POWER OUTAGE alert!
    c.save(); c.translate(W * 0.5, H * 0.5); const sc = lerp(0.95, 1.06, ramp(u, 0, 22.0)); c.scale(sc, sc);
    c.beginPath(); c.roundRect(-240, -400, 480, 800, 44); c.fillStyle = '#1b1f3b'; c.fill(); ol(c, 16);
    c.beginPath(); c.roundRect(-206, -340, 412, 680, 22); c.fillStyle = alertOn ? '#380e24' : '#12264a'; c.fill(); ol(c, 8);
    if (alertOn) {
      Q.text(c, '⚠ EMERGENCY', 0, -210, 40, '#ff4f6a', { w: 900, f: 'DejaVu Sans', st: 6, sc: INK });
      Q.text(c, 'AUDITORIUM', 0, -135, 34, '#ffffff', { w: 900, f: 'DejaVu Sans' });
      Q.text(c, 'BLACKOUT', 0, -90, 34, '#ffd23f', { w: 900, f: 'DejaVu Sans' });
      c.fillStyle = '#151936'; c.beginPath(); c.roundRect(-165, -20, 330, 210, 14); c.fill(); ol(c, 5);
      c.save(); c.translate(0, 155); c.scale(0.24, 0.24); C.figure(c, 'dr', { exp: 'sly' }, 0.24); c.restore();
    } else {
      Q.text(c, 'MESSAGES', 0, -220, 34, '#70d4ff', { w: 900, f: 'DejaVu Sans' });
      Q.text(c, 'Free Will Hacked!', 0, 0, 30, '#ffffff', { w: 800, f: 'DejaVu Sans' });
    }
    c.restore();
  } else {
    const u = t - T.audBeacon, isPlan = t >= T.catwalkPlan, isKick = t >= T.kickDoors;
    const dr = handDrift(t, 0.7);
    c.save(); c.translate(dr.sx, dr.sy);
    if (!isKick) {
      Q.terrace(c, t, { k: 0.9, sx: 1450 });
      // Rotating purple beacon over distant school auditorium
      c.save(); c.translate(1320, 480);
      const rg = c.createRadialGradient(0, 0, 15, 0, 0, 420);
      rg.addColorStop(0, 'rgba(195,90,255,0.65)'); rg.addColorStop(1, 'rgba(195,90,255,0)');
      c.globalCompositeOperation = 'screen'; c.fillStyle = rg; c.beginPath(); c.arc(0, 0, 420, 0, 7); c.fill(); c.restore();
      c.save(); c.translate(940, 940); c.scale(0.76, 0.76);
      C.figure(c, 'kai', {
        exp: isPlan ? 'angry' : 'shock', mouth: mAt(t, ['kai']), gogglesDown: isPlan ? 1 : 0,
        yaw: 0.2, armR: isPlan ? { hand: [165, -620], pose: 'point' } : { hand: [90, -260] },
        blink: blink(u, [6.0, 18.0, 30.0])
      }, 0.76);
      c.restore();
      c.save(); c.translate(450, 960); c.scale(0.72, 0.72);
      C.figure(c, 'milo', { exp: 'worried', mouth: mAt(t, ['milo']), yaw: 0.55 }, 0.72);
      c.restore();
      c.save(); c.translate(1440, 960); c.scale(0.72, 0.72);
      C.figure(c, 'claire', { exp: 'shock', yaw: -0.55 }, 0.72);
      c.restore();
    } else {
      // Kicking open heavy double doors into dark auditorium!
      const cm = cam({ x: 0, y: 1.0, z: lerp(0.8, 1.3, ramp(t, T.kickDoors, DUR)), yaw: 0.05, pitch: 0.04, f: 1.28 });
      c.fillStyle = '#120d26'; c.fillRect(0, 0, W, H);
      poly(c, cm, [[-4, 0, -1], [-4, 0, 9], [4, 0, 9], [4, 0, -1]], '#2b2248');
      place(c, cm, 'kai', { x: 0, z: 3.1 }, {
        exp: 'angry', gogglesDown: 1, glow: 0.9,
        legR: { foot: [140, -180], rot: -0.4 }, armL: { hand: [-140, -420], pose: 'fist' }, armR: { hand: [140, -420], pose: 'fist' }
      }, { shade: 0.25, tint: '#5ce6ff', amt: 0.28 });
    }
    c.restore();
  }
}

const SHOTS = [
  [T.frontHall, hallwayRescue],
  [T.policeMorning, aftermathAndTape],
  [T.rooftopSunset, coinTwinShadow, { bloom: 0.14 }],
  [T.phoneAlert, auditoriumAlert, { bloom: 0.12 }]
];

function draw(cv, c, f) {
  const t = f / 30;
  let s = SHOTS[0];
  for (const q of SHOTS) if (t >= q[0] - 1e-6) s = q;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, W, H);
  s[1](c, t);
  F.grade(cv, c, f, s[2]);
}
module.exports = { DUR, T, SHOTS, draw };
