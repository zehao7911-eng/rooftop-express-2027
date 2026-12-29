import * as THREE from '../vendor/three.module.min.js';
import { createRooftopTextures } from './textures.js';
import { SpiderVersePostFX } from './postfx.js';
import { FunkAudio } from './audio.js';
import { createHero } from './hero.js';
import { LANES, FINISH_Z, createRooftopWorld } from './world.js';

const BEST_KEY = 'rooftop_express_2027_best_v1';
const GRAVITY = -36;
const JUMP_VY = 15.2;
const RAMP_VY = 19.6;
const PAD_VY = 22.8;

const TRICK_NAMES = ['360° FLIP!', 'SKY SPIN!', 'CORKSCREW!', 'NOVA KICK!', 'STAR VAULT!'];

// DOM Elements
const canvas = document.getElementById('game-canvas');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');
const sparkSegs = Array.from(document.querySelectorAll('#spark-bar .seg'));
const scoreValEl = document.getElementById('score-val');
const ringValEl = document.getElementById('ring-val');
const clockValEl = document.getElementById('clock-val');
const rankBadge = document.getElementById('rank-badge');
const rankBadgeText = rankBadge.querySelector('span');
const muteBtn = document.getElementById('mute-btn');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const djBanner = document.getElementById('dj-banner');
const djLineEl = document.getElementById('dj-line');
const trickPop = document.getElementById('trick-pop');
const trickMain = document.getElementById('trick-main');
const trickSub = document.getElementById('trick-sub');
const titleOverlay = document.getElementById('title-overlay');
const startBtn = document.getElementById('start-btn');
const controlsBar = document.getElementById('controls-bar');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnSlide = document.getElementById('btn-slide');
const btnAction = document.getElementById('btn-action');
const btnActionLabel = document.getElementById('btn-action-label');
const resultPanel = document.getElementById('result-panel');
const resRank = document.getElementById('res-rank');
const resRankText = resRank.querySelector('span');
const resKicker = document.getElementById('res-kicker');
const resTitle = document.getElementById('res-title');
const resScore = document.getElementById('res-score');
const resCombo = document.getElementById('res-combo');
const resDrones = document.getElementById('res-drones');
const resBest = document.getElementById('res-best');
const replayBtn = document.getElementById('replay-btn');

// Three.js Renderer, Scene & Portrait-Tuned Action Camera
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2a1656);
scene.fog = new THREE.FogExp2(0x4a206b, 0.0052);

const BASE_FOV = 56;
const camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / window.innerHeight, 0.2, 260);
const camPos = new THREE.Vector3(0, 4.4, 8.8);
const camLook = new THREE.Vector3(0, 3.0, -14);

// Bright Sunlit-Twilight Spider-Verse Lighting Rig (Vibrant Rooftops + Crisp Violet-Indigo Shadows + Electric Cyan Rim!)
const hemi = new THREE.HemisphereLight(0xffdcc8, 0x624296, 1.48);
scene.add(hemi);

const dirLight = new THREE.DirectionalLight(0xfff4d8, 2.05);
dirLight.position.set(16, 26, 18);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 90;
dirLight.shadow.camera.left = -20;
dirLight.shadow.camera.right = 20;
dirLight.shadow.camera.top = 20;
dirLight.shadow.camera.bottom = -20;
dirLight.shadow.bias = -0.001;
scene.add(dirLight);
scene.add(dirLight.target);

const rimLight = new THREE.DirectionalLight(0x4ef2ff, 1.05);
rimLight.position.set(-14, 14, -18);
scene.add(rimLight);

const tex = createRooftopTextures();
const postFX = new SpiderVersePostFX(renderer, window.innerWidth, window.innerHeight);
const audio = new FunkAudio();
const world = createRooftopWorld(scene, tex);
const hero = createHero(scene);

// Game State
let phase = 'title'; // 'title' | 'playing' | 'victory' | 'gameover'
let laneIdx = 1;
let heroX = 0;
let heroY = 0;
let heroZ = 0;
let heroVY = 0;
let speed = 21.0;
let grounded = true;
let airTricks = 0;
let slideTimer = 0;
let invulnTimer = 0;
let energy = 6;
let score = 0;
let ringCount = 0;
let dronesSmashed = 0;
let combo = 0;
let maxCombo = 1;
let comboDecay = 0;
let styleRank = 'C';

// Grapple & Smash State
let activeAnchor = null;
let grappleTimer = 0;
let grappleStart = new THREE.Vector3();
let grappleEnd = new THREE.Vector3();
let smashTarget = null;
let smashTimer = 0;
let lockAnchor = null;
let lockDrone = null;

// Juice Timers
let hitStopTimer = 0;
let shakeAmt = 0;
let fovKick = 0;
let trickTimer = 0;
let djTimer = 0;
let fireworkTimer = 0;
let stepDustTimer = 0;
let scoreBumpTid = null;
let rankPopTid = null;
let djFlags = new Set();

const fx = { speed: 0, hit: 0, fever: 0 };

function loadBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { localStorage.setItem(BEST_KEY, String(v)); } catch { /* ignore */ }
}

function showDJ(msg, dur = 3.2) {
  djLineEl.textContent = msg;
  djBanner.classList.add('show');
  djTimer = dur;
  audio.djCue();
}

function showTrick(main, sub, kind = 'trick') {
  trickMain.textContent = main;
  trickSub.textContent = sub;
  trickPop.classList.remove('smash', 'hook');
  if (kind === 'smash') trickPop.classList.add('smash');
  if (kind === 'hook') trickPop.classList.add('hook');
  trickPop.classList.add('show');
  trickTimer = 0.88;
}

function addScore(pts, bumpCombo = true) {
  if (bumpCombo) {
    combo++;
    maxCombo = Math.max(maxCombo, combo);
    comboDecay = 3.6;
  }
  const mult = Math.min(8, 1 + Math.floor(combo / 2));
  score += Math.round(pts * mult);
  scoreValEl.textContent = score.toLocaleString();
  scoreValEl.classList.add('bump');
  if (scoreBumpTid) clearTimeout(scoreBumpTid);
  scoreBumpTid = setTimeout(() => scoreValEl.classList.remove('bump'), 150);
  updateRank();
}

function updateEnergyUI() {
  sparkSegs.forEach((seg, i) => {
    seg.classList.toggle('on', i < energy);
    seg.classList.toggle('low', energy <= 2 && i < energy);
  });
}

function updateRank() {
  let next = 'C';
  let intensity = 1;
  if (score >= 16000 || combo >= 14) { next = 'SSS'; intensity = 4; }
  else if (score >= 10500 || combo >= 10) { next = 'S+'; intensity = 4; }
  else if (score >= 6500 || combo >= 7) { next = 'S'; intensity = 3; }
  else if (score >= 3400 || combo >= 4) { next = 'A'; intensity = 2; }
  else if (score >= 1400 || combo >= 2) { next = 'B'; intensity = 2; }

  audio.setIntensity(intensity);
  if (next !== styleRank) {
    styleRank = next;
    rankBadgeText.textContent = styleRank;
    rankBadge.classList.toggle('rank-s', styleRank === 'S' || styleRank === 'S+');
    rankBadge.classList.toggle('rank-sss', styleRank === 'SSS');
    rankBadge.classList.add('pop');
    if (rankPopTid) clearTimeout(rankPopTid);
    rankPopTid = setTimeout(() => rankBadge.classList.remove('pop'), 240);
  }
}

function updateClock(progress) {
  // Smoothly counts from 11:59:20 -> 00:00:00 as Mika sprints across the 650m rooftops!
  const p = Math.max(0, Math.min(1, progress));
  if (p >= 0.999) {
    clockValEl.textContent = '00:00:00';
    return;
  }
  const sec = Math.floor(20 + p * 40);
  const clamped = Math.min(59, sec);
  clockValEl.textContent = `11:59:${String(clamped).padStart(2, '0')}`;
}

function resetRun(autoStart = false) {
  world.resetCourse();
  laneIdx = 1;
  heroX = 0;
  heroY = 0;
  heroZ = 0;
  heroVY = 0;
  speed = 21.0;
  grounded = true;
  airTricks = 0;
  slideTimer = 0;
  invulnTimer = 0;
  energy = 6;
  score = 0;
  ringCount = 0;
  dronesSmashed = 0;
  combo = 0;
  maxCombo = 1;
  comboDecay = 0;
  styleRank = 'C';
  activeAnchor = null;
  grappleTimer = 0;
  smashTarget = null;
  smashTimer = 0;
  lockAnchor = null;
  lockDrone = null;
  djFlags.clear();
  fx.speed = 0;
  fx.hit = 0;
  fx.fever = 0;

  scoreValEl.textContent = '0';
  ringValEl.textContent = '0';
  rankBadgeText.textContent = 'C';
  rankBadge.classList.remove('rank-s', 'rank-sss');
  updateEnergyUI();
  updateClock(0);
  trickPop.classList.remove('show');
  djBanner.classList.remove('show');

  resultPanel.classList.remove('open');
  resultPanel.hidden = true;

  if (autoStart) {
    phase = 'playing';
    titleOverlay.hidden = true;
    controlsBar.hidden = false;
    audio.ensure();
    audio.startMusic();
    showDJ('SPARK FUSE IS OUT! HIT THE ROOFTOPS BEFORE MIDNIGHT!', 3.2);
  } else {
    phase = 'title';
    titleOverlay.hidden = false;
    controlsBar.hidden = true;
  }
}

function steerLane(delta) {
  if (phase !== 'playing') return;
  const next = Math.max(0, Math.min(2, laneIdx + delta));
  if (next !== laneIdx) {
    laneIdx = next;
    hero.triggerSquash(0.86, 1.12, 1.0);
  }
}

function triggerSlide() {
  if (phase !== 'playing' || activeAnchor) return;
  if (!grounded) {
    // Fast-drop slam to rooftop!
    heroVY = Math.min(heroVY, -26);
    slideTimer = 0.45;
  } else {
    slideTimer = 0.62;
    hero.triggerSquash(1.24, 0.72, 1.15);
    world.spawnDust(new THREE.Vector3(heroX, heroY, heroZ), 5, 0.7);
  }
  audio.slideWhoosh();
}

function triggerPrimaryAction() {
  if (phase === 'title') {
    resetRun(true);
    return;
  }
  if (phase !== 'playing') return;

  // Priority 1: Overhead Neon Grapple Anchor in lock range -> Instant Spider-Man Sky-Swing!
  if (lockAnchor && !activeAnchor) {
    activeAnchor = lockAnchor;
    activeAnchor.used = true;
    grappleTimer = 0.56;
    grappleStart.set(heroX, heroY, heroZ);
    // Swing cleanly across the entire rooftop chasm landing ahead of the anchor!
    const destZ = activeAnchor.z - 14.5;
    const destGround = Math.max(0, world.getGroundHeightAt(activeAnchor.x, destZ));
    grappleEnd.set(activeAnchor.x, destGround + 2.4, destZ);
    // Sync lane smoothly to anchor lane
    laneIdx = activeAnchor.x < -1.1 ? 0 : activeAnchor.x > 1.1 ? 2 : 1;
    grounded = false;
    slideTimer = 0;
    airTricks = 0;
    fx.speed = 0.95;
    fovKick = 7.5;
    audio.grappleZip();
    world.spawnShockwave(new THREE.Vector3(activeAnchor.x, activeAnchor.y, activeAnchor.z), false, 2.4);
    addScore(400, true);
    showTrick('SKY SWING!', `+400 · X${Math.min(8, 1 + Math.floor(combo / 2))}`, 'hook');
    return;
  }

  // Priority 2: Locked `2026` Glitch-Drone in range -> Auto-Homing Comet Drop-Kick Smash!
  if (lockDrone && !activeAnchor && !smashTarget) {
    smashTarget = lockDrone;
    smashTimer = 0.14;
    laneIdx = lockDrone.baseX < -1.1 ? 0 : lockDrone.baseX > 1.1 ? 2 : 1;
    grounded = false;
    slideTimer = 0;
    hero.triggerSquash(0.82, 1.28, 0.85);
    audio.vaultJump();
    return;
  }

  // Priority 3: On rooftop -> Crisp Parkour Vault Jump!
  if (grounded && !activeAnchor) {
    grounded = false;
    slideTimer = 0;
    heroVY = JUMP_VY;
    airTricks = 0;
    hero.triggerSquash(0.80, 1.28, 0.82);
    world.spawnDust(new THREE.Vector3(heroX, heroY, heroZ), 6, 0.8);
    world.spawnShockwave(new THREE.Vector3(heroX, heroY, heroZ), true, 1.5);
    audio.vaultJump();
    return;
  }

  // Priority 4: Mid-air -> Stylish Spider-Verse Double-Tap Flip Trick!
  if (!grounded && !activeAnchor && airTricks < 2) {
    airTricks++;
    heroVY = Math.max(heroVY, 8.6);
    hero.triggerTrickSpin(airTricks === 2 ? 'cork' : 'front');
    hero.triggerSquash(0.86, 1.22, 0.86);
    world.spawnDust(new THREE.Vector3(heroX, heroY, heroZ), 4, 0.6);
    audio.airTrick(combo + airTricks);
    addScore(250, true);
    const label = TRICK_NAMES[(combo + airTricks) % TRICK_NAMES.length];
    showTrick(label, `+250 · X${Math.min(8, 1 + Math.floor(combo / 2))}`, 'trick');
  }
}

function smashDrone(drone) {
  if (drone.smashed) return;
  drone.smashed = true;
  drone.mesh.visible = false;
  dronesSmashed++;
  smashTarget = null;
  hitStopTimer = 0.068;
  shakeAmt = 0.34;
  fx.hit = 0.92;
  fx.speed = 0.85;
  fovKick = 5.5;
  // Rebound upward so player can chain mid-air flips or next grapple!
  heroVY = 13.8;
  grounded = false;
  airTricks = 0;
  hero.triggerTrickSpin('front');
  world.spawnSmashBurst(new THREE.Vector3(drone.x, drone.y, drone.z), false);
  audio.droneSmash();
  addScore(500, true);
  showTrick('POW! SMASH!', `+500 · X${Math.min(8, 1 + Math.floor(combo / 2))}`, 'smash');
  if (!djFlags.has('firstSmash')) {
    djFlags.add('firstSmash');
    showDJ('BOOM! SMASH THOSE 2026 GLITCH-DRONES!', 2.8);
  }
}

function takeDamage(reason = 'STUMBLE!') {
  if (invulnTimer > 0 || phase !== 'playing') return;
  energy = Math.max(0, energy - 1);
  invulnTimer = 1.15;
  combo = 0;
  shakeAmt = 0.42;
  fx.hit = 0.55;
  audio.stumble();
  updateEnergyUI();
  updateRank();
  showTrick(reason, 'STAY ON THE BEAT!', 'smash');
  if (energy <= 0) {
    openResult(false);
  }
}

function triggerMidnightVictory() {
  phase = 'victory';
  controlsBar.hidden = true;
  activeAnchor = null;
  smashTarget = null;
  world.setMidnight2027(true);
  updateClock(1);

  hitStopTimer = 0.095;
  shakeAmt = 0.52;
  fx.hit = 1.0;
  fx.fever = 1.0;
  fovKick = 8.0;

  // Hide any lingering rings near the finish line & center Mika cleanly PAST the finish arch on the Grand Sky-Stage!
  for (const rg of world.rings) {
    if (rg.z < FINISH_Z + 35) rg.mesh.visible = false;
  }
  world.spawnSmashBurst(new THREE.Vector3(0, 2.8, FINISH_Z - 12), true);
  world.spawnSkyFirework(FINISH_Z - 10);
  for (let i = 0; i < 5; i++) {
    setTimeout(() => world.spawnSkyFirework(FINISH_Z - 10), 160 + i * 240);
  }
  audio.midnight2027Fanfare();
  addScore(2027, true);
  showTrick('2027 IGNITED!', '+2,027 MIDNIGHT BONUS', 'smash');
  showDJ('MIDNIGHT! HAPPY NEW YEAR 2027, ALDER CITY!', 4.2);

  heroX = 0;
  heroY = 0;
  heroZ = FINISH_Z - 12.0;
  heroVY = 0;
  grounded = true;

  setTimeout(() => openResult(true), 1200);
}

function openResult(isVictory) {
  if (!isVictory) {
    phase = 'gameover';
    controlsBar.hidden = true;
  }
  const prevBest = loadBest();
  const best = Math.max(prevBest, score);
  if (score > prevBest) saveBest(best);

  resRankText.textContent = isVictory ? styleRank : 'C';
  resRank.classList.toggle('rank-s', isVictory && (styleRank === 'S' || styleRank === 'S+'));
  resRank.classList.toggle('rank-sss', isVictory && styleRank === 'SSS');
  resKicker.textContent = isVictory ? 'MIDNIGHT · 00:00:00' : 'OUT OF SPARKS · TRY AGAIN';
  resTitle.textContent = isVictory ? 'HAPPY NEW YEAR 2027!' : 'ALMOST MADE MIDNIGHT!';
  resScore.textContent = score.toLocaleString();
  resCombo.textContent = `X${Math.min(8, 1 + Math.floor(maxCombo / 2))}`;
  resDrones.textContent = String(dronesSmashed);
  resBest.textContent = best.toLocaleString();

  resultPanel.hidden = false;
  requestAnimationFrame(() => resultPanel.classList.add('open'));
}

// Unified Touch / Swipe / Button / Keyboard Controls!
let touchStart = null;
canvas.addEventListener('pointerdown', (e) => {
  if (phase === 'title') {
    resetRun(true);
    return;
  }
  if (phase !== 'playing') return;
  audio.ensure();
  touchStart = { x: e.clientX, y: e.clientY, t: performance.now(), handled: false };
});

canvas.addEventListener('pointermove', (e) => {
  if (!touchStart || touchStart.handled || phase !== 'playing') return;
  const dx = e.clientX - touchStart.x;
  const dy = e.clientY - touchStart.y;
  if (Math.hypot(dx, dy) > 26) {
    touchStart.handled = true;
    if (Math.abs(dx) > Math.abs(dy)) {
      steerLane(dx > 0 ? 1 : -1);
    } else if (dy < 0) {
      triggerPrimaryAction();
    } else {
      triggerSlide();
    }
  }
});

canvas.addEventListener('pointerup', () => {
  if (touchStart && !touchStart.handled && phase === 'playing') {
    triggerPrimaryAction();
  }
  touchStart = null;
});
canvas.addEventListener('pointercancel', () => { touchStart = null; });

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  resetRun(true);
});

replayBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  resetRun(true);
});

btnLeft.addEventListener('pointerdown', (e) => { e.preventDefault(); steerLane(-1); });
btnRight.addEventListener('pointerdown', (e) => { e.preventDefault(); steerLane(1); });
btnSlide.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerSlide(); });
btnAction.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerPrimaryAction(); });

muteBtn.addEventListener('click', () => {
  audio.ensure();
  const muted = audio.toggleMute();
  iconSoundOn.toggleAttribute('hidden', muted);
  iconSoundOff.toggleAttribute('hidden', !muted);
  muteBtn.setAttribute('aria-pressed', String(muted));
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') steerLane(-1);
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') steerLane(1);
  else if (e.code === 'ArrowDown' || e.code === 'KeyS') triggerSlide();
  else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    if (phase === 'victory' || phase === 'gameover') resetRun(true);
    else triggerPrimaryAction();
  }
});

// 2D Comic Target Lock-On Reticle Overlay (Highlights Grapple Anchors & Smashable Drones in Real Time!)
function project2D(worldPos) {
  const p = worldPos.clone().project(camera);
  if (p.z > 1) return null;
  return {
    x: (p.x * 0.5 + 0.5) * fxCanvas.clientWidth,
    y: (-p.y * 0.5 + 0.5) * fxCanvas.clientHeight,
  };
}

function drawFXOverlay(elapsed) {
  const w = fxCanvas.clientWidth;
  const h = fxCanvas.clientHeight;
  fxCtx.clearRect(0, 0, w, h);

  if (phase !== 'playing') return;

  const target = lockAnchor
    ? { pos: new THREE.Vector3(lockAnchor.x, lockAnchor.y, lockAnchor.z), col: '#b8ff2c', label: 'HOOK!' }
    : lockDrone
      ? { pos: new THREE.Vector3(lockDrone.x, lockDrone.y, lockDrone.z), col: '#ffe038', label: 'SMASH!' }
      : null;

  if (target) {
    const pt = project2D(target.pos);
    if (pt && pt.x > 16 && pt.x < w - 16 && pt.y > 40 && pt.y < h - 40) {
      const r = 24 + Math.sin(elapsed * 16) * 4;
      fxCtx.save();
      fxCtx.translate(pt.x, pt.y);
      fxCtx.rotate(elapsed * 3.5);
      fxCtx.strokeStyle = '#120b1f';
      fxCtx.lineWidth = 7;
      fxCtx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
      fxCtx.strokeStyle = target.col;
      fxCtx.lineWidth = 3.2;
      fxCtx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
      fxCtx.restore();

      fxCtx.save();
      fxCtx.font = 'italic 900 13px Impact, "Arial Black", sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.lineWidth = 4;
      fxCtx.strokeStyle = '#120b1f';
      fxCtx.strokeText(target.label, pt.x, pt.y - r - 6);
      fxCtx.fillStyle = target.col;
      fxCtx.fillText(target.label, pt.x, pt.y - r - 6);
      fxCtx.restore();
    }
  }
}

function updateActionButtonLabel() {
  btnAction.classList.remove('mode-hook', 'mode-smash');
  if (lockAnchor) {
    btnAction.classList.add('mode-hook');
    btnActionLabel.textContent = 'HOOK!';
  } else if (lockDrone) {
    btnAction.classList.add('mode-smash');
    btnActionLabel.textContent = 'SMASH!';
  } else if (!grounded) {
    btnActionLabel.textContent = 'FLIP!';
  } else {
    btnActionLabel.textContent = 'VAULT!';
  }
}

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  postFX.resize(Math.floor(w * dpr), Math.floor(h * dpr));

  fxCanvas.width = Math.floor(w * dpr);
  fxCanvas.height = Math.floor(h * dpr);
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

window.addEventListener('resize', onResize);

// Main 60fps Game Loop
let lastTime = performance.now();
let elapsed = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (hitStopTimer > 0) {
    hitStopTimer -= rawDt;
    drawFXOverlay(elapsed);
    postFX.render(scene, camera, fx, elapsed);
    return;
  }

  const dt = rawDt;
  elapsed += dt;

  // Decay Juice & UI Timers
  fx.hit = Math.max(0, fx.hit - dt * 3.8);
  fx.speed = Math.max(0, fx.speed - dt * 1.45);
  fx.fever = styleRank === 'S' || styleRank === 'S+' || styleRank === 'SSS' || phase === 'victory'
    ? Math.min(1, fx.fever + dt * 2.0)
    : Math.max(0, fx.fever - dt * 1.5);
  shakeAmt = Math.max(0, shakeAmt - dt * 1.6);

  if (Math.abs(fovKick) > 0.05) {
    fovKick += (0 - fovKick) * Math.min(1, dt * 7.5);
    camera.fov = BASE_FOV + fovKick;
    camera.updateProjectionMatrix();
  }

  if (trickTimer > 0) {
    trickTimer -= dt;
    if (trickTimer <= 0) trickPop.classList.remove('show');
  }
  if (djTimer > 0) {
    djTimer -= dt;
    if (djTimer <= 0) djBanner.classList.remove('show');
  }
  if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);

  let steerDelta = 0;
  let heroMode = 'idle';
  let anchorPos = null;
  const progress = Math.max(0, Math.min(1, -heroZ / Math.abs(FINISH_Z)));

  if (phase === 'playing') {
    updateClock(progress);

    // Progressive rush speed from 21 -> 27.5 m/s across the 3 districts
    const targetSpeed = 21.0 + progress * 6.5 + (styleRank === 'SSS' ? 1.8 : 0);
    speed += (targetSpeed - speed) * Math.min(1, dt * 2.2);

    if (comboDecay > 0) {
      comboDecay -= dt;
      if (comboDecay <= 0) {
        combo = 0;
        updateRank();
      }
    }

    // Dynamic Radio Commentary Milestones!
    if (!djFlags.has('firstRamp') && heroZ < -18) {
      djFlags.add('firstRamp');
      showDJ('HIT THAT RAMP & TAP MID-AIR FOR A 360° FLIP!', 3.0);
    } else if (!djFlags.has('firstHook') && heroZ < -62) {
      djFlags.add('firstHook');
      showDJ('NEON HOOK AHEAD — TAP HOOK! TO SKY-SWING!', 3.0);
    } else if (!djFlags.has('dist2') && heroZ < -190) {
      djFlags.add('dist2');
      showDJ('ALDER CITY IS WATCHING! CHAIN THOSE COMBOS!', 3.0);
    } else if (!djFlags.has('finalApproach') && heroZ < -560) {
      djFlags.add('finalApproach');
      showDJ('FINAL RAMP! SMASH THE 2026 CORE — IGNITE 2027!', 3.5);
    }

    // Smooth Magnetic Lane Steering
    const targetX = LANES[laneIdx];
    const prevX = heroX;
    heroX += (targetX - heroX) * Math.min(1, dt * 15);
    steerDelta = Math.max(-1, Math.min(1, (heroX - prevX) / Math.max(0.001, dt * 9)));

    // Execute Active Grapple Swing, Comet Smash, or Normal Parkour Physics
    if (activeAnchor) {
      grappleTimer -= dt;
      const u = Math.max(0, Math.min(1, 1 - grappleTimer / 0.56));
      const ease = u * u * (3 - 2 * u);
      heroX = grappleStart.x + (grappleEnd.x - grappleStart.x) * ease;
      heroZ = grappleStart.z + (grappleEnd.z - grappleStart.z) * u;
      // Classic Spider-Man pendulum dip-then-soar arc!
      const linY = grappleStart.y + (grappleEnd.y - grappleStart.y) * u;
      heroY = linY - Math.sin(u * Math.PI) * 1.35 + u * 1.25;
      anchorPos = new THREE.Vector3(activeAnchor.x, activeAnchor.y, activeAnchor.z);
      heroMode = 'grapple';
      fx.speed = Math.max(fx.speed, 0.72);
      if (grappleTimer <= 0) {
        activeAnchor = null;
        heroVY = 9.5; // Heroic upward release out of the swing!
        hero.triggerTrickSpin('front');
        world.spawnDust(new THREE.Vector3(heroX, heroY, heroZ), 5, 0.7);
      }
    } else if (smashTarget) {
      smashTimer -= dt;
      const k = Math.min(1, dt * 24);
      heroX += (smashTarget.x - heroX) * k;
      heroY += (smashTarget.y - heroY) * k;
      heroZ += (smashTarget.z - heroZ) * k;
      heroMode = 'smash';
      if (smashTimer <= 0 || Math.hypot(heroX - smashTarget.x, heroY - smashTarget.y, heroZ - smashTarget.z) < 1.3) {
        smashDrone(smashTarget);
      }
    } else {
      heroZ -= speed * dt;
      if (slideTimer > 0) slideTimer = Math.max(0, slideTimer - dt);

      const gY = world.getGroundHeightAt(heroX, heroZ);

      if (!grounded) {
        heroVY += GRAVITY * dt;
        heroY += heroVY * dt;
        if (heroY <= gY && heroVY <= 0 && gY > -15) {
          heroY = gY;
          heroVY = 0;
          grounded = true;
          airTricks = 0;
          hero.triggerSquash(1.24, 0.74, 1.20);
          world.spawnDust(new THREE.Vector3(heroX, heroY, heroZ), 6, 0.85);
          world.spawnShockwave(new THREE.Vector3(heroX, heroY, heroZ), true, 1.35);
        }
      } else {
        // Step off a rooftop edge into a gap -> auto-vault forgiveness boost if player is about to drop!
        if (gY < heroY - 0.5) {
          grounded = false;
          // Subtle forgiving edge-hop so running off a roof feels heroic instead of dropping like a rock
          heroVY = 6.2;
        } else {
          heroY = gY;
        }
      }

      // If fell into a rooftop chasm -> Auto-Grapple Emergency Recovery onto next rooftop (-1 Spark Energy!)
      if (heroY < -6.5) {
        let nextPlat = world.platforms.find((p) => p.zBack < heroZ - 4);
        if (!nextPlat) nextPlat = world.platforms[world.platforms.length - 1];
        heroZ = Math.min(heroZ - 8, nextPlat.zFront - 3);
        heroX = 0;
        laneIdx = 1;
        heroY = nextPlat.y + 3.2;
        heroVY = 4.0;
        grounded = false;
        takeDamage('RESCUE HOOK!');
      }

      heroMode = !grounded ? 'jump' : (slideTimer > 0 ? 'slide' : 'run');

      // Rhythmic comic white dust puffs behind running / sliding feet
      if (grounded) {
        stepDustTimer -= dt;
        if (stepDustTimer <= 0) {
          stepDustTimer = slideTimer > 0 ? 0.06 : 0.16;
          world.spawnDust(new THREE.Vector3(heroX, heroY, heroZ + 0.3), slideTimer > 0 ? 2 : 1, 0.35);
        }
      }
    }

    // Check Chevron Launch Ramps (Generous Zero-Snag Boost!)
    for (const r of world.ramps) {
      if (Math.abs(heroZ - r.z) < 2.2 && Math.abs(heroX - r.x) < r.halfW + 0.35 && heroY <= r.y + 1.9 && !activeAnchor) {
        grounded = false;
        heroVY = RAMP_VY;
        airTricks = 0;
        fx.speed = 0.85;
        fovKick = 5.0;
        hero.triggerSquash(0.78, 1.32, 0.80);
        world.spawnDust(new THREE.Vector3(heroX, heroY, heroZ), 8, 1.0);
        world.spawnShockwave(new THREE.Vector3(heroX, r.y + 0.4, r.z), true, 2.0);
        audio.bouncePad();
        addScore(200, true);
        showTrick('MEGA RAMP!', `+200 · X${Math.min(8, 1 + Math.floor(combo / 2))}`, 'trick');
      }
    }

    // Check Skylight Bounce Pads
    for (const p of world.pads) {
      if (Math.abs(heroZ - p.z) < p.halfLen + 0.4 && Math.abs(heroX - p.x) < p.halfW + 0.3 && heroY <= p.y + 1.4 && heroVY <= 4 && !activeAnchor) {
        grounded = false;
        heroVY = PAD_VY;
        airTricks = 0;
        fx.speed = 0.90;
        fovKick = 6.5;
        hero.triggerTrickSpin('front');
        world.spawnShockwave(new THREE.Vector3(p.x, p.y + 0.35, p.z), true, 2.6);
        audio.bouncePad();
        addScore(300, true);
        showTrick('SKY BOUNCE!', `+300 · X${Math.min(8, 1 + Math.floor(combo / 2))}`, 'hook');
      }
    }

    // Check Golden Ring Collection (Forgiving 1.6m Magnet Radius!)
    for (const rg of world.rings) {
      if (rg.collected) continue;
      const d = Math.hypot(heroX - rg.x, (heroY + 0.9) - rg.y, heroZ - rg.z);
      if (d < 1.65) {
        rg.collected = true;
        rg.mesh.visible = false;
        ringCount++;
        ringValEl.textContent = String(ringCount);
        audio.ringCollect(ringCount);
        addScore(50, false);
      }
    }

    // Check Overhead Neon Pipe Slide Barriers
    for (const sl of world.slides) {
      if (sl.cleared) continue;
      if (Math.abs(heroZ - sl.z) < 1.05) {
        sl.cleared = true;
        if (slideTimer > 0 || heroY > sl.y + 2.55) {
          addScore(200, true);
          showTrick(slideTimer > 0 ? 'SLICK SLIDE!' : 'HIGH VAULT!', '+200', 'hook');
        } else {
          takeDamage('WATCH YOUR HEAD!');
        }
      }
    }

    // Check Direct Contact with `2026` Glitch-Drones (Jumping/Air/Grapple = Auto-Smash! Grounded run-in = Smash if boosted, else Stumble)
    for (const d of world.drones) {
      if (d.smashed) continue;
      const dist = Math.hypot(heroX - d.x, (heroY + 0.9) - d.y, heroZ - d.z);
      if (dist < 1.55) {
        smashDrone(d);
      }
    }

    // Generous Early Lock Window on Overhead Neon Grapple Anchors (24.5m -> effortless, exhilarating Spider-Swings!)
    lockAnchor = null;
    let bestADist = 24.5;
    for (const a of world.anchors) {
      if (a.used) continue;
      const dz = heroZ - a.z;
      if (dz > -2.0 && dz < bestADist) {
        bestADist = dz;
        lockAnchor = a;
      }
    }

    lockDrone = null;
    if (!lockAnchor) {
      let bestDDist = 13.5;
      for (const d of world.drones) {
        if (d.smashed) continue;
        const dz = heroZ - d.z;
        if (dz > 0.5 && dz < bestDDist && Math.abs(heroX - d.x) < 3.0) {
          bestDDist = dz;
          lockDrone = d;
        }
      }
    }
    updateActionButtonLabel();

    // Check Climactic Arrival at Midnight `2027` Core Switch (`FINISH_Z = -650`)!
    if (heroZ <= FINISH_Z + 3.5) {
      triggerMidnightVictory();
    }
  } else if (phase === 'victory') {
    heroMode = 'victory';
    fireworkTimer -= dt;
    if (fireworkTimer <= 0) {
      fireworkTimer = 0.44 + Math.random() * 0.28;
      world.spawnSkyFirework(FINISH_Z - 10);
    }
  } else if (phase === 'title') {
    heroMode = 'idle';
  }

  // Update Hero & Living 3D City World
  hero.update({
    mode: heroMode,
    x: heroX,
    y: heroY,
    z: heroZ,
    groundY: world.getGroundHeightAt(heroX, heroZ),
    steer: steerDelta,
    speedRatio: Math.max(0, (speed - 20) / 8),
    anchorWorldPos: anchorPos,
    boostFlame: fx.speed > 0.35 || !grounded,
  }, dt, elapsed);

  // Move directional shadow camera along with Mika so crisp cel shadows follow the entire 650m course!
  dirLight.position.set(heroX + 14, heroY + 24, heroZ + 16);
  dirLight.target.position.set(heroX, heroY, heroZ - 6);
  dirLight.target.updateMatrixWorld();

  world.update(dt, elapsed, heroZ, progress);

  // Dynamic Portrait Action Camera (Hero-frames Mika completely ABOVE title card, and frames 2026+Disco Ball in open twilight sky!)
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  if (phase === 'title') {
    desiredPos.set(0.85 + Math.sin(elapsed * 0.45) * 0.45, 2.35, 5.25);
    desiredLook.set(0, 0.85, -14);
  } else if (phase === 'victory') {
    // Heroic centered Sky-Stage framing: Mika smiling with raised fist in center-foreground + blazing 2027 & fireworks soaring above!
    desiredPos.set(Math.sin(elapsed * 0.48) * 0.65, 2.55, FINISH_Z - 5.2);
    desiredLook.set(0, 3.35, FINISH_Z - 34);
  } else {
    // Slight athletic 3/4 shoulder offset so Mika's white jacket, jetpack & flowing scarf read dynamically!
    desiredPos.set(heroX * 0.54 + 0.48, Math.max(3.5, heroY + 3.35), heroZ + 8.3);
    desiredLook.set(heroX * 0.30, Math.max(2.7, heroY + 2.65), heroZ - 18.0);
  }

  camPos.lerp(desiredPos, Math.min(1, dt * 7.5));
  camLook.lerp(desiredLook, Math.min(1, dt * 8.5));
  const sx = (Math.random() - 0.5) * shakeAmt;
  const sy = (Math.random() - 0.5) * shakeAmt;
  camera.position.set(camPos.x + sx, camPos.y + sy, camPos.z);
  camera.lookAt(camLook);

  drawFXOverlay(elapsed);
  postFX.render(scene, camera, fx, elapsed);
}

// Read-only QA inspection hook
window.__EXPRESS_STATE__ = () => ({
  phase,
  heroX: Number(heroX.toFixed(2)),
  heroY: Number(heroY.toFixed(2)),
  heroZ: Number(heroZ.toFixed(1)),
  score,
  ringCount,
  dronesSmashed,
  combo,
  styleRank,
  energy,
  clock: clockValEl.textContent,
});

onResize();
resetRun(false);
requestAnimationFrame(tick);
