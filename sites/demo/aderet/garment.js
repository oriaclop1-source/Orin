// A garment sewn from pattern pieces by cloth simulation. See src/lux.py and src/exp.py.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TH = 0.0028, CZ = 1.14;
let shared;
export function studio(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  return pm.fromScene(new RoomEnvironment(), 0.04).texture;
}
const cache = {};
function textures(fabric) {
  shared = cache[fabric]; if (shared) return shared;
  const L = new THREE.TextureLoader(), T = (u, srgb) => { const t = L.load(u, () => mine.on.forEach(f => f())); t.wrapS = t.wrapT = 1000; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const mine = shared = cache[fabric] = { on: [], n: null };
  shared.n = T(`img/${fabric}-n.webp`);
  // 1x1 rib, one wale every 5.2 mm
  const c = document.createElement('canvas'); c.width = 64; c.height = 4; const x = c.getContext('2d'), d = x.createImageData(64, 4);
  for (let i = 0; i < 256; i++) { const a = (i % 64) / 64 * Math.PI * 2, s = -Math.cos(a) * .82; d.data.set([127 + 127 * s, 127, 127 + 127 * Math.sqrt(1 - s * s), 255], i * 4); }
  x.putImageData(d, 0, 0);
  shared.rib = new THREE.CanvasTexture(c); shared.rib.wrapS = shared.rib.wrapT = 1000; shared.rib.anisotropy = 16;
  return shared;
}
export async function load(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const buf = await r.arrayBuffer(), hl = new DataView(buf).getUint32(0, true);
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  const a = {}; for (const k in h.arr) a[k] = new Uint16Array(buf, 4 + hl + h.arr[k][0] * 2, h.arr[k][1]);
  return { ...h, ...a };
}

export class Garment {
  constructor(D, { fabric = 'wool', rib: ribbed = false, thread = false } = {}) {
    this.D = D; const n = D.n, nf = D.frames, tex = textures(fabric), satin = fabric === 'satin';
    this.group = new THREE.Group();
    // decode: z-up metres to y-up, centred
    const S = [0, 1, 2].map(i => (D.hi[i] - D.lo[i]) / 65535);
    this.P = []; this.N = [];
    const groups = Math.max(...[D.root.reduce((m, v) => v > m ? v : m, 0)]) + 1, acc = new Float32Array(groups * 3), I = D.idx;
    for (let f = 0; f < nf; f++) {
      const p = new Float32Array(n * 3), o = f * n * 3;
      for (let i = 0; i < n; i++) {
        p[i * 3] = D.pos[o + i * 3] * S[0] + D.lo[0]; p[i * 3 + 1] = D.pos[o + i * 3 + 2] * S[2] + D.lo[2] - CZ; p[i * 3 + 2] = -(D.pos[o + i * 3 + 1] * S[1] + D.lo[1]);
      }
      const N = new Float32Array(n * 3);
      for (let t = 0; t < I.length; t += 3) {
        const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; }
      }
      if (nf === 1 || f >= nf - 4) { // sewn: share normals across the seam
        acc.fill(0);
        for (let i = 0; i < n; i++) { const r = D.root[i] * 3; acc[r] += N[i * 3]; acc[r + 1] += N[i * 3 + 1]; acc[r + 2] += N[i * 3 + 2]; }
        for (let i = 0; i < n; i++) { const r = D.root[i] * 3; N[i * 3] = acc[r]; N[i * 3 + 1] = acc[r + 1]; N[i * 3 + 2] = acc[r + 2]; }
      }
      for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
      this.P.push(p); this.N.push(N);
    }
    // two layers + a rim, so the cloth has real thickness
    const isRib = D.names.map(s => ribbed && /^(collar|hem|cuff|waist)/.test(s)), edge = new Map();
    const key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a;
    for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + (k + 1) % 3], q = key(a, b); edge.has(q) ? edge.set(q, null) : edge.set(q, [a, b]); }
    const G = [[], []];
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; G[+isRib[D.pid[a]]].push(a, b, c, a + n, c + n, b + n); }
    for (const e of edge.values()) if (e) { const [a, b] = e; G[+isRib[D.pid[a]]].push(b, a, a + n, b, a + n, b + n); }
    const g = this.geo = new THREE.BufferGeometry(), uv = new Float32Array(n * 4), col = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      uv[i * 2] = uv[(n + i) * 2] = D.uv[i * 2] / 65535 * (D.uhi[0] - D.ulo[0]) + D.ulo[0]; uv[i * 2 + 1] = uv[(n + i) * 2 + 1] = D.uv[i * 2 + 1] / 65535 * (D.uhi[1] - D.ulo[1]) + D.ulo[1];
    }
    col.fill(1, 0, n * 3); col.fill(.5, n * 3);
    this.pa = new THREE.BufferAttribute(new Float32Array(n * 6), 3); this.na = new THREE.BufferAttribute(new Float32Array(n * 6), 3);
    this.pa.setUsage(THREE.DynamicDrawUsage); this.na.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pa); g.setAttribute('normal', this.na); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(G[0].concat(G[1])), 1));
    g.addGroup(0, G[0].length, 0); g.addGroup(G[0].length, G[1].length, 1);
    const knit = t => { t.repeat.set(1 / .26, 1 / .26); return t; };
    const base = { vertexColors: true, roughness: satin ? .72 : .96, metalness: 0, sheen: satin ? .25 : .05, sheenRoughness: satin ? .35 : .8, specularIntensity: satin ? .45 : .35, envMapIntensity: satin ? .5 : .22 };
    const nm = knit(tex.n), rib = tex.rib; rib.repeat.set(1 / .0052, 1);
    tex.on.push(() => { this.onready && this.onready(); });
    this.m = [new THREE.MeshPhysicalMaterial({ ...base, normalMap: nm, normalScale: new THREE.Vector2(satin ? .35 : 1.6, satin ? .35 : 1.6) }), new THREE.MeshPhysicalMaterial({ ...base, normalMap: rib, normalScale: new THREE.Vector2(1, 1) })];
    this.mesh = new THREE.Mesh(g, this.m); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.group.add(this.mesh);
    // thread
    const cg = new THREE.CapsuleGeometry(.00046, .0024, 2, 6); this.tm = new THREE.MeshStandardMaterial({ roughness: .55, envMapIntensity: .5 });
    this.st = new THREE.InstancedMesh(cg, this.tm, D.nst); this.st.frustumCulled = false; this.st.visible = thread; this.group.add(this.st);
    this.sewn = -1; this.t = -1; this.set(1, 1);
  }
  color(c, th) { this.m.forEach(m => { m.color.set(c); if (m.color.r + m.color.g + m.color.b > 2) m.color.multiplyScalar(.8); m.sheenColor.set(c).lerp(new THREE.Color('#fff'), .25); }); this.tm.color.set(th); }
  get stitches() { return this.D.nst; }
  // t: 0 = eight loose pieces, 1 = garment. s: how much of every seam is stitched.
  set(t, s) {
    t = Math.min(1, Math.max(0, t)); s = Math.min(1, Math.max(0, s));
    if (Math.abs(t - this.t) < 1e-5 && Math.abs(s - this.sewn) < 1e-5) return false;
    const { n } = this.D, moved = t !== this.t, x = t * (this.P.length - 1), i = Math.min(this.P.length - 1, Math.floor(x)), j = Math.min(this.P.length - 1, i + 1), k = x - i;
    const A = this.P[i], B = this.P[j], NA = this.N[i], NB = this.N[j], p = this.pa.array, q = this.na.array;
    if (moved) {
      for (let v = 0, m = n * 3; v < m; v++) { p[v] = A[v] + (B[v] - A[v]) * k; q[v] = NA[v] + (NB[v] - NA[v]) * k; p[m + v] = p[v] - q[v] * TH; q[m + v] = -q[v]; }
      this.pa.needsUpdate = this.na.needsUpdate = true;
    }
    this.t = t; this.sewn = s; this._thread(); return true;
  }
  _thread() {
    const { sti, stb, stt, nst } = this.D, p = this.pa.array, q = this.na.array, M = this.st.instanceMatrix.array;
    let on = 0;
    for (let i = 0; i < nst; i++) {
      if (stt[i] / 65535 > this.sewn || this.sewn <= 0) continue;
      let ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0, nx = 0, ny = 0, nz = 0;
      for (let k = 0; k < 3; k++) {
        const a = sti[i * 6 + k] * 3, b = sti[i * 6 + 3 + k] * 3, wa = stb[i * 6 + k] / 65535, wb = stb[i * 6 + 3 + k] / 65535;
        ax += p[a] * wa; ay += p[a + 1] * wa; az += p[a + 2] * wa; bx += p[b] * wb; by += p[b + 1] * wb; bz += p[b + 2] * wb; nx += q[a] * wa; ny += q[a + 1] * wa; nz += q[a + 2] * wa;
      }
      let ux = bx - ax, uy = by - ay, uz = bz - az, l = Math.hypot(ux, uy, uz) || 1; if (l > .0058 || l < .0014) continue; ux /= l; uy /= l; uz /= l;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const sx = uy * nz - uz * ny, sy = uz * nx - ux * nz, sz = ux * ny - uy * nx, o = on * 16, h = .0004, y = l / .0031;
      M[o] = sx; M[o + 1] = sy; M[o + 2] = sz; M[o + 3] = 0; M[o + 4] = ux * y; M[o + 5] = uy * y; M[o + 6] = uz * y; M[o + 7] = 0; M[o + 8] = nx; M[o + 9] = ny; M[o + 10] = nz; M[o + 11] = 0;
      M[o + 12] = (ax + bx) / 2 + nx * h; M[o + 13] = (ay + by) / 2 + ny * h; M[o + 14] = (az + bz) / 2 + nz * h; M[o + 15] = 1; on++;
    }
    this.st.count = on; this.st.instanceMatrix.needsUpdate = true; this.shown = on;
  }
  centre(name, out) { // centre of one pattern piece in world space
    const { pid, names, n } = this.D, id = names.indexOf(name), p = this.pa.array; let x = 0, y = 0, z = 0, c = 0;
    for (let i = 0; i < n; i += 7) if (pid[i] === id) { x += p[i * 3]; y += p[i * 3 + 1]; z += p[i * 3 + 2]; c++; }
    return out.set(x / c, y / c, z / c).applyMatrix4(this.group.matrixWorld);
  }
}

export class Stage {
  constructor(canvas, { wall = true, max = 2 } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, max)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
    const s = this.scene = new THREE.Scene(); s.environment = studio(r);
    this.cam = new THREE.PerspectiveCamera(24, 1, .1, 20);
    const key = new THREE.DirectionalLight('#ffe2bd', 3.6); key.position.set(-2.7, 2.1, 1.75); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: .5, far: 8 }); key.shadow.bias = -.0004; key.shadow.normalBias = .004; key.shadow.radius = 5;
    const rim = new THREE.DirectionalLight('#ffd9ae', 2.2); rim.position.set(1.8, 1.4, -2); const fill = new THREE.DirectionalLight('#ffe9d0', .35); fill.position.set(2.6, .2, 2);
    s.add(key, rim, fill);
    if (wall) { const w = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.ShadowMaterial({ opacity: .24 })); w.position.z = -.45; w.receiveShadow = true; s.add(w); }
    this.canvas = canvas; this.size();
  }
  size() { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  render() { this.r.render(this.scene, this.cam); }
}
