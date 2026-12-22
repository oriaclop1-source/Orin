// beanie for hero
{ const bM = M(0x1d47b8, 0.9), h = new THREE.Group(); hero.head.add(h); h.scale.set(1.06, 0.72, 1.06); h.position.y = 0.18;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.7, 0.62, 32), bM); top.position.y = 0.62; top.castShadow = true; h.add(top);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bM); dome.position.y = 0.92; h.add(dome);
  const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.26, 32), M(0x1a3f9e, 0.9)); fold.position.y = 0.42; h.add(fold);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: ctex(64, 64, g => { g.fillStyle = '#ffd400'; star(g, 32, 34, 30, 12, -Math.PI / 2); }), transparent: true })); st.position.set(0, 0.52, 0.735); h.add(st); }
const kevin = makeChar({ skin: 0xe0ac69, shirt: { kit: 'arsenal', num: '7' }, pants: 0xf2f2f2, hair: 0x111111 });
const linda = makeChar({ skin: 0xf1c27d, shirt: { kit: 'juve', num: '11' }, pants: 0x2f3b66, hair: 0xe8b83a, long: true });
const granny = makeChar({ skin: 0xf3d1a8, shirt: { kit: 'united', num: '9' }, pants: 0x55505a, hair: 0xd9d9d9, long: true });
{ const gm = M(0x111111, 0.4); for (const sx of [-0.28, 0.28]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), gm); r.position.set(sx, 0.05, 0.66); granny.head.add(r); } box(0.2, 0.04, 0.04, gm, 0, 0.05, 0.66, granny.head); }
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
// bunting + party lights
const flagCols = [0xff4d6d, 0xffd400, 0x4ade80, 0x7cc0f2, 0xc084fc, 0xff8a1f];
const party = new THREE.Group(); scene.add(party);
function bunting(x0, x1, y, z, n) { for (let i = 0; i < n; i++) { const k = i / (n - 1), x = lerp(x0, x1, k), yy = y - Math.sin(k * Math.PI) * 0.6; const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), new THREE.MeshBasicMaterial({ color: flagCols[i % 6] })); f.position.set(x, yy - 0.22, z); f.rotation.z = Math.PI; party.add(f); } }
const lightBulbs = [];
function lights(x0, x1, y, z, n) { for (let i = 0; i < n; i++) { const k = i / (n - 1); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: flagCols[i % 6] })); b.position.set(lerp(x0, x1, k), y - Math.sin(k * Math.PI) * 0.5, z); party.add(b); lightBulbs.push(b); } }
for (const hx of [-31, -19, -7, 5, 17, 29]) { bunting(hx - 4.5, hx + 4.5, 4.6, -12.2, 12); lights(hx - 4.5, hx + 4.5, 6.2, -12.3, 16); }