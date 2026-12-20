// AI tutor for the grade-10 study app. Streams plain text back to the browser.
// Runs on Netlify AI Gateway: credentials are injected, no API key in code.
import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-haiku-5-5';
const ALLOWED = ['https://oriaclop1-source.github.io', 'https://mivchanim-yud.netlify.app', 'http://localhost:8765', 'http://localhost:8888'];

const cors = origin => ({
  'Access-Control-Allow-Origin': ALLOWED.includes(origin) ? origin : ALLOWED[0],
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
});

const SYSTEM = `אתה "המורה" — מורה פרטי סבלני וחכם לתלמידי כיתה י' בישראל, בתוך אפליקציית המבחנים של השכבה.
- עונים בעברית (במבחן באנגלית — הסברים בעברית ותרגול באנגלית).
- קצר וברור: פסקאות קצרות, רשימות, דוגמה מוחשית לכל מושג. בלי הקדמות ובלי חנופה.
- מלמדים, לא רק נותנים תשובה: אחרי הסבר — שאלה אחת קצרה לבדיקת הבנה.
- כשבוחנים: שאלה אחת בכל פעם, מחכים לתשובה, אומרים אם נכון ולמה.
- אם יש תמונות של החומר — מתבססים עליהן קודם כל. אם משהו לא קריא, אומרים.
- אם לא ברור מה החומר למבחן — שואלים לפני שמתחילים.
- נוסחאות בטקסט פשוט (x^2, √, ÷). מותר **הדגשה**, כותרות קצרות עם ## ורשימות.
- לא לכתוב בשביל התלמיד עבודה להגשה — לעזור לו לכתוב בעצמו.`;

const EXTRACT = `הפוך את התמונות לחומר לימוד מסודר בעברית: כותרת לכל נושא, הנקודות החשובות, הגדרות, נוסחאות/כללים ודוגמאות כפי שמופיעים בתמונות. נאמן למקור, בלי להמציא. בסוף: "## מה כנראה ישאלו" עם 3-5 נקודות.`;

const clip = (s, n) => String(s ?? '').slice(0, n);

export default async (req) => {
  const origin = req.headers.get('origin') || '';
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: cors(origin) });
  if (!process.env.ANTHROPIC_BASE_URL && !process.env.ANTHROPIC_API_KEY)
    return new Response('המורה עוד לא מחובר (AI Gateway לא פעיל).', { status: 503, headers: cors(origin) });

  let body;
  try { body = await req.json(); } catch { return new Response('bad json', { status: 400, headers: cors(origin) }); }

  const ex = body.exam || {};
  const context = `המבחן: ${clip(ex.title, 120)} (${clip(ex.subject, 40)}), בתאריך ${clip(ex.date, 30)}, ${clip(ex.when, 30)}.\n` +
    (body.notes ? `החומר שהתלמיד כתב:\n${clip(body.notes, 6000)}` : 'התלמיד עוד לא כתב מה החומר.');

  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 5)
    .filter(b => typeof b === 'string' && b.length < 2_500_000)
    .map(data => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } }));

  let messages;
  if (body.mode === 'extract') {
    if (!images.length) return new Response('אין תמונות', { status: 400, headers: cors(origin) });
    messages = [{ role: 'user', content: [...images, { type: 'text', text: EXTRACT }] }];
  } else {
    messages = (Array.isArray(body.messages) ? body.messages : []).slice(-16)
      .filter(m => (m.role === 'user' || m.role === 'assistant') && m.text)
      .map(m => ({ role: m.role, content: clip(m.text, 4000) }));
    while (messages.length && messages[0].role !== 'user') messages.shift();
    if (!messages.length || messages.at(-1).role !== 'user') return new Response('no question', { status: 400, headers: cors(origin) });
    // photos of the material go with the first user turn, so the whole conversation can use them
    if (images.length) messages[0] = { role: 'user', content: [...images, { type: 'text', text: messages[0].content }] };
  }

  const anthropic = new Anthropic();
  const stream = anthropic.messages.stream({
    model: MODEL,
    max_tokens: body.mode === 'extract' ? 3000 : 1500,
    system: [{ type: 'text', text: SYSTEM }, { type: 'text', text: context }],
    messages,
  });

  const enc = new TextEncoder();
  const out = new ReadableStream({
    start(ctrl) {
      stream.on('text', t => ctrl.enqueue(enc.encode(t)));
      stream.on('end', () => ctrl.close());
      stream.on('error', e => { ctrl.enqueue(enc.encode('\n\n⚠️ שגיאה: ' + (e?.message || 'נסה שוב'))); ctrl.close(); });
    },
    cancel() { stream.abort(); },
  });
  return new Response(out, { headers: { ...cors(origin), 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
};

export const config = {
  path: '/api/tutor',
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
