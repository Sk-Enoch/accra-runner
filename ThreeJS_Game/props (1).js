// props.js - all the "recipes" for things on the street, kept in ONE shared file.
// Every step from now on imports what it needs from here.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------- Colours ----------
export const WOOD = 0xc9803f, GOLD = 0xfcd116, DARK = 0x333333, WHITE = 0xeeeeee, GLASS = 0x2b3a4a;
export const SILVER = 0xc0c0c0, SKIN = 0x3a1f12, LEAF = 0x2e8b3a, TERRA = 0xb5532f;
export const YELLOW = 0xf2c418, BLUE = 0x2f6fd6, TEAL = 0x27a6a0, RED = 0xd93a3a;
export const UMB   = [0xf28a2e, 0x2f6fd6, 0xf2c418, 0xe86aa8, 0xd93a3a, 0x3bb273];   // umbrella / clothes colours
export const WALLS = [0xe8c065, 0xf0a868, 0xd9825b, 0xf2d08a, 0xe9b44c];             // ochre and peach walls
export const SIGNS = ['PROVISIONS', 'CHOP BAR', 'PHARMACY', 'ELECTRONICS', 'COMMERCIAL BANK', 'FABRICS', 'BOOKSHOP'];

// ---------- Part makers ----------
export const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
export const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
export const mkBox  = (w, h, d, c, x, y, z) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)), x, y, z);
export const mkCyl  = (rt, rb, h, s, c, x, y, z) => at(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), mat(c)), x, y, z);
export const mkCone = (r, h, s, c, x, y, z) => at(new THREE.Mesh(new THREE.ConeGeometry(r, h, s), mat(c)), x, y, z);
export const mkBall = (r, c, x, y, z) => at(new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat(c)), x, y, z);
export function group(...parts) { const g = new THREE.Group(); parts.forEach(p => g.add(p)); return g; }

// NEW: a sign with words. We draw the text on a small canvas, then use it as a sticker on a flat panel.
export const signCache = {};
export function mkSign(text, w, h, bg = '#ffffff', fg = '#222222') {
  const key = text + bg;
  if (!signCache[key]) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
    g.fillStyle = fg; g.font = 'bold 58px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 256, 68, 480);
    signCache[key] = new THREE.CanvasTexture(c);
    signCache[key].colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signCache[key] }));
}

// NEW: a striped umbrella. The cone has 8 triangles; we colour them alternately.
export function mkUmbrella(c1, c2) {
  const g = new THREE.ConeGeometry(1.3, 0.55, 8).toNonIndexed();
  const col = [];
  for (let t = 0; t < g.attributes.position.count / 3; t++) {
    const c = new THREE.Color(t % 2 ? c2 : c1);
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
}

// ---------- Recipes ----------
export function makeStall(c1, c2) {
  const u = mkUmbrella(c1, c2); u.position.set(0, 2.5, 0);
  return group(
    mkCyl(0.04, 0.04, 2.3, 5, DARK, 0, 1.15, 0), u,
    mkBox(1.6, 0.7, 1.1, WOOD, 0, 0.35, 0),
    mkBall(0.17, RED, -0.5, 0.82, 0.1), mkBall(0.17, 0xf28a2e, 0, 0.82, 0.25), mkBall(0.17, 0x3bb273, 0.5, 0.82, 0.1)
  );
}

export function makeVendor(top, skirt) {
  return group(
    mkBox(0.32, 0.7, 0.2, skirt, 0, 0.35, 0), mkBox(0.4, 0.5, 0.24, top, 0, 0.95, 0),
    mkBall(0.13, SKIN, 0, 1.4, 0), mkCyl(0.3, 0.22, 0.12, 8, SILVER, 0, 1.62, 0), mkBall(0.2, 0xf28a2e, 0, 1.74, 0)
  );
}

// A shop building: ochre walls, a pyramid terracotta roof, an awning, a text sign, windows
export function makeBuilding(wall, h, awning, text) {
  const awn = mkBox(5, 0.1, 1.2, awning, 0, 2.6, 2.9);
  awn.rotation.x = 0.35;
  const roof = mkCone(3.7, 1.6, 4, TERRA, 0, h + 0.8, 0);
  roof.rotation.y = Math.PI / 4;                                  // turn the 4-sided cone so it fits the walls
  const sign = mkSign(text, 3.4, 0.85); sign.position.set(0, 3.45, 2.53);
  const parts = [mkBox(5, h, 5, wall, 0, h / 2, 0), awn, roof, sign];
  for (let y = 4.4; y < h - 1; y += 3)
    for (const x of [-1.5, 0, 1.5]) parts.push(mkBox(0.9, 1.1, 0.1, GLASS, x, y, 2.52));
  return group(...parts);
}

// The round landmark building (like the one in your photo)
export function makeLandmark() {
  const parts = [
    mkCyl(4, 4, 3, 12, 0xe3b23c, 0, 1.5, 0),                     // yellow ground floor
    mkCyl(4, 4, 5, 12, 0xb5483a, 0, 5.5, 0),                     // red-brown upper floors
    mkCone(4.7, 2.2, 12, TERRA, 0, 9.1, 0)                       // terracotta roof
  ];
  for (let k = 0; k < 12; k++) {                                  // arched windows around the building
    const a = k * Math.PI / 6;
    const w = mkBox(0.8, 1.4, 0.15, GLASS, Math.sin(a) * 4.0, 5.2, Math.cos(a) * 4.0);
    w.rotation.y = a;
    parts.push(w);
  }
  const sign = mkSign('MAKOLA', 3.6, 0.9, '#b5483a', '#ffffff');
  sign.position.set(4.12, 7.4, 0); sign.rotation.y = Math.PI / 2; // face the road
  parts.push(sign);
  return group(...parts);
}

// A trotro. Give it any colour!
export function makeTrotro(color) {
  const g = group(
    mkBox(1.9, 1.3, 4.5, color, 0, 0.95, 0),
    mkBox(1.92, 0.2, 4.52, 0x222222, 0, 0.5, 0),                  // dark stripe
    mkBox(1.86, 0.65, 4.0, GLASS, 0, 1.6, 0),                      // windows
    mkBox(1.9, 0.12, 4.4, color, 0, 1.95, 0),                      // roof
    mkBox(1.9, 0.25, 0.2, DARK, 0, 0.3, 2.3)                       // bumper
  );
  [[-1, 1.5], [1, 1.5], [-1, -1.5], [1, -1.5]].forEach(([s, z]) => {
    const w = mkCyl(0.38, 0.38, 0.25, 10, DARK, s * 0.95, 0.38, z);
    w.rotation.z = Math.PI / 2; g.add(w);
  });
  return g;
}

export function makeCrate() { return group(mkBox(1.2, 1, 1.2, WOOD, 0, 0.5, 0), mkBox(1.24, 0.12, 1.24, DARK, 0, 0.5, 0)); }

export function makeHandcart() {
  const g = group(
    mkBox(1.6, 0.15, 1.1, WOOD, 0, 0.7, 0), mkBox(1.2, 0.5, 0.8, RED, 0, 1.0, 0),
    mkBox(0.06, 0.06, 1.2, DARK, -0.55, 0.9, 0.9), mkBox(0.06, 0.06, 1.2, DARK, 0.55, 0.9, 0.9)
  );
  [-1, 1].forEach(s => { const w = mkCyl(0.4, 0.4, 0.1, 10, DARK, s * 0.85, 0.4, 0); w.rotation.z = Math.PI / 2; g.add(w); });
  return g;
}

// NEW: a palm tree: tall trunk + 6 leaves spread around the top
export function makePalm() {
  const g = group(mkCyl(0.12, 0.2, 4.5, 6, 0x8a6a3d, 0, 2.25, 0));
  for (let k = 0; k < 6; k++) {
    const arm = group(mkBox(2.2, 0.06, 0.45, LEAF, 1.1, 0, 0));
    arm.rotation.z = -0.35;                                       // droop the leaf
    const wrap = group(arm);
    wrap.rotation.y = k * Math.PI / 3;                            // spread leaves around
    wrap.position.y = 4.5;
    g.add(wrap);
  }
  return g;
}

// NEW: a cloud = a few white balls squashed flat
export function makeCloud() {
  const g = group(mkBall(4, 0xffffff, 0, 0, 0), mkBall(3, 0xffffff, 4, -0.5, 0), mkBall(3.2, 0xffffff, -4, -0.5, 0));
  g.scale.set(1.4, 0.55, 1);
  return g;
}


// ---------- NEW: bake() merges many small parts into ONE mesh ----------
// Without it, a kiosk made of 12 boxes costs 12 "draw calls" (12 trips from the CPU to the graphics card).
// After bake() it costs 1. Fewer draw calls = faster game (the brief asks us to show this).
// Call bake() on a fresh recipe BEFORE you move or turn it.
const BAKED = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export function bake(g) {
  g.updateMatrixWorld(true);
  const geos = [], keep = [];
  g.traverse(o => {
    if (!o.isMesh) return;
    if (o.material.map) { keep.push(o); return; }              // text signs stay separate (they use a picture)
    const geo = o.geometry.clone().toNonIndexed();
    geo.deleteAttribute('uv');
    geo.applyMatrix4(o.matrixWorld);                           // move the parts to where they sit inside the group
    if (!geo.attributes.color) {                               // store each part's colour inside the shape itself
      const c = o.material.color, n = geo.attributes.position.count, arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    }
    geos.push(geo);
  });
  const out = new THREE.Group();
  out.add(new THREE.Mesh(mergeGeometries(geos), BAKED));
  keep.forEach(s => out.add(s));
  return out;
}
