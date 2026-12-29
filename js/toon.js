import * as THREE from '../vendor/three.module.min.js';

let _grad3 = null;
let _grad2 = null;
let _inkMat = null;

// Crisp Spider-Verse cel-shading gradient map (Bright vibrant lit-to-twilight bands — NEVER muddy black shadows!)
export function getToonGradient(bands = 3) {
  if (bands === 2) {
    if (!_grad2) {
      const data = new Uint8Array([146, 146, 146, 255, 255, 255, 255, 255]);
      _grad2 = new THREE.DataTexture(data, 2, 1, THREE.RGBAFormat);
      _grad2.minFilter = THREE.NearestFilter;
      _grad2.magFilter = THREE.NearestFilter;
      _grad2.generateMipmaps = false;
      _grad2.needsUpdate = true;
    }
    return _grad2;
  }
  if (!_grad3) {
    const data = new Uint8Array([
      138, 138, 138, 255,
      206, 206, 206, 255,
      255, 255, 255, 255,
    ]);
    _grad3 = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    _grad3.minFilter = THREE.NearestFilter;
    _grad3.magFilter = THREE.NearestFilter;
    _grad3.generateMipmaps = false;
    _grad3.needsUpdate = true;
  }
  return _grad3;
}

// Shared deep comic-ink hull material (midnight indigo-black, never harsh muddy grey)
export function getInkMaterial() {
  if (!_inkMat) {
    _inkMat = new THREE.MeshBasicMaterial({
      color: 0x120b1f,
      side: THREE.BackSide,
    });
  }
  return _inkMat;
}

// Creates a punchy cel-shaded MeshToonMaterial with optional texture and emissive neon pop
export function toonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGradient(opts.bands || 3),
    map: opts.map || null,
    emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
    emissiveIntensity: opts.emissiveIntensity || 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity !== undefined ? opts.opacity : 1,
    side: opts.side || THREE.FrontSide,
  });
}

// Adds a crisp inverted-hull comic ink outline directly as a child of `mesh`!
// Uses uniform world-consistent extrusion along vertex normals (or quick scale for symmetrical boxes/spheres).
export function addInkOutline(mesh, thickness = 0.042, color = null) {
  const mat = color !== null
    ? new THREE.MeshBasicMaterial({ color, side: THREE.BackSide })
    : getInkMaterial();

  const srcGeo = mesh.geometry;
  if (!srcGeo) return null;

  // Extrude vertices cleanly along averaged smooth normals so sharp-edged boxes never split at corners!
  const outGeo = srcGeo.clone();
  const pos = outGeo.attributes.position;
  if (!pos) return null;

  // Compute position-welded smooth vertex normals for watertight corner extrusion
  const normMap = new Map();
  const keyOf = (x, y, z) => `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
  if (!outGeo.attributes.normal) outGeo.computeVertexNormals();
  const nor = outGeo.attributes.normal;

  for (let i = 0; i < pos.count; i++) {
    const k = keyOf(pos.getX(i), pos.getY(i), pos.getZ(i));
    let acc = normMap.get(k);
    if (!acc) {
      acc = [0, 0, 0];
      normMap.set(k, acc);
    }
    acc[0] += nor.getX(i);
    acc[1] += nor.getY(i);
    acc[2] += nor.getZ(i);
  }

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const acc = normMap.get(keyOf(x, y, z));
    const len = Math.hypot(acc[0], acc[1], acc[2]) || 1;
    pos.setXYZ(i, x + (acc[0] / len) * thickness, y + (acc[1] / len) * thickness, z + (acc[2] / len) * thickness);
  }
  pos.needsUpdate = true;

  const outline = new THREE.Mesh(outGeo, mat);
  outline.name = '__ink_outline';
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}
