import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function toTex(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Spider-Verse Hand-Inked Sunlit-Twilight Rooftop Concrete Texture (Bright Warm Mauve-Slate -> Crisp Shadow Readability!)
function createRooftopTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');

  // Warm sunlit twilight lavender-concrete (just like OLLIE! 2027's bright readable street surface!)
  g.fillStyle = '#9285a8';
  g.fillRect(0, 0, S, S);

  // Subtle alternating sunlit concrete slab panels
  g.fillStyle = 'rgba(255, 232, 218, 0.14)';
  g.fillRect(0, 0, S, 128);
  g.fillRect(0, 256, S, 128);

  // Bold hand-inked expansion seams
  g.strokeStyle = 'rgba(24, 14, 42, 0.36)';
  g.lineWidth = 4.5;
  for (let y = 0; y < S; y += 128) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke();
  }
  for (let x = 0; x < S; x += 170) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke();
  }

  // Ben-Day halftone comic shadow dot strips along side ledges
  g.fillStyle = 'rgba(34, 18, 62, 0.24)';
  for (let y = 12; y < S; y += 18) {
    for (let x = 14; x < 74; x += 18) {
      g.beginPath(); g.arc(x, y, 3.8, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(S - x, y, 3.8, 0, Math.PI * 2); g.fill();
    }
  }

  // Bold bright cream street crosswalk / parkour runner guide chevrons & lane stripes!
  g.fillStyle = 'rgba(255, 248, 230, 0.56)';
  for (let y = 18; y < S; y += 64) {
    g.fillRect(S * 0.333 - 4, y, 8, 34);
    g.fillRect(S * 0.666 - 4, y, 8, 34);
  }
  // Spray-painted street-art forward arrow stencil in center lane!
  g.fillStyle = 'rgba(184, 255, 44, 0.28)';
  g.beginPath();
  g.moveTo(S * 0.5, 165);
  g.lineTo(S * 0.5 + 36, 212);
  g.lineTo(S * 0.5 + 16, 212);
  g.lineTo(S * 0.5 + 16, 248);
  g.lineTo(S * 0.5 - 16, 248);
  g.lineTo(S * 0.5 - 16, 212);
  g.lineTo(S * 0.5 - 36, 212);
  g.closePath();
  g.fill();

  // Crisp amber-gold & ink comic safety curb stripes on outer edges
  g.fillStyle = '#ffc244';
  g.fillRect(0, 0, 20, S);
  g.fillRect(S - 20, 0, 20, S);
  g.fillStyle = '#181028';
  for (let y = 0; y < S; y += 48) {
    g.fillRect(0, y, 20, 20);
    g.fillRect(S - 20, y + 24, 20, 20);
  }

  return toTex(c, 1, 2);
}

// Hand-Inked Multi-Story Brownstone / Neon Twilight Apartment Facade Texture!
function createFacadeTex(baseHex, trimHex, seed = 1) {
  const W = 256, H = 512;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  g.fillStyle = baseHex;
  g.fillRect(0, 0, W, H);

  // Comic ink brickwork horizontal lines & halftone shading at bottom
  g.strokeStyle = 'rgba(18, 11, 30, 0.26)';
  g.lineWidth = 2.5;
  for (let y = 16; y < H; y += 22) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
  g.fillStyle = 'rgba(18, 10, 34, 0.22)';
  for (let y = H * 0.62; y < H; y += 16) {
    for (let x = 8; x < W; x += 16) {
      const r = ((y - H * 0.62) / (H * 0.38)) * 4.6;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  }

  // Stylized illuminated twilight apartment windows (warm amber, cyan, peach, dark violet)
  const cols = 3, rows = 6;
  const winCols = ['#ffcf56', '#ffe38a', '#5ce6ff', '#ff7b9c', '#2a1d48', '#2a1d48'];
  for (let r = 0; r < rows; r++) {
    for (let cl = 0; cl < cols; cl++) {
      const wx = 22 + cl * 76;
      const wy = 24 + r * 80;
      const pick = Math.floor(hash((r * 7 + cl * 13 + seed * 31)) * winCols.length);
      const col = winCols[pick];

      // Thick black comic ink window frame
      g.fillStyle = '#140c24';
      g.fillRect(wx - 4, wy - 4, 54, 62);
      g.fillStyle = col;
      g.fillRect(wx, wy, 46, 54);

      // Diagonal comic glass reflection sheen on lit windows
      if (col !== '#2a1d48') {
        g.fillStyle = 'rgba(255, 255, 255, 0.36)';
        g.beginPath();
        g.moveTo(wx + 4, wy + 50);
        g.lineTo(wx + 24, wy + 4);
        g.lineTo(wx + 34, wy + 4);
        g.lineTo(wx + 14, wy + 50);
        g.closePath();
        g.fill();
      }
      // Window sash mullions + sill
      g.fillStyle = '#140c24';
      g.fillRect(wx, wy + 25, 46, 4);
      g.fillRect(wx + 21, wy, 4, 54);
      g.fillStyle = trimHex;
      g.fillRect(wx - 6, wy + 54, 58, 7);
      g.strokeStyle = '#140c24';
      g.lineWidth = 3;
      g.strokeRect(wx - 6, wy + 54, 58, 7);
    }
  }

  return toTex(c, 1, 1);
}

// Vibrant Comic Launch Ramp Texture (Warm Golden-Orange Wood + Bold Red Chevrons + Halftone Corner Accent!)
function createRampTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');

  g.fillStyle = '#f2a44c';
  g.fillRect(0, 0, S, S);

  // Comic ink wood plank lines
  g.strokeStyle = 'rgba(24, 14, 38, 0.30)';
  g.lineWidth = 3;
  for (let x = 32; x < S; x += 32) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke();
  }

  // Bold crimson-coral forward launch chevrons with black ink outlines!
  for (let i = 0; i < 3; i++) {
    const cy = 62 + i * 64;
    g.beginPath();
    g.moveTo(46, cy + 28);
    g.lineTo(128, cy - 22);
    g.lineTo(210, cy + 28);
    g.lineTo(210, cy + 52);
    g.lineTo(128, cy + 4);
    g.lineTo(46, cy + 52);
    g.closePath();
    g.fillStyle = '#ff4458';
    g.fill();
    g.strokeStyle = '#160d26';
    g.lineWidth = 6;
    g.stroke();
  }

  // Spider-Verse halftone dot cluster in upper-right corner
  g.fillStyle = 'rgba(24, 12, 42, 0.42)';
  for (let y = 16; y < 86; y += 14) {
    for (let x = 180; x < 246; x += 14) {
      g.beginPath(); g.arc(x, y, 4.2, 0, Math.PI * 2); g.fill();
    }
  }

  return toTex(c, 1, 1);
}

// Neon Graphic Comic Rooftop Billboard Canvas Texture ("DISCO", "LIVE 98.6", "2027", "PARTY!")
function createBillboardTex(label, bgHex, fgHex, accentHex) {
  const W = 512, H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  g.fillStyle = bgHex;
  g.fillRect(0, 0, W, H);

  // Halftone background dot wave
  g.fillStyle = accentHex;
  for (let y = 18; y < H; y += 22) {
    for (let x = 18; x < W; x += 22) {
      const r = 3 + Math.sin(x * 0.02 + y * 0.02) * 2.4;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  }

  // Bold comic outer frame
  g.strokeStyle = '#140c24';
  g.lineWidth = 18;
  g.strokeRect(9, 9, W - 18, H - 18);
  g.strokeStyle = fgHex;
  g.lineWidth = 6;
  g.strokeRect(24, 24, W - 48, H - 48);

  // Chunky italicized comic headline with drop shadow
  g.font = 'italic 900 108px Impact, "Arial Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#140c24';
  g.fillText(label, W * 0.5 + 8, H * 0.5 + 8);
  g.lineWidth = 10;
  g.strokeStyle = '#140c24';
  g.strokeText(label, W * 0.5, H * 0.5);
  g.fillStyle = fgHex;
  g.fillText(label, W * 0.5, H * 0.5);

  return toTex(c, 1, 1);
}

// Massive Skyline Landmark Neon Sign Texture ("2026" -> flips to blazing "2027" at Midnight!)
export function createYearSignTex(yearStr, is2027 = false) {
  const W = 512, H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  g.clearRect(0, 0, W, H);

  // Radiant halftone aura halo behind the towering neon skyline digits
  const rad = g.createRadialGradient(W * 0.5, H * 0.5, 22, W * 0.5, H * 0.5, W * 0.48);
  if (is2027) {
    rad.addColorStop(0, 'rgba(184, 255, 44, 0.85)');
    rad.addColorStop(0.5, 'rgba(255, 212, 66, 0.45)');
    rad.addColorStop(1, 'rgba(255, 92, 148, 0)');
  } else {
    rad.addColorStop(0, 'rgba(255, 118, 92, 0.72)');
    rad.addColorStop(0.55, 'rgba(255, 86, 152, 0.34)');
    rad.addColorStop(1, 'rgba(255, 86, 152, 0)');
  }
  g.fillStyle = rad;
  g.fillRect(0, 0, W, H);

  // Halftone Ben-Day dots across the sign glow
  g.fillStyle = is2027 ? 'rgba(255, 248, 180, 0.55)' : 'rgba(255, 220, 190, 0.48)';
  for (let y = 26; y < H - 26; y += 16) {
    for (let x = 24; x < W - 24; x += 16) {
      const d = Math.hypot((x - W * 0.5) / (W * 0.44), (y - H * 0.5) / (H * 0.44));
      if (d < 1.0) {
        g.beginPath(); g.arc(x, y, (1 - d) * 4.4, 0, Math.PI * 2); g.fill();
      }
    }
  }

  g.font = '900 172px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';

  // Crisp comic outline + glowing neon tube core
  g.lineWidth = 22;
  g.strokeStyle = is2027 ? '#ff4f7b' : '#ff6b4a';
  g.strokeText(yearStr, W * 0.5, H * 0.54);

  g.lineWidth = 10;
  g.strokeStyle = '#fff9e6';
  g.strokeText(yearStr, W * 0.5, H * 0.54);

  g.fillStyle = is2027 ? '#b8ff2c' : '#fff0b8';
  g.fillText(yearStr, W * 0.5, H * 0.54);

  return toTex(c, 1, 1);
}

// Striped Red-and-Cream Storefront Awning Texture
function createAwningTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  for (let x = 0; x < S; x += 32) {
    g.fillStyle = (x / 32) % 2 === 0 ? '#ff4a4a' : '#fff5e6';
    g.fillRect(x, 0, 32, S);
    g.fillStyle = '#140c24';
    g.fillRect(x, 0, 3, S);
  }
  return toTex(c, 1, 1);
}

// Halftone Shockwave Ring Sprite (Pops on Landings & Smashes!)
function createShockwaveTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);

  // Outer crisp comic-ink ring + glowing cyan inner ring + halftone dots
  g.strokeStyle = '#140c24';
  g.lineWidth = 18;
  g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.stroke();

  g.strokeStyle = '#4ef2ff';
  g.lineWidth = 10;
  g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.stroke();

  g.fillStyle = '#b8ff2c';
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    g.beginPath();
    g.arc(128 + Math.cos(a) * 74, 128 + Math.sin(a) * 74, 5.2, 0, Math.PI * 2);
    g.fill();
  }
  return toTex(c, 1, 1);
}

// Comic Starburst Impact Flash ("POW!" / "SMASH!" burst sprite)
function createStarburstTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  const spikes = 12;
  g.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 116 : 56;
    const x = 128 + Math.cos(a) * r;
    const y = 128 + Math.sin(a) * r;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  g.fillStyle = '#ffe038';
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = '#140c24';
  g.stroke();

  // Inner hot-white flash
  g.beginPath();
  g.arc(128, 128, 42, 0, Math.PI * 2);
  g.fillStyle = '#ffffff';
  g.fill();
  return toTex(c, 1, 1);
}

export function createRooftopTextures() {
  return {
    rooftop: createRooftopTex(),
    facadeTerra: createFacadeTex('#c65b4a', '#e8a27c', 1),
    facadeTeal: createFacadeTex('#358a7e', '#8cd4c6', 2),
    facadeIndigo: createFacadeTex('#4c437c', '#988cd6', 3),
    facadeOchre: createFacadeTex('#c9853b', '#f2c27a', 4),
    ramp: createRampTex(),
    awning: createAwningTex(),
    billDisco: createBillboardTex('DISCO', '#ff3b7f', '#ffe84a', 'rgba(30,10,50,0.28)'),
    bill2027: createBillboardTex('2027!', '#26144d', '#b8ff2c', 'rgba(78,242,255,0.26)'),
    billRadio: createBillboardTex('98.6 FM', '#19b8d4', '#fff8d6', 'rgba(20,12,44,0.24)'),
    billLive: createBillboardTex('MIDNIGHT', '#ff6438', '#ffffff', 'rgba(40,12,30,0.24)'),
    year2026: createYearSignTex('2026', false),
    year2027: createYearSignTex('2027', true),
    shockwave: createShockwaveTex(),
    starburst: createStarburstTex(),
  };
}
