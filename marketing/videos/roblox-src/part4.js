
// ================= JERSEY story =================
goalR.g.visible = goalL.g.visible = true;
// shirt swapping
const tornT = ctex(512, 512, (g, w, h) => {
  g.fillStyle = '#8b9098'; g.fillRect(0, 0, w, h); fabric(g, w, h, 0.08);
  g.fillStyle = 'rgba(70,60,40,.28)'; for (const [x, y, r] of [[140, 330, 60], [380, 180, 44], [300, 420, 50], [90, 120, 30]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.4, 0, 7); g.fill(); }
  g.fillStyle = '#6c7179'; g.beginPath(); g.ellipse(w / 2, -20, 120, 70, 0, 0, Math.PI); g.fill();
  const hole = (x, y, s) => { g.fillStyle = '#2a2c31'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = s * (0.6 + ((i * 7) % 5) / 8); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); } g.closePath(); g.fill(); g.strokeStyle = '#b4b8bf'; g.lineWidth = 3; g.stroke(); };
  hole(360, 330, 34); hole(150, 210, 22); hole(250, 470, 40); hole(420, 90, 16);
  g.fillStyle = '#5f86a8'; g.fillRect(60, 380, 70, 60); g.strokeStyle = '#ddd'; g.setLineDash([6, 6]); g.lineWidth = 3; g.strokeRect(60, 380, 70, 60); g.setLineDash([]);
});
const tornSideT = ctex(128, 128, (g, w, h) => { g.fillStyle = '#8b9098'; g.fillRect(0, 0, w, h); fabric(g, w, h, 0.05); g.fillStyle = '#2a2c31'; g.beginPath(); g.arc(70, 90, 12, 0, 7); g.fill(); });
const tornM = { arr: new THREE.MeshStandardMaterial({ map: tornT, roughness: 0.95 }), side: new THREE.MeshStandardMaterial({ map: tornSideT, roughness: 0.95 }) };
const plainM = (c) => ({ arr: M(c, 0.95), side: M(c, 0.95) });
function kitOf(c) { if (!c.kitM) c.kitM = { arr: c.torso.material, side: c.la.children[0].material }; return c.kitM; }
function wear(c, m) { kitOf(c); c.torso.material = m.arr; c.la.children[0].material = m.side; c.ra.children[0].material = m.side; }
const friends = [extras[1], extras[2], extras[3]];
const friendPlain = [plainM(0x7d8590), plainM(0x9b8f80), plainM(0x6f7a6c)];
[hero, ...cast].forEach(kitOf);
// banner on stands
const banner = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.0), new THREE.MeshBasicMaterial({ map: ctex(1024, 128, g => { g.fillStyle = '#111'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#ffd400'; g.font = '900 92px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PRIME CUP', 512, 68); }) })); banner.position.set(X0, 5.2, -21.6); scene.add(banner);
// porch step + phone
const step = box(3.4, 0.45, 1.4, M(0xe9e4d8), 7.7, 0.22, -10.9);
const phoneM = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.04), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); scene.add(phoneM);
const phoneGlow = new THREE.PointLight(0x9fd0ff, 0, 4, 1.5); scene.add(phoneGlow);
note.visible = false;
const HX = 3, DX = 7.7, DZ = -10.9;
const wAt = (word, li) => { for (const w of WORDS) if (w[0] >= S[li] - 0.01 && w[2].startsWith(word)) return w[0]; return S[li]; };

const IMG = {}; await Promise.all([['logo', 'site/logo.png'], ['home', 'site/b_full.png'], ['prod', 'site/prod_full.png']].map(([k, s]) => new Promise(r => { const im = new Image(); im.onload = r; im.src = s; IMG[k] = im; })));
function logoCircle(x, y, r) { const o = ctx; o.save(); o.beginPath(); o.arc(x, y, r, 0, 7); o.fillStyle = '#fff'; o.fill(); o.clip(); o.drawImage(IMG.logo, x - r * 1.05, y - r * 1.05, r * 2.1, r * 2.1); o.restore(); o.save(); o.lineWidth = r * 0.08; o.strokeStyle = '#fff'; o.beginPath(); o.arc(x, y, r, 0, 7); o.stroke(); o.restore(); }
// ---------- helpers ----------
function cap(s, x, y, size, fill, scale) {
  const o = document.getElementById('out').getContext('2d'); o.save(); o.translate(x, y); o.scale(scale, scale); o.font = `900 ${size}px R`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.direction = 'rtl'; o.lineJoin = 'round'; o.miterLimit = 2;
  o.fillStyle = 'rgba(0,0,0,.55)'; o.fillText(s, 0, size * 0.07); o.lineWidth = size * 0.24; o.strokeStyle = '#000'; o.strokeText(s, 0, 0); o.fillStyle = fill; o.fillText(s, 0, 0); o.restore(); }
const out = document.getElementById('out'), ctx = out.getContext('2d');
function txt(s, x, y, size, fill = '#fff', stroke = '#000', lw = 0.16, scale = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale); ctx.font = `900 ${size}px R, "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round';
  if (stroke) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowOffsetY = size * 0.05; ctx.shadowBlur = 10; ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(s, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function dance(c, x, z, rot, t, i = 0, o = {}) { const b = Math.sin(t * 8 + i); put(c, x, z, rot + Math.sin(t * 3 + i) * 0.35, { up: 0.55 + 0.45 * b, y: Math.abs(Math.sin(t * 8 + i)) * 0.18, face: 'happy', tilt: -0.1, ...o }); c.la.rotation.z -= b * 0.4; c.ra.rotation.z -= b * 0.4; }
function hats(on, list = cast) { for (const c of list) c.hat.visible = on; }
function env(night, cx, lightsOn = false, windows = night ? 0.9 : 0) { setEnv(night, cx); party.visible = lightsOn; glass.emissiveIntensity = windows; }
function laugh(c, x, z, rot, t, i) { put(c, x, z, rot, { point: 1, face: 'laugh', tilt: -0.15 + Math.sin(t * 16 + i) * 0.06, y: Math.abs(Math.sin(t * 14 + i)) * 0.06 }); }

// 2D jersey icon for the phone
const KC = { brazil: ['#f9d71c', '#0b8a3e'], arsenal: ['#e10a14', '#ffffff'], juve: ['#f7a8c4', '#111111'], united: ['#1f56c6', '#ffffff'], newc: ['#ffffff', '#111111'], psg: ['#141418', '#7d7d85'] };
function shirt2d(x, y, s, kit) {
  const [a, b] = KC[kit]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const path = () => { ctx.beginPath(); ctx.moveTo(-30, -60); ctx.quadraticCurveTo(0, -40, 30, -60); ctx.lineTo(80, -38); ctx.lineTo(100, 0); ctx.lineTo(66, 16); ctx.lineTo(58, 0); ctx.lineTo(58, 70); ctx.lineTo(-58, 70); ctx.lineTo(-58, 0); ctx.lineTo(-66, 16); ctx.lineTo(-100, 0); ctx.lineTo(-80, -38); ctx.closePath(); };
  path(); ctx.fillStyle = a; ctx.fill(); ctx.save(); path(); ctx.clip();
  if (kit === 'newc') { ctx.fillStyle = b; for (let i = -3; i < 4; i += 2) ctx.fillRect(i * 16 - 8, -70, 16, 150); }
  if (kit === 'arsenal') { ctx.fillStyle = b; ctx.fillRect(-110, -70, 52, 100); ctx.fillRect(58, -70, 52, 100); }
  if (kit === 'psg') { ctx.fillStyle = b; ctx.fillRect(-12, -70, 24, 150); }
  if (kit === 'juve') { ctx.fillStyle = b; star(ctx, 8, 18, 46, 18, -Math.PI / 2); ctx.fillStyle = a; star(ctx, 8, 18, 34, 13, -Math.PI / 2); }
  if (kit === 'brazil') { ctx.fillStyle = b; ctx.font = '900 54px R'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('10', 0, 24); }
  if (kit === 'united' || kit === 'arsenal' || kit === 'psg') { ctx.fillStyle = kit === 'united' ? '#fff' : (kit === 'psg' ? '#fff' : '#fff'); ctx.font = '900 26px R'; ctx.textAlign = 'center'; ctx.fillText('PRIME', 0, 14); }
  ctx.restore(); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(-30, -60); ctx.quadraticCurveTo(0, -40, 30, -60); ctx.quadraticCurveTo(0, -30, -30, -60); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.35)'; path(); ctx.stroke(); ctx.restore();
}
function bubble(x, y, w, h, col, me, text, k) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.translate(x + (me ? w : 0), y); ctx.scale(0.6 + 0.4 * eo(Math.min(1, k * 2)), 0.6 + 0.4 * eo(Math.min(1, k * 2))); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(me ? -w : 0, 0, w, h, 30); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); txt(text, x + w / 2, y + h / 2 + 2, 40, me ? '#fff' : '#111', null); ctx.restore();
}
function phone(mode, u, slide = 1) {
  const PX = 210, PW = 660, PH = 1240, PY = 300 + (1 - eo(slide)) * 1700;
  ctx.fillStyle = `rgba(0,0,0,${0.55 * slide})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; ctx.fillStyle = '#0b0b0f'; ctx.beginPath(); ctx.roundRect(PX, PY, PW, PH, 80); ctx.fill(); ctx.restore();
  const sx = PX + 22, sy = PY + 22, sw = PW - 44, sh = PH - 44;
  ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 62); ctx.clip();
  if (mode === 'site') {
    const img = u < 1.1 ? IMG.home : IMG.prod; const scr = u < 1.1 ? sm(seg(u, 0.2, 1.0)) * 300 : sm(seg(u, 1.2, 1.9)) * 520;
    const sc = sw / img.width; ctx.drawImage(img, 0, scr / sc, img.width, sh / sc, sx, sy, sw, sh);
    if (u > 1.9 && u < 2.7) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect(sx + 40, sy + sh - 200, sw - 80, 120, 60); ctx.fill(); txt('הוספה לסל 🛒', sx + sw / 2, sy + sh - 138, 50, '#fff', null); const tp = seg(u, 2.2, 2.5); if (tp > 0) { ctx.save(); ctx.globalAlpha = 1 - tp; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(sx + sw / 2, sy + sh - 140, 30 + tp * 90, 0, 7); ctx.fill(); ctx.restore(); } }
    if (u >= 2.7) { const k = eo(seg(u, 2.7, 3.0)); ctx.fillStyle = `rgba(0,0,0,${0.6 * k})`; ctx.fillRect(sx, sy, sw, sh); ctx.save(); ctx.translate(sx + sw / 2, sy + sh / 2); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-270, -250, 540, 500, 50); ctx.fill(); ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(0, -120, 80, 0, 7); ctx.fill(); ctx.restore();
      if (k > 0.3) { txt('✔', sx + sw / 2, sy + sh / 2 - 115, 90, '#fff', null); txt('ההזמנה התקבלה!', sx + sw / 2, sy + sh / 2 + 20, 54, '#111', null); txt('4 חולצות · הרביעית מתנה 🎁', sx + sw / 2, sy + sh / 2 + 100, 34, '#444', null); txt('משלוח חינם 🚚', sx + sw / 2, sy + sh / 2 + 160, 34, '#1f8f4a', null); } }
  } else {
    const g = ctx.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#1b2140'); g.addColorStop(1, '#07080f'); ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh);
    logoCircle(sx + 95, sy + 125, 50); txt('PRIME JERSEY', sx + sw / 2 + 55, sy + 130, 52, '#fff', null);
    txt('חולצות כדורגל · עונת 26/27', sx + sw / 2, sy + 200, 32, '#9fb0d8', null);
    const kits = ['brazil', 'arsenal', 'juve', 'united', 'newc', 'psg'];
    kits.forEach((k, i) => { const cx = sx + sw / 2 + ((i % 2) ? -150 : 150), cy = sy + 360 + Math.floor(i / 2) * 230; ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.roundRect(cx - 135, cy - 100, 270, 205, 26); ctx.fill(); const bob = Math.sin(u * 3 + i) * 5; shirt2d(cx, cy + bob, 0.95, k); });
    logoCircle(sx + sw - 60, sy + 430, 36); ctx.fillStyle = '#ff2d55'; ctx.beginPath(); ctx.arc(sx + sw - 60, sy + 468, 14, 0, 7); ctx.fill(); txt('+', sx + sw - 60, sy + 468, 24, '#fff', null);
    for (let i = 0; i < 3; i++) { const iy = sy + 520 + i * 130; ctx.fillStyle = 'rgba(255,255,255,.9)'; txt(['❤', '💬', '↗'][i], sx + sw - 60, iy, 52, '#fff', null); txt(['48K', '2.1K', '9K'][i], sx + sw - 60, iy + 52, 26, '#fff', null); }
    if (mode === 'deal') {
      const k = eo(seg(u, 0, 0.35)), pulse = 1 + Math.sin(u * 9) * 0.04;
      ctx.fillStyle = `rgba(0,0,0,${0.55 * k})`; ctx.fillRect(sx, sy, sw, sh);
      ctx.save(); ctx.translate(sx + sw / 2, sy + 520); ctx.scale(k * pulse, k * pulse); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.arc(0, 0, 210, 0, 7); ctx.fill(); ctx.restore();
      if (k > 0.05) { txt('3+1', sx + sw / 2, sy + 490, 170 * k * pulse, '#111', null); txt('הרביעית מתנה 🎁', sx + sw / 2, sy + 610, 44 * k, '#111', null); }
      const k2 = eo(seg(u, 1.4, 1.8)); if (k2 > 0) { ctx.save(); ctx.globalAlpha = k2; ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.roundRect(sx + 80, sy + 830, sw - 160, 120, 60); ctx.fill(); ctx.restore(); txt('משלוח חינם 🚚', sx + sw / 2, sy + 893, 56, '#fff', null, 0, 0.7 + 0.3 * k2); }
    }
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(sx, sy + sh - 120, sw, 120); txt('primejersey.il', sx + sw / 2, sy + sh - 60, 34, '#fff', null);
  }
  ctx.restore();
  ctx.fillStyle = '#0b0b0f'; ctx.beginPath(); ctx.roundRect(PX + PW / 2 - 90, PY + 34, 180, 40, 20); ctx.fill();
}
function sitPhone(t, face = 'neutral') {
  put(hero, DX, DZ + 0.2, 0, { sit: 1, y: 0.45, face, tilt: 0.35 }); hero.la.rotation.set(-1.1, 0, 0.35); hero.ra.rotation.set(-1.1, 0, -0.35);
  phoneM.visible = true; phoneM.position.set(DX, 1.55, DZ + 0.95); phoneM.rotation.set(-0.5, Math.PI, 0); phoneGlow.intensity = 6; phoneGlow.position.set(DX, 1.7, DZ + 1.3);
}

// ---------- shots: [start, fn(u, t)] ----------
const PITCH_LINE = [extras[0], extras[4], extras[5], extras[6], extras[7], mayor];
const SH = [
  // 0 hook: laughed at
  [S[0], (u, t) => { env(false, 0); wear(hero, tornM); put(hero, HX, -3.2, 0, { face: u < 0.5 ? 'neutral' : 'sad' }); laugh(kevin, HX - 2.0, -4.6, 0.5, t, 0); laugh(linda, HX + 2.1, -4.8, -0.5, t, 1); laugh(extras[0], HX - 3.2, -2.2, 1.1, t, 2); laugh(extras[4], HX + 3.0, -2.0, -1.1, t, 3);
    const k = sm(seg(u, 0, 3.3)); cam([HX + lerp(0.2, 0.6, k), lerp(2.3, 3.4, k), lerp(-0.4, 5.5, k)], [HX, lerp(2.15, 1.6, k), -3.4]); }],
  // 1 the tournament
  [S[1], (u, t) => { env(false, X0); updCrowd(t, 0.8); PITCH_LINE.forEach((c, i) => put(c, X0 - 8 + i * 3.2, -6 + (i % 2) * 2, 0.2, { walk: 1, phase: t * 8 + i })); const k = sm(seg(u, 0, 2.6)); cam([lerp(X0 - 26, X0 - 10, k), lerp(16, 8, k), lerp(24, 18, k)], [X0, 1, -6]); }],
  // 2 new jerseys
  [S[2], (u, t) => { env(false, X0); updCrowd(t, 0.6); PITCH_LINE.forEach((c, i) => put(c, X0 - 7.5 + i * 3, -6, 0, { face: 'happy', up: Math.sin(t * 3 + i) > 0.3 ? 1 : 0 })); const k = sm(seg(u, 0, 2.6)); cam([lerp(X0 - 6, X0 + 6, k), 2.6, 3.2], [lerp(X0 - 5, X0 + 5, k), 1.6, -6]); }],
  // 3 kevin red/white
  [S[3], (u, t) => { env(false, X0); updCrowd(t, 0.4); const r = u < 1.3 ? 0 : sm(seg(u, 1.3, 1.9)) * Math.PI; put(kevin, X0, -6, r, { up: u < 1.3 ? 1 : 0, face: 'happy', y: Math.abs(Math.sin(t * 6)) * 0.1 }); cam([X0 + 0.4, 2.0, -1.6], [X0, 1.7, -6]); }],
  // 4 linda pink star
  [S[4], (u, t) => { env(false, X0); updCrowd(t, 0.4); const r = lerp(Math.PI, 0, sm(seg(u, 0, 1.0))); put(linda, X0 + 4, -6, r, { face: 'happy', point: u > 1.1 ? 1 : 0 }); cam([X0 + 3.6, 2.0, -1.7], [X0 + 4, 1.7, -6]); }],
  // 5 even grandma
  [S[5], (u, t) => { env(false, X0); updCrowd(t, 1); dance(granny, X0 - 4, -6, 0, t, 0, { y: Math.abs(Math.sin(t * 10)) * 0.3 }); granny.root.rotation.y = u > 1.2 ? (u - 1.2) * 9 : 0; cam([X0 - 3.2, 2.8, 1.4], [X0 - 4, 1.5, -6]); }],
  // 6 and me? grey torn
  [S[6], (u, t) => { env(false, X0); updCrowd(t, 0.1); wear(hero, tornM); put(hero, X0 - 10, 4, 0.3, { face: 'sad', tilt: u > 1.2 ? 0.25 : 0 }); const k = sm(seg(u, 0, 3)); cam([X0 - 10 + lerp(0.6, 1.0, k), lerp(2.4, 2.1, k), lerp(9.4, 8.4, k)], [X0 - 10, lerp(1.8, 1.6, k), 4]); }],
  // 7 kevin: you're not playing
  [S[7], (u, t) => { env(false, X0); updCrowd(t, 0.2); wear(hero, tornM); put(hero, X0 - 10, 4, Math.PI - 0.3, { face: 'sad' }); if (u < 1.8) put(kevin, X0 - 9.6, 1.6, 0.2, { point: 1, face: 'determined' }); else laugh(kevin, X0 - 9.6, 1.6, 0.2, t, 0); laugh(linda, X0 - 7.6, 1.2, -0.3, t, 1); laugh(extras[5], X0 - 11.8, 1.0, 0.4, t, 2); cam([X0 - 13.2, 2.6, 6.2], [X0 - 9.6, 1.6, 1.8]); }],
  // 8 walking home sad (night)
  [S[8], (u, t) => { env(true, 0, false, 0.9); wear(hero, tornM); put(hero, lerp(-6, 0, seg(u, 0, 2.7)), -2.6, Math.PI / 2, { walk: 0.6, phase: t * 6, face: 'sad', tilt: 0.25 }); const hx = hero.root.position.x; cam([hx + 4.5, 1.9, 3.2], [hx, 1.4, -2.6]); }],
  // 9 tiktok
  [S[9], (u, t) => { env(true, 0, false, 0.9); wear(hero, tornM); sitPhone(t, u > 1.5 ? 'surprised' : 'sad'); const k = sm(seg(u, 0, 1.5)); cam([DX + lerp(2.5, 0.8, k), lerp(2.0, 1.9, k), DZ + lerp(5, 3.2, k)], [DX, 1.45, DZ]); PHONE = ['tiktok', u, seg(u, 0.9, 1.5)]; }],
  [S[10], (u, t) => { env(true, 0, false, 0.9); wear(hero, tornM); sitPhone(t, 'surprised'); cam([DX + 0.8, 1.9, DZ + 3.2], [DX, 1.45, DZ]); PHONE = ['deal', u, 1]; }],
  [S[11], (u, t) => { env(true, 0, false, 0.9); wear(hero, tornM); sitPhone(t, 'happy'); cam([DX + 0.8, 1.9, DZ + 3.2], [DX, 1.45, DZ]); PHONE = ['site', u, 1]; }],
  // 12 knock at the door (day)
  [S[12], (u, t) => { env(false, 0); const drop = seg(u, 0.2, 0.8); pkg.visible = true; pkg.position.set(DX, Math.max(0, 6 * (1 - drop * drop)) + (drop >= 1 ? Math.abs(Math.sin(seg(u, 0.8, 1.2) * Math.PI)) * 0.25 * (1 - seg(u, 0.8, 1.2)) : 0), DZ + 1.1); pkg.rotation.y = 0.3; lid.position.y = 1.08; lid.rotation.set(0, 0, 0);
    wear(hero, tornM); if (u > 1.3) put(hero, lerp(DX - 4, DX - 1.3, seg(u, 1.3, 2.6)), DZ + 1.3, Math.PI / 2, { walk: u < 2.6 ? 1 : 0, phase: t * 9, face: 'surprised' }); cam([DX - 0.8, 2.4, DZ + 7], [DX - 0.6, 1.0, DZ + 1]); }],
  // 13 open the box: wow
  [S[13], (u, t) => { env(false, 0); pkg.visible = true; pkg.position.set(DX, 0, DZ + 1.1); pkg.rotation.y = 0.3; const o = sm(seg(u, 1.0, 1.6)); lid.position.y = 1.08 + o * 2.5; lid.rotation.set(o * 1.2, 0, o * 0.8);
    wear(hero, tornM); put(hero, DX - 1.3, DZ + 1.6, Math.PI / 2 - 0.4, { face: u > 1.3 ? 'surprised' : 'neutral', fwd: u < 1.0 ? 1 : 0, spread: u > 1.6 ? 0.7 : 0 });
    if (u > 1.2) { const a = seg(u, 1.2, 1.8); aura.visible = true; aura.position.set(DX, 1.6, DZ + 1.1); aura.scale.setScalar(1 + a * 4 + Math.sin(t * 6) * 0.2); aura.material.opacity = 0.9; sparks(t, [DX, 0.9, DZ + 1.1], a); }
    const k = sm(seg(u, 0, 3)); cam([DX + lerp(3.4, 2.8, k), lerp(2.0, 1.8, k), DZ + lerp(6.0, 5.2, k)], [DX - 0.6, 1.3, DZ + 1.3]); }],
  // 14 one for me, three for friends
  [S[14], (u, t) => { env(false, 0); const sw = wAt('ושלוש', 14) - S[14] + 0.2; wear(hero, kitOf(hero));
    friends.forEach((c, i) => { const on = u > sw + i * 0.25; wear(c, on ? kitOf(c) : friendPlain[i]); const x = HX - 2.4 + i * 2.4 + (i > 0 ? 1.6 : 0); if (on) dance(c, x, -4.6, 0, t, i); else put(c, x, -4.6, 0, { face: 'sad' }); });
    if (u < sw) put(hero, HX + 1.2, -2.8, 0, { up: 1, face: 'happy', y: Math.abs(Math.sin(t * 7)) * 0.2 }); else dance(hero, HX + 1.2, -2.8, 0, t, 5);
    if (u > sw - 0.1 && u < sw + 1.2) { const a = seg(u, sw - 0.1, sw + 1.2); aura.visible = true; aura.position.set(HX + 1, 1.8, -4.4); aura.scale.setScalar(3 + a * 6); aura.material.opacity = 1 - a; sparks(t, [HX + 1, 0.4, -4.4], 1 - a); }
    const k = sm(seg(u, 0, 3.5)); cam([HX + 1, lerp(2.6, 3.2, k), lerp(4.5, 6.8, k)], [HX + 1, 1.6, -3.8]); }],
  // 15 arrive: silence
  [S[15], (u, t) => { env(false, X0); updCrowd(t, 0); hero.kitM && wear(hero, kitOf(hero)); const z0 = lerp(10, 5, seg(u, 0, 3)); [hero, ...friends].forEach((c, i) => { wear(c, kitOf(c)); put(c, X0 + [0, -1.4, 1.4, -2.8][i] + (i === 3 ? 0 : 0), z0 + (i === 0 ? 0.9 : 0), 0, { walk: 0.8, phase: t * 5 + i, face: 'determined' }); });
    PITCH_LINE.slice(0, 4).forEach((c, i) => put(c, X0 - 8 + i * 5, -3, 0, { face: 'surprised' })); put(kevin, X0 + 5, -1.5, -0.3, { face: 'surprised' });
    cam([X0 - 0.6, 1.5, z0 + 11], [X0 - 0.6, 1.6, z0 - 2]); }],
  // 16 kevin: where did you buy it?
  [S[16], (u, t) => { env(false, X0); updCrowd(t, 0); put(kevin, X0, -6, 0, { face: 'surprised', point: u > 0.8 ? 1 : 0 }); cam([X0 + 0.4, 2.1, -1.8], [X0, 1.8, -6]); }],
  // 17 link in bio
  [S[17], (u, t) => { env(false, X0); updCrowd(t, 0.3); wear(hero, kitOf(hero)); put(hero, X0 - 4, -6, 0.15, { face: u > 0.5 ? 'happy' : 'determined', point: u > 0.7 && u < 1.8 ? 1 : 0 }); hero.ra.rotation.z = u > 0.7 && u < 1.8 ? 0.6 : 0; cam([X0 - 3.6, 2.1, -1.8], [X0 - 4, 1.8, -6]); }],
  // 18 final: kick from midfield
  [S[18], (u, t) => { env(false, X0); updCrowd(t, 0.5); wear(hero, kitOf(hero)); const kt = wAt('בעטתי', 18) - S[18] + 0.25; const kk = seg(u, kt - 0.5, kt + 0.25); put(hero, lerp(X0 - 3, X0 - 0.6, seg(u, 0, kt - 0.4)), 0, Math.PI / 2, { walk: u < kt - 0.4 ? 1 : 0, phase: t * 10, kick: kk, face: 'determined' }); friends.forEach((c, i) => { wear(c, kitOf(c)); put(c, X0 - 6 - i * 1.5, -4 + i * 3, Math.PI / 2, { face: 'determined' }); });
    const bk = seg(u, kt, S[19] - S[18] + 0.15); ball.visible = true; ball.position.set(...(u < kt ? [hero.root.position.x + 0.55, 0.22, 0.25] : arc([X0, 0.22, 0.25], [X0 + 19.6, 1.6, 0.8], bk, 5))); ball.rotation.z = -t * 10;
    put(mayor, X0 + 19, lerp(0, -1.8, seg(u, kt + 0.6, S[19] - S[18])), -Math.PI / 2, { face: 'determined', spread: 0.5 });
    if (u < kt + 0.15) cam([hero.root.position.x - 4.2, 2.2, 7.0], [hero.root.position.x + 1.5, 1.3, 0]); else { const cb = sm(seg(u, kt + 0.15, kt + 1.4)); cam([lerp(X0 - 3, X0 + 6, cb), lerp(2.0, 3.6, cb), lerp(5, 12, cb)], [ball.position.x, ball.position.y, ball.position.z]); } }],
  // 19 GOAL
  [S[19], (u, t) => { env(false, X0); updCrowd(t, 1.3); const g = seg(u, 0, 0.3); ball.visible = true; ball.position.set(lerp(X0 + 19.6, X0 + 21.5, g), lerp(1.6, 1.3, g) - (u > 0.4 ? seg(u, 0.4, 0.9) * 1.1 : 0), 0.8); goalR.back.position.x = goalR.d + Math.sin(seg(u, 0.15, 0.8) * Math.PI) * 0.6;
    put(mayor, X0 + 19, -2.2, -Math.PI / 2, { roll: -1.4, y: 0.4, face: 'surprised' });
    if (u < 1.0) cam([X0 + 14.5, 1.8, 6.5], [X0 + 20.2, 1.3, 0.6]); else { [hero, ...friends].forEach((c, i) => { wear(c, kitOf(c)); dance(c, X0 + 6 + i * 1.8, -1 + (i % 2), -0.3, t, i, { y: Math.abs(Math.sin(t * 9 + i)) * 0.6 }); }); confetti(t, X0 + 8, -1); const k = sm(seg(u, 1.0, 2.5)); cam([X0 + 8.5, lerp(2.4, 3.4, k), lerp(5.2, 7.5, k)], [X0 + 8.5, 1.5, -0.5]); } }],
  // 20-21 street party, everyone in jerseys
  [S[20], (u, t) => { env(true, 0, true, 1.1); hats(true); hats(true, [hero]); [hero, ...cast].forEach(c => wear(c, kitOf(c))); dance(hero, HX, -3.6, 0, t, 0);
    [kevin, linda, granny, mayor, ...friends, extras[0]].forEach((c, i) => dance(c, HX - 4.2 + (i % 4) * 2.8 + (i > 3 ? 1.4 : 0) - (i % 4 > 1 ? 0 : 0), -4.9 - (i > 3 ? 1.7 : 0), 0, t, i + 1));
    confetti(t, HX, -4); const k = sm(seg(u, 0, 6)); cam([HX, lerp(2.6, 3.4, k), lerp(3.0, 6.8, k)], [HX, 1.7, -4.4]); }],
];
let PHONE = null;
window.DUR = TL.total + 2.2;
const END = S[21];
const BRAND = { 'פריים': ['PRIME', '#ffd400'], "ג'רזי": ['JERSEY', '#ffd400'], "ג'רזי.": ['JERSEY', '#ffd400'], 'הוס!': ['הוס!', '#fff'], 'גול!': ['גול!', '#ffd400'] };
window.renderAt = function (t) {
  for (const c of chars) c.root.visible = false; for (const c of cast.concat([hero])) c.hat.visible = false;
  pkg.visible = ball.visible = spark.visible = conf.visible = aura.visible = phoneM.visible = false; phoneGlow.intensity = 0; party.visible = false; PHONE = null;
  goalR.back.position.x = goalR.d; [hero, ...cast].forEach(c => wear(c, kitOf(c))); friends.forEach((c, i) => wear(c, friendPlain[i]));
  let si = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) si = i;
  SH[si][1](t - SH[si][0], t);
  render3d();
  ctx.drawImage(renderer.domElement, 0, 0);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (PHONE) phone(PHONE[0], PHONE[1], PHONE[2]);
  // captions
  let cw = null; for (const w of WORDS) if (t >= w[0] && t < w[1]) cw = w;
  if (cw && t < END + 0.01) { const p = eo(seg(t, cw[0], cw[0] + 0.1)); const w0 = cw[2].replace(/[,.?:!]$/, m => m === '!' ? '!' : ''); const b = BRAND[cw[2]] || BRAND[w0]; const big = b && (b[0] === 'הוס!' || b[0] === 'גול!');
    const y = PHONE ? 1640 : 1180; const s = b ? b[0] : w0.replace(/[,.?:!…]/g, ''); cap(s, W / 2, y, big ? 150 : 112, b ? b[1] : '#fff', 0.9 + 0.1 * p); }
  // tiny lower-third during shopping lines
  if (t >= END) { const u = t - END, k = eo(seg(u, 0, 0.4)), k2 = eo(seg(u, 0.3, 0.7)), k3 = eo(seg(u, 0.7, 1.1)), k4 = eo(seg(u, 1.1, 1.5));
    const g2 = ctx.createLinearGradient(0, 0, 0, 900); g2.addColorStop(0, `rgba(0,0,0,${0.65 * k})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 900);
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; logoCircle(W / 2, 125, 105); ctx.restore(); }
    txt('PRIME JERSEY', W / 2, 300, 104, '#fff', '#000', 0.14, k);
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(W / 2, 450); ctx.scale(0.7 + 0.3 * k2, 0.7 + 0.3 * k2); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.roundRect(-400, -72, 800, 144, 72); ctx.fill(); ctx.restore();
    if (k2 > 0) { const sc = 0.7 + 0.3 * k2; txt('הרביעית מתנה', W / 2 + 90 * sc, 456, 76 * sc, '#111', null); txt('3+1', W / 2 - 255 * sc, 456, 84 * sc, '#d10000', null); }
    if (k3 > 0) txt('משלוח חינם לכל הארץ 🚚', W / 2, 590, 62, '#fff', '#000', 0.16, 0.6 + 0.4 * k3);
    if (k4 > 0) { const pl = 1 + Math.sin(u * 7) * 0.05; txt('👕 לינק בביו', W / 2, 1500, 110, '#ffd400', '#000', 0.14, (0.6 + 0.4 * k4) * pl); txt('איזו חולצה אתם לוקחים? 👇', W / 2, 1650, 60, '#fff', '#000', 0.16, 0.6 + 0.4 * k4); } }
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
