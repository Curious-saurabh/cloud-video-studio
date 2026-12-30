// Part 1: "What If Your SHADOW Moved 5 Seconds BEFORE You Did?" (190.5s, 5715 frames @ 30fps)
const SH = require('../shared');
const { W, H, INK, TAU, clamp, lerp, ease, ramp, kf, kick, noise, hash, layer, poly, seg, vgrad, rgba,
  C, S, F, Q, place, blend, blink, walkFront, walkSide, UNIT, ol, cam, handDrift,
  mouthAt, castShadowFloor, castShadowWall, bedroom, rooftopNight, hudPill, goggleBeam } = SH;

const ENV = require('./env.json').env;
const TM = require('./timings.json').lines;
const DUR = 190.5;
const mAt = (t, spkList) => {
  for (const l of TM) if (t >= l.start && t <= l.end && (!spkList || spkList.includes(l.speaker))) return mouthAt(ENV, t, true);
  return 0;
};

const T = {
  bed1: 0.00,
  bedCount: 4.10,
  bedCrash: 7.55,
  bedStand: 14.00,
  kitWide: 18.30,
  kitMom: 22.70,
  kitKai: 25.60,
  kitShadow: 27.65,
  kitBump: 32.60,
  kitCatch: 35.80,
  kitCheer: 38.70,
  hallWalk: 42.70,
  hallDodged: 49.40,
  lockerSwing: 51.20,
  miloAsk: 56.20,
  ruleWalk: 59.10,
  ruleEars: 65.90,
  ruleDodge: 69.40,
  rexEnter: 73.00,
  rexGrab: 77.70,
  rexTaunt: 82.70,
  kaiWarn: 86.50,
  rexWind: 90.75,
  phonesUp: 94.40,
  kaiLookDown: 98.80,
  shadowFeet: 101.40,
  stepCount: 106.30,
  rexPunch: 109.85,
  rexOw: 113.10,
  miloHype: 117.00,
  viralCrowd: 119.00,
  wonderPush: 124.00,
  rewindFx: 129.05,
  roofWalk: 130.50,
  roofGoggles: 134.15,
  eclipseZap: 140.15,
  roofReveal: 148.55,
  schoolPerks: 155.70,
  canteenPerks: 160.00,
  bathEnter: 163.60,
  bathMirror: 168.70,
  bathShadow: 176.25,
  bathKaiPanic: 183.95,
  stallLatch: 186.25
};

function soccerWindowCrack(c, cmObj, t, tHit) {
  if (t < tHit) return;
  const p = cmObj.pt([-2.78, 1.72, 2.2]), s = cmObj.F / p[2];
  c.save(); c.translate(p[0], p[1]);
  c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10 + 0.15, L = s * (0.28 + 0.25 * hash(i));
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * L * 0.5, Math.sin(a) * L * 0.5); c.lineTo(Math.cos(a + 0.25) * L, Math.sin(a + 0.25) * L); c.stroke();
  }
  c.restore();
}

// 1. 0.00-4.10: Bedroom wide oblique - Kai sleeps, wall shadow already ducks under desk!
function bed1(c, t) {
  const k = ramp(t, 0, 4.1, 'io');
  const cm = cam({ x: lerp(0.55, 0.25, k), y: lerp(1.18, 1.05, k), z: lerp(0.45, 0.75, k), yaw: lerp(-0.18, -0.08, k), pitch: 0.04, f: 1.15, ...handDrift(t, 0.7) });
  bedroom(c, cm, t);
  const shMove = ramp(t, 0.6, 2.2, 'io');
  // Future shadow standing -> crouching under wooden desk on right wall
  castShadowWall(c, lerp(1160, 1290, shMove), lerp(740, 820, shMove), 0.78, 'kai', {
    exp: 'scared', yaw: -0.4, bodyYaw: -0.35, bob: 120 * shMove, lean: 0.25 * shMove,
    armL: { hand: [-120, -680], bend: -1, pose: 'flat' }, armR: { hand: [120, -680], bend: 1, pose: 'flat' }
  }, { alpha: 0.55, blur: 2.2 });
  // Sleeping Kai on bed
  const bx = cm.pt([-1.6, 0.52, 3.6]), bs = cm.F / bx[2] * 0.52;
  c.save(); c.translate(bx[0], bx[1]); c.rotate(-Math.PI / 2 + 0.08); c.scale(bs, bs);
  C.figure(c, 'kai', { exp: 'soft', blink: 0.05, bob: 4 * Math.sin(t * 2), noLegs: true }, bs);
  c.restore();
  F.motes(c, t, 20);
}

// 2. 4.10-7.55: Countdown pill + wall shadow shivering behind desk
function bedCount(c, t) {
  const u = t - T.bedCount, k = ramp(u, 0, 3.4);
  const cm = cam({ x: lerp(0.35, 0.15, k), y: 1.0, z: lerp(1.1, 1.45, k), yaw: 0.12, pitch: 0.02, f: 1.30, ...handDrift(t, 0.6) });
  bedroom(c, cm, t);
  const tr = Math.sin(t * 36) * 5;
  castShadowWall(c, 1180 + tr, 780, 0.88, 'kai', {
    bob: 140, lean: 0.3,
    armL: { hand: [-140, -690], bend: -1, pose: 'flat' }, armR: { hand: [140, -690], bend: 1, pose: 'flat' }
  }, { alpha: 0.62, blur: 2 });
  const num = u < 0.7 ? '5' : u < 1.4 ? '4' : u < 2.1 ? '3' : u < 2.8 ? '2' : '1';
  hudPill(c, W * 0.76, H * 0.24, 'FUTURE OFFSET', num + ' s', '#59e3ff', '#161b4a', 1 + 0.08 * Math.sin(t * 14));
  F.motes(c, t, 20);
}

// 3. 7.55-14.00: Kai dives out of bed -> soccer ball smashes glass window!
function bedCrash(c, t) {
  const u = t - T.bedCrash, hit = 1.65;
  const shk = kick(u, hit, 1, 14, 7);
  const cm = cam({ x: lerp(-0.1, 0.25, ramp(u, 0, 5.5)), y: 1.06, z: lerp(0.85, 0.55, ramp(u, 0, 5.5)), yaw: lerp(-0.32, -0.05, ramp(u, 0.8, 3.0)), pitch: 0.02, f: 1.18, sx: shk * 20, sy: shk * 24, ...handDrift(t, 0.8) });
  bedroom(c, cm, t);
  soccerWindowCrack(c, cm, u, hit);
  const dive = ease.out(clamp(u / 1.4));
  // Shadow already recovered & crouching beside desk
  castShadowFloor(c, cm, 'kai', { x: 1.05, z: 3.0 }, {
    bob: 100, armL: { hand: [-120, -660], pose: 'open' }, armR: { hand: [120, -660], pose: 'open' }
  }, { alpha: 0.48 });
  // Kai jumping off bed toward desk floor
  place(c, cm, 'kai', { x: lerp(-1.2, 0.45, dive), z: lerp(3.3, 2.7, dive) }, {
    exp: 'shock', mouth: mAt(t, ['kai']), yaw: 0.65, bodyYaw: 0.55, lean: 0.28 * (1 - dive * 0.4),
    bob: 120 * (1 - dive * 0.3) - Math.sin(dive * Math.PI) * 140,
    armL: { hand: [-130, -640], pose: 'open' }, armR: { hand: [130, -640], pose: 'open' },
    blink: blink(u, [3.2])
  }, { sun: 0.7, shade: 0.14 });
  // Stray soccer ball crashing through glass & bouncing across room
  if (u > hit - 0.12) {
    const bu = u - hit, bx = lerp(-2.7, 1.5, clamp(bu / 1.8)), by = Math.abs(Math.sin(bu * 4.5)) * 0.7 * Math.exp(-bu * 0.9) + 0.16, bz = lerp(2.2, 1.5, clamp(bu / 1.8));
    const p = cm.pt([bx, by, bz]), r = cm.F / p[2] * 0.16;
    S.football(c, p[0], p[1], r, bu * 9);
  }
  F.motes(c, t, 24);
}

// 4. 14.00-18.30: Kai checks floor while shadow already walks out door
function bedStand(c, t) {
  const u = t - T.bedStand;
  const cm = cam({ x: 0.2, y: 0.98, z: lerp(0.8, 0.55, ramp(u, 0, 4.2)), yaw: 0.08, pitch: 0.06, f: 1.24, ...handDrift(t, 0.6) });
  bedroom(c, cm, t);
  soccerWindowCrack(c, cm, 5, 0);
  const pw = walkSide(u * 200, 1, 210);
  castShadowFloor(c, cm, 'kai', { x: lerp(0.6, 1.8, clamp(u / 4.2)), z: 2.6 }, { bodyYaw: 1.2, yaw: 1.2, ...pw }, { alpha: 0.52 });
  place(c, cm, 'kai', { x: 0.45, z: 2.65 }, {
    exp: 'worried', yaw: 0.85, pitch: 0.14, bob: 2 * Math.sin(t * 2), blink: blink(u, [0.9, 2.8]),
    armL: { hand: [-70, -240], pose: 'open' }, armR: { hand: [90, -220], pose: 'rest' }
  }, { sun: 0.7, shade: 0.14 });
  hudPill(c, W * 0.80, H * 0.16, 'SHADOW OFFSET', '+5.0 SECONDS', '#59e3ff', '#151946', 0.88);
  F.motes(c, t, 18);
}

// 5. 18.30-22.70: Kitchen oblique 7am pouring milk
function kitWide(c, t) {
  const u = t - T.kitWide;
  const cm = cam({ x: lerp(-0.6, -0.1, ramp(u, 0, 4.3)), y: 1.32, z: lerp(-0.3, 0.15, ramp(u, 0, 4.3)), yaw: 0.24, pitch: -0.04, f: 1.25, ...handDrift(t, 0.6) });
  Q.kitchen(c, cm, t);
  castShadowWall(c, 840, 820, 0.72, 'kai', { yaw: -0.2, bodyYaw: -0.2 }, { alpha: 0.40, blur: 3 });
  place(c, cm, 'mom', { x: -0.65, z: 3.1, shadow: false, reflect: false }, { exp: 'smile', yaw: 0.45, bob: 2 * Math.sin(t * 2), noLegs: true }, { sun: 0.7, shade: 0.15 });
  place(c, cm, 'kai', { x: 0.35, z: 3.05, shadow: false, reflect: false }, { exp: 'neutral', yaw: -0.2, pitch: 0.1, bob: 2 * Math.sin(t * 2 + 1), noLegs: true, armR: { hand: [80, -340], pose: 'grip' } }, { sun: 0.7, shade: 0.12 });
  Q.table(c, cm, -1.2, 1.2, 2.1, 2.95);
  // Milk carton + cereal bowl on table
  const mp = cm.pt([0.18, 0.75, 2.45]);
  c.save(); c.translate(mp[0], mp[1]); c.fillStyle = '#e8f4ff'; c.beginPath(); c.roundRect(-22, -62, 44, 62, 6); c.fill(); ol(c, 4); c.fillStyle = '#3b82f6'; c.fillRect(-20, -40, 40, 18); c.restore();
  F.motes(c, t, 20, '255,235,190', 0.6);
}

// 6. 22.70-25.60: Mom lip-sync close-up ("Kai, keep your goggles off the cereal bowl!")
function kitMom(c, t) {
  const u = t - T.kitMom;
  const cm = cam({ x: -0.45, y: 1.48, z: lerp(1.4, 1.65, ramp(u, 0, 2.9)), yaw: -0.1, pitch: -0.02, f: 1.42, ...handDrift(t, 0.5) });
  Q.kitchen(c, cm, t);
  place(c, cm, 'mom', { x: -0.60, z: 3.05 }, {
    exp: blend('smile', 'worried', 0.4), mouth: mAt(t, ['mom']), yaw: 0.25, bob: 2 * Math.sin(t * 2.2), blink: blink(u, [0.8, 2.0]),
    armL: { hand: [-90, -360], pose: 'point', ang: -0.6 }, armR: { hand: [90, -320], pose: 'rest' }
  }, { sun: 0.75, shade: 0.14 });
  F.motes(c, t, 18, '255,235,190', 0.6);
}

// 7. 25.60-27.65: Kai confident smirk ("Relax, Mom, I've got it.")
function kitKai(c, t) {
  const u = t - T.kitKai;
  const cm = cam({ x: 0.22, y: 1.24, z: lerp(1.45, 1.72, ramp(u, 0, 2.0)), yaw: 0.12, pitch: -0.02, f: 1.44, ...handDrift(t, 0.5) });
  Q.kitchen(c, cm, t);
  place(c, cm, 'kai', { x: 0.35, z: 3.05 }, {
    exp: 'smirk', mouth: mAt(t, ['kai']), yaw: -0.25, bob: 2 * Math.sin(t * 2.3), blink: blink(u, [0.7]),
    armR: { hand: [120, -350], pose: 'open', ang: -0.9 }
  }, { sun: 0.75, shade: 0.12 });
  F.motes(c, t, 18);
}

// 8. 27.65-32.60: Kitchen wall silhouette suddenly lunges right and grabs air!
function kitShadow(c, t) {
  const u = t - T.kitShadow, lunge = ease.back(clamp((u - 1.2) / 1.4));
  const cm = cam({ x: 0.1, y: 1.32, z: lerp(0.15, 0.5, ramp(u, 0, 4.9)), yaw: 0.08, pitch: -0.04, f: 1.26, ...handDrift(t, 0.6) });
  Q.kitchen(c, cm, t);
  // Wall shadow lunging sideways BEFORE Kai moves!
  castShadowWall(c, lerp(1120, 1340, lunge), 780, 0.85, 'kai', {
    lean: 0.32 * lunge, yaw: 0.9, bodyYaw: 0.85,
    armR: { hand: [190 * lunge + 80, -390], bend: -1, pose: 'grip' }
  }, { alpha: 0.62, blur: 2.2 });
  place(c, cm, 'kai', { x: 0.35, z: 3.05, shadow: false, reflect: false }, {
    exp: 'neutral', yaw: -0.1, bob: 2 * Math.sin(t * 2), noLegs: true, blink: blink(u, [1.2, 3.3])
  }, { sun: 0.7, shade: 0.12 });
  Q.table(c, cm, -1.2, 1.2, 2.1, 2.95);
  F.motes(c, t, 20);
}

// 9. 32.60-38.70: Elbow bumps carton -> hand catches upright!
function kitBumpCatch(c, t) {
  const isCatch = t >= T.kitCatch, u = t - T.kitBump, k = ramp(u, 0, 5.8);
  const cm = cam({ x: lerp(0.2, 0.32, k), y: 1.26, z: lerp(0.95, 1.35, k), yaw: 0.14, pitch: 0.06, f: 1.36, ...handDrift(t, 0.7) });
  Q.kitchen(c, cm, t);
  place(c, cm, 'kai', { x: 0.35, z: 3.05, shadow: false, reflect: false }, {
    exp: isCatch ? 'smile' : 'shock', yaw: 0.55, lean: isCatch ? 0.24 : 0.05, bob: 2 * Math.sin(t * 2), noLegs: true,
    armR: { hand: [isCatch ? 210 : 120, isCatch ? -350 : -280], bend: -1, pose: 'grip' }
  }, { sun: 0.75, shade: 0.12 });
  Q.table(c, cm, -1.2, 1.2, 2.1, 2.95);
  const mp = cm.pt([lerp(0.18, 0.78, ramp(u, 1.2, 3.1, 'io')), isCatch ? 0.76 : lerp(0.76, 0.55, ramp(u, 2.2, 3.2)), 2.45]);
  c.save(); c.translate(mp[0], mp[1]); c.rotate(isCatch ? 0 : ramp(u, 1.4, 3.1) * 0.9);
  c.fillStyle = '#e8f4ff'; c.beginPath(); c.roundRect(-24, -68, 48, 68, 6); c.fill(); ol(c, 4.5); c.fillStyle = '#3b82f6'; c.fillRect(-22, -44, 44, 20);
  c.restore();
  F.motes(c, t, 20);
}

// 10. 38.70-42.70: Mom cheers & Kai smirks
function kitCheer(c, t) {
  const u = t - T.kitCheer;
  const cm = cam({ x: -0.05, y: 1.32, z: lerp(0.25, 0.55, ramp(u, 0, 3.9)), yaw: 0.06, pitch: -0.04, f: 1.30, ...handDrift(t, 0.6) });
  Q.kitchen(c, cm, t);
  place(c, cm, 'mom', { x: -0.60, z: 3.05, shadow: false, reflect: false }, {
    exp: 'shock', mouth: mAt(t, ['mom']), yaw: 0.55, bob: 4 * Math.sin(t * 4), noLegs: true,
    armL: { hand: [-120, -450], pose: 'open' }, armR: { hand: [120, -450], pose: 'open' }
  }, { sun: 0.75, shade: 0.14 });
  place(c, cm, 'kai', { x: 0.40, z: 3.05, shadow: false, reflect: false }, {
    exp: 'smirk', mouth: mAt(t, ['kai']), yaw: -0.35, bob: 2 * Math.sin(t * 2), noLegs: true, blink: blink(u, [1.8])
  }, { sun: 0.75, shade: 0.12 });
  Q.table(c, cm, -1.2, 1.2, 2.1, 2.95);
  F.motes(c, t, 20);
}

// 11. 42.70-49.40: SIGNATURE LOW-TO-3/4 OBLIQUE CORRIDOR TRACK + FOREGROUND WIPE + SIDESTEP
function hallWalk(c, t) {
  const u = t - T.hallWalk;
  // Phase A (0..2.7s): ultra-low ankle/shoe height rising -> foreground wipe at 2.5s -> Phase B (2.7..6.7s): 3/4 oblique tracking behind Kai
  const wipe = u >= 2.65;
  const cm = wipe
    ? cam({ x: lerp(-0.55, -0.35, ramp(u, 2.65, 6.7)), y: lerp(0.92, 1.12, ramp(u, 2.65, 6.7)), z: lerp(4.8 - 0.65 * u, 3.6 - 0.45 * u, 0.5) - 1.5, yaw: lerp(0.32, 0.45, ramp(u, 2.65, 6.7)), pitch: 0.04, f: 1.16, ...handDrift(t, 0.8) })
    : cam({ x: lerp(-0.22, 0.10, ramp(u, 0, 2.65)), y: lerp(0.34, 0.84, ramp(u, 0, 2.65)), z: lerp(0.3, 0.0, ramp(u, 0, 2.65)), yaw: lerp(0.18, 0.34, ramp(u, 0, 2.65)), pitch: lerp(0.14, 0.05, ramp(u, 0, 2.65)), f: 1.06, ...handDrift(t, 0.7) });
  S.corridor(c, cm, { farR: 360 });
  const kz = 4.2 - 0.42 * u, dodge = ramp(u, 4.4, 5.4, 'io'), kx = lerp(0.28, -0.45, dodge);
  const w = walkFront(u * 1.9);
  // Future shadow sidesteps BEFORE Kai does!
  const shDodge = ramp(u, 2.2, 3.2, 'io');
  castShadowFloor(c, cm, 'kai', { x: lerp(0.28, -0.45, shDodge), z: kz - 0.4 }, { ...w, lean: -0.22 * shDodge }, { alpha: 0.46 });
  place(c, cm, 'claire', { x: -1.45, z: 3.4 }, { exp: 'shock', yaw: 0.7, bob: 2 * Math.sin(t * 2), blink: blink(u, [1.5, 4.5]) }, { sun: 0.4, shade: 0.18 });
  place(c, cm, 'milo', { x: 1.45, z: 3.1 }, { exp: 'worried', yaw: -0.8, bob: 2 * Math.sin(t * 2 + 1) }, { sun: 0.4, shade: 0.18 });
  place(c, cm, 'kai', { x: kx, z: kz }, {
    exp: dodge > 0.2 ? 'smirk' : 'neutral', ...w, pack: 1, yaw: wipe ? 0.35 : -0.1,
    lean: -0.18 * (1 - dodge) * (dodge > 0.05 ? 1 : 0),
    armL: { hand: [-125, -210 + w.bob] }, armR: { hand: [125, -210 + w.bob] }, blink: blink(u, [1.2, 3.8, 5.9])
  }, { sun: 0.9, shade: 0.14 });
  // Foreground passer-by wiping completely across lens at u = 2.0..2.75!
  if (u > 1.85 && u < 2.85) {
    const px = lerp(-1.2, 1.35, ramp(u, 1.85, 2.85, 'lin'));
    const pw = walkSide((px + 1.2) / UNIT, 1, 220, C.BODY.tall);
    place(c, cm, 'arjun', { x: px, z: 1.15, blur: 8, reflect: false }, { yaw: 1.25, bodyYaw: 1.3, ...pw }, { shade: 0.3, tint: '#301448', amt: 0.18 });
  }
  F.motes(c, t, 22);
}

// 12. 49.40-51.20: Oblique reaction Claire ("Uh, why did he just dodge a wall?")
function hallDodged(c, t) {
  const u = t - T.hallDodged;
  const cm = cam({ x: -0.25, y: 1.15, z: lerp(1.5, 1.75, ramp(u, 0, 1.8)), yaw: -0.58, pitch: 0.03, f: 1.40, ...handDrift(t, 0.5) });
  S.corridor(c, cm, { blur: 3.5 });
  place(c, cm, 'claire', { x: -1.45, z: 3.4 }, { exp: 'shock', mouth: mAt(t, ['claire']), yaw: 0.45, bob: 2 * Math.sin(t * 2), armL: { hand: [-90, -340], pose: 'open' } }, { sun: 0.4, shade: 0.18 });
  F.motes(c, t, 18);
}

// 13. 51.20-56.20: OBLIQUE RED LOCKER DOOR SWINGS VIOLENTLY OPEN!
function lockerSwing(c, t) {
  const u = t - T.lockerSwing, sw = ease.out(clamp((u - 0.35) / 0.55));
  const shk = kick(u, 0.85, 1, 14, 7);
  const cm = cam({ x: -0.45, y: 1.06, z: lerp(2.2, 2.55, ramp(u, 0, 5.0)), yaw: 0.68, pitch: 0.04, f: 1.28, sx: shk * 14, sy: shk * 16, ...handDrift(t, 0.7) });
  S.corridor(c, cm, { blur: 1.2 });
  // Swinging locker door panel in 3D space protruding from x=+2.6 at z=4.6!
  const ang = lerp(0.05, 1.45, sw), z0 = 4.6, len = 0.55;
  const dx = Math.sin(ang) * len, dz = Math.cos(ang) * len;
  poly(c, cm, [[S.HX - 0.02, 1.08, z0], [S.HX - 0.02, 2.00, z0], [S.HX - dx, 2.00, z0 - dz], [S.HX - dx, 1.08, z0 - dz]], '#d9323e', INK, 4);
  place(c, cm, 'kai', { x: 1.65, z: 4.55 }, { exp: 'smirk', yaw: -0.7, bodyYaw: -0.5, pack: 1, blink: blink(u, [1.5, 3.8]) }, { sun: 0.7, shade: 0.15 });
  F.motes(c, t, 20);
}

// 14. 56.20-59.10: Milo ("Dude! How did you know?") + Kai ("Lucky guess.") oblique two-shot
function miloAsk(c, t) {
  const u = t - T.miloAsk;
  const cm = cam({ x: -0.1, y: 1.12, z: lerp(1.9, 2.15, ramp(u, 0, 2.9)), yaw: 0.35, pitch: 0.03, f: 1.38, ...handDrift(t, 0.5) });
  S.corridor(c, cm, { blur: 3 });
  place(c, cm, 'milo', { x: 1.3, z: 3.8 }, { exp: 'shock', mouth: mAt(t, ['milo']), yaw: -0.35, bob: 3 * Math.sin(t * 3), armL: { hand: [-120, -390], pose: 'open' } }, { sun: 0.6, shade: 0.16 });
  place(c, cm, 'kai', { x: 0.45, z: 3.55 }, { exp: 'smile', mouth: mAt(t, ['kai']), yaw: 0.45, blink: blink(u, [0.9]), bob: 2 * Math.sin(t * 2) }, { sun: 0.8, shade: 0.14 });
  F.motes(c, t, 18);
}

// 15. 59.10-73.00: Rules Montage (walk ahead -> ears covered before bell -> ducking dodgeball!)
function rulesMontage(c, t) {
  if (t < T.ruleEars) {
    const u = t - T.ruleWalk;
    const cm = cam({ x: -0.45, y: 1.04, z: lerp(0.8, 1.8, ramp(u, 0, 6.8)), yaw: 0.32, pitch: 0.06, f: 1.2, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { farR: 340 });
    const w = walkFront(u * 2.0);
    castShadowFloor(c, cm, 'kai', { x: 0.35, z: 4.5 - u * 0.4 }, { ...w, armR: { hand: [120, -520], pose: 'point' } }, { alpha: 0.48 });
    place(c, cm, 'kai', { x: 0.15, z: 3.6 - u * 0.3 }, { exp: 'neutral', mouth: 0, ...w, pack: 1, blink: blink(u, [1.4, 4.1]) }, { sun: 0.9, shade: 0.14 });
    hudPill(c, W * 0.80, H * 0.16, 'SHADOW OFFSET', '5.0 s AHEAD', '#59e3ff', '#151946', 0.9);
  } else if (t < T.ruleDodge) {
    const u = t - T.ruleEars;
    const cm = cam({ x: -0.2, y: 1.08, z: lerp(1.6, 1.9, ramp(u, 0, 3.5)), yaw: 0.55, pitch: 0.03, f: 1.35, ...handDrift(t, 0.5) });
    S.corridor(c, cm, { blur: 2.5 });
    // Shadow already covering its ears!
    castShadowWall(c, 1320, 920, 0.86, 'kai', Q.headHold(), { alpha: 0.55 });
    place(c, cm, 'kai', { x: 0.85, z: 3.5 }, { exp: u > 1.8 ? 'worried' : 'neutral', ...(u > 2.0 ? Q.headHold() : {}), yaw: -0.2, blink: blink(u, [1.1]) }, { sun: 0.7, shade: 0.15 });
  } else {
    const u = t - T.ruleDodge, d = ramp(u, 1.2, 2.2, 'io');
    const cm = cam({ x: -0.3, y: 0.98, z: lerp(1.4, 1.75, ramp(u, 0, 3.6)), yaw: 0.42, pitch: 0.05, f: 1.26, ...handDrift(t, 0.7) });
    S.corridor(c, cm, { blur: 1.5 });
    castShadowFloor(c, cm, 'kai', { x: 0.55, z: 3.3 }, { bob: 140, lean: -0.25 }, { alpha: 0.48 });
    place(c, cm, 'kai', { x: 0.35, z: 3.2 }, { exp: d > 0.4 ? 'shock' : 'neutral', bob: 130 * d, lean: -0.22 * d, blink: blink(u, [0.8]) }, { sun: 0.8, shade: 0.14 });
    // Red rubber dodgeball whizzing past above head!
    const bp = cm.pt([lerp(-2.2, 2.5, clamp((u - 1.3) / 1.1)), 1.08, 3.1]), r = cm.F / bp[2] * 0.14;
    if (u > 1.3 && u < 2.6) {
      c.save(); c.beginPath(); c.arc(bp[0], bp[1], r, 0, 7); c.fillStyle = '#e0364a'; c.fill(); ol(c, 4); c.restore();
    }
  }
  F.motes(c, t, 20);
}

// 16. 73.00-82.70: Rex entrance + grabbing Kai's red hoodie shoulder physically!
function rexConfront(c, t) {
  if (t < T.rexGrab) {
    const u = t - T.rexEnter, z = 4.4 - 0.8 * u, w = walkFront(u * 2.0, 1.06);
    const cm = cam({ x: -0.2, y: 0.62, z: lerp(0.2, -0.1, ramp(u, 0, 4.7)), yaw: 0.25, pitch: 0.22, f: 1.24, ...handDrift(t, 0.7) });
    S.corridor(c, cm, { farR: 340 });
    place(c, cm, 'milo', { x: -1.35, z: 3.3 }, { exp: 'scared', yaw: 0.8, bob: 5 }, { sun: 0.3, shade: 0.2 });
    place(c, cm, 'claire', { x: 1.4, z: 3.5 }, { exp: 'scared', yaw: -0.8, bob: 5 }, { sun: 0.3, shade: 0.2 });
    place(c, cm, 'rex', { x: 0.1, z }, { exp: 'angry', ...w, armL: { hand: [-156, -370 + w.bob], pose: 'fist' }, armR: { hand: [156, -370 + w.bob], pose: 'fist' } }, { sun: 0.85, shade: 0.2 });
  } else {
    const u = t - T.rexGrab, gr = ramp(u, 1.4, 2.5, 'io');
    const cm = cam({ x: -0.45, y: 1.05, z: lerp(1.5, 2.0, ramp(u, 0, 5.0)), yaw: 0.76, pitch: 0.04, f: 1.28, ...handDrift(t, 0.7) });
    S.corridor(c, cm, { blur: 1.2 });
    // Oblique 3/4 view showing lockers & vanishing windows while Rex grabs Kai's red hoodie shoulder!
    const kz = 4.35, kx = 1.65;
    place(c, cm, 'kai', { x: kx, z: kz }, { exp: gr > 0.5 ? 'shock' : 'neutral', yaw: -0.85, bodyYaw: -0.75, pack: 1, lean: -0.06 * gr, blink: blink(u, [1.0, 3.2]) }, { sun: 0.7, shade: 0.15 });
    const KX = C.xform(cm, 'kai', kx, kz);
    const rxPos = { x: lerp(0.55, 1.22, gr), z: lerp(5.1, 4.45, gr) };
    const RX = C.xform(cm, 'rex', rxPos.x, rxPos.z);
    const targetShoulder = C.local(cm, RX, [kx - 0.08, 0.86, kz]);
    place(c, cm, 'rex', rxPos, {
      exp: 'angry', yaw: 0.85, bodyYaw: 0.85, lean: 0.06 * gr,
      armL: { hand: [lerp(-90, targetShoulder[0], gr), lerp(-340, targetShoulder[1], gr)], pose: gr > 0.5 ? 'grip' : 'rest', bend: 1 },
      armR: { hand: [90, -350], pose: 'fist' }, front: { armL: 'over' }
    }, { sun: 0.7, shade: 0.2 });
  }
  F.motes(c, t, 20);
}

// 17. 82.70-98.80: Taunt -> Kai Warning -> Windup -> Classmates pull out phones!
function dialogueSequence(c, t) {
  if (t < T.kaiWarn) {
    const u = t - T.rexTaunt;
    const cm = cam({ x: 0.25, y: 0.78, z: lerp(0.9, 1.25, ramp(u, 0, 3.8)), yaw: 0.42, pitch: 0.24, roll: -0.03, f: 1.42, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 2.0 });
    place(c, cm, 'rex', { x: 1.2, z: 3.1 }, { exp: blend('angry', 'smirk', 0.4), mouth: mAt(t, ['rex']), yaw: -0.35, tilt: 0.04, armL: { hand: [-130, -420], pose: 'point' }, blink: blink(u, [1.2]) }, { sun: 0.7, shade: 0.2 });
  } else if (t < T.rexWind) {
    const u = t - T.kaiWarn;
    const cm = cam({ x: 0.15, y: 1.06, z: lerp(1.3, 1.65, ramp(u, 0, 4.2)), yaw: 0.46, pitch: 0.02, f: 1.44, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 4.5 });
    place(c, cm, 'kai', { x: 1.35, z: 3.25 }, { exp: 'smirk', mouth: mAt(t, ['kai']), yaw: -0.45, pack: 1, blink: blink(u, [0.9, 2.8]), armR: { hand: [120, -350], pose: 'flat' } }, { sun: 0.8, shade: 0.14 });
  } else if (t < T.phonesUp) {
    const u = t - T.rexWind;
    const cm = cam({ x: 0.18, y: 0.90, z: lerp(1.1, 1.4, ramp(u, 0, 3.6)), yaw: 0.48, pitch: 0.16, f: 1.38, ...handDrift(t, 0.7) });
    S.corridor(c, cm, { blur: 1.8 });
    place(c, cm, 'rex', { x: 1.25, z: 3.15 }, { exp: 'angry', mouth: mAt(t, ['rex']), yaw: -0.25, lean: -0.08, armR: { hand: [185, -490], pose: 'fist', bend: -1 }, armL: { hand: [-110, -430], pose: 'open' }, blink: blink(u, [1.4]) }, { sun: 0.8, shade: 0.2 });
  } else {
    const u = t - T.phonesUp, raise = ramp(u, 0.2, 0.9, 'back');
    const cm = cam({ x: 0.3, y: 1.12, z: lerp(1.0, 1.35, ramp(u, 0, 4.4)), yaw: 0.22, pitch: 0.02, f: 1.38, ...handDrift(t, 0.7) });
    S.corridor(c, cm, { blur: 2.0 });
    for (const [n, x, zz, yw] of [['rohan', -0.9, 4.1, -0.35], ['dev', -0.15, 4.35, 0.0], ['milo', 0.6, 4.05, 0.3]]) {
      const phoneProp = (cc, ink, w) => {
        if (w !== 'top') return;
        cc.save(); cc.translate(20, lerp(-280, -490, raise)); cc.scale(0.85, 0.85);
        cc.beginPath(); cc.roundRect(-24, -44, 48, 88, 10); cc.fillStyle = '#25294c'; cc.fill(); ol(cc, ink * 0.7);
        cc.beginPath(); cc.roundRect(-17, -35, 34, 66, 4); cc.fillStyle = '#75ddf0'; cc.fill();
        if (Math.sin(t * 10) > -0.2) { cc.fillStyle = '#f0384e'; cc.beginPath(); cc.arc(-7, -23, 6, 0, 7); cc.fill(); }
        cc.restore();
      };
      place(c, cm, n, { x, z: zz }, { exp: 'smirk', yaw: yw, armR: { hand: [42, lerp(-220, -485, raise)], bend: -1, pose: 'grip', ang: -1.6 }, front: { armR: 'over' }, prop: phoneProp, blink: blink(u, [0.5 + zz * 0.1]) }, { shade: 0.18, sun: 0.3 });
    }
    place(c, cm, 'rex', { x: 0.95, z: 2.05, blur: 10, reflect: false, shadow: false }, { yaw: -2.6, bodyYaw: Math.PI }, { shade: 0.35, tint: '#2a1040', amt: 0.25 });
  }
  F.motes(c, t, 20);
}

// 18. 98.80-109.85: Eyes look down -> shadow already leaned 2ft left beside crimson sneakers -> countdown step!
function shadowDodgeSetup(c, t) {
  if (t < T.shadowFeet) {
    const u = t - T.kaiLookDown;
    const cm = cam({ x: 0.1, y: 1.10, z: lerp(1.5, 1.8, ramp(u, 0, 2.6)), yaw: 0.35, pitch: 0.04, f: 1.48, ...handDrift(t, 0.5) });
    S.corridor(c, cm, { blur: 6.5 });
    place(c, cm, 'kai', { x: 1.2, z: 3.1 }, { exp: 'smirk', yaw: -0.35, pitch: 0.15, lookY: 0.85, pack: 1, blink: blink(u, [0.6]) }, { sun: 0.8, shade: 0.14 });
  } else if (t < T.stepCount) {
    const u = t - T.shadowFeet;
    const cm = cam({ x: 0.4, y: 0.42, z: lerp(1.6, 1.95, ramp(u, 0, 4.9)), yaw: 0.52, pitch: 0.18, f: 1.38, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 1.5 });
    // Real shadow already leaned 2 feet left on floor!
    castShadowFloor(c, cm, 'kai', { x: 0.95, z: 4.1 }, { lean: -0.26, legL: { foot: [-70, 0] }, legR: { foot: [45, 0] } }, { alpha: 0.55 });
    place(c, cm, 'kai', { x: 1.55, z: 4.1, shadow: false }, { exp: 'neutral', yaw: -0.4, pack: 1 }, { sun: 0.8, shade: 0.14 });
  } else {
    const u = t - T.stepCount, st = ramp(u, 1.4, 2.5, 'io');
    const cm = cam({ x: 0.30, y: 0.96, z: lerp(1.3, 1.65, ramp(u, 0, 3.5)), yaw: 0.62, pitch: 0.04, f: 1.32, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 1.2 });
    castShadowFloor(c, cm, 'kai', { x: 0.72, z: 3.9 }, { lean: -0.22 }, { alpha: 0.48 });
    place(c, cm, 'kai', { x: lerp(1.35, 0.72, st), z: 3.9, shadow: false }, { exp: 'smirk', yaw: -0.55, pack: 1, lean: -0.1 * st, blink: blink(u, [1.0]) }, { sun: 0.8, shade: 0.14 });
    place(c, cm, 'rex', { x: 1.80, z: 4.55 }, { exp: 'angry', yaw: -1.1, bodyYaw: -0.95, armR: { hand: [160, -520], pose: 'fist' } }, { sun: 0.7, shade: 0.2 });
    const num = u < 0.7 ? '4' : u < 1.4 ? '3' : '2';
    hudPill(c, W * 0.82, H * 0.18, 'DODGE IN', num, '#59e3ff', '#151946', 0.95);
  }
  F.motes(c, t, 20);
}

// 19. 109.85-129.05: SMASH locker -> Rex Ow -> Milo Hype -> Viral Crowd -> Wonder Push
function punchAndCrowd(c, t) {
  if (t < T.rexOw) {
    const u = t - T.rexPunch, shk = kick(u, 0.12, 1, 15, 7);
    const cm = cam({ x: 0.15, y: 1.02, z: 1.65, yaw: 0.78, pitch: 0.03, f: 1.30, sx: shk * 22, sy: shk * 26, ...handDrift(t, 0.8) });
    S.corridor(c, cm, { blur: 1.2 });
    const impact = cm.pt([S.HX - 0.03, 0.95, 4.75]);
    if (u > 0.1 && u < 0.65) {
      const v = (u - 0.1) / 0.55;
      c.save(); c.translate(impact[0], impact[1]); c.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const an = i * TAU / 10 + 0.2, r0 = lerp(40, 120, ease.out(v)), r1 = lerp(70, 210, ease.out(v));
        c.globalAlpha = 1 - v; c.strokeStyle = i % 2 ? '#ffd23f' : '#ffffff'; c.lineWidth = 10 * (1 - v * 0.5);
        c.beginPath(); c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); c.stroke();
      }
      c.restore();
    }
    place(c, cm, 'rex', { x: 1.88, z: 4.75 }, { exp: 'shock', yaw: 1.1, bodyYaw: 0.95, lean: 0.22, armR: { hand: [165, -430], pose: 'fist' }, armL: { hand: [-80, -340], pose: 'open' } }, { sun: 0.75, shade: 0.2 });
    place(c, cm, 'kai', { x: 0.92, z: 3.9 }, { exp: 'smirk', yaw: 0.65, pack: 1 }, { sun: 0.85, shade: 0.14 });
  } else if (t < T.miloHype) {
    const u = t - T.rexOw;
    const cm = cam({ x: 0.35, y: 0.92, z: lerp(1.8, 2.1, ramp(u, 0, 3.8)), yaw: 0.68, pitch: 0.08, f: 1.42, ...handDrift(t, 0.7) });
    S.corridor(c, cm, { blur: 2.8 });
    place(c, cm, 'rex', { x: 1.75, z: 4.6 }, { exp: 'scared', mouth: mAt(t, ['rex']), yaw: -0.65, tear: 1, bob: 80, armR: { hand: [-40, -450], pose: 'open' }, armL: { hand: [-60, -440], pose: 'grip' } }, { sun: 0.7, shade: 0.2 });
  } else if (t < T.viralCrowd) {
    const u = t - T.miloHype;
    const cm = cam({ x: 0.05, y: 1.10, z: 1.7, yaw: 0.32, pitch: 0.02, f: 1.40, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 3 });
    place(c, cm, 'milo', { x: 1.1, z: 3.7 }, { exp: 'shock', mouth: mAt(t, ['milo']), yaw: -0.4, bob: 8 * Math.abs(Math.sin(t * 7)), armL: { hand: [-120, -640], pose: 'open' }, armR: { hand: [120, -640], pose: 'open' } }, { sun: 0.7, shade: 0.15 });
  } else if (t < T.wonderPush) {
    const u = t - T.viralCrowd;
    const cm = cam({ x: -0.1, y: 1.02, z: lerp(1.2, 1.55, ramp(u, 0, 5.0)), yaw: 0.35, pitch: 0.03, f: 1.32, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 1.8 });
    place(c, cm, 'rex', { x: 1.6, z: 4.5 }, { exp: 'sad', bob: 120, armR: { hand: [-30, -340], pose: 'grip' } }, { sun: 0.6, shade: 0.2 });
    place(c, cm, 'kai', { x: 0.65, z: 3.35 }, { exp: 'smile', yaw: -0.2, pack: 1, armL: { hand: [-40, -520], pose: 'grip' }, blink: blink(u, [1.5, 3.8]) }, { sun: 0.85, shade: 0.14 });
    place(c, cm, 'claire', { x: -1.1, z: 3.0 }, { exp: 'smile', yaw: 0.8 }, { sun: 0.4, shade: 0.18 });
  } else {
    const u = t - T.wonderPush;
    const cm = cam({ x: 0.05, y: 1.06, z: lerp(1.4, 1.95, ramp(u, 0, 5.0)), yaw: 0.22, pitch: 0.02, f: 1.44, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 7 });
    place(c, cm, 'kai', { x: 0.65, z: 3.35 }, { exp: 'soft', yaw: -0.25, pack: 1, blink: blink(u, [1.0, 3.2]) }, { sun: 0.8, shade: 0.14 });
  }
  F.motes(c, t, 20);
}

// 20. 129.05-155.70: Rewind 2 years -> Rooftop Solar Eclipse -> Goggles Down -> Lightning Strike -> Future Shadow Origin
function originFlashback(c, t) {
  if (t < T.roofWalk) {
    const u = t - T.rewindFx;
    Q.voidBg(c, t, '#6f42b8', '#442480', '#1d0d4a', '#e0aaff');
    c.save(); c.translate(W / 2, H * 0.45);
    const sc = lerp(0.92, 1.08, ease.out(clamp(u / 1.4))); c.scale(sc, sc);
    Q.clock(c, 195, 12 - u * 5.2, 60 - u * 64, { rim: '#5fe0f5' });
    c.restore();
    Q.text(c, '<<  2 YEARS EARLIER  <<', W / 2, H * 0.80, 52, '#ffffff', { w: 900, f: 'DejaVu Sans', st: 8, sc: INK });
  } else if (t < T.eclipseZap) {
    const u = t - T.roofWalk, gDown = ramp(u, 4.2, 5.2, 'io');
    const cm = cam({ x: -0.2, y: 1.02, z: lerp(0.2, 0.8, ramp(u, 0, 9.6)), yaw: 0.18, pitch: -0.14, f: 1.24, ...handDrift(t, 0.6) });
    rooftopNight(c, cm, t);
    // Solar eclipse ring high in twilight sky!
    c.save(); c.translate(1540, 190);
    c.beginPath(); c.arc(0, 0, 68, 0, 7); c.fillStyle = '#ffa84c'; c.fill();
    c.beginPath(); c.arc(0, 0, 54, 0, 7); c.fillStyle = '#0e0c26'; c.fill();
    c.restore();
    place(c, cm, 'kai', { x: 0.1, z: 3.4, scale: 0.88 }, {
      exp: 'shock', gogglesDown: gDown, yaw: 0.2, pitch: -0.35, blink: blink(u, [1.5, 5.5]),
      armL: gDown > 0.2 ? { hand: [-70, -640], pose: 'grip' } : { hand: [-100, -240] }
    }, { shade: 0.35, tint: '#382a78', amt: 0.28 });
  } else if (t < T.roofReveal) {
    const u = t - T.eclipseZap, zapT = 1.4, flash = u > zapT && u < zapT + 0.45 ? 1 - (u - zapT) / 0.45 : 0;
    const shk = kick(u, zapT, 1, 16, 7);
    const cm = cam({ x: 0.1, y: 1.04, z: 0.8, yaw: 0.18, pitch: -0.06, f: 1.26, sx: shk * 26, sy: shk * 26, ...handDrift(t, 0.7) });
    rooftopNight(c, cm, t);
    if (u > zapT && u < zapT + 1.1) {
      c.save(); c.strokeStyle = '#75f2ff'; c.lineWidth = 18; c.lineCap = 'round';
      c.beginPath(); c.moveTo(1540, 0); c.lineTo(1280, 260); c.lineTo(1360, 420); c.lineTo(1060, 760); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.stroke();
      c.restore();
    }
    place(c, cm, 'kai', { x: 0.1, z: 3.4, scale: 0.88 }, {
      exp: u > zapT ? 'shock' : 'neutral', gogglesDown: 1, pitch: -0.25, glow: u > zapT ? 0.9 : 0,
      armL: { hand: [-130, -340], pose: 'open' }, armR: { hand: [130, -340], pose: 'open' }
    }, { shade: 0.2, tint: '#5ce6ff', amt: 0.25 * flash });
    if (flash > 0) { c.fillStyle = `rgba(170,248,255,${flash * 0.55})`; c.fillRect(0, 0, W, H); }
  } else {
    const u = t - T.roofReveal, lift = ramp(u, 4.2, 5.8, 'io');
    const cm = cam({ x: -0.35, y: 0.88, z: lerp(0.5, 1.0, ramp(u, 0, 7.1)), yaw: 0.26, pitch: 0.06, f: 1.22, ...handDrift(t, 0.5) });
    rooftopNight(c, cm, t);
    // Streetlamp / roof lamp casts his shadow 5 feet ahead ALREADY looking up at sky while Kai looks down!
    castShadowFloor(c, cm, 'kai', { x: 0.45, z: 3.4 }, { pitch: -0.45, exp: 'shock' }, { alpha: 0.60, col: '#0b0622', skew: 1.1 });
    place(c, cm, 'kai', { x: 0.1, z: 3.4, scale: 0.88, shadow: false }, {
      exp: 'shock', gogglesDown: 1, pitch: lerp(0.22, -0.40, lift), yaw: 0.35, blink: blink(u, [1.8, 4.8])
    }, { shade: 0.25, tint: '#4b5ea8', amt: 0.20 });
  }
}

// 21. 155.70-168.70: Cheat code montage (classroom smile -> cafeteria catch -> entering bathroom)
function cheatMontage(c, t) {
  if (t < T.canteenPerks) {
    const u = t - T.schoolPerks;
    const cm = cam({ x: lerp(-0.5, 0.2, ramp(u, 0, 4.3)), y: 1.28, z: lerp(-0.8, -0.35, ramp(u, 0, 4.3)), yaw: 0.16, pitch: -0.02, f: 1.32, ...handDrift(t, 0.6) });
    Q.classroom(c, cm, t);
    Q.seats(c, cm, t, { r0: 2 });
    place(c, cm, 'kai', { x: 0.0, z: 1.65, shadow: false, reflect: false }, { exp: 'smile', sit: true, yaw: -0.15, blink: blink(u, [1.2, 3.0]) }, { sun: 0.8, shade: 0.12 });
    Q.desk(c, cm, 0.0, 1.20);
  } else if (t < T.bathEnter) {
    const u = t - T.canteenPerks;
    const cm = cam({ x: -0.25, y: 1.16, z: lerp(0.6, 1.0, ramp(u, 0, 3.6)), yaw: 0.38, pitch: 0.04, f: 1.32, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 1.6 });
    castShadowFloor(c, cm, 'kai', { x: 0.5, z: 3.5 }, { armL: { hand: [-120, -450], pose: 'grip' } }, { alpha: 0.48 });
    place(c, cm, 'kai', { x: 0.35, z: 3.5, shadow: false }, { exp: 'smirk', pack: 1, armL: { hand: [-120, -450], pose: 'grip' } }, { sun: 0.85, shade: 0.14 });
  } else {
    const u = t - T.bathEnter;
    const cm = cam({ x: -0.15, y: 1.06, z: lerp(1.0, 1.6, ramp(u, 0, 5.1)), yaw: 0.28, pitch: 0.03, f: 1.28, ...handDrift(t, 0.6) });
    S.corridor(c, cm, { blur: 2.4 });
    const w = walkFront(u * 1.9);
    place(c, cm, 'kai', { x: 0.55, z: 4.2 - u * 0.35 }, { exp: 'neutral', ...w, pack: 1, blink: blink(u, [1.4, 3.6]) }, { sun: 0.5, shade: 0.2 });
  }
  F.motes(c, t, 18);
}

// 22. 168.70-190.50: CHILLING BATHROOM MIRROR CLIFFHANGER (Shadow raises hand & points behind him -> latch clicks!)
function bathroomCliffhanger(c, t) {
  if (t < T.bathKaiPanic) {
    const u = t - T.bathMirror, isPoint = t >= T.bathShadow, pRaise = ramp(t - T.bathShadow, 0.5, 2.8, 'io');
    const dr = handDrift(t, 0.5), zoom = 1 + 0.015 * Math.sin(u * 0.4);
    c.save(); c.translate(W / 2 + dr.sx, H / 2 + dr.sy); c.scale(zoom, zoom); c.translate(-W / 2, -H / 2);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a6cad6'); g.addColorStop(1, '#789eb0');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 4;
    for (let x = 0; x < W; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y < H; y += 100) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // Blue bathroom stall door on back-left wall behind Kai
    c.fillStyle = '#2d5c94'; c.beginPath(); c.roundRect(140, 120, 320, 740, 12); c.fill(); ol(c, 12);
    c.fillStyle = '#477bb8'; c.fillRect(160, 140, 280, 700);
    // Sink counter bottom
    c.fillStyle = '#e5edf2'; c.fillRect(0, H * 0.78, W, H * 0.22); ol(c, 10);
    // Rectangular Mirror on right-center
    c.save(); c.beginPath(); c.roundRect(W * 0.34, H * 0.08, W * 0.46, H * 0.60, 22);
    c.fillStyle = '#cfe8f2'; c.fill(); ol(c, 14); c.clip();
    const mg = c.createLinearGradient(0, H * 0.08, 0, H * 0.68); mg.addColorStop(0, '#72a2c4'); mg.addColorStop(1, '#477396');
    c.fillStyle = mg; c.fillRect(W * 0.34, H * 0.08, W * 0.46, H * 0.60);
    // Real reflection of Kai inside mirror (standing completely still!)
    c.save(); c.translate(W * 0.57, H * 0.85); c.scale(0.74, 0.74);
    C.figure(c, 'kai', { exp: isPoint ? 'scared' : 'neutral', yaw: 0.04, blink: blink(u, [1.5, 5.2, 10.5]) }, 0.74);
    c.restore();
    // CHILLING 5-SECOND SHADOW ON TILE WALL BEHIND REFLECTION slowly raising arm & pointing at stall!
    const shPt = isPoint ? pRaise : 0;
    castShadowWall(c, W * 0.72, H * 0.84, 0.72, 'kai', {
      yaw: lerp(0, -0.95, shPt), bodyYaw: lerp(0, -0.8, shPt),
      armL: { hand: [lerp(-100, -295, shPt), lerp(-240, -560, shPt)], pose: shPt > 0.3 ? 'point' : 'rest', bend: 1, ang: -2.4 }
    }, { alpha: 0.65, blur: 2.5, col: '#130b2e' });
    c.fillStyle = 'rgba(255,255,255,0.20)';
    c.beginPath(); c.moveTo(W * 0.38, H * 0.08); c.lineTo(W * 0.50, H * 0.08); c.lineTo(W * 0.38, H * 0.44); c.closePath(); c.fill();
    c.restore();
    // Real foreground Kai back of head & red hoodie
    c.save(); c.translate(W * 0.28, H * 1.15); c.scale(1.16, 1.16);
    C.figure(c, 'kai', { bodyYaw: Math.PI - 0.22, yaw: Math.PI - 0.22, bob: 2 * Math.sin(t * 1.8) }, 1.16);
    c.restore();
    c.restore();
  } else if (t < T.stallLatch) {
    const u = t - T.bathKaiPanic;
    const cm = cam({ x: 0.0, y: 1.12, z: lerp(1.5, 1.85, ramp(u, 0, 2.3)), yaw: 0.08, pitch: 0.02, f: 1.48, ...handDrift(t, 0.5) });
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#8db4c4'); bg.addColorStop(1, '#5e8499');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.34)'; c.lineWidth = 4;
    for (let x = 0; x < W; x += 130) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y < H; y += 110) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    place(c, cm, 'kai', { x: 0.1, z: 2.8, reflect: false, shadow: false }, { exp: 'scared', mouth: mAt(t, ['kai']), yaw: 0.15, blink: blink(u, [0.5]) }, { tint: '#38588f', amt: 0.22, sun: 0.2 });
  } else {
    // 186.25-190.50: Extreme macro insert of metal bathroom stall latch slowly sliding unlocked!
    const u = t - T.stallLatch, slide = ease.io(clamp((u - 1.2) / 1.4));
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a4d78'); g.addColorStop(1, '#142644');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W * 0.5, H * 0.5); const sc = lerp(1.0, 1.14, clamp(u / 4.2)); c.scale(sc, sc);
    // Steel latch bracket & sliding bolt
    c.fillStyle = '#9aa6c4'; c.beginPath(); c.roundRect(-340, -110, 680, 220, 24); c.fill(); ol(c, 14);
    c.fillStyle = '#4e597a'; c.beginPath(); c.roundRect(-140, -54, 280, 108, 18); c.fill(); ol(c, 10);
    // Moving slide bar
    c.save(); c.translate(lerp(0, -170, slide), 0);
    c.fillStyle = '#f0f4ff'; c.beginPath(); c.roundRect(-190, -34, 380, 68, 16); c.fill(); ol(c, 12);
    c.beginPath(); c.arc(140, 0, 38, 0, 7); c.fillStyle = '#cfd8f0'; c.fill(); ol(c, 10);
    c.restore();
    if (slide > 0.92) Q.text(c, 'UNLOCKED', 0, 175, 44, '#ff5970', { w: 900, f: 'DejaVu Sans', st: 8, sc: INK });
    c.restore();
  }
  F.motes(c, t, 14, '180,230,255', 0.4);
}

const SHOTS = [
  [T.bed1, bed1],
  [T.bedCount, bedCount, { bloom: 0.12 }],
  [T.bedCrash, bedCrash],
  [T.bedStand, bedStand],
  [T.kitWide, kitWide],
  [T.kitMom, kitMom],
  [T.kitKai, kitKai],
  [T.kitShadow, kitShadow],
  [T.kitBump, kitBumpCatch],
  [T.kitCheer, kitCheer],
  [T.hallWalk, hallWalk],
  [T.hallDodged, hallDodged],
  [T.lockerSwing, lockerSwing],
  [T.miloAsk, miloAsk],
  [T.ruleWalk, rulesMontage],
  [T.rexEnter, rexConfront],
  [T.rexTaunt, dialogueSequence],
  [T.kaiLookDown, shadowDodgeSetup],
  [T.rexPunch, punchAndCrowd],
  [T.rewindFx, originFlashback, { bloom: 0.14 }],
  [T.schoolPerks, cheatMontage],
  [T.bathMirror, bathroomCliffhanger, { tone: 'rgba(60,90,140,.24)', bloom: 0.08 }]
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

module.exports = { DUR, T, SHOTS, draw };
