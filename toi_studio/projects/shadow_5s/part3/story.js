// Part 3: Alley Ambush -> Blackout -> Rainstorm Rooftop Goggles Revival -> Bedroom Window Determinism Twist (238.5s)
const SH = require('../shared');
const { W, H, INK, TAU, clamp, lerp, ease, ramp, kf, kick, noise, hash, layer, poly, seg, vgrad, rgba,
  C, S, F, Q, place, blend, blink, walkFront, walkSide, UNIT, ol, cam, handDrift,
  mouthAt, castShadowFloor, castShadowWall, bedroom, rooftopNight, hudPill, goggleBeam } = SH;

const ENV = require('./env.json').env;
const TM = require('./timings.json').lines;
const DUR = 238.5;
const mAt = (t, spkList) => {
  for (const l of TM) if (t >= l.start && t <= l.end && (!spkList || spkList.includes(l.speaker))) return mouthAt(ENV, t, true);
  return 0;
};

const T = {
  alleyEnter: 0.00,
  vanceStep: 12.95,
  kaiAccuse: 22.35,
  jammerTwist: 32.35,
  blackout: 41.35,
  kaiPanic: 53.55,
  guardsOut: 69.95,
  batonDodge: 81.30,
  fireEscape: 91.55,
  roofTrap: 109.15,
  goggleIdea: 119.35,
  beamOn: 132.20,
  choreography: 141.50,
  guardsFail: 152.85,
  homeNight: 168.50,
  wallWalk: 196.90,
  frontCrash: 207.80,
  windowDive: 227.05
};

function drawRain(c, t, n = 45, a = 0.45) {
  c.save();
  c.strokeStyle = `rgba(185,225,255,${a})`; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = (hash(i * 5) * W + t * 240) % W, y = (hash(i * 9 + 13) * H + t * 1100) % H;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16, y + 52); c.stroke();
  }
  c.restore();
}

function alleySet(c, cmObj, t, lit = true) {
  c.fillStyle = lit ? '#1f2342' : '#080918'; c.fillRect(0, 0, W, H);
  poly(c, cmObj, [[-3.5, 0, -1], [-3.5, 0, 12], [3.5, 0, 12], [3.5, 0, -1]], q => vgrad(c, q, lit ? '#363858' : '#101222', lit ? '#1a1b30' : '#070812'));
  // Left & right brick walls
  poly(c, cmObj, [[-2.6, 0, -1], [-2.6, 4.2, -1], [-2.6, 4.2, 12], [-2.6, 0, 12]], lit ? '#592e36' : '#18101c', INK, 2);
  poly(c, cmObj, [[2.6, 0, -1], [2.6, 4.2, -1], [2.6, 4.2, 12], [2.6, 0, 12]], lit ? '#4b252d' : '#140c18', INK, 2);
  // Metal dumpster & black van
  Q.box(c, cmObj, -2.4, -1.1, 0, 1.15, 3.6, 5.2, lit ? '#2d5c48' : '#12221c', lit ? '#1d4032' : '#0b1512', '#132b22');
  Q.box(c, cmObj, 0.3, 2.4, 0.15, 1.85, 6.2, 8.6, lit ? '#24273c' : '#0d0e1a', '#141624', '#0e101c');
  if (lit) {
    // Overhead amber streetlamp pool
    const lp = cmObj.pt([0, 3.4, 4.2]);
    const g = c.createRadialGradient(lp[0], lp[1], 10, lp[0], lp[1], 950);
    g.addColorStop(0, 'rgba(255,214,130,0.45)'); g.addColorStop(1, 'rgba(255,214,130,0)');
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  }
}

// 1. 0.00-41.35: Alleyway encounter -> Vance steps out -> reveals violet jammer
function alleyConfront(c, t) {
  const cm = cam({ x: -0.25, y: 1.06, z: lerp(-0.2, 0.9, ramp(t, 0, 41.0)), yaw: 0.14, pitch: 0.03, f: 1.24, ...handDrift(t, 0.6) });
  alleySet(c, cm, t, true);
  const walkDone = t >= T.vanceStep;
  const kz = walkDone ? 3.1 : lerp(1.6, 3.1, ramp(t, 0, 5.0));
  const w = walkFront(t * 2.0);
  castShadowFloor(c, cm, 'kai', { x: -0.2, z: kz }, walkDone ? {} : w, { alpha: 0.55, col: '#0b0820' });
  place(c, cm, 'kai', { x: -0.45, z: kz, shadow: false }, {
    exp: t >= T.kaiAccuse ? 'shock' : 'worried', mouth: mAt(t, ['kai']),
    gogglesDown: 1, ...(walkDone ? {} : w), yaw: 0.25, blink: blink(t, [4.5, 16.0, 29.0])
  }, { shade: 0.25, tint: '#ffa860', amt: 0.12 });
  if (t >= T.vanceStep - 2.0) {
    const vx = lerp(1.4, 0.65, ramp(t, T.vanceStep - 2.0, T.vanceStep + 1.0, 'io'));
    const jamProp = (cc, ink, wPart) => {
      if (wPart !== 'top' || t < T.jammerTwist) return;
      cc.save(); cc.translate(-120, -470);
      cc.fillStyle = '#9aa6c4'; cc.beginPath(); cc.roundRect(-18, -54, 36, 108, 10); cc.fill(); ol(cc, ink * 0.7);
      cc.fillStyle = '#c45cff'; cc.beginPath(); cc.arc(0, -18, 14 + 4 * Math.sin(t * 16), 0, 7); cc.fill();
      cc.restore();
    };
    place(c, cm, 'dr', { x: vx, z: 5.2 }, {
      exp: 'sly', mouth: mAt(t, ['dr']), yaw: -0.35,
      armL: t >= T.jammerTwist ? { hand: [-120, -470], pose: 'grip' } : { hand: [-95, -290] },
      prop: jamProp, blink: blink(t, [18.0, 31.0])
    }, { shade: 0.28, tint: '#4a308c', amt: 0.22 });
  }
  F.motes(c, t, 18, '255,210,160', 0.4);
}

// 2. 41.35-91.55: Blackout! Zero light = zero shadow -> dark-coat guards lunge & stun baton!
function blackoutAlley(c, t) {
  const cm = cam({ x: -0.1, y: 1.06, z: lerp(0.8, 1.4, ramp(t, T.blackout, T.fireEscape)), yaw: 0.16, pitch: 0.04, f: 1.24, ...handDrift(t, 0.7) });
  alleySet(c, cm, t, false);
  // Subtle eerie violet glow from Vance's cylinder only (zero floor shadow!)
  const vx = cm.pt([0.65, 0.9, 5.2]);
  const vg = c.createRadialGradient(vx[0], vx[1], 10, vx[0], vx[1], 600);
  vg.addColorStop(0, 'rgba(180,85,255,0.42)'); vg.addColorStop(1, 'rgba(180,85,255,0)');
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = vg; c.fillRect(0, 0, W, H); c.restore();

  const dodge = t >= T.guardsOut ? Math.sin((t - T.guardsOut) * 3.2) * 0.45 : 0;
  const duck = t >= T.batonDodge ? ramp(t, T.batonDodge, T.batonDodge + 0.8, 'io') * (1 - ramp(t, T.batonDodge + 3.5, T.batonDodge + 4.5)) : 0;
  place(c, cm, 'kai', { x: -0.35 + dodge, z: 3.1, shadow: false, reflect: false }, {
    exp: 'scared', mouth: mAt(t, ['kai']), gogglesDown: 1, bob: 130 * duck, lean: dodge * 0.25,
    armL: { hand: [-120, -450], pose: 'open' }, armR: { hand: [120, -450], pose: 'open' }, blink: blink(t, [48.0, 65.0, 82.0])
  }, { shade: 0.4, tint: '#6035a8', amt: 0.35 });

  if (t >= T.guardsOut) {
    const gx = lerp(1.5, 0.15, ramp(t, T.guardsOut, T.guardsOut + 3.0, 'io'));
    place(c, cm, 'guard', { x: gx, z: 3.7, shadow: false, reflect: false }, {
      exp: 'angry', yaw: -0.5, armL: { hand: [-160, -470], pose: 'fist' }
    }, { shade: 0.5, tint: '#2a1850', amt: 0.4 });
    place(c, cm, 'guard', { x: -1.45, z: 4.1, shadow: false, reflect: false }, {
      exp: 'angry', yaw: 0.5, armR: { hand: [165, -490 + 90 * Math.sin(t * 9)], pose: 'grip' }
    }, { shade: 0.5, tint: '#2a1850', amt: 0.4 });
    if (t >= T.batonDodge) {
      // Crackling violet stun baton arc
      c.save(); c.strokeStyle = '#90f2ff'; c.lineWidth = 8; c.beginPath(); c.moveTo(460, 420); c.lineTo(680 + 40 * Math.sin(t * 25), 390); c.stroke(); c.restore();
    }
  } else {
    place(c, cm, 'dr', { x: 0.65, z: 5.2, shadow: false, reflect: false }, {
      exp: 'smirk', mouth: mAt(t, ['dr']), yaw: -0.35
    }, { shade: 0.4, tint: '#6a38a8', amt: 0.38 });
  }
  hudPill(c, W * 0.80, H * 0.16, 'SHADOW STATUS', 'OFFLINE (NO LIGHT)', '#ff4f6a', '#260b2c', 0.86);
}

// 3. 91.55-168.50: Rainstorm Rooftop -> Trapped -> GOGGLES HIGH-BEAM -> 5s Shadow Revival & Escape!
function stormRooftop(c, t) {
  const beamActive = t >= T.beamOn, isClimb = t < T.roofTrap;
  const cm = cam({ x: -0.3, y: 1.04, z: lerp(0.4, 1.2, ramp(t, T.fireEscape, T.homeNight)), yaw: 0.25, pitch: -0.02, f: 1.22, ...handDrift(t, 0.8) });
  rooftopNight(c, cm, t);
  // Dark brick rooftop utility shack on right wall to catch high-beam shadow!
  Q.box(c, cm, 1.6, 3.8, 0.0, 2.7, 3.5, 7.5, '#3b2d4f', '#2b1e3b', '#221830');
  drawRain(c, t, 55, 0.48);

  if (beamActive) {
    // High-beam cyan flashlight cone blasting from Kai's goggles across brick wall!
    const gp = cm.pt([-0.35, 0.92, 3.4]);
    goggleBeam(c, gp[0] + 20, gp[1], -0.05, 1250, 0.24, 0.48);
    // Towering 5-second future shadow thrown onto right brick wall!
    const ch = t >= T.choreography ? Math.sin((t - T.choreography) * 4.5) : 0;
    castShadowWall(c, 1520, 820, 1.08, 'kai', {
      bob: t >= T.choreography ? 120 * Math.abs(ch) : 0, lean: ch * 0.25,
      armR: { hand: [160, -560], pose: 'open' }
    }, { alpha: 0.65, col: '#09041c', blur: 3 });
    hudPill(c, W * 0.80, H * 0.16, 'SHADOW STATUS', 'ONLINE (+5.0 s)', '#59e3ff', '#151946', 0.88);
  } else {
    hudPill(c, W * 0.80, H * 0.16, 'SHADOW STATUS', 'OFFLINE (STORM)', '#ff4f6a', '#260b2c', 0.86);
  }

  const move = t >= T.choreography ? Math.sin((t - T.choreography) * 4.0) * 0.35 : 0;
  place(c, cm, 'kai', { x: -0.4 + move, z: 3.4, shadow: false }, {
    exp: beamActive ? 'smirk' : 'scared', mouth: mAt(t, ['kai']),
    gogglesDown: t >= T.beamOn - 3.5 ? 1 : 0,
    bob: isClimb ? 40 * Math.sin(t * 7) : (t >= T.choreography ? 90 * Math.abs(move) : 3 * Math.sin(t * 2)),
    armL: t >= T.goggleIdea && !beamActive ? { hand: [-80, -640], pose: 'grip' } : { hand: [-120, -340], pose: 'open' },
    blink: blink(t, [96.0, 114.0, 136.0, 155.0])
  }, { shade: 0.3, tint: beamActive ? '#5ce6ff' : '#323f7a', amt: 0.22 });

  if (t >= T.roofTrap) {
    const trip = t >= T.guardsFail ? ramp(t, T.guardsFail, T.guardsFail + 1.4, 'io') : 0;
    place(c, cm, 'dr', { x: 0.6, z: 5.5, shadow: false }, { exp: t >= T.guardsFail ? 'shock' : 'angry', mouth: mAt(t, ['dr']), yaw: -0.4 }, { shade: 0.35, tint: '#383068', amt: 0.28 });
    place(c, cm, 'guard', { x: 0.15, z: 4.5, shadow: false }, {
      exp: trip > 0.3 ? 'shock' : 'angry', bob: 220 * trip, lean: 0.8 * trip,
      armR: { hand: [120, -490], pose: 'fist' }
    }, { shade: 0.35, tint: '#282050', amt: 0.3 });
  }
}

// 4. 168.50-238.50: Safe at bedroom desk 10pm -> wall shadow climbs out window -> front glass crash -> window dive!
function bedroomParadox(c, t) {
  const u = t - T.homeNight, isWalk = t >= T.wallWalk, isCrash = t >= T.frontCrash, isDive = t >= T.windowDive;
  const cm = cam({ x: lerp(0.45, -0.1, ramp(u, 0, 68.0)), y: 1.08, z: lerp(0.5, 0.9, ramp(u, 0, 68.0)), yaw: lerp(-0.15, -0.35, ramp(u, 28, 65)), pitch: 0.03, f: 1.22, ...handDrift(t, 0.6) });
  bedroom(c, cm, t, { night: true });
  drawRain(c, t, 28, 0.28);

  // Desk lamp warm cone across wall & Kai
  c.save(); c.globalCompositeOperation = 'screen';
  const lg = c.createRadialGradient(1320, 440, 20, 1320, 520, 720);
  lg.addColorStop(0, 'rgba(255,216,130,0.52)'); lg.addColorStop(1, 'rgba(255,216,130,0)');
  c.fillStyle = lg; c.fillRect(0, 0, W, H); c.restore();

  // Wall shadow walks to window & unlatches while Kai sits frozen!
  const shStep = isWalk ? clamp((t - T.wallWalk) / 8.0) : 0;
  const sw = walkSide(shStep * 320, -1, 200);
  castShadowWall(c, lerp(1120, 540, shStep), lerp(780, 640, shStep), 0.80, 'kai', isWalk ? {
    yaw: -1.1, bodyYaw: -1.1, ...sw, armL: { hand: [-140, -520], pose: 'open' }
  } : { sit: true }, { alpha: 0.58, blur: 2.2 });

  // Kai sitting frozen in desk chair -> jumping toward window at T.windowDive!
  const dv = isDive ? ramp(t, T.windowDive, DUR - 1.5, 'io') : 0;
  place(c, cm, 'kai', { x: lerp(1.25, -2.2, dv), z: lerp(2.8, 2.2, dv), shadow: false }, {
    exp: isCrash ? 'shock' : isWalk ? 'scared' : 'soft', mouth: mAt(t, ['kai']),
    sit: dv < 0.05, gogglesDown: dv > 0.3 ? 1 : 0, yaw: dv > 0.1 ? -0.9 : 0.2,
    bob: dv > 0.1 ? -90 * Math.sin(dv * Math.PI) : 2 * Math.sin(t * 2),
    blink: blink(u, [8.0, 22.0, 38.0, 52.0])
  }, { sun: 0.5, shade: 0.2, tint: '#ffc978', amt: 0.14 });

  if (isCrash && u < 45.0) {
    const fl = Math.max(0, 1 - (t - T.frontCrash - 3.5) / 0.8);
    if (fl > 0 && t > T.frontCrash + 3.5) { c.fillStyle = `rgba(255,90,90,${fl * 0.28})`; c.fillRect(0, 0, W, H); }
  }
}

const SHOTS = [
  [T.alleyEnter, alleyConfront],
  [T.blackout, blackoutAlley, { tone: 'rgba(50,30,110,.26)', bloom: 0.10 }],
  [T.fireEscape, stormRooftop, { tone: 'rgba(30,50,120,.26)', bloom: 0.14 }],
  [T.homeNight, bedroomParadox, { tone: 'rgba(60,40,95,.22)', bloom: 0.12 }]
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
