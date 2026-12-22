// Backend for Reuven Studios client galleries: Netlify Functions + Netlify Blobs.
// Admin (Reuven) logs in with email + password -> signed token. Clients open an event with its code.
import { getStore } from '@netlify/blobs';
import crypto from 'node:crypto';
import S from '../lib/secrets.mjs'; // not in git: created on the deploy machine (see secrets.example.mjs)

const ev = () => getStore({ name: 'events', consistency: 'strong' });
const ph = () => getStore('photos');
const cfg = () => getStore({ name: 'config', consistency: 'strong' });
const SECRET = () => process.env.SECRET || S.SECRET;
const ADMIN_EMAIL = () => (process.env.ADMIN_EMAIL || S.ADMIN_EMAIL || '').toLowerCase();

const J = (data, status = 200, h = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const b64u = b => Buffer.from(b).toString('base64url');
const sign = p => { const body = b64u(JSON.stringify(p)); return body + '.' + b64u(crypto.createHmac('sha256', SECRET()).update(body).digest()); };
function verify(tok) {
  if (!tok) return null; const [body, sig] = tok.split('.'); if (!body || !sig) return null;
  const good = b64u(crypto.createHmac('sha256', SECRET()).update(body).digest());
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  const p = JSON.parse(Buffer.from(body, 'base64url').toString()); return p.exp > Date.now() ? p : null;
}
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
async function checkPass(pw) {
  const saved = await cfg().get('pass', { type: 'json' });
  if (saved) { const h = hash(pw, saved.salt); return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(saved.h)); }
  const env = process.env.ADMIN_PASSWORD || S.ADMIN_PASSWORD || ''; if (!env) return false;
  const a = crypto.createHash('sha256').update(pw).digest(), b = crypto.createHash('sha256').update(env).digest();
  return crypto.timingSafeEqual(a, b);
}
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.randomBytes(6), x => CODE_ABC[x % CODE_ABC.length]).join('');
const tokenOf = (req, url) => (req.headers.get('authorization') || '').replace(/^Bearer /, '') || url.searchParams.get('t');

// simple brute-force brake for login / code attempts (per IP, per 10 minutes)
async function brake(kind, ip) {
  const k = `rl/${kind}/${ip}/${Math.floor(Date.now() / 600000)}`, s = cfg();
  const n = (+(await s.get(k)) || 0) + 1; await s.set(k, String(n)); return n > 20;
}

async function eventByCode(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 6) return null;
  const id = await ev().get('code/' + code); if (!id) return null;
  return await ev().get('e/' + id, { type: 'json' });
}
const publicEvent = e => ({ id: e.id, name: e.name, date: e.date, max: e.max, photos: e.photos.map(p => ({ n: p.n, fn: p.fn, w: p.w, h: p.h })) });

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/(\.netlify\/functions\/api|api)/, '') || '/';
  const ip = req.headers.get('x-nf-client-connection-ip') || 'x';
  try {
    /* ---------- client side ---------- */
    if (path === '/public' && req.method === 'GET') {
      const { blobs } = await ev().list({ prefix: 'e/' });
      const all = (await Promise.all(blobs.map(b => ev().get(b.key, { type: 'json' })))).filter(e => e && e.photos.length).sort((a, b) => b.created - a.created);
      return J({ events: all.map(e => ({ code: e.code, id: e.id, name: e.name, date: e.date, count: e.photos.length, cover: e.photos[0].n })) });
    }
    if (path === '/open' && req.method === 'POST') {
      const { code } = await req.json(); const e = await eventByCode(code);
      return e && e.photos.length ? J({ event: publicEvent(e), code: e.code }) : J({ error: 'bad_code' }, 404);
    }
    if (path === '/img' && req.method === 'GET') {
      const id = url.searchParams.get('e'), n = url.searchParams.get('n'), size = url.searchParams.get('s') === 'f' ? 'f' : 't';
      if (id === 'lib') {
        const buf = await ph().get(`lib/${n}/${size}`, { type: 'arrayBuffer' });
        return buf ? new Response(buf, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=604800' } }) : new Response('no', { status: 404 });
      }
      const e = await ev().get('e/' + id, { type: 'json' }); if (!e) return new Response('no', { status: 404 });
      const okCode = url.searchParams.get('c') && url.searchParams.get('c').toUpperCase() === e.code;
      if (!okCode && !verify(tokenOf(req, url))) return new Response('no', { status: 403 });
      const buf = await ph().get(`${id}/${n}/${size}`, { type: 'arrayBuffer' });
      if (!buf) return new Response('no', { status: 404 });
      return new Response(buf, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800' } });
    }
    if (path === '/pick' && req.method === 'POST') {
      if (await brake('pick', ip)) return J({ error: 'too_many' }, 429);
      const { code, name, phone, note, picks } = await req.json(); const e = await eventByCode(code);
      if (!e) return J({ error: 'bad_code' }, 404);
      const ns = new Set(e.photos.map(p => p.n));
      const list = [...new Set((picks || []).map(Number))].filter(n => ns.has(n)).slice(0, e.max);
      if (!list.length) return J({ error: 'empty' }, 400);
      e.pick = { name: String(name || '').slice(0, 80), phone: String(phone || '').slice(0, 20), note: String(note || '').slice(0, 1000), picks: list, at: Date.now(), seen: false };
      e.picks = [e.pick, ...(e.picks || []).filter(p => p.at !== e.pick.at)].slice(0, 100);
      await ev().setJSON('e/' + e.id, e);
      return J({ ok: true, files: list.map(n => e.photos.find(p => p.n === n).fn) });
    }

    /* ---------- style library (before the event: client hearts the styles they like) ---------- */
    if (path === '/styles' && req.method === 'GET') {
      const lib = (await ev().get('lib', { type: 'json' })) || { photos: [] };
      return J({ photos: lib.photos.map(p => ({ n: p.n, w: p.w, h: p.h, cat: p.cat || '' })) });
    }
    if (path === '/styles/pick' && req.method === 'POST') {
      if (await brake('style', ip)) return J({ error: 'too_many' }, 429);
      const { name, phone, date, kind, note, picks } = await req.json();
      const lib = (await ev().get('lib', { type: 'json' })) || { photos: [] };
      const ns = new Set(lib.photos.map(p => p.n));
      const list = [...new Set((picks || []).map(Number))].filter(n => ns.has(n)).slice(0, 300);
      if (!list.length) return J({ error: 'empty' }, 400);
      if (!String(name || '').trim() || String(phone || '').replace(/\D/g, '').length < 9) return J({ error: 'details' }, 400);
      const id = Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
      await ev().setJSON('sp/' + id, { id, name: String(name).slice(0, 80), phone: String(phone).slice(0, 20), date: String(date || '').slice(0, 40), kind: String(kind || '').slice(0, 40), note: String(note || '').slice(0, 1000), picks: list, at: Date.now(), seen: false });
      return J({ ok: true });
    }

    /* ---------- admin ---------- */
    if (path === '/login' && req.method === 'POST') {
      if (await brake('login', ip)) return J({ error: 'too_many' }, 429);
      const { email, pass } = await req.json();
      if (String(email || '').trim().toLowerCase() !== ADMIN_EMAIL() || !(await checkPass(String(pass || '')))) return J({ error: 'bad_login' }, 401);
      return J({ token: sign({ a: 1, exp: Date.now() + 1000 * 60 * 60 * 24 * 60 }) });
    }
    const me = verify(tokenOf(req, url));
    if (!me) return J({ error: 'auth' }, 401);

    if (path === '/password' && req.method === 'POST') {
      const { old, pass } = await req.json();
      if (!(await checkPass(String(old || '')))) return J({ error: 'bad_old' }, 400);
      if (String(pass || '').length < 8) return J({ error: 'short' }, 400);
      const salt = crypto.randomBytes(16).toString('hex'); await cfg().setJSON('pass', { salt, h: hash(pass, salt) });
      return J({ ok: true });
    }
    if (path === '/events' && req.method === 'GET') {
      const { blobs } = await ev().list({ prefix: 'e/' });
      const all = await Promise.all(blobs.map(b => ev().get(b.key, { type: 'json' })));
      all.sort((a, b) => b.created - a.created);
      return J({ events: all.filter(Boolean).map(e => ({ id: e.id, name: e.name, date: e.date, max: e.max, code: e.code, count: e.photos.length, created: e.created, pick: e.pick || null, npicks: (e.picks || (e.pick ? [e.pick] : [])).length })) });
    }
    if (path === '/events' && req.method === 'POST') {
      const { name, date, max } = await req.json();
      const id = crypto.randomUUID(); let code = newCode();
      while (await ev().get('code/' + code)) code = newCode();
      const e = { id, code, name: String(name || 'אירוע').slice(0, 120), date: String(date || '').slice(0, 40), max: Math.max(1, Math.min(2000, +max || 30)), photos: [], created: Date.now(), pick: null };
      await ev().setJSON('e/' + id, e); await ev().set('code/' + code, id);
      return J({ id, code });
    }
    let m;
    if (path === '/styles/finalize' && req.method === 'POST') {
      const lib = (await ev().get('lib', { type: 'json' })) || { photos: [] };
      const { photos } = await req.json(); const have = new Map(lib.photos.map(p => [p.n, p]));
      (photos || []).forEach(p => have.set(+p.n, { n: +p.n, fn: String(p.fn || '').slice(0, 120), w: +p.w || 0, h: +p.h || 0, cat: String(p.cat || '').replace(/[^a-z]/g, '').slice(0, 20) }));
      lib.photos = [...have.values()].sort((a, b) => a.n - b.n); await ev().setJSON('lib', lib);
      return J({ ok: true, count: lib.photos.length });
    }
    if (path === '/styles/all' && req.method === 'GET') {
      const lib = (await ev().get('lib', { type: 'json' })) || { photos: [] };
      const { blobs } = await ev().list({ prefix: 'sp/' });
      const picks = (await Promise.all(blobs.map(b => ev().get(b.key, { type: 'json' })))).filter(Boolean).sort((a, b) => b.at - a.at);
      return J({ photos: lib.photos, picks });
    }
    if ((m = path.match(/^\/styles\/photo\/(\d+)$/)) && req.method === 'POST') {
      const { cat } = await req.json(); const lib = (await ev().get('lib', { type: 'json' })) || { photos: [] };
      const p = lib.photos.find(p => p.n === +m[1]); if (p) { p.cat = String(cat || '').replace(/[^a-z]/g, '').slice(0, 20); await ev().setJSON('lib', lib); }
      return J({ ok: true });
    }
    if ((m = path.match(/^\/styles\/photo\/(\d+)$/)) && req.method === 'DELETE') {
      const n = +m[1], lib = (await ev().get('lib', { type: 'json' })) || { photos: [] };
      lib.photos = lib.photos.filter(p => p.n !== n); await ev().setJSON('lib', lib);
      await ph().delete(`lib/${n}/t`); await ph().delete(`lib/${n}/f`); return J({ ok: true });
    }
    if ((m = path.match(/^\/styles\/picks\/([\w]+)$/)) && req.method === 'POST') {
      const p = await ev().get('sp/' + m[1], { type: 'json' }); if (p && !p.seen) { p.seen = true; await ev().setJSON('sp/' + p.id, p); } return J({ ok: true });
    }
    if ((m = path.match(/^\/styles\/picks\/([\w]+)$/)) && req.method === 'DELETE') {
      await ev().delete('sp/' + m[1]); return J({ ok: true });
    }
    if ((m = path.match(/^\/events\/([\w-]+)\/photo$/)) && req.method === 'POST') {
      const id = m[1], n = +url.searchParams.get('n'), size = url.searchParams.get('s') === 'f' ? 'f' : 't';
      if (!(n >= 0)) return J({ error: 'n' }, 400);
      const buf = await req.arrayBuffer(); if (buf.byteLength > 5.5e6) return J({ error: 'big' }, 413);
      await ph().set(`${id}/${n}/${size}`, buf);
      return J({ ok: true });
    }
    if ((m = path.match(/^\/events\/([\w-]+)\/finalize$/)) && req.method === 'POST') {
      const e = await ev().get('e/' + m[1], { type: 'json' }); if (!e) return J({ error: 'nf' }, 404);
      const { photos } = await req.json();
      const have = new Map(e.photos.map(p => [p.n, p]));
      (photos || []).forEach(p => have.set(+p.n, { n: +p.n, fn: String(p.fn || '').slice(0, 120), w: +p.w || 0, h: +p.h || 0 }));
      e.photos = [...have.values()].sort((a, b) => a.n - b.n);
      await ev().setJSON('e/' + e.id, e); return J({ ok: true, count: e.photos.length });
    }
    if ((m = path.match(/^\/events\/([\w-]+)$/)) && req.method === 'GET') {
      const e = await ev().get('e/' + m[1], { type: 'json' }); if (!e) return J({ error: 'nf' }, 404);
      const picks = e.picks || (e.pick ? [e.pick] : []);
      if (e.pick && !e.pick.seen) { e.pick.seen = true; picks.forEach(p => p.seen = true); e.picks = picks; await ev().setJSON('e/' + e.id, e); }
      return J({ event: { ...publicEvent(e), code: e.code, pick: e.pick, picks } });
    }
    if ((m = path.match(/^\/events\/([\w-]+)$/)) && req.method === 'DELETE') {
      const e = await ev().get('e/' + m[1], { type: 'json' }); if (!e) return J({ ok: true });
      const { blobs } = await ph().list({ prefix: e.id + '/' });
      await Promise.all(blobs.map(b => ph().delete(b.key)));
      await ev().delete('code/' + e.code); await ev().delete('e/' + e.id);
      return J({ ok: true });
    }
    return J({ error: 'not_found' }, 404);
  } catch (err) {
    console.error(err); return J({ error: 'server' }, 500);
  }
};

export const config = { path: '/api/*' };
