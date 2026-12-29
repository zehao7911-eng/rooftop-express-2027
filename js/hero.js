import * as THREE from '../vendor/three.module.min.js';
import { toonMat, addInkOutline } from './toon.js';

function inkedMesh(geo, mat, outline = 0.036) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (outline > 0) addInkOutline(m, outline);
  return m;
}

// Builds MIKA — Stylized Spider-Verse / Jet-Set-Radio Articulated 3D Rooftop Courier!
export function createHero(scene) {
  const root = new THREE.Group();
  scene.add(root);

  // Squash-and-stretch + flip pivot (origin at Mika's feet y = 0)
  const rig = new THREE.Group();
  root.add(rig);

  // Shared vibrant cel-shaded Spider-Verse character materials
  const matJacket = toonMat(0xf8f6ff, { bands: 2 });
  const matLime = toonMat(0xb8ff2c, { bands: 2, emissive: 0x3b6600, emissiveIntensity: 0.25 });
  const matCoral = toonMat(0xff5245, { bands: 2, emissive: 0x4a0c08, emissiveIntensity: 0.18 });
  const matCyan = toonMat(0x3cf2ff, { bands: 2, emissive: 0x0e6e88, emissiveIntensity: 0.45 });
  const matPants = toonMat(0x211a36, { bands: 2 });
  const matHair = toonMat(0x1a1330, { bands: 2 });
  const matSkin = toonMat(0xffd0b0, { bands: 2 });
  const matGold = toonMat(0xffd84a, { bands: 2, emissive: 0x5c3e00, emissiveIntensity: 0.25 });

  // Pelvis / Hips Pivot (sits around y = 0.88)
  const hips = new THREE.Group();
  hips.position.y = 0.88;
  rig.add(hips);

  const pelvisMesh = inkedMesh(new THREE.BoxGeometry(0.42, 0.20, 0.28), matPants, 0.032);
  hips.add(pelvisMesh);

  // Torso (Athletic Tapered Cropped Oversized Street Hoodie Jacket + Acid-Lime Trim!)
  const torso = new THREE.Group();
  torso.position.y = 0.12;
  hips.add(torso);

  const jacket = inkedMesh(new THREE.CylinderGeometry(0.27, 0.22, 0.56, 8), matJacket, 0.036);
  jacket.scale.set(1.08, 1.0, 0.72);
  jacket.position.y = 0.28;
  torso.add(jacket);

  // Bold acid-lime waist hem & shoulder collar stripe
  const hem = inkedMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 8), matLime, 0.022);
  hem.scale.set(1.08, 1.0, 0.74);
  hem.position.y = 0.05;
  torso.add(hem);

  // Iconic Hood resting behind shoulders + crisp cyan trim line so silhouette pops cleanly!
  const hood = inkedMesh(new THREE.BoxGeometry(0.42, 0.17, 0.22), matJacket, 0.030);
  hood.position.set(0, 0.55, 0.09);
  hood.rotation.x = 0.22;
  torso.add(hood);

  // Sleek Coral-Orange Spark-Courier Backpack + Acid-Lime Lightning Emblem + Twin Cyan Boost Thrusters!
  const pack = inkedMesh(new THREE.BoxGeometry(0.36, 0.40, 0.20), matCoral, 0.032);
  pack.position.set(0, 0.30, 0.21);
  torso.add(pack);

  const packStripe = inkedMesh(new THREE.BoxGeometry(0.22, 0.22, 0.04), matLime, 0.018);
  packStripe.position.set(0, 0.31, 0.32);
  packStripe.rotation.z = Math.PI * 0.25;
  torso.add(packStripe);

  // Twin Glowing Cyan Jet Vents + Flame Cones (flare on Jump / Grapple / Smash!)
  const flames = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xb8ff2c, transparent: true, opacity: 0.92 });
  for (const sx of [-0.11, 0.11]) {
    const vent = inkedMesh(new THREE.CylinderGeometry(0.055, 0.070, 0.10, 10), matPants, 0.018);
    vent.position.set(sx, 0.10, 0.26);
    vent.rotation.x = 0.28;
    torso.add(vent);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.46, 8), flameMat);
    flame.rotation.x = Math.PI + 0.28;
    flame.position.set(sx, -0.14, 0.33);
    flame.visible = false;
    torso.add(flame);
    flames.push(flame);
  }

  // Head + Stylized Spiky Bob Hair + Iconic Cat-Ear Neon Cyan Radio Headphones!
  const head = new THREE.Group();
  head.position.set(0, 0.62, -0.02);
  torso.add(head);

  const skull = inkedMesh(new THREE.SphereGeometry(0.23, 14, 12), matSkin, 0.034);
  skull.position.y = 0.18;
  head.add(skull);

  // Expressive Spider-Verse Comic Eyes & Confident Grin on Front (-Z) for Midnight 2027 Victory Celebration!
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x140b24 });
  const eyeGlintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const sx of [-0.075, 0.075]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), eyeMat);
    eye.scale.set(0.85, 1.25, 0.45);
    eye.position.set(sx, 0.18, -0.215);
    head.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 4), eyeGlintMat);
    glint.position.set(sx - 0.01, 0.195, -0.232);
    head.add(glint);
  }
  const grin = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 6, 12, Math.PI), eyeMat);
  grin.rotation.z = Math.PI;
  grin.position.set(0, 0.115, -0.218);
  head.add(grin);

  // Stylized dark-violet street bob + glowing cyan anime hair sheen arc so head NEVER merges into dark background!
  const hairCap = inkedMesh(new THREE.SphereGeometry(0.252, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.68), toonMat(0x2d2152, { bands: 2 }), 0.032);
  hairCap.position.set(0, 0.21, 0.02);
  hairCap.rotation.x = 0.28;
  head.add(hairCap);

  // Crisp bright comic cyan/magenta specular hair rim halo across rear crown so hair pops cleanly from behind!
  const hairHighlight = new THREE.Mesh(
    new THREE.TorusGeometry(0.205, 0.024, 6, 16, Math.PI * 0.65),
    matCyan
  );
  hairHighlight.position.set(0, 0.27, 0.13);
  hairHighlight.rotation.set(0.35, 0, 0.54);
  head.add(hairHighlight);

  const hairBack = inkedMesh(new THREE.ConeGeometry(0.18, 0.28, 7), toonMat(0x2d2152, { bands: 2 }), 0.026);
  hairBack.position.set(0, 0.12, 0.18);
  hairBack.rotation.x = 1.25;
  head.add(hairBack);

  // Glowing Cyan Visor / Cat-Ear Radio Headphones (unmistakable silhouette!)
  const band = inkedMesh(new THREE.TorusGeometry(0.26, 0.034, 8, 18, Math.PI), matPants, 0.018);
  band.position.y = 0.22;
  head.add(band);

  for (const sx of [-1, 1]) {
    const cup = inkedMesh(new THREE.CylinderGeometry(0.088, 0.088, 0.075, 12), matCyan, 0.022);
    cup.rotation.z = Math.PI * 0.5;
    cup.position.set(sx * 0.26, 0.20, 0.0);
    head.add(cup);

    // Stylized cat-ear radio fins atop headband
    const ear = inkedMesh(new THREE.ConeGeometry(0.068, 0.15, 4), matLime, 0.022);
    ear.position.set(sx * 0.16, 0.45, 0.0);
    ear.rotation.z = -sx * 0.34;
    head.add(ear);
  }

  // 5-Segment Sleek Tapered Flowing Acid-Lime Ribbon Scarf (Smooth articulated silk tail — zero stepped boxes!)
  const scarfSegs = [];
  let scarfParent = torso;
  for (let i = 0; i < 5; i++) {
    const piv = new THREE.Group();
    if (i === 0) {
      piv.position.set(0.19, 0.53, 0.18);
    } else {
      piv.position.set(0, 0, 0.21);
    }
    const rTop = 0.088 - i * 0.014;
    const rBot = Math.max(0.018, 0.074 - i * 0.014);
    const geo = new THREE.CylinderGeometry(rBot, rTop, 0.24, 6);
    geo.rotateX(Math.PI * 0.5);
    geo.scale(1.25, 0.34, 1.0);
    const segMesh = inkedMesh(geo, i % 2 === 0 ? matLime : matCyan, 0.016);
    segMesh.position.z = 0.11;
    piv.add(segMesh);
    scarfParent.add(piv);
    scarfSegs.push(piv);
    scarfParent = piv;
  }

  // Articulated Arms (Oversized Puffy White Sleeves + Acid-Lime Cuffs + Dark Fingerless Gloves)
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.34, 0.48, 0);
    torso.add(shoulder);

    const upper = inkedMesh(new THREE.CapsuleGeometry(0.095, 0.20, 6, 10), matJacket, 0.030);
    upper.position.y = -0.14;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);

    const forearm = inkedMesh(new THREE.CapsuleGeometry(0.088, 0.18, 6, 10), matJacket, 0.028);
    forearm.position.y = -0.13;
    elbow.add(forearm);

    const cuff = inkedMesh(new THREE.CylinderGeometry(0.082, 0.072, 0.07, 10), matLime, 0.018);
    cuff.position.y = -0.25;
    elbow.add(cuff);

    const hand = inkedMesh(new THREE.SphereGeometry(0.076, 10, 8), matCoral, 0.022);
    hand.position.y = -0.32;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Articulated Legs (Dark Ink Cargo Pants + Crisp White Outer Piping Stripes + Chunky Lime/Coral High-Tops!)
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, -0.04, 0);
    hips.add(hip);

    const thigh = inkedMesh(new THREE.CapsuleGeometry(0.105, 0.24, 6, 10), matPants, 0.030);
    thigh.position.y = -0.18;
    hip.add(thigh);

    // Bold white comic side-piping stripe on outer thigh
    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.30, 0.04), matJacket);
    stripe1.position.set(side * 0.10, -0.18, 0);
    hip.add(stripe1);

    const knee = new THREE.Group();
    knee.position.y = -0.38;
    hip.add(knee);

    const shin = inkedMesh(new THREE.CapsuleGeometry(0.095, 0.24, 6, 10), matPants, 0.028);
    shin.position.y = -0.18;
    knee.add(shin);

    const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.28, 0.04), matJacket);
    stripe2.position.set(side * 0.092, -0.18, 0);
    knee.add(stripe2);

    // Chunky Spider-Verse High-Top Sneaker (Acid-Lime Body + White Thick Sole + Coral Accent!)
    const shoe = new THREE.Group();
    shoe.position.set(0, -0.39, -0.04);
    knee.add(shoe);

    const shoeTop = inkedMesh(new THREE.BoxGeometry(0.18, 0.13, 0.32), matLime, 0.026);
    shoeTop.position.y = 0.02;
    shoe.add(shoeTop);

    const shoeSole = inkedMesh(new THREE.BoxGeometry(0.20, 0.06, 0.35), matJacket, 0.022);
    shoeSole.position.y = -0.05;
    shoe.add(shoeSole);

    const shoeToe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.08), matCoral);
    shoeToe.position.set(0, 0.0, -0.14);
    shoe.add(shoeToe);

    return { hip, knee, shoe };
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Comic Drop-Shadow Blob Directly Below Mika on the Rooftop (Grounds Jumps Instantly!)
  const shadowBlob = new THREE.Mesh(
    new THREE.CircleGeometry(0.56, 20),
    new THREE.MeshBasicMaterial({ color: 0x120922, transparent: true, opacity: 0.48, depthWrite: false })
  );
  shadowBlob.rotation.x = -Math.PI * 0.5;
  shadowBlob.position.y = 0.03;
  scene.add(shadowBlob);

  // Live 3D Electric Spark-Hook Grapple Cable (Connects Right Hand -> Overhead Grapple Anchor!)
  const grappleCable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 1.0, 8),
    new THREE.MeshBasicMaterial({ color: 0xb8ff2c })
  );
  grappleCable.visible = false;
  scene.add(grappleCable);

  const grappleGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 1.0, 8),
    new THREE.MeshBasicMaterial({ color: 0x3cf2ff, transparent: true, opacity: 0.55 })
  );
  grappleGlow.visible = false;
  scene.add(grappleGlow);

  // Dynamic Animation State
  let runCycle = 0;
  let squash = new THREE.Vector3(1, 1, 1);
  let flipSpinX = 0;
  let flipSpinY = 0;
  const _handWorld = new THREE.Vector3();
  const _mid = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _dir = new THREE.Vector3();

  function triggerSquash(sx, sy, sz) {
    squash.set(sx, sy, sz);
  }

  function triggerTrickSpin(kind = 'front') {
    if (kind === 'cork') {
      flipSpinY = Math.PI * 2;
      flipSpinX = Math.PI * 2;
    } else {
      flipSpinX = Math.PI * 2;
    }
  }

  function update(state, dt, elapsed) {
    // state: { mode: 'idle'|'run'|'jump'|'grapple'|'slide'|'smash'|'victory', x, y, z, groundY, steer, speedRatio, anchorWorldPos, boostFlame }
    root.position.set(state.x, state.y, state.z);

    // Recover squash & stretch smoothly
    squash.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 11));
    rig.scale.copy(squash);

    // Grounded comic blob shadow directly beneath hero
    const heightAbove = Math.max(0, state.y - state.groundY);
    shadowBlob.visible = state.groundY > -15;
    shadowBlob.position.set(state.x, state.groundY + 0.035, state.z);
    const shScale = Math.max(0.35, 1.0 - heightAbove * 0.09);
    shadowBlob.scale.setScalar(shScale);
    shadowBlob.material.opacity = Math.max(0.14, 0.50 - heightAbove * 0.05);

    // Decay trick flip rotations smoothly
    if (flipSpinX > 0.01) {
      const step = Math.min(flipSpinX, dt * 15.5);
      flipSpinX -= step;
    } else {
      flipSpinX = 0;
    }
    if (flipSpinY > 0.01) {
      const step = Math.min(flipSpinY, dt * 15.5);
      flipSpinY -= step;
    } else {
      flipSpinY = 0;
    }

    // Jetpack flames
    const showFlames = !!(state.boostFlame || state.mode === 'grapple' || state.mode === 'smash' || flipSpinX > 0.1);
    for (const fl of flames) {
      fl.visible = showFlames;
      if (showFlames) {
        fl.scale.set(1 + Math.sin(elapsed * 42) * 0.18, 0.85 + Math.cos(elapsed * 38) * 0.32, 1);
      }
    }

    // Banking lean into horizontal lane carves!
    const targetBank = -state.steer * 0.36;
    rig.rotation.z += (targetBank - rig.rotation.z) * Math.min(1, dt * 14);
    rig.rotation.x = -flipSpinX;
    rig.rotation.y = state.mode === 'victory' ? Math.PI + Math.sin(elapsed * 2.2) * 0.18 : flipSpinY;

    // Reset default hip height
    let hipY = 0.88;
    let torsoPitch = 0.24;

    if (state.mode === 'idle') {
      // Rhythmic 124 BPM Spider-Verse ready bounce on the starting rooftop!
      const beat = Math.sin(elapsed * 6.5);
      hipY = 0.84 + Math.abs(beat) * 0.05;
      torsoPitch = 0.20 + beat * 0.04;
      leftLeg.hip.rotation.x = -0.22;
      leftLeg.knee.rotation.x = 0.38;
      rightLeg.hip.rotation.x = 0.18;
      rightLeg.knee.rotation.x = 0.22;
      leftArm.shoulder.rotation.set(0.25, 0, -0.32);
      leftArm.elbow.rotation.x = -0.65;
      rightArm.shoulder.rotation.set(-0.22, 0, 0.32);
      rightArm.elbow.rotation.x = -0.58;
    } else if (state.mode === 'run') {
      runCycle += dt * (12.5 + state.speedRatio * 5.0);
      const s = Math.sin(runCycle);
      const c = Math.cos(runCycle);
      hipY = 0.86 + Math.abs(s) * 0.10;
      torsoPitch = 0.34 + state.speedRatio * 0.10;
      torso.rotation.y = s * 0.20;

      leftLeg.hip.rotation.x = s * 0.92;
      leftLeg.knee.rotation.x = Math.max(0.08, -c * 0.98 + 0.35);
      rightLeg.hip.rotation.x = -s * 0.92;
      rightLeg.knee.rotation.x = Math.max(0.08, c * 0.98 + 0.35);

      leftArm.shoulder.rotation.set(-s * 0.88, 0, -0.28);
      leftArm.elbow.rotation.x = -0.95;
      rightArm.shoulder.rotation.set(s * 0.88, 0, 0.28);
      rightArm.elbow.rotation.x = -0.95;
    } else if (state.mode === 'jump') {
      hipY = 0.94;
      torsoPitch = 0.30;
      torso.rotation.y = 0.16;
      // Expressive Spider-Verse mid-air parkour pose (one knee tucked high, arms flung wide for style!)
      leftLeg.hip.rotation.x = -1.05;
      leftLeg.knee.rotation.x = 1.25;
      rightLeg.hip.rotation.x = 0.35;
      rightLeg.knee.rotation.x = 0.55;
      leftArm.shoulder.rotation.set(-0.45, 0, -1.05);
      leftArm.elbow.rotation.x = -0.45;
      rightArm.shoulder.rotation.set(0.35, 0, 0.95);
      rightArm.elbow.rotation.x = -0.52;
    } else if (state.mode === 'grapple') {
      hipY = 0.92;
      torsoPitch = -0.22;
      torso.rotation.y = -0.18;
      // Heroic Spider-Man Swing Pose: right arm extended high toward anchor, legs swept gracefully behind!
      rightArm.shoulder.rotation.set(-2.65, 0, 0.24);
      rightArm.elbow.rotation.x = -0.15;
      leftArm.shoulder.rotation.set(0.55, 0, -0.88);
      leftArm.elbow.rotation.x = -0.45;
      leftLeg.hip.rotation.x = 0.58;
      leftLeg.knee.rotation.x = 0.92;
      rightLeg.hip.rotation.x = 0.25;
      rightLeg.knee.rotation.x = 1.15;
    } else if (state.mode === 'slide') {
      // Low slick rooftop power-slide under neon pipes!
      hipY = 0.42;
      torsoPitch = -0.68;
      torso.rotation.y = 0.25;
      leftLeg.hip.rotation.x = -1.25;
      leftLeg.knee.rotation.x = 0.18;
      rightLeg.hip.rotation.x = -0.45;
      rightLeg.knee.rotation.x = 1.38;
      leftArm.shoulder.rotation.set(0.55, 0, -0.72);
      leftArm.elbow.rotation.x = -0.4;
      rightArm.shoulder.rotation.set(-0.75, 0, 0.65);
      rightArm.elbow.rotation.x = -0.5;
    } else if (state.mode === 'smash') {
      // Explosive diving meteor drop-kick!
      hipY = 0.88;
      torsoPitch = 0.62;
      torso.rotation.y = 0;
      leftLeg.hip.rotation.x = -0.95;
      leftLeg.knee.rotation.x = 0.12;
      rightLeg.hip.rotation.x = -0.65;
      rightLeg.knee.rotation.x = 1.15;
      leftArm.shoulder.rotation.set(0.85, 0, -0.85);
      rightArm.shoulder.rotation.set(0.85, 0, 0.85);
    } else if (state.mode === 'victory') {
      // Triumphant New Year 2027 pose facing camera with raised fist!
      const b = Math.sin(elapsed * 5.2);
      hipY = 0.88 + Math.abs(b) * 0.08;
      torsoPitch = -0.06;
      torso.rotation.y = Math.sin(elapsed * 2.6) * 0.15;
      rightArm.shoulder.rotation.set(-2.75, 0, 0.35);
      rightArm.elbow.rotation.x = -0.25;
      leftArm.shoulder.rotation.set(0.15, 0, -0.52);
      leftArm.elbow.rotation.x = -0.85;
      leftLeg.hip.rotation.x = -0.14;
      leftLeg.knee.rotation.x = 0.18;
      rightLeg.hip.rotation.x = 0.14;
      rightLeg.knee.rotation.x = 0.18;
    }

    hips.position.y += (hipY - hips.position.y) * Math.min(1, dt * 18);
    torso.rotation.x += (torsoPitch - torso.rotation.x) * Math.min(1, dt * 16);
    head.rotation.x = -torso.rotation.x * 0.55;

    // 5-Segment Dynamic Flowing Acid-Lime Scarf Wave Physics (flutters gracefully out to right!)
    const windSpeed = state.mode === 'idle' || state.mode === 'victory' ? 5.5 : 15.0 + state.speedRatio * 6;
    for (let i = 0; i < scarfSegs.length; i++) {
      const seg = scarfSegs[i];
      const wave = Math.sin(elapsed * windSpeed - i * 0.85);
      const lift = state.mode === 'grapple' || state.mode === 'jump' ? 0.18 : 0.08;
      seg.rotation.x = wave * (0.14 + i * 0.05) + lift;
      seg.rotation.y = 0.16 - state.steer * (0.24 + i * 0.07) + Math.cos(elapsed * (windSpeed * 0.7) - i) * 0.14;
    }

    // Update Live 3D Electric Spark-Hook Grapple Beam!
    if (state.mode === 'grapple' && state.anchorWorldPos) {
      root.updateMatrixWorld(true);
      rightArm.hand.getWorldPosition(_handWorld);
      _dir.subVectors(state.anchorWorldPos, _handWorld);
      const len = _dir.length();
      if (len > 0.1) {
        _mid.addVectors(_handWorld, state.anchorWorldPos).multiplyScalar(0.5);
        grappleCable.visible = true;
        grappleGlow.visible = true;
        grappleCable.position.copy(_mid);
        grappleGlow.position.copy(_mid);
        grappleCable.scale.set(1, len, 1);
        grappleGlow.scale.set(1 + Math.sin(elapsed * 45) * 0.25, len, 1 + Math.sin(elapsed * 45) * 0.25);
        _dir.normalize();
        grappleCable.quaternion.setFromUnitVectors(_up, _dir);
        grappleGlow.quaternion.copy(grappleCable.quaternion);
      }
    } else {
      grappleCable.visible = false;
      grappleGlow.visible = false;
    }
  }

  return {
    root,
    triggerSquash,
    triggerTrickSpin,
    update,
  };
}
