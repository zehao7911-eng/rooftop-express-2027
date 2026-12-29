import * as THREE from '../vendor/three.module.min.js';
import { toonMat, addInkOutline } from './toon.js';

export const LANES = [-2.35, 0, 2.35];
export const FINISH_Z = -650;

function inked(geo, mat, thick = 0.05) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (thick > 0) addInkOutline(m, thick);
  return m;
}

// Builds the Living Spider-Verse Alder City Twilight Skyline, Hand-Crafted 650m Rooftop Course & Comic VFX Pools!
export function createRooftopWorld(scene, tex) {
  const root = new THREE.Group();
  scene.add(root);

  // 1. Spider-Verse Halftone Twilight Sky Dome (follows player Z so horizon stays infinite!)
  const skyUniforms = {
    uTime: { value: 0 },
    uMidnight: { value: 0 },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uMidnight;
      varying vec3 vDir;

      void main() {
        float y = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
        // Deep twilight indigo zenith -> vivid magenta-violet -> glowing coral-peach horizon!
        vec3 zenith  = mix(vec3(0.14, 0.07, 0.34), vec3(0.08, 0.05, 0.24), uMidnight);
        vec3 midSky  = mix(vec3(0.50, 0.17, 0.56), vec3(0.38, 0.12, 0.58), uMidnight);
        vec3 horizon = mix(vec3(1.00, 0.55, 0.44), vec3(1.00, 0.42, 0.62), uMidnight);

        vec3 col = mix(horizon, midSky, smoothstep(0.42, 0.64, y));
        col = mix(col, zenith, smoothstep(0.62, 0.88, y));

        // Authentic Spider-Verse Ben-Day Halftone Sky Dot Band along mid-horizon!
        vec2 p = vec2(atan(vDir.x, -vDir.z) * 16.0, vDir.y * 34.0);
        vec2 cell = fract(p) - 0.5;
        float band = smoothstep(0.02, 0.26, vDir.y) * smoothstep(0.52, 0.18, vDir.y);
        float dotR = mix(0.10, 0.38, band);
        float dotM = smoothstep(dotR, dotR - 0.08, length(cell));
        col = mix(col, mix(vec3(1.0, 0.68, 0.58), vec3(0.75, 1.0, 0.25), uMidnight * 0.35), dotM * band * 0.34);

        // Crisp stylized graphic twilight moon disc upper-left
        vec3 moonDir = normalize(vec3(-0.34, 0.36, -0.86));
        float mDist = length(vDir - moonDir);
        float moon = smoothstep(0.135, 0.122, mDist);
        col = mix(col, vec3(1.0, 0.92, 0.78), moon * 0.42);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(180, 28, 18), skyMat);
  root.add(skyDome);

  // 2. Massive Vertical Skyline Backdrop + Iconic Towering `2026` -> `2027` Disco Tower Landmark!
  // Follows player loosely with dramatic parallax so the giant glowing `2026` tower looms large in upper portrait view!
  const skylineGroup = new THREE.Group();
  root.add(skylineGroup);

  const towerMat = toonMat(0x281a52, { bands: 2 });
  const towerAccentMat = toonMat(0x3b2672, { bands: 2 });

  // Central Art-Deco Midnight Skyscraper (Disco Ball + "2026" BOTH framed cleanly BELOW the top HUD bar!)
  const mainTower = new THREE.Mesh(new THREE.BoxGeometry(16, 52, 14), towerMat);
  mainTower.position.set(0, 11, -98);
  addInkOutline(mainTower, 0.35);
  skylineGroup.add(mainTower);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(10.5, 8, 10), towerAccentMat);
  crown.position.set(0, 39.5, -98);
  addInkOutline(crown, 0.28);
  skylineGroup.add(crown);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.5, 8, 8), toonMat(0x5a40a4));
  spire.position.set(0, 46, -98);
  skylineGroup.add(spire);

  // Full Spinning Faceted Midnight Disco-Fireworks Ball Cleanly Below Top HUD Right Above "2026"!
  const discoBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.5, 1),
    new THREE.MeshBasicMaterial({ color: 0xffe46b })
  );
  discoBall.position.set(0, 36.8, -87);
  addInkOutline(discoBall, 0.30);
  skylineGroup.add(discoBall);

  const discoWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.62, 1),
    new THREE.MeshBasicMaterial({ color: 0xff428a, wireframe: true })
  );
  discoBall.add(discoWire);

  // Lit glowing window grid right on the central Midnight Tower front face
  const winLitGold = new THREE.MeshBasicMaterial({ color: 0xffd254 });
  const winLitCyan = new THREE.MeshBasicMaterial({ color: 0x4ef2ff });
  const winGeo = new THREE.PlaneGeometry(1.3, 1.9);
  for (let r = 0; r < 10; r++) {
    for (let c = -2; c <= 2; c++) {
      if ((r * 5 + c * 3 + 17) % 3 === 0) continue;
      const w = new THREE.Mesh(winGeo, (r + c) % 4 === 0 ? winLitCyan : winLitGold);
      w.position.set(c * 2.4, -2 + r * 3.5, -90.6);
      skylineGroup.add(w);
    }
  }

  // MASSIVE GLOWING HALFTONE NEON "2026" -> "2027" SKYLINE SIGN (Crisply seated below Disco Ball!)
  const yearSignMat = new THREE.MeshBasicMaterial({
    map: tex.year2026,
    transparent: true,
    depthWrite: false,
  });
  const yearSign = new THREE.Mesh(new THREE.PlaneGeometry(29, 14.5), yearSignMat);
  yearSign.position.set(0, 26.8, -86);
  skylineGroup.add(yearSign);

  // Flanking Metropolitan Skyline Silhouettes (Stepped lower so Halftone Magenta-Coral Sky breathes across top 35%!)
  const flankSpecs = [
    [-26, 10, -110, 15, 44, 0x2c1b5c],
    [26, 12, -108, 15, 48, 0x321f66],
    [-46, 6, -122, 18, 40, 0x24154a],
    [46, 8, -120, 18, 42, 0x281854],
    [-16, 4, -116, 12, 34, 0x3a2672],
    [16, 5, -114, 12, 36, 0x3a2672],
  ];
  for (const [bx, by, bz, bw, bh, col] of flankSpecs) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 14), toonMat(col, { bands: 2 }));
    b.position.set(bx, by, bz);
    addInkOutline(b, 0.35);
    skylineGroup.add(b);
    for (let r = 0; r < 7; r++) {
      for (let c = -1; c <= 1; c++) {
        if ((r + c + bx) % 2 === 0) continue;
        const w = new THREE.Mesh(winGeo, (r + c) % 3 === 0 ? winLitCyan : winLitGold);
        w.position.set(bx + c * 3.8, by - bh * 0.25 + r * 5.2, bz + 7.2);
        skylineGroup.add(w);
      }
    }
  }

  // 3. Shared World Materials
  const roofTopMat = toonMat(0xffffff, { map: tex.rooftop, bands: 2 });
  const roofBodyMats = [
    toonMat(0xffffff, { map: tex.facadeTerra, bands: 2 }),
    toonMat(0xffffff, { map: tex.facadeTeal, bands: 2 }),
    toonMat(0xffffff, { map: tex.facadeIndigo, bands: 2 }),
    toonMat(0xffffff, { map: tex.facadeOchre, bands: 2 }),
  ];
  const ledgeMat = toonMat(0x2a1f44, { bands: 2 });
  const rampMat = toonMat(0xffffff, { map: tex.ramp, bands: 2 });
  const ringMat = toonMat(0xffd842, { bands: 2, emissive: 0x8a5200, emissiveIntensity: 0.45 });
  const padMat = toonMat(0x3cf2ff, { bands: 2, emissive: 0x0e8ca8, emissiveIntensity: 0.55 });
  const anchorCoreMat = toonMat(0xb8ff2c, { bands: 2, emissive: 0x548c00, emissiveIntensity: 0.72 });
  const anchorRingMat = toonMat(0x3cf2ff, { bands: 2, emissive: 0x16a4c2, emissiveIntensity: 0.65 });
  const pipeMat = toonMat(0xff3e7f, { bands: 2, emissive: 0x620c2c, emissiveIntensity: 0.32 });
  const awningMat = toonMat(0xffffff, { map: tex.awning, bands: 2 });
  const billMats = [
    new THREE.MeshBasicMaterial({ map: tex.billDisco }),
    new THREE.MeshBasicMaterial({ map: tex.bill2027 }),
    new THREE.MeshBasicMaterial({ map: tex.billRadio }),
    new THREE.MeshBasicMaterial({ map: tex.billLive }),
  ];

  // Dynamic Course Collections
  const platforms = []; // { zStart, zEnd, y, width }
  const ramps = [];     // { x, y, z, w, len, mesh }
  const anchors = [];   // { x, y, z, mesh, ring, used }
  const pads = [];      // { x, y, z, mesh }
  const drones = [];    // { x, y, z, baseX, baseY, phase, mesh, smashed }
  const slides = [];    // { y, z, mesh, cleared }
  const rings = [];     // { x, y, z, mesh, collected }

  const courseGroup = new THREE.Group();
  root.add(courseGroup);

  // Helper: Add a Multi-Story Inked Rooftop Deck Segment (z runs 0 -> negative!)
  function addRooftop(zFront, zBack, y = 0, styleIdx = 0) {
    const len = zFront - zBack; // positive length
    const midZ = (zFront + zBack) * 0.5;
    const width = 8.4;

    // Top walkable concrete slab
    const topSlab = inked(new THREE.BoxGeometry(width, 0.5, len), roofTopMat, 0.06);
    topSlab.position.set(0, y - 0.25, midZ);
    courseGroup.add(topSlab);

    // Tall inked building body underneath
    const body = inked(new THREE.BoxGeometry(width - 0.2, 26, len - 0.2), roofBodyMats[styleIdx % 4], 0.08);
    body.position.set(0, y - 13.5, midZ);
    courseGroup.add(body);

    // Crisp dark architectural cornice rails on left & right edges
    for (const sx of [-1, 1]) {
      const curb = inked(new THREE.BoxGeometry(0.32, 0.42, len), ledgeMat, 0.035);
      curb.position.set(sx * (width * 0.5 + 0.06), y + 0.16, midZ);
      courseGroup.add(curb);
    }

    platforms.push({ zFront, zBack, y, halfW: width * 0.5 });
  }

  // Helper: Add Decorative Flanking Multi-Story Brownstones (Stepped Height -> Wide Open Halftone Twilight Sky!) + Angled Billboards + Rooftop AC/Lamps!
  function buildStreetDecor() {
    const pennantColors = [0xff4458, 0xb8ff2c, 0x3cf2ff, 0xffd842, 0xff62b8];
    const poleMat = toonMat(0x23193c, { bands: 2 });
    const acMat = toonMat(0xd4dce8, { bands: 2 });
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe482 });

    for (let z = 6; z >= FINISH_Z - 35; z -= 24) {
      const idx = Math.abs(Math.round(z / 24));
      for (const side of [-1, 1]) {
        const bw = 9.0 + (idx % 3) * 1.8;
        // Stepped shorter brownstone heights (15..23) so magenta-coral halftone sky & 2026 Disco Tower breathe wide open!
        const bh = 16 + ((idx * 5 + (side > 0 ? 3 : 0)) % 9);
        const bx = side * (11.8 + bw * 0.5);
        const bMat = roofBodyMats[(idx + (side > 0 ? 2 : 0)) % 4];

        const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 19), bMat);
        bldg.position.set(bx, bh * 0.5 - 12.5, z - 8);
        addInkOutline(bldg, 0.14);
        courseGroup.add(bldg);

        // Striped storefront awning jutting over the alley!
        if (idx % 2 === 0) {
          const aw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 6.2), awningMat);
          aw.position.set(side * 10.4, 2.2, z - 6);
          aw.rotation.z = side * 0.34;
          addInkOutline(aw, 0.05);
          courseGroup.add(aw);
        }

        // Angled Inward (24°) Vibrant Comic Neon Billboard -> Readable Straight Down the Portrait Alley!
        if ((idx + (side > 0 ? 1 : 0)) % 2 === 0) {
          const bill = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.6, 7.2), billMats[(idx + (side > 0 ? 1 : 0)) % 4]);
          bill.position.set(side * 9.8, 6.2 + (idx % 2) * 1.6, z - 12);
          bill.rotation.y = side * 0.42;
          addInkOutline(bill, 0.09);
          courseGroup.add(bill);
        }

        // Peripheral Rooftop Storytelling Clutter (Low warm streetlamps & inked AC units — NEVER block upper neon billboards!)
        const lampX = side * 4.55;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.8, 6), poleMat);
        post.position.set(lampX, 1.35, z - 2);
        courseGroup.add(post);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), lampGlowMat);
        bulb.position.set(lampX - side * 0.25, 2.82, z - 2);
        addInkOutline(bulb, 0.032);
        courseGroup.add(bulb);

        if (idx % 2 === 1) {
          const ac = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 1.35), acMat);
          ac.position.set(side * 5.05, 0.35, z - 15);
          addInkOutline(ac, 0.045);
          courseGroup.add(ac);
        }

        // Rooftop Water Tower silhouette
        if (idx % 3 === 1 && side === -1) {
          const wt = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 3.2, 10), toonMat(0xb46246, { bands: 2 }));
          wt.position.set(bx + 1.2, bh - 10.6, z - 9);
          addInkOutline(wt, 0.08);
          courseGroup.add(wt);
          const wtRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.4, 10), toonMat(0x2d2248, { bands: 2 }));
          wtRoof.position.set(bx + 1.2, bh - 8.3, z - 9);
          addInkOutline(wtRoof, 0.08);
          courseGroup.add(wtRoof);
        }
      }

      // Festive Overhead "HAPPY NEW YEAR" Comic Pennant String
      if (idx % 2 === 1 && z < -10 && z > FINISH_Z + 12) {
        const py = 6.8 + (idx % 2) * 0.9;
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 23, 6), poleMat);
        wire.rotation.z = Math.PI * 0.5;
        wire.position.set(0, py, z - 6);
        courseGroup.add(wire);

        for (let p = -6; p <= 6; p++) {
          const flag = new THREE.Mesh(
            new THREE.ConeGeometry(0.40, 0.88, 3),
            toonMat(pennantColors[(Math.abs(p) + idx) % pennantColors.length], { bands: 2 })
          );
          flag.rotation.x = Math.PI;
          flag.position.set(p * 1.45, py - 0.48 - Math.cos((p / 6) * Math.PI * 0.5) * 0.40, z - 6);
          addInkOutline(flag, 0.035);
          courseGroup.add(flag);
        }
      }
    }
  }

  // Helper: Add Chevron Launch Ramp
  function addRamp(lane, z, y = 0) {
    const x = LANES[lane];
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(4.2, 0);
    shape.lineTo(4.2, 1.55);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 2.35, bevelEnabled: false });
    geo.center();
    // Orient ramp sloping UP toward -Z
    geo.rotateY(Math.PI * 0.5);
    const m = inked(geo, rampMat, 0.055);
    m.position.set(x, y + 0.77, z);
    courseGroup.add(m);
    ramps.push({ x, y, z, halfW: 1.45, len: 4.4, mesh: m });
  }

  // Helper: Add Overhead Glowing Neon Grapple Anchor!
  function addAnchor(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const core = inked(new THREE.OctahedronGeometry(0.55, 0), anchorCoreMat, 0.055);
    g.add(core);

    const ring = inked(new THREE.TorusGeometry(1.05, 0.11, 8, 20), anchorRingMat, 0.04);
    g.add(ring);

    // Subtle vertical glowing drop-guide laser bead so player spots Grapple Anchors 30m ahead!
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 3.8, 6),
      new THREE.MeshBasicMaterial({ color: 0xb8ff2c, transparent: true, opacity: 0.36 })
    );
    beacon.position.y = -2.0;
    g.add(beacon);

    courseGroup.add(g);
    anchors.push({ x, y, z, mesh: g, ring, core, used: false });
  }

  // Helper: Add Electric Cyan Skylight Bounce Pad
  function addBouncePad(lane, z, y = 0) {
    const x = LANES[lane];
    const g = new THREE.Group();
    g.position.set(x, y + 0.16, z);
    const pad = inked(new THREE.BoxGeometry(2.15, 0.32, 2.8), padMat, 0.05);
    g.add(pad);
    const rim = inked(new THREE.BoxGeometry(2.35, 0.14, 3.0), ledgeMat, 0.04);
    rim.position.y = -0.10;
    g.add(rim);
    courseGroup.add(g);
    pads.push({ x, y, z, halfW: 1.35, halfLen: 1.65, mesh: g });
  }

  // Helper: Add `2026` Glitch-Drone Target (Smashable in Mid-Air or Sprint-Jump for POW! Bounce Chain!)
  function addDrone(lane, z, y = 2.0, bob = true) {
    const x = LANES[lane];
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const body = inked(new THREE.OctahedronGeometry(0.68, 1), toonMat(0xff4458, { bands: 2, emissive: 0x5c0c18, emissiveIntensity: 0.35 }), 0.055);
    g.add(body);

    // Glowing electric-yellow visor eye
    const visor = inked(new THREE.BoxGeometry(0.76, 0.24, 0.26), toonMat(0xffe042, { bands: 2, emissive: 0x8a6400, emissiveIntensity: 0.55 }), 0.025);
    visor.position.set(0, 0.04, 0.58);
    g.add(visor);

    // Orbiting dark-ink & cyan gyro-ring
    const halo = inked(new THREE.TorusGeometry(0.95, 0.075, 6, 16), toonMat(0x3cf2ff, { bands: 2, emissive: 0x0c7894, emissiveIntensity: 0.5 }), 0.028);
    halo.rotation.x = Math.PI * 0.42;
    g.add(halo);

    courseGroup.add(g);
    drones.push({ x, y, z, baseX: x, baseY: y, phase: Math.random() * 6.28, bob, mesh: g, halo, smashed: false });
  }

  // Helper: Add Overhead Neon Pipe Slide Barrier
  function addSlideBarrier(z, y = 0) {
    const g = new THREE.Group();
    g.position.set(0, y, z);
    // Twin side stanchions + vibrant pink-red horizontal neon pipe at head height (y = 1.65)
    for (const sx of [-3.75, 3.75]) {
      const post = inked(new THREE.CylinderGeometry(0.18, 0.20, 2.7, 8), ledgeMat, 0.04);
      post.position.set(sx, 1.35, 0);
      g.add(post);
    }
    const bar = inked(new THREE.CylinderGeometry(0.32, 0.32, 8.0, 10), pipeMat, 0.055);
    bar.rotation.z = Math.PI * 0.5;
    bar.position.y = 1.85;
    g.add(bar);

    // Bright cyan "SLIDE!" chevron indicator bar underneath
    const sign = inked(new THREE.BoxGeometry(2.6, 0.44, 0.16), toonMat(0x3cf2ff, { bands: 2, emissive: 0x0a6c85, emissiveIntensity: 0.45 }), 0.035);
    sign.position.set(0, 2.48, 0.22);
    g.add(sign);

    courseGroup.add(g);
    slides.push({ y, z, mesh: g, cleared: false });
  }

  // Helper: Add Sparkling Golden Ring with Bright Comic Specular Inner Core!
  const ringGeo = new THREE.TorusGeometry(0.46, 0.11, 8, 16);
  const ringShineGeo = new THREE.TorusGeometry(0.46, 0.045, 6, 16);
  const ringShineMat = new THREE.MeshBasicMaterial({ color: 0xfffad0 });
  function addRing(x, y, z) {
    const m = inked(ringGeo, ringMat, 0.036);
    const shine = new THREE.Mesh(ringShineGeo, ringShineMat);
    shine.position.z = 0.06;
    m.add(shine);
    m.position.set(x, y, z);
    courseGroup.add(m);
    rings.push({ x, y, z, mesh: m, collected: false });
  }

  function addRingArc(lane, zStart, zEnd, yBase, yPeak, count = 5) {
    const x = LANES[lane];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const z = zStart + (zEnd - zStart) * t;
      const y = yBase + Math.sin(t * Math.PI) * yPeak;
      addRing(x, y, z);
    }
  }

  // 4. Final Midnight `2027` Core Switch atop the Grand Sky-Stage (`z = FINISH_Z`)!
  const finaleGroup = new THREE.Group();
  finaleGroup.position.set(0, 0, FINISH_Z);
  courseGroup.add(finaleGroup);

  // Grand glowing neon stage arch framing the Midnight Core
  const archLeft = inked(new THREE.BoxGeometry(0.65, 9.2, 0.65), toonMat(0x2d1d58), 0.06);
  archLeft.position.set(-4.3, 4.6, 0);
  finaleGroup.add(archLeft);
  const archRight = inked(new THREE.BoxGeometry(0.65, 9.2, 0.65), toonMat(0x2d1d58), 0.06);
  archRight.position.set(4.3, 4.6, 0);
  finaleGroup.add(archRight);
  const archTop = inked(new THREE.BoxGeometry(9.6, 2.4, 0.9), billMats[1], 0.08);
  archTop.position.set(0, 9.6, 0);
  finaleGroup.add(archTop);

  // Giant Pulsing `2026` Glitch-Core Switch (Smashed by Mika at 00:00 to ignite 2027!)
  const finaleCore = new THREE.Group();
  finaleCore.position.set(0, 2.6, 2.0);
  const coreInner = inked(new THREE.IcosahedronGeometry(1.55, 0), toonMat(0xff4458, { bands: 2, emissive: 0x921226, emissiveIntensity: 0.6 }), 0.08);
  finaleCore.add(coreInner);
  const coreOuter = inked(new THREE.TorusGeometry(2.25, 0.14, 8, 22), toonMat(0xb8ff2c, { bands: 2, emissive: 0x5c8c00, emissiveIntensity: 0.65 }), 0.045);
  finaleCore.add(coreOuter);
  finaleGroup.add(finaleCore);

  // 5. Build the Hand-Crafted 650m 3-District Rooftop Express Course!
  function buildCourse() {
    // DISTRICT 1: BROWNSTONE ROOFTOPS (z = 12 .. -220) — Instant 3-Second Hook!
    addRooftop(14, -76, 0, 0);
    // Immediate golden ring lead-in + first Chevron Ramp + Mid-Air Drone right at z = -22..-46!
    addRingArc(1, -10, -24, 1.0, 0.2, 4);
    addRamp(1, -28, 0);
    addRingArc(1, -32, -46, 2.0, 2.8, 5);
    addDrone(1, -40, 3.3, false); // First smashable 2026 Glitch-Drone right off the first ramp!
    addRingArc(0, -54, -70, 1.0, 0.1, 4);
    addDrone(2, -62, 1.8, true);

    // GAP 1 (-76 -> -96): FIRST HEROIC GRAPPLE CHASM!
    addAnchor(0, 6.4, -85);
    addRingArc(1, -78, -94, 2.6, 2.2, 5);

    addRooftop(-96, -162, 0.4, 1);
    addSlideBarrier(-112, 0.4);
    addRingArc(1, -106, -118, 0.8, 0.0, 4);
    addBouncePad(2, -126, 0.4);
    addRingArc(2, -130, -148, 2.2, 3.5, 5);
    addDrone(2, -140, 4.4, false);
    addDrone(0, -152, 2.2, true);
    addRamp(1, -156, 0.4);

    // GAP 2 (-162 -> -184): Ramp Vault + Mid-Air Grapple Chain!
    addAnchor(0, 6.8, -173);
    addRingArc(1, -165, -182, 2.8, 2.5, 5);

    // DISTRICT 2: NEON BILLBOARD ALLEY (z = -184 .. -430) — High-Speed Combos & Double Bounce!
    addRooftop(-184, -264, 0.8, 2);
    addRingArc(0, -192, -206, 1.8, 0.2, 4);
    addDrone(0, -210, 2.4, true);
    addSlideBarrier(-224, 0.8);
    addRingArc(2, -220, -232, 1.2, 0.0, 4);
    addBouncePad(1, -240, 0.8);
    addDrone(1, -252, 4.8, false);
    addRingArc(1, -244, -260, 2.6, 3.2, 5);

    // GAP 3 (-264 -> -290): Twin-Anchor Spider-Verse Sky-Swing!
    addAnchor(-1.6, 6.8, -275);
    addRingArc(0, -267, -287, 3.0, 2.4, 5);
    addDrone(0, -278, 3.8, false);

    addRooftop(-290, -372, 1.2, 3);
    addRamp(0, -304, 1.2);
    addRingArc(0, -308, -324, 2.8, 2.9, 5);
    addDrone(0, -316, 4.4, false);
    addSlideBarrier(-336, 1.2);
    addBouncePad(2, -352, 1.2);
    addRingArc(2, -356, -370, 2.8, 3.2, 5);

    // GAP 4 (-372 -> -398): High-Altitude Neon Chasm!
    addAnchor(1.4, 7.4, -384);
    addRingArc(2, -375, -395, 3.4, 2.5, 5);

    // DISTRICT 3: MIDNIGHT SKY-BRIDGE & FINAL 2027 TOWER APPROACH (z = -398 .. -685)!
    addRooftop(-398, -486, 1.0, 0);
    addDrone(1, -412, 2.6, true);
    addRingArc(1, -416, -432, 2.0, 0.2, 4);
    addRamp(2, -436, 1.0);
    addDrone(2, -448, 4.5, false);
    addRingArc(2, -440, -456, 2.8, 3.0, 5);
    addSlideBarrier(-468, 1.0);
    addBouncePad(0, -478, 1.0);

    // GAP 5 (-486 -> -514): Dramatic Final Chasm Grapple!
    addAnchor(0, 7.2, -499);
    addRingArc(1, -489, -511, 3.2, 2.6, 5);
    addDrone(1, -502, 4.2, false);

    // GRAND APPROACH & 2027 MIDNIGHT SKY-STAGE (z = -514 .. -690)
    addRooftop(-514, -692, 0.0, 2);
    addRingArc(1, -524, -544, 1.2, 0.2, 5);
    addDrone(0, -552, 2.0, true);
    addDrone(2, -564, 2.0, true);
    addSlideBarrier(-582, 0.0);
    addRingArc(1, -592, -616, 1.2, 0.2, 5);
    // Final Heroic Mega-Ramp Launch Straight Into the Giant 2026 Core Switch at FINISH_Z (-650)!
    addRamp(1, -626, 0.0);
    addRingArc(1, -630, -645, 2.0, 2.6, 4);
  }

  buildStreetDecor();
  buildCourse();

  // 6. SPIDER-VERSE COMIC VFX POOLS (Outlined Dust Clouds, Halftone Shockwave Rings, Starbursts & Firework Shards!)
  const dustPool = [];
  const dustGeo = new THREE.IcosahedronGeometry(0.32, 1);
  const dustMat = toonMat(0xfffaff, { bands: 2 });
  for (let i = 0; i < 36; i++) {
    const m = inked(dustGeo, dustMat, 0.045);
    m.visible = false;
    root.add(m);
    dustPool.push({ mesh: m, active: false, life: 0, maxLife: 0.45, vx: 0, vy: 0, vz: 0, s0: 1 });
  }

  const ringVfxPool = [];
  const ringVfxGeo = new THREE.PlaneGeometry(2.6, 2.6);
  for (let i = 0; i < 12; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: tex.shockwave,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const m = new THREE.Mesh(ringVfxGeo, mat);
    m.visible = false;
    root.add(m);
    ringVfxPool.push({ mesh: m, mat, active: false, life: 0, maxLife: 0.42, maxScale: 1.8 });
  }

  const burstPool = [];
  for (let i = 0; i < 10; i++) {
    const mat = new THREE.SpriteMaterial({ map: tex.starburst, transparent: true, opacity: 0, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.visible = false;
    root.add(sp);
    burstPool.push({ sprite: sp, mat, active: false, life: 0, maxLife: 0.32, maxScale: 3.4 });
  }

  const sparkPool = [];
  const sparkGeo = new THREE.OctahedronGeometry(0.16, 0);
  const sparkColors = [0xb8ff2c, 0x3cf2ff, 0xff4458, 0xffe038, 0xff62b8];
  const sparkMats = sparkColors.map((c) => new THREE.MeshBasicMaterial({ color: c }));
  for (let i = 0; i < 110; i++) {
    const m = new THREE.Mesh(sparkGeo, sparkMats[i % sparkMats.length]);
    m.visible = false;
    root.add(m);
    sparkPool.push({ mesh: m, active: false, life: 0, maxLife: 0.7, vx: 0, vy: 0, vz: 0, grav: -14, s0: 1 });
  }

  function spawnDust(pos, count = 5, spread = 0.6) {
    let n = 0;
    for (const d of dustPool) {
      if (d.active) continue;
      d.active = true;
      d.life = 0;
      d.maxLife = 0.34 + Math.random() * 0.22;
      d.mesh.visible = true;
      d.mesh.position.set(
        pos.x + (Math.random() - 0.5) * spread,
        pos.y + 0.22 + Math.random() * 0.2,
        pos.z + (Math.random() - 0.5) * spread
      );
      d.vx = (Math.random() - 0.5) * 3.2;
      d.vy = 0.8 + Math.random() * 2.2;
      d.vz = (Math.random() - 0.5) * 2.5 + 1.5;
      d.s0 = 0.7 + Math.random() * 0.75;
      d.mesh.scale.setScalar(d.s0);
      if (++n >= count) break;
    }
  }

  function spawnShockwave(pos, flat = true, maxScale = 1.8) {
    for (const r of ringVfxPool) {
      if (r.active) continue;
      r.active = true;
      r.life = 0;
      r.maxLife = 0.38;
      r.maxScale = maxScale;
      r.mesh.visible = true;
      r.mesh.position.copy(pos);
      if (flat) {
        r.mesh.position.y += 0.08;
        r.mesh.rotation.set(-Math.PI * 0.5, 0, Math.random() * 6.28);
      } else {
        r.mesh.rotation.set(0, 0, Math.random() * 6.28);
      }
      r.mesh.scale.setScalar(0.35);
      r.mat.opacity = 1;
      break;
    }
  }

  function spawnSmashBurst(pos, big = false) {
    spawnShockwave(pos, false, big ? 3.8 : 2.1);
    for (const b of burstPool) {
      if (b.active) continue;
      b.active = true;
      b.life = 0;
      b.maxLife = big ? 0.45 : 0.28;
      b.maxScale = big ? 6.4 : 3.4;
      b.sprite.visible = true;
      b.sprite.position.copy(pos);
      b.sprite.scale.setScalar(1.2);
      b.mat.opacity = 1;
      break;
    }
    const cnt = big ? 36 : 18;
    let n = 0;
    for (const s of sparkPool) {
      if (s.active) continue;
      s.active = true;
      s.life = 0;
      s.maxLife = big ? 0.95 + Math.random() * 0.55 : 0.48 + Math.random() * 0.35;
      s.grav = big ? -7.5 : -14;
      s.mesh.visible = true;
      s.mesh.position.copy(pos);
      const ang = Math.random() * Math.PI * 2;
      const spd = (big ? 7 : 4.5) + Math.random() * (big ? 11 : 7);
      s.vx = Math.cos(ang) * spd;
      s.vy = (big ? 4 : 2.5) + Math.random() * (big ? 10 : 6);
      s.vz = Math.sin(ang) * spd;
      s.s0 = big ? 1.25 + Math.random() * 0.9 : 0.8 + Math.random() * 0.65;
      s.mesh.scale.setScalar(s.s0);
      if (++n >= cnt) break;
    }
  }

  function spawnSkyFirework(baseZ) {
    // Framed directly inside the 390x844 portrait sky right around & above the blazing 2027 Tower!
    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * 14,
      8.5 + Math.random() * 8.5,
      baseZ - 26 - Math.random() * 14
    );
    spawnSmashBurst(pos, true);
  }

  function setMidnight2027(active) {
    yearSignMat.map = active ? tex.year2027 : tex.year2026;
    yearSignMat.needsUpdate = true;
    finaleCore.visible = !active;
    skyUniforms.uMidnight.value = active ? 1.0 : 0.0;
  }

  function resetCourse() {
    setMidnight2027(false);
    for (const a of anchors) { a.used = false; a.mesh.scale.setScalar(1); }
    for (const d of drones) { d.smashed = false; d.mesh.visible = true; }
    for (const s of slides) { s.cleared = false; }
    for (const r of rings) { r.collected = false; r.mesh.visible = true; }
  }

  function getGroundHeightAt(x, z) {
    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (z <= p.zFront + 0.55 && z >= p.zBack - 0.55 && Math.abs(x) <= p.halfW + 0.45) {
        return p.y;
      }
    }
    return -24;
  }

  function update(dt, elapsed, heroZ, progress) {
    skyUniforms.uTime.value = elapsed;
    skyDome.position.set(0, 0, heroZ);

    // Subtle parallax approach: the towering `2026` Disco Skyscraper looms dramatically closer as midnight nears!
    const parallaxOffset = -12 + progress * 24;
    skylineGroup.position.set(0, 0, heroZ + parallaxOffset);
    discoBall.rotation.y = elapsed * 0.85;
    yearSign.scale.setScalar(1.0 + Math.sin(elapsed * 3.8) * 0.025);

    // Animate spinning Anchors, Golden Rings, Drones & Finale Core
    for (const a of anchors) {
      a.core.rotation.y = elapsed * 2.8;
      a.ring.rotation.z = -elapsed * 2.2;
      a.ring.rotation.x = Math.sin(elapsed * 2.0 + a.z) * 0.45;
    }
    for (const r of rings) {
      if (!r.collected) {
        r.mesh.rotation.y = elapsed * 3.4 + r.z * 0.2;
      }
    }
    for (const d of drones) {
      if (!d.smashed) {
        if (d.bob) {
          d.y = d.baseY + Math.sin(elapsed * 3.4 + d.phase) * 0.36;
          d.mesh.position.y = d.y;
        }
        d.mesh.rotation.y = Math.sin(elapsed * 2.2 + d.phase) * 0.35;
        d.halo.rotation.z = elapsed * 4.5;
      }
    }
    if (finaleCore.visible) {
      coreInner.rotation.y = elapsed * 2.0;
      coreInner.rotation.x = elapsed * 1.4;
      coreOuter.rotation.z = -elapsed * 2.6;
      const pulse = 1 + Math.sin(elapsed * 6) * 0.08;
      finaleCore.scale.setScalar(pulse);
    }

    // Update Comic VFX Pools
    for (const d of dustPool) {
      if (!d.active) continue;
      d.life += dt;
      if (d.life >= d.maxLife) { d.active = false; d.mesh.visible = false; continue; }
      const u = d.life / d.maxLife;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      d.vy *= 0.92;
      d.mesh.scale.setScalar(d.s0 * (1 + u * 0.5) * (1 - u * u));
    }
    for (const r of ringVfxPool) {
      if (!r.active) continue;
      r.life += dt;
      if (r.life >= r.maxLife) { r.active = false; r.mesh.visible = false; continue; }
      const u = r.life / r.maxLife;
      r.mesh.scale.setScalar(0.35 + u * r.maxScale);
      r.mat.opacity = 1 - u * u;
    }
    for (const b of burstPool) {
      if (!b.active) continue;
      b.life += dt;
      if (b.life >= b.maxLife) { b.active = false; b.sprite.visible = false; continue; }
      const u = b.life / b.maxLife;
      b.sprite.scale.setScalar(1.0 + Math.sin(u * Math.PI * 0.7) * b.maxScale);
      b.mat.opacity = 1 - u * u;
    }
    for (const s of sparkPool) {
      if (!s.active) continue;
      s.life += dt;
      if (s.life >= s.maxLife) { s.active = false; s.mesh.visible = false; continue; }
      const u = s.life / s.maxLife;
      s.vy += s.grav * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.rotation.x += 9 * dt;
      s.mesh.rotation.y += 11 * dt;
      s.mesh.scale.setScalar(s.s0 * (1 - u));
    }
  }

  return {
    root,
    platforms,
    ramps,
    anchors,
    pads,
    drones,
    slides,
    rings,
    getGroundHeightAt,
    spawnDust,
    spawnShockwave,
    spawnSmashBurst,
    spawnSkyFirework,
    setMidnight2027,
    resetCourse,
    update,
  };
}
