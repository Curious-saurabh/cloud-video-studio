// Part 5: Auditorium 4-Shadow Finale -> Lights Restored -> Monday Corridor & 4th-Wall Shadow Subscribe Sprint (197.5s)
const SH = require('../shared');
const { W, H, INK, TAU, clamp, lerp, ease, ramp, kf, kick, noise, hash, layer, poly, seg, vgrad, rgba,
  C, S, F, Q, place, blend, blink, walkFront, walkSide, UNIT, ol, cam, handDrift,
  mouthAt, castShadowFloor, castShadowWall, hudPill, goggleBeam } = SH;

const ENV = require('./env.json').env;
const TM = require('./timings.json').lines;
const DUR = 197.5;
const mAt = (t, spkList) => {
  for (const l of TM) if (t >= l.start && t <= l.end && (!spkList || spkList.includes(l.speaker))) return mouthAt(ENV, t, true);
  return 0;
};

const T = {
  darkAud: 0.00,
  kaiStride: 8.20,
  vanceMock: 13.90,
  netLaunch: 29.00,
  lightItUp: 33.55,
  fourBeams: 36.30,
  fourActions: 62.15,
  vanceMiss: 76.50,
  kaiSlide: 83.90,
  crushCore: 97.25,
  cheersCrowd: 106.55,
  mondayHall: 125.00,
  rexHumble: 135.85,
  kaiPhilosophy: 155.45,
  shadowSteals: 175.40,
  chaseHall: 189.55
};

function audStage(c, t, litLevel = 0) {
  const sky = c.createLinearGradient(0, 0, 0, H * 0.72);
  sky.addColorStop(0, litLevel > 0.5 ? '#583068' : '#120b28');
  sky.addColorStop(1, litLevel > 0.5 ? '#8a4878' : '#1f163c');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // Red velvet curtains left & right + stage floor
  c.fillStyle = litLevel > 0.5 ? '#a8263c' : '#3a1122';
  c.fillRect(0, 0, 220, H * 0.72); c.fillRect(W - 220, 0, 220, H * 0.72); ol(c, 8);
  const fg = c.createLinearGradient(0, H * 0.70, 0, H);
  fg.addColorStop(0, litLevel > 0.5 ? '#cf925c' : '#35263d'); fg.addColorStop(1, litLevel > 0.5 ? '#96603c' : '#1c1428');
  c.fillStyle = fg; c.fillRect(0, H * 0.70, W, H * 0.30); ol(c, 6);
  // Crowd silhouettes / cheering students in lower foreground
  for (let i = 0; i < 14; i++) {
    Q.mini(c, 160 + i * 124, H * 0.94, 42, i, { back: true, arms: litLevel > 0.5 ? Math.abs(Math.sin(t * 7 + i)) : 0 });
  }
}

// 1. 0.00-36.30: Dark auditorium showdown -> Kai walks down stage -> Net launcher!
function darkAuditorium(c, t) {
  const cm = cam({ x: 0, y: 1.06, z: lerp(0.5, 1.35, ramp(t, 0, 36.0)), yaw: 0.08, pitch: 0.03, f: 1.24, ...handDrift(t, 0.7) });
  audStage(c, t, 0);
  // Humming violet sphere jammer center stage
  c.save(); c.translate(W * 0.52, H * 0.58);
  const pulse = 36 + 10 * Math.sin(t * 16);
  const vg = c.createRadialGradient(0, 0, 5, 0, 0, 360);
  vg.addColorStop(0, 'rgba(195,95,255,0.68)'); vg.addColorStop(1, 'rgba(195,95,255,0)');
  c.globalCompositeOperation = 'screen'; c.fillStyle = vg; c.beginPath(); c.arc(0, 0, 360, 0, 7); c.fill();
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#c45cff'; c.beginPath(); c.arc(0, 0, pulse, 0, 7); c.fill(); ol(c, 6);
  c.restore();

  const walk = t >= T.kaiStride && t < T.vanceMock;
  const w = walkFront(t * 1.9);
  c.save(); c.translate(W * 0.30, H * 0.76); c.scale(0.68, 0.68);
  C.figure(c, 'kai', {
    exp: t >= T.lightItUp ? 'angry' : 'smirk', mouth: mAt(t, ['kai']), gogglesDown: 1,
    ...(walk ? w : {}), armR: t >= T.lightItUp ? { hand: [165, -620], pose: 'point' } : { hand: [110, -280] },
    blink: blink(t, [6.0, 18.0, 30.0])
  }, 0.68);
  c.restore();
  c.save(); c.translate(W * 0.70, H * 0.75); c.scale(0.72, 0.72);
  C.figure(c, 'dr', {
    exp: 'sly', mouth: mAt(t, ['dr']), yaw: -0.45,
    armL: t >= T.netLaunch ? { hand: [-190, -480], pose: 'grip' } : { hand: [-110, -340], pose: 'open' },
    blink: blink(t, [10.0, 24.0])
  }, 0.72);
  c.restore();
}

// 2. 36.30-106.55: FOUR SPOTLIGHTS -> 4 TOWERING DECOY SHADOWS -> SLIDE & CRUSH JAMMER!!
function fourSpotlights(c, t) {
  const isAction = t >= T.fourActions, isSlide = t >= T.kaiSlide, isCrush = t >= T.crushCore;
  const fl = isCrush ? Math.max(0, 1 - (t - T.crushCore) / 0.9) : 0;
  const shk = isCrush ? kick(t, T.crushCore, 1, 16, 7) : 0;
  const dr = handDrift(t, 0.8);
  c.save(); c.translate(dr.sx + shk * 22, dr.sy + shk * 24);
  audStage(c, t, isCrush ? 1.0 : 0.65);

  // FOUR MASSIVE STAGE SPOTLIGHT BEAMS crossing onto stage!
  if (!isCrush) {
    goggleBeam(c, 160, 0, 0.65, 1600, 0.16, 0.42);
    goggleBeam(c, 640, 0, 1.25, 1600, 0.14, 0.42);
    goggleBeam(c, 1280, 0, 1.88, 1600, 0.14, 0.42);
    goggleBeam(c, 1760, 0, 2.48, 1600, 0.16, 0.42);
  }

  // FOUR DISTINCT FUTURE SHADOWS ON BACK WALL / SPEAKERS acting independently!!
  if (!isCrush) {
    const a = isAction ? Math.sin((t - T.fourActions) * 4.5) : 0.5;
    castShadowWall(c, 340, 680, 0.58, 'kai', { lean: -0.3, ...(walkSide((t * 200), -1, 200)) }, { alpha: 0.60, col: '#12082b', blur: 2 });
    castShadowWall(c, 680, 560 - 70 * Math.abs(a), 0.54, 'kai', { armL: { hand: [-140, -640], pose: 'open' }, armR: { hand: [140, -640], pose: 'open' } }, { alpha: 0.58, col: '#12082b', blur: 2 });
    castShadowWall(c, 1220, 540 - 90 * Math.max(0, a), 0.54, 'kai', { lean: 0.25, armR: { hand: [160, -560] } }, { alpha: 0.58, col: '#12082b', blur: 2 });
    castShadowWall(c, 1560, 720, 0.58, 'kai', { bob: 170, lean: 0.45 }, { alpha: 0.62, col: '#12082b', blur: 2 });
    hudPill(c, W * 0.82, H * 0.16, 'SCANNER LOCK', '4 FUTURES!!', '#ff4f6a', '#2c0d30', 0.88);
  }

  // Real Kai sliding -> crushing violet cylinder!
  const kX = isSlide ? lerp(W * 0.28, W * 0.56, ramp(t, T.kaiSlide, T.crushCore, 'io')) : W * 0.30;
  const kY = isSlide && !isCrush ? H * 0.80 : H * 0.76;
  c.save(); c.translate(kX, kY); c.scale(0.70, 0.70);
  C.figure(c, 'kai', {
    exp: isCrush ? 'smile' : 'smirk', mouth: mAt(t, ['kai']), gogglesDown: 1,
    lean: isSlide && !isCrush ? 0.38 : 0, bob: isSlide && !isCrush ? 90 : 0,
    legR: isCrush ? { foot: [95, -60] } : undefined,
    blink: blink(t, [42.0, 58.0, 75.0, 92.0])
  }, 0.70);
  c.restore();

  if (!isCrush) {
    c.save(); c.translate(W * 0.72, H * 0.75); c.scale(0.72, 0.72);
    C.figure(c, 'dr', {
      exp: 'shock', mouth: mAt(t, ['dr']), yaw: t >= T.vanceMiss ? Math.sin(t * 6) * 0.6 : -0.35,
      armL: { hand: [-160, -490], pose: 'grip' }, blink: blink(t, [48.0, 68.0, 88.0])
    }, 0.72);
    c.restore();
  }
  if (fl > 0) { c.fillStyle = `rgba(255,244,170,${fl * 0.65})`; c.fillRect(0, 0, W, H); }
  c.restore();
}

// 3. 106.55-125.00: Cheering auditorium, Vance cuffed, Rex & Milo stunned!
function auditoriumVictory(c, t) {
  const u = t - T.cheersCrowd;
  const dr = handDrift(t, 0.6);
  c.save(); c.translate(dr.sx, dr.sy);
  audStage(c, t, 1.0);
  c.save(); c.translate(W * 0.25, H * 0.75); c.scale(0.68, 0.68);
  C.figure(c, 'dr', { exp: 'sad', yaw: 0.3, armL: { hand: [-30, -250] }, armR: { hand: [30, -250] } }, 0.68);
  c.restore();
  c.save(); c.translate(W * 0.45, H * 0.75); c.scale(0.70, 0.70);
  C.figure(c, 'kai', { exp: 'smile', gogglesDown: 0, armR: { hand: [120, -610], pose: 'open' }, blink: blink(u, [3.0, 11.0]) }, 0.70);
  c.restore();
  c.save(); c.translate(W * 0.62, H * 0.75); c.scale(0.68, 0.68);
  C.figure(c, 'milo', { exp: 'shock', mouth: mAt(t, ['milo']), yaw: -0.35, bob: 8 * Math.abs(Math.sin(t * 7)) }, 0.68);
  c.restore();
  c.save(); c.translate(W * 0.76, H * 0.75); c.scale(0.68, 0.68);
  C.figure(c, 'rex', { exp: 'worried', mouth: mAt(t, ['rex']), yaw: -0.45 }, 0.68);
  c.restore();
  c.save(); c.translate(W * 0.88, H * 0.75); c.scale(0.66, 0.66);
  C.figure(c, 'claire', { exp: 'smile', mouth: mAt(t, ['claire']), yaw: -0.5 }, 0.66);
  c.restore();
  c.restore();
  F.motes(c, t, 26, '255,240,180', 0.7);
}

// 4. 125.00-197.50: Monday sunlit corridor -> Humble Rex -> 4TH-WALL SHADOW STEALS SUBSCRIBE BUTTON!
function corridorEpilogue(c, t) {
  const isClose = t >= T.kaiPhilosophy && t < T.shadowSteals;
  const isSub = t >= T.shadowSteals;
  const isChase = t >= T.chaseHall;
  const cm = isClose
    ? cam({ x: -0.1, y: 1.06, z: lerp(1.5, 1.95, ramp(t, T.kaiPhilosophy, T.shadowSteals)), yaw: 0.14, pitch: 0.02, f: 1.46, ...handDrift(t, 0.6) })
    : cam({ x: -0.35, y: 1.04, z: lerp(0.4, 1.0, ramp(t, T.mondayHall, T.kaiPhilosophy)), yaw: 0.36, pitch: 0.04, f: 1.24, ...handDrift(t, 0.65) });
  S.corridor(c, cm, { farR: 350, blur: isClose ? 5.5 : 0 });

  if (!isClose && !isSub) {
    const u = t - T.mondayHall, kz = 4.0 - u * 0.16, w = walkFront(u * 1.7);
    castShadowFloor(c, cm, 'kai', { x: 0.45, z: kz - 0.35 }, w, { alpha: 0.46 });
    place(c, cm, 'kai', { x: 0.25, z: kz, shadow: false }, { exp: 'smile', mouth: mAt(t, ['kai']), ...w, pack: 1, blink: blink(u, [3.0, 12.0, 24.0]) }, { sun: 0.85, shade: 0.14 });
    place(c, cm, 'rex', { x: 1.35, z: lerp(1.5, 5.2, clamp((t - T.rexHumble) / 14.0)) }, {
      exp: 'soft', mouth: mAt(t, ['rex']), yaw: -0.45, armR: { hand: [40, -330] }, blink: blink(u, [8.0, 19.0])
    }, { sun: 0.75, shade: 0.16 });
    place(c, cm, 'milo', { x: -0.95, z: kz + 0.35 }, { exp: 'smile', ...w, yaw: 0.35 }, { sun: 0.7, shade: 0.16 });
    place(c, cm, 'claire', { x: -1.45, z: kz + 0.65 }, { exp: 'smile', ...w, yaw: 0.45 }, { sun: 0.7, shade: 0.16 });
  } else if (isClose) {
    place(c, cm, 'kai', { x: 0.1, z: 3.1, shadow: false }, {
      exp: 'smile', mouth: mAt(t, ['kai']), gogglesDown: 0, yaw: -0.1, pack: 1, blink: blink(t, [158.0, 166.0])
    }, { sun: 0.9, shade: 0.14 });
  } else {
    // 175.40-197.50: 4TH-WALL SHADOW STEALS SUBSCRIBE BUTTON AND SPRINTS DOWN HALLWAY!
    const u = t - T.shadowSteals;
    const grabT = 5.5, runT = 8.2;
    const shSprint = u >= runT ? ramp(u, runT, 22.0, 'lin') : 0;
    const sw = walkFront(u * 4.5, 1.2);
    // Standing/chasing Kai
    const kx = isChase ? lerp(-0.2, 0.25, ramp(t, T.chaseHall, DUR)) : -0.2;
    const kz = isChase ? lerp(2.8, 5.2, ramp(t, T.chaseHall, DUR)) : 2.8;
    place(c, cm, 'kai', { x: kx, z: kz, shadow: false }, {
      exp: isChase ? 'shock' : 'worried', mouth: mAt(t, ['kai']),
      ...(isChase ? walkFront((t - T.chaseHall) * 3.5) : {}),
      armR: isChase ? { hand: [140, -520], pose: 'point' } : { hand: [90, -240] },
      blink: blink(u, [3.0, 11.0, 17.0])
    }, { sun: 0.85, shade: 0.14 });

    // Rogue shadow grabbing red SUBSCRIBE card & sprinting down hallway!!
    const shZ = lerp(2.9, 10.5, shSprint);
    const shP = cm.pt([0.45, 0, shZ]);
    const shS = cm.F / Math.max(1, shZ) * 0.0014;
    castShadowWall(c, shP[0], shP[1], clamp(shS, 0.25, 0.95), 'kai', {
      ...(u >= runT ? sw : {}),
      armL: u >= grabT && u < runT ? { hand: [180, -490], pose: 'grip' } : { hand: [-120, -340] },
      armR: u >= grabT ? { hand: [190, -490], pose: 'grip' } : { hand: [110, -240] }
    }, { alpha: 0.65, col: '#130b2e', blur: 1.5 });

    // Red SUBSCRIBE pill held / dragged by shadow!
    const bx = u < grabT ? W - 260 : lerp(W - 260, shP[0] + 40, ease.io(clamp((u - grabT) / 1.4)));
    const by = u < grabT ? H - 140 : lerp(H - 140, shP[1] - 260 * clamp(shS, 0.35, 0.95), ease.io(clamp((u - grabT) / 1.4)));
    const clickCnt = u >= grabT ? Math.min(5, 1 + Math.floor((u - grabT) * 2.2)) : 0;
    const bPop = clickCnt > 0 && u < runT ? 1 + 0.08 * Math.sin(u * 26) : (u >= runT ? 0.65 : 1);
    c.save(); c.translate(bx, by); c.scale(bPop, bPop);
    c.beginPath(); c.roundRect(-190, -52, 380, 104, 52);
    c.fillStyle = clickCnt > 0 ? '#3b4270' : '#e6243a'; c.fill(); ol(c, 8);
    Q.text(c, clickCnt > 0 ? `SUBSCRIBED x${clickCnt}!` : 'SUBSCRIBE', 0, 2, 32, '#ffffff', { w: 900, f: 'DejaVu Sans', st: 4, sc: INK });
    c.restore();
  }
  F.motes(c, t, 22);
}

const SHOTS = [
  [T.darkAud, darkAuditorium, { tone: 'rgba(40,25,100,.26)', bloom: 0.14 }],
  [T.fourBeams, fourSpotlights, { bloom: 0.16 }],
  [T.cheersCrowd, auditoriumVictory, { bloom: 0.12 }],
  [T.mondayHall, corridorEpilogue]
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
