// Part 2: Janitor Reveal -> Classroom Free-Will Test -> Chemistry Save -> Dodgeball -> Cafeteria Rescue & Black Van Cliffhanger (272.5s)
const SH = require('../shared');
const { W, H, INK, TAU, clamp, lerp, ease, ramp, kf, kick, noise, hash, layer, poly, seg, vgrad, rgba,
  C, S, F, Q, place, blend, blink, walkFront, walkSide, UNIT, ol, cam, handDrift,
  mouthAt, castShadowFloor, castShadowWall, hudPill } = SH;

const ENV = require('./env.json').env;
const TM = require('./timings.json').lines;
const DUR = 272.5;
const mAt = (t, spkList) => {
  for (const l of TM) if (t >= l.start && t <= l.end && (!spkList || spkList.includes(l.speaker))) return mouthAt(ENV, t, true);
  return 0;
};

const T = {
  stallOpen: 0.00,
  janitorLaugh: 10.80,
  hallWalkOut: 17.10,
  miloViral: 27.50,
  tieShoe: 37.05,
  kaiWonder: 43.45,
  labTestEnter: 48.65,
  testPrecision: 54.00,
  testWave: 72.60,
  pinWrist: 81.10,
  mosquitoBuzz: 91.40,
  jawDrop: 103.20,
  chemLab: 108.55,
  chemCrash: 124.95,
  chemStare: 137.35,
  vanceSus: 143.95,
  vanceNote: 155.00,
  gymRumors: 161.75,
  rexChallenge: 173.40,
  dodgeMatrix: 185.00,
  catchBall: 196.00,
  miloCheer: 199.20,
  smileFreeze: 202.50,
  shadowSprint: 211.75,
  smokeFire: 221.10,
  rescueOut: 231.90,
  claireHero: 238.90,
  curbCliff: 243.65,
  shadowVan: 255.75
};

function drawTiles(c) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fc4d0'); g.addColorStop(1, '#6f96a8');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.36)'; c.lineWidth = 4;
  for (let x = 0; x < W; x += 130) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 110) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
}

// 1. 0.00-17.10: Bathroom stall door bursts open -> janitor with plunger!
function bathJanitor(c, t) {
  const u = t - T.stallOpen, sw = ease.out(clamp((u - 0.5) / 1.1));
  const dr = handDrift(t, 0.7);
  c.save(); c.translate(dr.sx, dr.sy);
  drawTiles(c);
  // Stall frame & opening blue door
  c.fillStyle = '#1b385c'; c.fillRect(260, 120, 420, 760);
  c.save(); c.translate(260, 120); c.scale(lerp(1, 0.14, sw), 1);
  c.fillStyle = '#386ea8'; c.beginPath(); c.roundRect(0, 0, 420, 760, 10); c.fill(); ol(c, 12);
  c.restore();
  // Janitor ("uncle") inside holding plunger
  if (sw > 0.25) {
    c.save(); c.translate(490, 930); c.scale(0.86, 0.86);
    C.figure(c, 'uncle', {
      exp: t >= T.janitorLaugh ? 'shock' : 'worried', mouth: mAt(t, ['milo']),
      yaw: 0.25, blink: blink(u, [3.2, 8.5, 13.0]),
      armR: { hand: [120, -450], pose: 'grip' }
    }, 0.86);
    // Red rubber plunger prop
    c.strokeStyle = INK; c.lineWidth = 18; c.beginPath(); c.moveTo(120, -680); c.lineTo(120, -260); c.stroke();
    c.strokeStyle = '#c88e4c'; c.lineWidth = 10; c.stroke();
    c.fillStyle = '#d9384a'; c.beginPath(); c.arc(120, -700, 46, Math.PI, 0); c.fill(); ol(c, 8);
    c.restore();
  }
  // Kai foreground defensive boxing stance -> embarrassed smile
  const sc = lerp(1.0, 1.08, ramp(u, 10.5, 16.5));
  c.save(); c.translate(W * 0.72, H * 1.08); c.scale(sc, sc);
  C.figure(c, 'kai', {
    exp: t >= T.janitorLaugh ? 'smile' : 'shock', mouth: mAt(t, ['kai']),
    yaw: -0.45, bodyYaw: -0.35, blink: blink(u, [2.2, 7.0, 12.2]),
    armL: t < T.janitorLaugh ? { hand: [-150, -520], pose: 'fist' } : { hand: [-95, -270], pose: 'open' },
    armR: t < T.janitorLaugh ? { hand: [-40, -540], pose: 'fist' } : { hand: [95, -260], pose: 'rest' }
  }, sc);
  c.restore();
  c.restore();
  F.motes(c, t, 14, '180,230,255', 0.4);
}

// 2. 17.10-48.65: Corridor walk -> shadow drops to one knee -> Milo viral phone -> Kai ties crimson shoelace
function hallwayViral(c, t) {
  const cm = cam({ x: -0.42, y: 0.98, z: lerp(0.5, 1.3, ramp(t, T.hallWalkOut, T.labTestEnter)), yaw: 0.44, pitch: 0.05, f: 1.24, ...handDrift(t, 0.7) });
  S.corridor(c, cm, { farR: 340 });
  const isKneel = t >= T.tieShoe && t < T.kaiWonder, shKneel = t >= T.miloViral - 5.2 && t < T.tieShoe;
  const k = isKneel ? ramp(t, T.tieShoe, T.tieShoe + 1.4, 'io') * (1 - ramp(t, T.kaiWonder - 1.0, T.kaiWonder, 'io')) : 0;
  const kz = lerp(4.2, 3.3, ramp(t, T.hallWalkOut, T.miloViral));
  castShadowFloor(c, cm, 'kai', { x: 0.85, z: kz }, { bob: shKneel ? 140 : 0, lean: shKneel ? 0.25 : 0 }, { alpha: 0.48 });
  place(c, cm, 'kai', { x: 0.6, z: kz, shadow: false }, {
    exp: t >= T.kaiWonder ? 'worried' : 'smile', mouth: mAt(t, ['kai']),
    yaw: t >= T.miloViral && t < T.tieShoe ? 0.65 : -0.1,
    bob: 140 * k + 2 * Math.sin(t * 2), lean: 0.22 * k, pack: 1,
    blink: blink(t, [19.5, 29.0, 39.0, 45.0])
  }, { sun: 0.85, shade: 0.14 });
  if (t >= T.miloViral) {
    const mx = lerp(1.9, 1.18, ramp(t, T.miloViral, T.miloViral + 1.2, 'io'));
    const phone = (cc, ink, w) => {
      if (w !== 'top') return;
      cc.save(); cc.translate(-120, -490); cc.rotate(-0.2);
      cc.fillStyle = '#25294c'; cc.beginPath(); cc.roundRect(-34, -60, 68, 120, 12); cc.fill(); ol(cc, ink * 0.7);
      cc.fillStyle = '#5ee6ff'; cc.beginPath(); cc.roundRect(-26, -48, 52, 92, 6); cc.fill();
      Q.text(cc, '40K', 0, -4, 24, '#e0364a', { w: 900, f: 'DejaVu Sans' });
      cc.restore();
    };
    place(c, cm, 'milo', { x: mx, z: kz + 0.18 }, {
      exp: 'shock', mouth: mAt(t, ['milo']), yaw: -0.75, bodyYaw: -0.65,
      armL: { hand: [-120, -490], pose: 'grip', bend: 1 }, prop: phone, blink: blink(t, [31.5, 42.0])
    }, { sun: 0.75, shade: 0.16 });
  }
  F.motes(c, t, 20);
}

// 3. 48.65-108.55: Classroom free-will test + digital stopwatch + mosquito nose swat!
function classroomTest(c, t) {
  const u = t - T.labTestEnter;
  const cm = cam({ x: lerp(-0.6, 0.25, ramp(u, 0, 59.0)), y: 1.26, z: lerp(-0.6, 0.35, ramp(u, 0, 59.0)), yaw: 0.18, pitch: -0.02, f: 1.28, ...handDrift(t, 0.6) });
  Q.classroom(c, cm, t);
  // Wall shadow on chalkboard behind Kai!
  let shArm = { hand: [95, -240], pose: 'rest' };
  if (t >= T.testPrecision && t < T.testWave) shArm = { hand: [-140, -680], pose: 'open' };
  if (t >= T.testWave && t < T.pinWrist) shArm = { hand: [165 + 45 * Math.sin(t * 14), -640], pose: 'open' };
  if (t >= T.pinWrist && t < T.mosquitoBuzz) shArm = { hand: [165 + 55 * Math.sin(t * 18), -650], pose: 'open' };
  castShadowWall(c, 980, 740, 0.72, 'kai', {
    armL: t >= T.testPrecision && t < T.testWave ? shArm : { hand: [-95, -240] },
    armR: t >= T.testWave ? shArm : { hand: [95, -240] }
  }, { alpha: 0.56, blur: 2.2 });

  // Kai acting vs fighting future!
  let kaiExp = 'neutral', armL = { hand: [-95, -240], pose: 'rest' }, armR = { hand: [95, -240], pose: 'rest' };
  if (t >= T.testPrecision + 5.0 && t < T.testWave) armL = { hand: [-140, -680], pose: 'open' };
  if (t >= T.pinWrist && t < T.mosquitoBuzz) {
    kaiExp = 'smirk';
    armL = { hand: [35, -310], pose: 'grip', bend: 1 };
    armR = { hand: [35, -310], pose: 'grip', bend: -1 };
  } else if (t >= T.mosquitoBuzz && t < T.jawDrop) {
    kaiExp = 'shock';
    armR = { hand: [60 + 55 * Math.sin(t * 22), -650], pose: 'open' };
  } else if (t >= T.jawDrop) {
    kaiExp = 'shock';
  }
  place(c, cm, 'kai', { x: 0.1, z: 2.8 }, {
    exp: kaiExp, mouth: mAt(t, ['kai']), yaw: 0.1, armL, armR, blink: blink(u, [5.0, 18.0, 32.0, 48.0])
  }, { sun: 0.85, shade: 0.14 });

  // Flying mosquito prop during 91.4-97.5s!
  if (t >= T.mosquitoBuzz && t < T.mosquitoBuzz + 5.5) {
    const mu = t - T.mosquitoBuzz, mx = W * 0.52 + Math.sin(t * 19) * 38, my = H * 0.34 + Math.cos(t * 23) * 24;
    c.save(); c.translate(mx, my); c.fillStyle = '#24055c'; c.beginPath(); c.ellipse(0, 0, 12, 7, 0.3, 0, 7); c.fill();
    c.fillStyle = 'rgba(220,245,255,0.8)';
    c.beginPath(); c.ellipse(-8, -10, 16, 7, -0.5 + 0.5 * Math.sin(t * 50), 0, 7); c.fill();
    c.beginPath(); c.ellipse(8, -10, 16, 7, 0.5 - 0.5 * Math.sin(t * 50), 0, 7); c.fill();
    c.restore();
  }
  if (t >= T.testPrecision && t < T.testWave) hudPill(c, W * 0.80, H * 0.16, 'STOPWATCH', '5.00 s', '#59e3ff', '#151946', 0.9);
  F.motes(c, t, 18);
}

// 4. 108.55-161.75: Chemistry lab save -> green acid beakers caught mid-air -> Vance scribbles note
function chemLabScene(c, t) {
  const u = t - T.chemLab, crash = t >= T.chemCrash, catchDone = t >= T.chemCrash + 5.2;
  const cm = cam({ x: lerp(-0.5, 0.35, ramp(u, 0, 52.0)), y: 1.28, z: lerp(-0.3, 0.5, ramp(u, 0, 52.0)), yaw: 0.28, pitch: 0.02, f: 1.28, ...handDrift(t, 0.7) });
  Q.classroom(c, cm, t);
  // Metal lab cart at x=-0.8, z=3.2 with glowing green acid beakers!
  const tilt = crash && !catchDone ? clamp((t - T.chemCrash) / 1.5) * 0.35 : 0;
  Q.box(c, cm, -1.25, -0.35, 0.0, 0.78, 2.85, 3.55, '#8a94ad', '#5e6680', '#484f68');
  for (let i = 0; i < 3; i++) {
    const fly = crash ? ramp(t, T.chemCrash + 1.2, T.chemCrash + 5.2, 'io') : 0;
    const bx = lerp(-1.05 + i * 0.26, 0.25 + (i - 1) * 0.22, fly);
    const by = crash && !catchDone ? 0.80 + Math.sin(fly * Math.PI) * 0.75 : 0.80;
    const p = cm.pt([bx, by, 3.15]), s = cm.F / p[2] * 0.14;
    c.save(); c.translate(p[0], p[1]); c.rotate(tilt);
    c.fillStyle = '#48ff78'; c.beginPath(); c.roundRect(-s * 0.45, -s * 1.1, s * 0.9, s * 1.1, 4); c.fill(); ol(c, 3.5);
    c.restore();
  }
  place(c, cm, 'dr', { x: -1.1, z: 3.7 }, {
    exp: t >= T.vanceSus ? 'sly' : crash ? 'shock' : 'neutral',
    mouth: mAt(t, ['dr']), yaw: 0.45, pitch: t >= T.vanceSus ? -0.1 : 0,
    armR: t >= T.vanceNote ? { hand: [80, -390], pose: 'grip' } : { hand: [120, -320] },
    blink: blink(u, [5.0, 19.0, 34.0, 46.0])
  }, { sun: 0.7, shade: 0.18 });
  place(c, cm, 'claire', { x: -1.85, z: 4.1 }, { exp: 'shock', mouth: mAt(t, ['claire']), yaw: 0.55 }, { sun: 0.5, shade: 0.18 });
  const kaiJump = crash ? ramp(t, T.chemCrash + 1.0, T.chemCrash + 4.5, 'io') : 0;
  place(c, cm, 'kai', { x: lerp(1.1, 0.35, kaiJump), z: 3.2 }, {
    exp: catchDone ? 'smile' : crash ? 'shock' : 'neutral', mouth: mAt(t, ['kai']),
    yaw: -0.5, lean: -0.2 * Math.sin(kaiJump * Math.PI),
    armL: { hand: [-110, catchDone ? -440 : -240], pose: 'open' },
    armR: { hand: [110, catchDone ? -440 : -240], pose: 'open' },
    blink: blink(u, [10.0, 26.0, 41.0])
  }, { sun: 0.85, shade: 0.14 });
  F.motes(c, t, 20);
}

// 5. 161.75-211.75: Gym hardwood floor 4-on-1 Dodgeball Matrix catch!
function dodgeballGym(c, t) {
  const u = t - T.gymRumors;
  const cm = cam({ x: lerp(-0.55, 0.35, ramp(u, 0, 49.0)), y: 1.08, z: lerp(-0.4, 0.4, ramp(u, 0, 49.0)), yaw: 0.32, pitch: 0.05, f: 1.24, ...handDrift(t, 0.8) });
  // Gym hardwood floor & bleachers background
  c.fillStyle = '#e8cba0'; c.fillRect(0, 0, W, H);
  poly(c, cm, [[-5, 0, -2], [-5, 0, 11], [5, 0, 11], [5, 0, -2]], q => vgrad(c, q, '#e3b278', '#b87f4d'));
  for (let x = -4.5; x <= 4.5; x += 0.65) seg(c, cm, [x, 0, -2], [x, 0, 11], 'rgba(130,60,30,0.28)', 0.014, 0.5);
  poly(c, cm, [[-5, 0, 8], [-5, 3.6, 8], [5, 3.6, 8], [5, 0, 8]], q => vgrad(c, q, '#7e9bc0', '#58759c'));
  // Bleacher tiers
  for (let b = 0; b < 4; b++) poly(c, cm, [[-4.8, 0.35 * b, 7.2 + b * 0.2], [-4.8, 0.35 * (b + 1), 7.2 + b * 0.2], [4.8, 0.35 * (b + 1), 7.2 + b * 0.2], [4.8, 0.35 * b, 7.2 + b * 0.2]], b % 2 ? '#c05e58' : '#a0423e', INK, 2);

  const isThrow = t >= T.dodgeMatrix, isCaught = t >= T.catchBall;
  const weave = isThrow && !isCaught ? Math.sin((t - T.dodgeMatrix) * 3.8) : 0;
  // Shadow weaving 5s ahead on hardwood floor!
  castShadowFloor(c, cm, 'kai', { x: 0.25 + weave * 0.55, z: 3.1 }, {
    lean: weave * 0.25, bob: isThrow ? 60 * Math.abs(Math.cos(t * 4)) : 0
  }, { alpha: 0.48 });
  place(c, cm, 'kai', { x: 0.1 + weave * 0.45, z: 3.1, shadow: false }, {
    exp: isCaught ? 'smirk' : isThrow ? 'shock' : 'neutral', mouth: mAt(t, ['kai']),
    lean: weave * 0.22, bob: isThrow && !isCaught ? 55 * Math.abs(Math.cos(t * 4)) : 0,
    armR: isCaught ? { hand: [165, -490], pose: 'grip' } : { hand: [110, -280], pose: 'open' },
    blink: blink(u, [6.0, 18.0, 32.0])
  }, { sun: 0.85, shade: 0.14 });
  place(c, cm, 'rex', { x: 1.4, z: 5.5 }, { exp: isCaught ? 'shock' : 'angry', mouth: mAt(t, ['rex']), yaw: -0.35, armR: { hand: [145, -520], pose: 'open' } }, { sun: 0.7, shade: 0.18 });
  place(c, cm, 'milo', { x: -1.5, z: 4.8 }, { exp: 'shock', mouth: mAt(t, ['milo']), yaw: 0.55, bob: t >= T.miloCheer ? 12 * Math.abs(Math.sin(t * 8)) : 0 }, { sun: 0.7, shade: 0.16 });

  // Red rubber dodgeballs flying past!
  if (isThrow) {
    for (let i = 0; i < 4; i++) {
      const bu = (t - T.dodgeMatrix - i * 2.1);
      if (bu < 0 || (i < 3 && bu > 1.4)) continue;
      const bz = i === 3 && isCaught ? 3.05 : lerp(5.4, 0.4, clamp(bu / 1.3));
      const bx = i === 3 && isCaught ? 0.35 + weave * 0.45 : lerp(1.2 - i * 0.7, (i - 1.5) * 0.6, clamp(bu / 1.3));
      const by = i === 1 ? 1.45 : 0.85;
      const bp = cm.pt([bx, by, bz]), r = cm.F / bp[2] * 0.14;
      c.save(); c.beginPath(); c.arc(bp[0], bp[1], r, 0, 7); c.fillStyle = '#e0364a'; c.fill(); ol(c, 4); c.restore();
    }
  }
  F.motes(c, t, 20);
}

// 6. 211.75-272.50: Shadow sprints for cafeteria -> smoke & alarm -> rescue -> black van cliffhanger!
function alarmAndCliff(c, t) {
  const isAlley = t >= T.curbCliff;
  const cm = cam({ x: -0.35, y: 1.06, z: lerp(0.6, 1.4, ramp(t, T.shadowSprint, DUR)), yaw: 0.42, pitch: 0.04, f: 1.24, ...handDrift(t, 0.7) });
  if (!isAlley) {
    S.corridor(c, cm, { farR: 340 });
    const shRun = t >= T.shadowSprint && t < T.rescueOut;
    const shZ = shRun ? lerp(3.4, 9.5, clamp((t - T.shadowSprint) / 4.5)) : 3.4;
    const pw = walkFront((t - T.shadowSprint) * 4.5, 1.25);
    castShadowFloor(c, cm, 'kai', { x: 0.4, z: shZ }, shRun ? pw : {}, { alpha: 0.52 });
    place(c, cm, 'kai', { x: 0.25, z: t >= T.rescueOut ? 4.4 : 3.4, shadow: false }, {
      exp: 'shock', mouth: mAt(t, ['kai']), pack: 1, blink: blink(t, [215.0, 227.0, 236.0])
    }, { sun: 0.7, shade: 0.16 });
    place(c, cm, 'claire', { x: -1.1, z: 3.6 }, { exp: 'shock', mouth: mAt(t, ['claire']), yaw: 0.6 }, { sun: 0.6, shade: 0.16 });
    // Gray cafeteria smoke + red fire alarm strobe overlay
    if (t >= T.smokeFire) {
      const a = 0.22 + 0.16 * Math.sin(t * 9);
      c.fillStyle = `rgba(180,190,210,0.34)`; c.fillRect(0, 0, W, H);
      c.fillStyle = `rgba(255,40,60,${a})`; c.fillRect(0, 0, W, H);
    }
  } else {
    // Sunlit outside school steps + parked black unmarked van in dark alley ahead!
    const u = t - T.curbCliff;
    const sky = c.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, '#5a7ec2'); sky.addColorStop(1, '#f4ba82');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    poly(c, cm, [[-5, 0, -1], [-5, 0, 12], [5, 0, 12], [5, 0, -1]], q => vgrad(c, q, '#b8b2c4', '#7e7890'));
    // Brick science wing wall + alley gap + black unmarked van!
    poly(c, cm, [[-5, 0, 7], [-5, 4, 7], [-0.4, 4, 7], [-0.4, 0, 7]], '#9a4d46', INK, 3);
    poly(c, cm, [[-0.4, 0, 11.5], [-0.4, 4, 11.5], [5, 4, 11.5], [5, 0, 11.5]], '#282644');
    // Black van silhouette parked at z=9.8
    Q.box(c, cm, 0.7, 2.8, 0.15, 1.85, 8.8, 10.8, '#26293d', '#171929', '#101220');
    // Shadow pulls goggles down & walks into alley while Kai stands STILL!
    const shGo = t >= T.shadowVan ? clamp((t - T.shadowVan) / 8.0) : 0;
    const sw = walkFront(u * 1.9);
    castShadowFloor(c, cm, 'kai', { x: lerp(0.15, 0.75, shGo), z: lerp(3.4, 7.6, shGo) }, {
      ...(shGo > 0.1 ? sw : {}), gogglesDown: clamp(shGo * 3)
    }, { alpha: 0.62, col: '#130b2e' });
    place(c, cm, 'kai', { x: -0.1, z: 3.3, shadow: false }, {
      exp: 'scared', mouth: mAt(t, ['kai']), yaw: 0.25, pack: 1, blink: blink(u, [3.0, 12.0, 22.0])
    }, { sun: 0.85, shade: 0.16 });
    place(c, cm, 'milo', { x: -1.15, z: 3.5 }, { exp: 'worried', mouth: mAt(t, ['milo']), yaw: 0.65 }, { sun: 0.7, shade: 0.18 });
  }
  F.motes(c, t, 20);
}

const SHOTS = [
  [T.stallOpen, bathJanitor, { tone: 'rgba(60,90,140,.22)', bloom: 0.08 }],
  [T.hallWalkOut, hallwayViral],
  [T.labTestEnter, classroomTest],
  [T.chemLab, chemLabScene],
  [T.gymRumors, dodgeballGym],
  [T.shadowSprint, alarmAndCliff]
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
