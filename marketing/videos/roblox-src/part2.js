
// ================= HUSS story =================
// beanie for hero
{ const bM = M(0x1d47b8, 0.9), h = hero.head;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.7, 0.62, 32), bM); top.position.y = 0.62; top.castShadow = true; h.add(top);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bM); dome.position.y = 0.92; h.add(dome);
  const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.26, 32), M(0x1a3f9e, 0.9)); fold.position.y = 0.42; h.add(fold);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: ctex(64, 64, g => { g.fillStyle = '#ffd400'; star(g, 32, 34, 30, 12, -Math.PI / 2); }), transparent: true })); st.position.set(0, 0.52, 0.735); h.add(st); }
const kevin = makeChar({ skin: 0xe0ac69, shirt: { kit: 'arsenal', num: '7' }, pants: 0xf2f2f2, hair: 0x111111 });
const linda = makeChar({ skin: 0xf1c27d, shirt: { kit: 'juve', num: '11' }, pants: 0x2f3b66, hair: 0xe8b83a, long: true });
const granny = makeChar({ skin: 0xf3d1a8, shirt: { kit: 'united', num: '9' }, pants: 0x55505a, hair: 0xd9d9d9, long: true });
{ const gm = M(0x111111, 0.4); for (const sx of [-0.28, 0.28]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), gm); r.position.set(sx, 0.05, 0.64); granny.head.add(r); } box(0.2, 0.04, 0.04, gm, 0, 0.05, 0.64, granny.head); }
const mayor = makeChar({ skin: 0xc68642, shirt: { kit: 'newc', num: '4' }, pants: 0x111111 });
{ const tm = M(0x111111, 0.5); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.0, 24), tm); c.position.y = 1.15; mayor.head.add(c); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 24), tm); br.position.y = 0.65; mayor.head.add(br); }
const KITS = ['psg', 'arsenal', 'juve', 'united', 'newc', 'psg', 'united', 'juve'];
const SKINS = [0x8d5524, 0xf1c27d, 0xe0ac69, 0xc68642, 0xf2c84b, 0xffdbac, 0x8d5524, 0xe0ac69];
const HAIRS = [0x111111, 0x7a4a22, null, 0x222222, 0xc0752a, null, 0x111111, 0xe8b83a];
const extras = KITS.map((k, i) => makeChar({ skin: SKINS[i], shirt: { kit: k, num: String([2, 5, 8, 3, 6, 14, 21, 17][i]) }, pants: [0x111111, 0xf2f2f2, 0x2f3b66][i % 3], hair: HAIRS[i], cap: HAIRS[i] ? null : [0xd8322a, 0x2f6fd6][i % 2], long: i === 7 }));
const cast = [kevin, linda, granny, mayor, ...extras];
// party hats
const hatT = ctex(128, 128, g => { const c = ['#ff4d6d', '#ffd400', '#4ade80', '#7cc0f2', '#c084fc']; for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 5]; g.fillRect(0, i * 16, 128, 16); } g.fillStyle = '#fff'; for (let i = 0; i < 20; i++) { g.beginPath(); g.arc((i * 37) % 128, (i * 53) % 128, 5, 0, 7); g.fill(); } });
for (const c of cast.concat([hero])) { const hat = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 24), new THREE.MeshStandardMaterial({ map: hatT, roughness: 0.6 })); hat.position.set(0.1, 1.15, 0); hat.rotation.z = -0.15; c.head.add(hat); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), M(0xffffff)); pom.position.y = 0.58; hat.add(pom); c.hat = hat; }
// guitar
const guitar = new THREE.Group(); { const gw = M(0x8a4b22, 0.5); const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 24), gw); b1.rotation.x = Math.PI / 2; guitar.add(b1); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 24), gw); b2.rotation.x = Math.PI / 2; b2.position.set(0.55, 0.15, 0); guitar.add(b2); box(1.6, 0.16, 0.12, M(0x3a2414), 1.5, 0.35, 0, guitar); const hole = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), M(0x1a1a1a)); hole.position.set(0.1, 0, 0.13); guitar.add(hole); guitar.position.set(-0.2, 2.7, 0.75); guitar.rotation.z = 0.35; kevin.g.add(guitar); }

// basketball
const bbT = ctex(256, 128, g => { g.fillStyle = '#e8741c'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2a1408'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(192, 0); g.lineTo(192, 128); g.stroke(); g.beginPath(); g.ellipse(128, 64, 40, 64, 0, 0, 7); g.stroke(); });
const bball = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 20), new THREE.MeshStandardMaterial({ map: bbT, roughness: 0.7 })); bball.castShadow = true; scene.add(bball);
// court on the pitch
const XC = X0, court = new THREE.Group(); scene.add(court);
box(30, 0.06, 16, M(0x2f5fbf, 0.6), XC, 0.07, 0, court);
for (const sx of [-1, 1]) { box(5.6, 0.065, 4.8, M(0xe8741c, 0.6), XC + sx * 12.2, 0.075, 0, court); const arcM = new THREE.Mesh(new THREE.RingGeometry(6.6, 6.75, 48, 1, sx > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), lineM); arcM.rotation.x = -Math.PI / 2; arcM.position.set(XC + sx * 14.6, 0.11, 0); court.add(arcM); }
box(0.12, 0.07, 16, lineM, XC, 0.11, 0, court); { const r = new THREE.Mesh(new THREE.RingGeometry(1.8, 1.92, 48), lineM); r.rotation.x = -Math.PI / 2; r.position.set(XC, 0.115, 0); court.add(r); }
function hoop(x, dir) { const g = new THREE.Group(); g.position.set(x, 0, 0); court.add(g); box(0.25, 4.2, 0.25, M(0x555a66, 0.4), dir * 1.4, 2.1, 0, g); box(0.15, 1.3, 2.0, M(0xffffff, 0.3), dir * 1.0, 3.6, 0, g); box(0.16, 0.5, 0.7, M(0xd8322a, 0.4), dir * 0.99, 3.4, 0, g);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 24), M(0xe8741c, 0.3)); rim.rotation.x = Math.PI / 2; rim.position.set(dir * 0.5, 3.1, 0); g.add(rim);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.26, 0.55, 16, 1, true), new THREE.MeshBasicMaterial({ map: netT, transparent: true, side: THREE.DoubleSide, depthWrite: false })); net.position.set(dir * 0.5, 2.8, 0); g.add(net); return [x + dir * 0.5, 3.1, 0]; }
const RIM = hoop(XC + 14.2, -1); hoop(XC - 14.2, 1);
const banner = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.8), new THREE.MeshBasicMaterial({ map: ctex(1024, 132, g => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, 1024, 132); g.fillStyle = '#d8322a'; g.font = '900 92px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SUMMER PARTY', 512, 70); }) })); banner.position.set(XC, 5.6, -18.2); scene.add(banner);
// bunting + party lights
const flagCols = [0xff4d6d, 0xffd400, 0x4ade80, 0x7cc0f2, 0xc084fc, 0xff8a1f];
const party = new THREE.Group(); scene.add(party);
function bunting(x0, x1, y, z, n) { for (let i = 0; i < n; i++) { const k = i / (n - 1), x = lerp(x0, x1, k), yy = y - Math.sin(k * Math.PI) * 0.6; const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), new THREE.MeshBasicMaterial({ color: flagCols[i % 6] })); f.position.set(x, yy - 0.22, z); f.rotation.z = Math.PI; party.add(f); } }
const lightBulbs = [];
function lights(x0, x1, y, z, n) { for (let i = 0; i < n; i++) { const k = i / (n - 1); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: flagCols[i % 6] })); b.position.set(lerp(x0, x1, k), y - Math.sin(k * Math.PI) * 0.5, z); party.add(b); lightBulbs.push(b); } }
for (const hx of [-31, -19, -7, 5, 17, 29]) { bunting(hx - 4.5, hx + 4.5, 4.6, -12.2, 12); lights(hx - 4.5, hx + 4.5, 6.2, -12.3, 16); }
const courtParty = new THREE.Group(); scene.add(courtParty); for (let i = 0; i < 3; i++) { for (let k = 0; k < 18; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 3), new THREE.MeshBasicMaterial({ color: flagCols[(k + i) % 6] })); f.position.set(XC - 18 + k * 2.1, 6.8 - Math.sin(k / 17 * Math.PI) * 0.8, -12 + i * 0.01); f.rotation.z = Math.PI; courtParty.add(f); } }
// pool, pizza table, fishbowl
const pool = new THREE.Group(); scene.add(pool); box(6.4, 0.25, 4.0, M(0xf1efe8, 0.6), 17, 0.12, -8.3, pool); box(5.8, 0.27, 3.4, new THREE.MeshStandardMaterial({ color: 0x3fb8e8, roughness: 0.1, metalness: 0.1, emissive: 0x0a4a6a, emissiveIntensity: 0.6 }), 17, 0.14, -8.3, pool);
const floatRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.15, 12, 24), M(0xff4d6d, 0.5)); floatRing.rotation.x = Math.PI / 2; floatRing.position.set(18.6, 0.35, -7.6); pool.add(floatRing);
const pizzaT = ctex(256, 256, g => { g.fillStyle = '#d99a3e'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#e8c24a'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill(); g.fillStyle = '#c0392b'; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 30 + (i * 37) % 70; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 12, 0, 7); g.fill(); } });
const pizzaG = new THREE.Group(); scene.add(pizzaG); box(3.2, 0.15, 2.0, M(0x8a5a33), -19, 1.3, -8.0, pizzaG); for (const [lx, lz] of [[-1.4, -0.8], [1.4, -0.8], [-1.4, 0.8], [1.4, 0.8]]) box(0.15, 1.3, 0.15, M(0x6a4528), -19 + lx, 0.65, -8 + lz, pizzaG);
for (const px of [-19.8, -18.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 32), [M(0xd99a3e), new THREE.MeshStandardMaterial({ map: pizzaT }), M(0xd99a3e)]); p.position.set(px, 1.41, -8); pizzaG.add(p); }
const fishG = new THREE.Group(); scene.add(fishG); box(2.0, 0.15, 1.4, M(0xf1efe8), 5, 1.3, -8.0, fishG); for (const [lx, lz] of [[-0.85, -0.55], [0.85, -0.55], [-0.85, 0.55], [0.85, 0.55]]) box(0.12, 1.3, 0.12, M(0xd8d2c4), 5 + lx, 0.65, -8 + lz, fishG);
const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35, roughness: 0.05 })); bowl.position.set(5, 1.85, -8); fishG.add(bowl);
const fish = new THREE.Group(); { const fb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), M(0xff8a1f, 0.4)); fb.scale.set(1.4, 1, 0.7); fish.add(fb); const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 3), M(0xff8a1f, 0.4)); tail.rotation.z = Math.PI / 2; tail.position.x = -0.23; fish.add(tail); const fhat = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 12), new THREE.MeshStandardMaterial({ map: hatT })); fhat.position.y = 0.17; fish.add(fhat); } fish.position.set(5, 1.85, -8); fishG.add(fish);

// ---------- helpers ----------
const out = document.getElementById('out'), ctx = out.getContext('2d');
function txt(s, x, y, size, fill = '#fff', stroke = '#000', lw = 0.16, scale = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale); ctx.font = `900 ${size}px R, "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round';
  if (stroke) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowOffsetY = size * 0.05; ctx.shadowBlur = 10; ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(s, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function dance(c, x, z, rot, t, i = 0, o = {}) { const b = Math.sin(t * 8 + i); put(c, x, z, rot + Math.sin(t * 3 + i) * 0.35, { up: 0.55 + 0.45 * b, y: Math.abs(Math.sin(t * 8 + i)) * 0.18, face: 'happy', tilt: -0.1, ...o }); c.la.rotation.z -= b * 0.4; c.ra.rotation.z -= b * 0.4; }
function hats(on, list = cast) { for (const c of list) c.hat.visible = on; }
function dribble(c, x, z, rot, t, o = {}) { const ph = t * 7.5; put(c, x, z, rot, { walk: o.walk || 0, phase: t * 9, face: o.face || 'determined', ...o }); c.ra.rotation.x = -0.9 + Math.sin(ph) * 0.3; const d = Math.abs(Math.cos(ph)); const fx = Math.sin(rot), fz = Math.cos(rot), rx = Math.cos(rot), rz = -Math.sin(rot); bball.visible = true; bball.position.set(x + fx * 0.55 + rx * 0.75, 0.27 + d * 1.0, z + fz * 0.55 + rz * 0.75); bball.rotation.x = ph; }
const cam = (p, l) => { camera.position.set(...p); camera.lookAt(...l); };
let partyOn = false;
function env(night, cx, lightsOn, windows = night ? 0.9 : 0) { setEnv(night, cx); party.visible = lightsOn; glass.emissiveIntensity = windows; if (lightsOn) lightBulbs.forEach((b, i) => b.visible = true); }
const W2 = (a) => WORDS.find(w => w[2] === a);

// ---------- shots: [start, fn(u, t)] ----------
const HX = 3; // hero home spot on street
const SH = [
  [0.0, (u, t) => { env(true, 0, true); hats(true); dance(kevin, -18, -8.5, 0, t, 0); dance(linda, -20.5, -8.2, 0.3, t, 1); dance(extras[0], 16, -7.0, 0, t, 2); dance(extras[1], 18.5, -7.3, -0.3, t, 3); dance(extras[2], 4.5, -7.2, 0.2, t, 4); dance(extras[3], 7, -7.6, -0.2, t, 5);
    const k = sm(seg(u, 0, 2.3)); cam([lerp(-14, -2, k), lerp(9, 5.5, k), 16], [lerp(-10, 0, k), 2, -8]); }],
  [2.3, (u, t) => { env(true, 0, false); hats(false); put(hero, HX, -3.2, 0.2, { face: 'neutral' }); cam([HX + 0.4, 2.55, -0.9], [HX, 2.45, -3.2]); }],
  [3.35, (u, t) => { env(true, 0, false); dribble(hero, HX, 2.5, 0.6, t); cam([HX + 2.4, 1.6, 6.4], [HX, 1.3, 2.5]); }],
  [4.75, (u, t) => { env(true, 0, true); hats(true); [kevin, linda, extras[4], extras[5], extras[6]].forEach((c, i) => dance(c, -10 + i * 1.6, -7.5 - (i % 2), 0, t, i)); const k = sm(seg(u, 0, 2.7)); cam([lerp(-12, -6, k), 2.4, 2], [-7, 2.2, -9]); }],
  [7.45, (u, t) => { env(true, 0, true); hats(true); pool.visible = true; [extras[0], extras[1], linda].forEach((c, i) => dance(c, 15.5 + i * 1.4, -8.3 + (i % 2) * 0.6, 0.2, t, i, { y: -0.75 + Math.abs(Math.sin(t * 6 + i)) * 0.2 })); dance(kevin, 13.2, -6.2, 0.6, t, 3); cam([14, 3.6, -1.2], [17, 0.6, -8]); }],
  [8.4, (u, t) => { env(true, 0, true); hats(true); [extras[2], extras[3], granny].forEach((c, i) => dance(c, -20.4 + i * 1.4, -6.6, 0, t, i)); cam([-19, 2.7, -3.2], [-19, 1.4, -8]); }],
  [9.45, (u, t) => { env(true, 0, true); hats(true); put(mayor, 6.3, -7.2, -0.5, { face: 'happy', up: 0.6 }); dance(extras[4], 3.6, -7.0, 0.4, t, 1); fish.position.set(5 + Math.sin(t * 2) * 0.2, 1.85 + Math.sin(t * 5) * 0.05, -8); fish.rotation.y = Math.cos(t * 2) > 0 ? 0 : Math.PI; const k = sm(seg(u, 0, 2.4)); cam([lerp(5, 5.3, k), lerp(2.2, 2.0, k), lerp(-5.5, -6.6, k)], [5, 1.85, -8]); }],
  [12.15, (u, t) => { env(true, 0, true, 0.3); hats(true); const k = sm(seg(u, 0, 2)); cam([lerp(-6, 6, k), 7, 12], [lerp(-6, 6, k), 1, -6]); [kevin, linda, extras[1], extras[2]].forEach((c, i) => dance(c, -6 + i * 4, -7.8, 0, t, i)); }],
  [14.25, (u, t) => { env(true, 0, false); hats(false); put(hero, HX, -3.2, 0, { face: 'surprised', spread: u < 0.8 ? sm(seg(u, 0, 0.3)) * 0.6 : 0 }); cam([HX - 0.3, 2.4, 0.3], [HX, 2.2, -3.2]); }],
  [15.0, (u, t) => { env(true, 0, true); hats(true); for (let i = 0; i < 6; i++) dance(extras[i], -28 + i * 11, -7.5, 0, t, i); const k = sm(seg(u, 0, 2.4)); cam([lerp(-20, 15, k), 12, 18], [lerp(-15, 12, k), 1, -8]); }],
  [17.55, (u, t) => { env(true, 0, true); hats(true, [kevin]); dance(kevin, -7, -7.5, 0, t, 0); cam([-6.7, 2.3, -4.8], [-7, 2.0, -7.5]); }],
  [20.55, (u, t) => { env(true, 0, true); hats(true, [linda]); dance(linda, 17, -7.0, 0, t, 2); cam([17.4, 2.3, -4.3], [17, 2.0, -7]); }],
  [23.15, (u, t) => { env(true, 0, true); hats(true, [granny]); dance(granny, -19, -6.4, 0, t, 1, { y: Math.abs(Math.sin(t * 10)) * 0.25 }); granny.root.rotation.y = t * 4; cam([-18.6, 2.2, -3.4], [-19, 1.7, -6.4]); }],
  [25.65, (u, t) => { env(true, 0, false); hats(false); put(hero, HX, -3.2, 0, { face: 'determined' }); cam([HX + 0.2, 2.55, -1.0], [HX, 2.45, -3.2]); }],
  [26.35, (u, t) => { env(true, 0, false); dribble(hero, HX, 2.5, -0.5, t); cam([HX - 2.0, 1.2, 6.0], [HX, 1.4, 2.5]); }],
  [28.05, (u, t) => { const k = seg(u, 0, 1.5); env(k < 0.5, 0, false); dribble(hero, HX + Math.sin(t * 2) * 2, 2.5, Math.PI / 2 * Math.sign(Math.cos(t * 2)), t, { walk: 1 }); cam([HX, 4, 9.5], [HX, 1, 2.5]); }],
  [29.55, (u, t) => { env(true, 0, false); dribble(hero, HX, 2.5, 0.3, t); cam([HX + 0.5, 0.6, 4.4], [HX, 1.6, 2.5]); }],
  // big party: court
  [31.0, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.6); hats(true); cast.forEach((c, i) => dance(c, XC - 9 + i * 1.8, -9.5 - (i % 2), 0, t, i)); const k = sm(seg(u, 0, 2.7)); cam([lerp(XC - 20, XC - 8, k), lerp(14, 9, k), 22], [XC, 1, -3]); }],
  [33.75, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.6); hats(true); cast.forEach((c, i) => dance(c, XC - 9 + i * 1.8, -9.5 - (i % 2), 0, t, i)); cam([XC + 6, 3, 8], [XC - 2, 3, -14]); }],
  [36.05, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.6); hats(true); cast.slice(0, 6).forEach((c, i) => dance(c, XC - 4.5 + i * 1.8, -9.5, 0, t, i)); const k = sm(seg(u, 0, 1.8)); cam([lerp(XC - 4, XC + 4, k), 2.4, -4.5], [lerp(XC - 4, XC + 4, k), 2.4, -9.5]); }],
  [37.95, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.5); hats(true); hats(false, [hero]); put(hero, lerp(XC - 15, XC - 9, seg(u, 0, 1.2)), 2, Math.PI / 2, { walk: u < 1.2 ? 1 : 0, phase: t * 9, face: 'neutral' });
    cast.forEach((c, i) => put(c, XC - 9 + i * 1.8, -9.5 - (i % 2), -0.6, { point: u > 1.0 ? 1 : 0, face: u > 1.0 ? 'laugh' : 'happy', y: u > 1 ? Math.abs(Math.sin(t * 14 + i)) * 0.07 : 0 })); cam([XC - 13, 3, 11], [XC - 6, 1.6, -3]); }],
  [40.05, (u, t) => { env(false, X0, false); courtParty.visible = true; hats(true); put(kevin, XC - 3, -7, -0.8, { point: 1, face: 'laugh', tilt: -0.15 + Math.sin(t * 16) * 0.05 }); put(linda, XC - 1.3, -7.8, -0.9, { face: 'laugh', tilt: -0.2 }); cam([XC - 4.5, 2.4, -4.6], [XC - 3, 2.2, -7]); }],
  [42.1, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.3); hats(false, [hero]); const k = seg(u, 0, 0.9); put(hero, XC - 8, 2, Math.PI / 2 - 0.5, { face: 'determined', fwd: k > 0.8 ? 1 : 0 }); put(extras[0], XC - 3, -1, -Math.PI / 2 - 0.4, { fwd: k < 0.3 ? 1 : 0, face: 'neutral' }); bball.visible = true; bball.position.set(...(k < 1 ? arc([XC - 3.4, 1.8, -0.8], [XC - 7.5, 1.9, 1.9], k, 0.8) : [XC - 7.4, 1.9, 2.2])); cam([XC - 10.5, 2.4, 6.5], [XC - 6, 1.6, 1]); }],
  [43.75, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.2); hats(false, [hero]); const k = seg(u, 0, 0.7); put(hero, XC + 11.5, 0.2, Math.PI / 2, { up: k > 0.2 ? 1 : 0, y: Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.9, face: 'determined' }); bball.visible = true; bball.position.set(...(k < 1 ? arc([XC + 11.7, 3.0, 0.2], RIM, k, 1.2) : [RIM[0], lerp(3.1, 0.3, seg(u, 0.7, 1.1)), 0])); cam([XC + 8.5, 2.2, 4.5], [XC + 12.6, 2.8, 0]); }],
  [44.55, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.1); hats(false, [hero]); const cyc = (u * 1.3) % 1; put(hero, XC + 8 + Math.sin(u) * 1.5, Math.cos(u * 1.3) * 3, Math.PI / 2, { up: cyc > 0.6 ? 1 : 0, face: 'determined', y: cyc > 0.6 ? Math.sin((cyc - 0.6) / 0.4 * Math.PI) * 0.6 : 0 }); bball.visible = true; bball.position.set(...arc([hero.root.position.x + 0.3, 2.6, hero.root.position.z], RIM, cyc, 1.5)); cam([XC + 2, 5, 12], [XC + 10, 1.5, 0]); }],
  [47.05, (u, t) => { env(false, X0, false); courtParty.visible = true; hats(true); cast.slice(0, 6).forEach((c, i) => put(c, XC - 4.5 + i * 1.8, -9.5, 0.4, { face: 'surprised' })); cam([XC, 2.4, -4], [XC, 2.2, -9.5]); }],
  [48.15, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0); hats(true); cast.forEach((c, i) => put(c, XC - 9 + i * 1.8, -9.5 - (i % 2), 0.4, { face: 'surprised' })); const k = sm(seg(u, 0, 1.5)); cam([XC + 12, lerp(4, 6, k), 14], [XC, 2, -10]); }],
  [49.75, (u, t) => { env(false, X0, false); courtParty.visible = true; hats(true, [kevin]); hats(false, [hero]); const k = sm(seg(u, 0, 1.3)); put(kevin, lerp(XC + 4, XC + 7.6, k), 0.4, Math.PI / 2, { walk: k < 1 ? 1 : 0, phase: t * 9, face: 'surprised' }); put(hero, XC + 9.2, 0.3, -Math.PI / 2, { face: 'neutral' }); cam([XC + 8.4, 2.0, 4.8], [XC + 8.4, 1.8, 0.3]); }],
  [52.75, (u, t) => { env(false, X0, false); courtParty.visible = true; hats(false, [hero]); put(hero, XC + 9.2, 0.3, -Math.PI / 2 + 0.4, { face: 'determined' }); cam([XC + 6.6, 2.45, 1.6], [XC + 9.2, 2.4, 0.3]); }],
  // next night: silent town
  [56.4, (u, t) => { env(true, 0, false, 0); hats(false); put(hero, lerp(-8, -2, seg(u, 0, 4.5)), -3.2, Math.PI / 2, { walk: 1, phase: t * 8, face: 'neutral' }); const hx = hero.root.position.x; cam([hx + 4, 2.2, 3], [hx, 1.5, -3.2]); }],
  [60.2, (u, t) => { env(true, 0, false, 0); hats(false); put(hero, lerp(-2, 1, seg(u, 0, 2.6)), -3.2, Math.PI / 2, { walk: 1, phase: t * 8, face: 'surprised' }); cam([-1, 9, 14], [0, 1, -8]); }],
  [63.0, (u, t) => { env(true, 0, false, 0); hats(false); put(hero, 1.2, -3.2, 0.4, { face: 'surprised' }); cam([1.5, 2.5, -0.6], [1.2, 2.4, -3.2]); }],
  [63.75, (u, t) => { env(true, 0, false, sm(seg(u, 0, 1.5)) * 1.2); hats(false); const k = sm(seg(u, 0, 2.5)); cam([lerp(-6, 6, k), 4.5, 4], [lerp(-6, 6, k), 4, -12]); }],
  [66.35, (u, t) => { env(true, 0, false, 1.2); dribble(extras[0], 5, -7.5, 0.3, t, { face: 'determined' }); WIN = 1; cam([5.3, 1.8, -4.2], [5, 1.5, -7.5]); }],
  [67.05, (u, t) => { env(true, 0, false, 1.2); hats(false); put(kevin, -7, -7.5, 0.15, { face: 'determined', point: 0.6 }); guitar.visible = true; kevin.ra.rotation.set(-0.6 + Math.sin(t * 18) * 0.25, 0, 0.3); kevin.la.rotation.set(-1.3, 0, -0.6); WIN = 1; cam([-6.8, 2.2, -4.3], [-7, 1.9, -7.5]); }],
  [69.05, (u, t) => { env(true, 0, false, 1.2); hats(false); const c = (u * 1.6) % 1; put(linda, 17, -7.5, 0.2, { kick: c, point: c > 0.5 ? 1 : 0, face: 'determined' }); WIN = 1; cam([17.3, 2.0, -3.9], [17, 1.6, -7.5]); }],
  [70.65, (u, t) => { env(true, 0, false, 1.2); hats(false); const p = Math.abs(Math.sin(t * 5)); put(granny, -19, -7.5, Math.PI / 2, { fall: -1, fwd: 1, y: 0.55 + p * 0.3, face: 'determined' }); WIN = 1; cam([-18.6, 1.4, -4.4], [-19, 0.7, -7.5]); }],
  [72.45, (u, t) => { env(true, 0, false, 1.2); const k = sm(seg(u, 0, 1.8)); cam([lerp(-12, 12, k), 10, 14], [lerp(-12, 12, k), 1, -9]); }],
  [74.25, (u, t) => { env(true, 0, false, 1.2); hats(false); [extras[1], extras[2], extras[3], extras[4]].forEach((c, i) => { const p = i % 2 ? Math.abs(Math.sin(t * 5 + i)) : 0; if (i % 2) put(c, -4 + i * 3, -7.5, Math.PI / 2, { fall: -1, fwd: 1, y: 0.55 + p * 0.3, face: 'determined' }); else dribble(c, -4 + i * 3, 0.5 + i, 0.4, t + i, { face: 'determined' }); }); cam([3, 4, 9], [1, 1, -3]); }],
  [76.65, (u, t) => { env(true, 0, false, 1.2); hats(false); put(hero, HX, -3.2, 0, { face: 'happy' }); cam([HX + 0.2, 2.55, -1.0], [HX, 2.45, -3.2]); }],
  [77.55, (u, t) => { env(true, 0, false, 1.2); hats(false); put(hero, HX, -3.2, 0.2, { face: 'sad', tilt: 0.3 }); const k = sm(seg(u, 0, 2.3)); cam([HX + 2, lerp(2.4, 3.6, k), lerp(2, 7, k)], [HX, 1.4, -3.2]); }],
  [79.95, (u, t) => { env(true, 0, false, 1.2); hats(false); put(hero, HX, -3.2, -0.3, { face: 'determined' }); cam([HX - 0.3, 2.5, -0.8], [HX, 2.45, -3.2]); }],
  // payoff: party in jerseys + end card
  [81.15, (u, t) => { env(true, 0, true, 1.2); hats(true); hats(true, [hero]); dance(hero, HX, -3.6, 0, t, 0); [kevin, linda, granny, mayor, extras[0], extras[1], extras[3], extras[6]].forEach((c, i) => dance(c, HX - 5.6 + (i % 4) * 1.6 + (i > 3 ? 0.8 : 0) + (i % 4 > 1 ? 4.8 : 0) - (i % 4 > 1 ? 1.6 : 0), -4.6 - (i > 3 ? 1.6 : 0), 0, t, i + 1)); const k = sm(seg(u, 0, 4)); cam([HX, lerp(2.4, 3.4, k), lerp(2.5, 6.5, k)], [HX, 1.7, -4.4]); }],
];
let WIN = 0;
window.DUR = 85.2;
window.renderAt = function (t) {
  for (const c of chars) c.root.visible = false; for (const c of cast.concat([hero])) c.hat.visible = false;
  pkg.visible = ball.visible = spark.visible = conf.visible = aura.visible = bball.visible = guitar.visible = false; court.visible = true; courtParty.visible = false; party.visible = false; pool.visible = true; WIN = 0;
  crowdB.visible = crowdH.visible = true;
  let si = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) si = i;
  SH[si][1](t - SH[si][0], t);
  if (t > 81.15) confetti(t, HX, -4);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (WIN) { ctx.save(); ctx.fillStyle = '#0c0f1c'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.roundRect(110, 360, W - 220, 1120, 18); ctx.fill('evenodd'); ctx.fillStyle = '#e9e3d4'; ctx.fillRect(W / 2 - 9, 360, 18, 1120); ctx.fillRect(110, 900, W - 220, 18); ctx.lineWidth = 26; ctx.strokeStyle = '#e9e3d4'; ctx.strokeRect(110, 360, W - 220, 1120); ctx.restore(); }
  // scoreboard during the game
  if (t > 42 && t < 49.7) { const pts = t < 44.55 ? 0 : Math.min(50, Math.floor(seg(t, 44.55, 46.9) * 50)); ctx.save(); ctx.fillStyle = 'rgba(10,12,20,.88)'; ctx.beginPath(); ctx.roundRect(W / 2 - 300, 230, 600, 150, 24); ctx.fill(); ctx.restore(); txt('GUEST', W / 2 - 160, 270, 40, '#ffd400', null); txt('HOME', W / 2 + 160, 270, 40, '#ffd400', null); txt('0', W / 2 - 160, 335, 80, '#ff4d4d', null); txt(String(pts), W / 2 + 160, 335, 80, '#ff4d4d', null); }
  // captions: one word at a time
  let cw = null; for (const w of WORDS) if (t >= w[0] && t < w[1]) cw = w;
  if (t >= 81.15 && t < 82.6) cw = [81.15, 82.6, 'מסיבה 🎉'];
  if (cw && t < 82.6) { const p = eo(seg(t, cw[0], cw[0] + 0.1)); const big = cw[2] === 'הוס!'; txt(cw[2], W / 2, 1150, big ? 120 : 92, '#fff', '#111', 0.12, 0.75 + 0.25 * p); }
  if (t >= 82.4) { const u = t - 82.4, k = eo(seg(u, 0, 0.4)), k2 = eo(seg(u, 0.3, 0.7)), k3 = eo(seg(u, 0.7, 1.1));
    const g2 = ctx.createLinearGradient(0, 0, 0, 760); g2.addColorStop(0, `rgba(0,0,0,${0.6 * k})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 760);
    txt('PRIME JERSEY', W / 2, 300, 118, '#fff', '#000', 0.14, k);
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(W / 2, 450); ctx.scale(0.7 + 0.3 * k2, 0.7 + 0.3 * k2); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.roundRect(-290, -72, 580, 144, 72); ctx.fill(); ctx.restore();
    if (k2 > 0) txt('3+1 מתנה 🎁', W / 2, 456, 92 * (0.7 + 0.3 * k2), '#111', null);
    if (k3 > 0) txt('לינק בביו 👕', W / 2, 600, 80, '#fff', '#000', 0.16, 0.6 + 0.4 * k3); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
