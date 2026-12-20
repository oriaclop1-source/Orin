/* מבחנים י׳ — study helper PWA. All state lives in localStorage on the phone. */
(() => {
  const KEY = 'yud.v1';
  const S = Object.assign({ hidden: {}, done: {}, notes: {}, plan: {}, cards: {}, custom: [], rename: {}, notified: {}, chat: {} },
    JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); syncSW(); };

  const COLORS = { math: '#3b6cf6', eng: '#f0506e', lashon: '#8b7cf6', tanach: '#f08a24', history: '#b4643c', social: '#14a3a3',
    arabic: '#22a06b', machshevet: '#c2569b', cs: '#1d1a17', cinema: '#e0a100', eshkolA: '#5b5bd6', eshkolB: '#d9480f', moedB: '#77706a', other: '#77706a', task: '#22a06b' };
  const ICONS = { math: '∑', eng: 'En', lashon: 'א', tanach: '📜', history: '⏳', social: '⚖', arabic: 'ع', machshevet: '✡', cs: '</>', cinema: '🎬', eshkolA: 'A', eshkolB: 'B', moedB: '↺', other: '•', task: '✓' };
  const TIPS = {
    math: 'פתרון תרגילים מהמבחנים הקודמים, לא רק קריאה. לכתוב דף נוסחאות.',
    eng: 'אוצר מילים בכרטיסיות, תרגול הבנת הנקרא בזמן, וכתיבה של חיבור קצר.',
    lashon: 'טבלאות של כללים (שורשים, בניינים, תחביר) ותרגול על משפטים אמיתיים.',
    tanach: 'לדעת לסכם כל פרק במשפט, דמויות מרכזיות ופסוקי מפתח.',
    history: 'ציר זמן, סיבה-תוצאה, ומושגים עם דוגמה לכל אחד.',
    social: 'מושגים + הגדרה + דוגמה מהחיים. לתרגל שאלות ניתוח מקרה.',
    arabic: 'מילים בכרטיסיות, נטיות פעלים, וקריאה בקול.',
    machshevet: 'רעיון מרכזי לכל מקור, מי אמר מה, והשוואה בין גישות.',
    cs: 'לכתוב קוד ביד ולהריץ בראש. לעקוב אחרי טבלת מעקב.',
  };

  const SCHED = (self.SCHEDULE || []).concat(S.custom);
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const TODAY = iso(new Date());
  const daysTo = s => Math.round((parse(s) - parse(TODAY)) / 864e5);
  const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  const fmt = s => { const d = parse(s); return `יום ${DAYS[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}`; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isExam = e => e.kind === 'exam' || e.kind === 'quiz' || e.kind === 'task';
  const subjName = e => S.rename[e.subject] || e.subjectName || 'משימה';
  const title = e => (S.rename[e.subject] && /אשכול/.test(e.title)) ? e.title.replace(/אשכול [אב]/, S.rename[e.subject]) : e.title;
  const exams = () => SCHED.filter(e => isExam(e) && !S.hidden[e.id]).sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = () => exams().filter(e => daysTo(e.date) >= 0);
  const when = n => n === 0 ? 'היום' : n === 1 ? 'מחר' : n === 2 ? 'מחרתיים' : `עוד ${n} ימים`;
  const $app = document.getElementById('app');

  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); }

  /* ---------- study plan ---------- */
  function makePlan(e) {
    const n = Math.max(daysTo(e.date), 1);
    const steps = [
      'לאסוף את כל החומר ולרשום רשימת נושאים',
      'לסכם את הנושאים הראשונים (חצי מהחומר)',
      'לסכם את שאר הנושאים',
      'לתרגל שאלות על כל נושא',
      'מבחן לדוגמה בזמן אמת',
      'לעבור על הטעויות ולחזק נקודות חלשות',
      'ערב לפני: כרטיסיות, חזרה קלה ולישון מוקדם',
    ];
    const use = n >= 7 ? steps : n >= 4 ? [steps[0], steps[1] + ' + ' + steps[2].replace('לסכם את ', ''), steps[3], steps[4], steps[6]]
      : n >= 2 ? [steps[0] + ' וסיכום מהיר', steps[3] + ' + מבחן לדוגמה', steps[6]] : ['חזרה ממוקדת על הנושאים החשובים', 'כרטיסיות + שינה טובה'];
    const start = parse(TODAY);
    return use.map((t, i) => {
      const off = use.length === 1 ? 0 : Math.round(i * (n - 1) / (use.length - 1));
      const d = new Date(start); d.setDate(d.getDate() + Math.min(off, n - 1));
      return { t, d: iso(d), ok: false };
    });
  }
  const planOf = e => (S.plan[e.id] ||= makePlan(e));
  const progress = e => { const p = S.plan[e.id]; if (S.done[e.id]) return 100; if (!p) return 0; return Math.round(100 * p.filter(x => x.ok).length / p.length); };

  /* ---------- AI assistant (opens Claude / ChatGPT with full context) ---------- */
  function ctx(e) {
    const n = daysTo(e.date);
    const notes = (S.notes[e.id] || '').trim();
    return `אני תלמיד/ה בכיתה י' בישראל. יש לי "${title(e)}" (${subjName(e)}) ב${fmt(e.date)}, ${n >= 0 ? when(n) : 'כבר עבר'}.\n` +
      (notes ? `החומר למבחן:\n${notes}\n` : 'עוד לא כתבתי את רשימת החומר — תשאל אותי מה החומר לפני שאתה מתחיל.\n');
  }
  const ASK = {
    plan: e => ctx(e) + `\nתבנה לי תוכנית למידה יום-יום עד המבחן, עם משימות קטנות של 30-45 דקות. תהיה קונקרטי.`,
    explain: e => ctx(e) + `\nתהיה המורה הפרטי שלי. תסביר לי את החומר נושא אחרי נושא, בשפה פשוטה עם דוגמאות. אחרי כל נושא תשאל שאלה אחת כדי לבדוק שהבנתי, ורק אז תמשיך.`,
    quiz: e => ctx(e) + `\nתבחן אותי: שאלה אחת בכל פעם, ברמה של מבחן בגרות/בית ספר. תחכה לתשובה שלי, תגיד אם צדקתי ותסביר. בסוף תגיד לי במה אני חלש.`,
    summary: e => ctx(e) + `\nתכין לי דף סיכום קצר וממוקד לפני המבחן: מושגים, נוסחאות/כללים, ודברים שתמיד שואלים.`,
    cards: e => ctx(e) + `\nתכין לי 20 כרטיסיות לשינון. כל כרטיסיה בשורה אחת בפורמט בדיוק כזה:\nשאלה | תשובה\nבלי מספור ובלי טקסט נוסף.`,
    exam: e => ctx(e) + `\nתכין לי מבחן לדוגמה מלא (כמו שהמורה הייתה נותנת), ואחרי שאסיים — פתרון מלא.`,
  };
  function openAI(kind, e, which = 'claude', extra = '') {
    let q = (ASK[kind] ? ASK[kind](e) : ctx(e)) + (extra ? `\n${extra}` : '');
    const files = (PHOTOS.examId === e.id ? PHOTOS.list : []).map((p, i) => new File([p.blob], `chomer-${i + 1}.jpg`, { type: 'image/jpeg' }));
    if (files.length) {
      q += `\nצירפתי ${files.length} תמונות של החומר — תקרא אותן ותשתמש בהן.`;
      if (navigator.canShare && navigator.canShare({ files })) {
        navigator.clipboard?.writeText(q).catch(() => { });
        navigator.share({ files, text: q, title: title(e) })
          .then(() => toast('בחר את Claude או ChatGPT. אם הטקסט חסר — הדבק'))
          .catch(err => { if (err.name !== 'AbortError') toast('השיתוף נכשל'); });
        return;
      }
      toast('בדפדפן הזה צריך לצרף את התמונות ידנית');
    }
    const url = which === 'gpt' ? 'https://chatgpt.com/?q=' + encodeURIComponent(q) : 'https://claude.ai/new?q=' + encodeURIComponent(q);
    window.open(url, '_blank');
  }

  /* ---------- views ---------- */
  function exRow(e) {
    const n = daysTo(e.date), c = COLORS[e.subject] || COLORS.other, p = progress(e);
    return `<a class="ex fade ${S.done[e.id] ? 'done' : ''}" href="#exam/${e.id}">
      <span class="dot" style="background:${c}">${ICONS[e.subject] || '•'}</span>
      <span class="t"><b>${esc(title(e))}${e.kind === 'quiz' ? '<span class="tag">בוחן</span>' : e.kind === 'task' ? '<span class="tag">משימה</span>' : ''}</b>
      <small>${fmt(e.date)}${p ? ` · מוכנות ${p}%` : ''}</small></span>
      <span class="d">${n >= 0 ? `<b>${n}</b>ימים` : '✓'}</span></a>`;
  }

  function home() {
    const up = upcoming(), next = up.find(e => !S.done[e.id]) || up[0];
    const month = up.filter(e => daysTo(e.date) <= 30).length;
    const week = up.filter(e => daysTo(e.date) <= 7).length;
    const ready = up.filter(e => progress(e) === 100).length;
    const evs = SCHED.filter(e => e.kind === 'event' && daysTo(e.date) >= 0 && daysTo(e.date) <= 14).sort((a, b) => a.date.localeCompare(b.date));
    let h = '';
    if (next) {
      const n = daysTo(next.date);
      h += `<section class="hero fade" style="--hc:${COLORS[next.subject]}">
        <div class="label">+ המבחן הבא</div>
        <h1>${esc(subjName(next))}</h1>
        <div class="when">${esc(title(next))}<br>${fmt(next.date)} · ${esc(next.heb || '')}</div>
        <div class="count"><b>${n}</b><span>${n === 1 ? 'יום' : 'ימים'}</span></div>
        <div class="bar"><span>${n === 0 ? 'בהצלחה היום!' : n === 1 ? 'מחר. חזרה אחרונה?' : 'מוכנות: ' + progress(next) + '%'}</span>
        <a class="btn-dark" href="#exam/${next.id}">ללמוד עכשיו ↗</a></div></section>`;
    } else h += `<section class="hero fade"><h1>אין מבחנים קרובים</h1><div class="when">תהנה מהחופש.</div></section>`;
    h += `<div class="facts"><span class="plus">+</span>
      <span>${week} השבוע<span class="chk" style="background:var(--purple)">✓</span></span>
      <span>${month} החודש<span class="chk" style="background:var(--pink)">✓</span></span>
      <span>${ready} מוכנים<span class="chk" style="background:var(--blue)">✓</span></span></div>`;
    const pg = pendingGrades().length;
    if (pg) h += `<a class="ex fade" href="#grades" style="margin-top:12px"><span class="dot" style="background:var(--green)">📊</span><span class="t"><b>קיבלת ציונים?</b><small>${pg} מבחנים מחכים לציון</small></span><span class="d">←</span></a>`;
    h += `<h2>הבאים בתור</h2><div class="list">${up.slice(0, 8).map(exRow).join('') || '<p class="muted">אין.</p>'}</div>`;
    if (up.length > 8) h += `<p><a class="btn-light" href="#all">כל ${up.length} המבחנים ←</a></p>`;
    if (evs.length) h += `<h2>מה עוד בשבועיים</h2><div class="card">${evs.map(e => `<div class="ev"><span class="k">${parse(e.date).getDate()}.${parse(e.date).getMonth() + 1}</span><span>${esc(e.title)}</span></div>`).join('')}</div>`;
    h += `<p style="margin-top:22px"><button class="btn-dark" id="addTask">+ משימה / מבחן חדש</button></p>`;
    $app.innerHTML = h;
    document.getElementById('addTask').onclick = addTaskSheet;
  }

  function all() {
    const up = upcoming(), past = exams().filter(e => daysTo(e.date) < 0).reverse();
    $app.innerHTML = `<a class="btn-light back" href="#home">→ חזרה</a><h2>כל המבחנים</h2><div class="list">${up.map(exRow).join('')}</div>
      <h2>עברו</h2><div class="list">${past.map(exRow).join('')}</div>`;
  }

  function exam(id) {
    const e = SCHED.find(x => x.id === id);
    if (!e) return go('home');
    const n = daysTo(e.date), c = COLORS[e.subject] || COLORS.other, plan = planOf(e), p = progress(e);
    const cards = S.cards[id] || [];
    $app.innerHTML = `<a class="btn-light back" href="#home">→ חזרה</a>
    <section class="hero fade" style="--hc:${c};padding-bottom:86px">
      <div class="label">+ ${esc(subjName(e))}${e.kind === 'quiz' ? ' · בוחן' : ''}</div>
      <h1 style="font-size:34px">${esc(title(e))}</h1>
      <div class="when">${fmt(e.date)} · ${esc(e.heb || '')}</div>
      <div class="count"><b>${Math.max(n, 0)}</b><span>${n < 0 ? 'עבר' : n === 1 ? 'יום' : 'ימים'}</span></div>
      <div class="bar"><span>מוכנות ${p}%</span><button class="btn-dark" id="doneBtn">${S.done[id] ? '✓ סיימתי' : 'סמן כמוכן'}</button></div>
    </section>
    ${TIPS[e.subject] ? `<div class="facts"><span class="plus">+</span><span>${TIPS[e.subject]}</span></div>` : ''}

    ${n < 0 && e.kind !== 'task' ? `<div class="card" style="margin-top:14px"><div class="label">+ הציון שלי</div><div class="row" style="margin-top:8px">
      ${NOT_SUBJ.has(e.subject) ? subjSelect('egS') : ''}<input type="number" inputmode="numeric" id="egV" class="gin" placeholder="ציון" value="${esc(((S.grades[S.gradedExam?.[e.id] || e.subject]?.grades || []).find(g => g.examId === e.id) || {}).score ?? '')}" style="width:90px">
      <button class="btn-dark" id="egB">שמור</button><a class="btn-light" href="#grade/${S.gradedExam?.[e.id] || e.subject}">לציונים ←</a></div></div>` : ''}
    <h2>מה החומר?</h2>
    <textarea id="notes" placeholder="למשל: פרקים 3-5, משוואות ריבועיות, דף עבודה 4...">${esc(S.notes[id] || '')}</textarea>
    <p class="muted">העוזר משתמש במה שכתבת כאן. אפשר להדביק מהוואטסאפ של הכיתה.</p>

    <h2>תמונות של החומר <span class="muted" id="phN"></span></h2>
    <div class="photos" id="photos"></div>
    <div class="row" style="margin-top:10px">
      <label class="btn-dark">📷 צלם<input type="file" accept="image/*" capture="environment" id="phCam" hidden></label>
      <label class="btn-light">🖼 מהגלריה<input type="file" accept="image/*" multiple id="phGal" hidden></label></div>
    <p class="muted">דפי עבודה, מחברת, לוח. המורה קורא אותן.</p>
    <button class="btn-dark" id="extract" style="margin-top:4px;display:none">✨ הפוך את התמונות לסיכום</button>

    <h2>העוזר האישי</h2>
    <div class="grid2">
      <button class="ai" data-ai="explain"><i style="background:var(--purple)">💡</i><b>תסביר לי</b><small>שיעור פרטי, נושא אחרי נושא</small></button>
      <button class="ai" data-ai="quiz"><i style="background:var(--pink)">?</i><b>תבחן אותי</b><small>שאלה-שאלה, עם הסבר</small></button>
      <button class="ai" data-ai="summary"><i style="background:var(--blue)">≡</i><b>דף סיכום</b><small>כל מה שחשוב, בעמוד</small></button>
      <button class="ai" data-ai="exam"><i style="background:var(--orange)">✎</i><b>מבחן לדוגמה</b><small>עם פתרון מלא</small></button>
      <button class="ai wide" data-ai="cards"><i style="background:var(--green)">⧉</i><span><b>צור כרטיסיות</b><br><small>נכנסות לבד לכרטיסיות למטה</small></span></button>
    </div>
    <div class="row" style="margin-top:10px"><input type="text" id="ask" placeholder="שאלה משלך על החומר..."><button class="btn-dark" id="askBtn">שאל</button></div>
    <p class="muted">המורה עונה כאן באפליקציה.${(S.chat[id] || []).length ? ` <a href="#chat/${id}">להמשיך את השיחה ←</a>` : ''}</p>

    <h2>תוכנית למידה</h2>
    <div class="card"><div id="plan">${plan.map((s, i) => `<div class="step ${s.ok ? 'ok' : ''}" data-i="${i}"><span class="box">${s.ok ? '✓' : ''}</span>
      <span><span class="st">${esc(s.t)}</span><span class="sd">${s.d === TODAY ? 'היום' : fmt(s.d)}</span></span></div>`).join('')}</div>
      <div class="progress"><i style="width:${p}%"></i></div>
      <div class="row" style="margin-top:12px"><button class="btn-light" id="addStep">+ שלב</button><button class="btn-light" id="resetPlan">↺ תוכנית מחדש</button></div></div>

    <h2>טיימר למידה</h2>
    <div class="card timer"><span class="label" id="tMode">פוקוס</span><b id="tClock">25:00</b>
      <div class="row" style="justify-content:center"><button class="btn-dark" id="tGo">התחל</button><button class="btn-light" id="tReset">איפוס</button></div>
      <p class="muted">25 דקות למידה, 5 הפסקה. הטלפון בצד.</p></div>

    <h2>כרטיסיות <span class="muted">(${cards.length})</span></h2>
    <div id="fcBox">${cards.length ? `<div class="fc" id="fc"></div><div class="row" style="justify-content:space-between;margin-top:10px">
      <button class="btn-light" id="fcPrev">→</button><span class="muted" id="fcN"></span><button class="btn-light" id="fcNext">←</button></div>` : '<p class="muted">עוד אין. תלחץ "צור כרטיסיות" למעלה, או תוסיף בעצמך.</p>'}</div>
    <textarea id="fcIn" placeholder="שאלה | תשובה (שורה לכל כרטיסיה)" style="margin-top:10px;min-height:64px"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn-dark" id="fcAdd">הוסף כרטיסיות</button>${cards.length ? '<button class="btn-light" id="fcClear">מחק הכל</button>' : ''}</div>

    <h2>תזכורת ביומן</h2>
    <div class="row"><a class="btn-light" target="_blank" href="${gcal(e)}">📅 הוסף ליומן גוגל</a><button class="btn-light" id="share">שתף לכיתה</button>
    <button class="btn-light" id="hide">${S.hidden[id] ? 'החזר לרשימה' : 'זה לא המבחן שלי'}</button></div>
    <div style="height:30px"></div>`;

    const $ = s => document.getElementById(s);
    if ($('egB')) $('egB').onclick = () => { const v = $('egV').value.trim(); if (v === '') return toast('כתוב ציון'); saveExamGrade(e, v, $('egS')?.value); toast('נשמר בציונים ✓'); };
    $('notes').oninput = ev => { S.notes[id] = ev.target.value; save(); };
    $app.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => { PENDING = QUICK[b.dataset.ai]; go('chat/' + id); });
    const ask = () => { const q = $('ask').value.trim(); if (!q) return $('ask').focus(); PENDING = q; go('chat/' + id); };
    $('askBtn').onclick = ask; $('ask').onkeydown = ev => ev.key === 'Enter' && ask();
    $('extract').onclick = () => extract(e);
    $('doneBtn').onclick = () => { S.done[id] = !S.done[id]; save(); exam(id); if (S.done[id]) toast('יאללה, אתה מוכן 💪'); };
    $('plan').onclick = ev => { const st = ev.target.closest('.step'); if (!st) return; plan[+st.dataset.i].ok ^= 1; plan[+st.dataset.i].ok = !!plan[+st.dataset.i].ok; save(); exam(id); };
    $('addStep').onclick = () => { const t = prompt('מה השלב?'); if (t) { plan.push({ t, d: e.date < TODAY ? TODAY : iso(new Date(parse(e.date) - 864e5)), ok: false }); plan.sort((a, b) => a.d.localeCompare(b.d)); save(); exam(id); } };
    $('resetPlan').onclick = () => { S.plan[id] = makePlan(e); save(); exam(id); };
    $('hide').onclick = () => { S.hidden[id] ? delete S.hidden[id] : S.hidden[id] = true; save(); toast(S.hidden[id] ? 'הוסתר. אפשר להחזיר בהגדרות' : 'הוחזר'); go('home'); };
    $('share').onclick = () => share(`${title(e)} — ${fmt(e.date)} (${when(n)}). אפליקציית המבחנים של שכבה י׳:`, location.href);
    // flashcards
    let fi = 0, flip = false;
    const drawFc = () => { const fc = $('fc'); if (!fc) return; const c2 = cards[fi]; fc.textContent = flip ? c2.a : c2.q; fc.classList.toggle('back', flip); $('fcN').textContent = `${fi + 1}/${cards.length} · לחץ להפוך`; };
    if (cards.length) {
      drawFc();
      $('fc').onclick = () => { flip = !flip; drawFc(); };
      $('fcNext').onclick = () => { fi = (fi + 1) % cards.length; flip = false; drawFc(); };
      $('fcPrev').onclick = () => { fi = (fi - 1 + cards.length) % cards.length; flip = false; drawFc(); };
      $('fcClear') && ($('fcClear').onclick = () => { if (confirm('למחוק את כל הכרטיסיות?')) { S.cards[id] = []; save(); exam(id); } });
    }
    $('fcAdd').onclick = () => {
      const add = $('fcIn').value.split('\n').map(l => l.replace(/^\s*[\d\-•*.)]+\s*/, '').split(/\s*[|]\s*|\s+[-–—]\s+/)).filter(x => x.length >= 2 && x[0] && x[1]).map(x => ({ q: x[0], a: x.slice(1).join(' | ') }));
      if (!add.length) return toast('פורמט: שאלה | תשובה');
      S.cards[id] = cards.concat(add); save(); exam(id); toast(`נוספו ${add.length} כרטיסיות`);
    };
    timer();
    drawPhotos(id);
    const onPick = async ev => {
      const fs = [...ev.target.files]; ev.target.value = '';
      if (!fs.length) return;
      toast('שומר...');
      for (const f of fs) { try { await addPhoto(id, await shrink(f)); } catch { toast('תמונה אחת לא נשמרה'); } }
      drawPhotos(id); toast(`נשמרו ${fs.length} תמונות ✓`);
    };
    $('phCam').onchange = onPick; $('phGal').onchange = onPick;
  }

  /* ---------- photos (IndexedDB, on the phone only) ---------- */
  const PHOTOS = { examId: null, list: [] };
  const db = () => new Promise((res, rej) => {
    const r = indexedDB.open('yud-photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }).createIndex('exam', 'exam');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('p', mode), out = fn(t.objectStore('p')); t.oncomplete = () => res(out.result ?? out); t.onerror = () => rej(t.error); }); };
  const addPhoto = (exam, blob) => tx('readwrite', s => s.put({ id: 'p' + Date.now() + Math.random().toString(36).slice(2, 6), exam, blob, ts: Date.now() }));
  const delPhoto = id => tx('readwrite', s => s.delete(id));
  const listPhotos = exam => tx('readonly', s => s.index('exam').getAll(exam));
  function shrink(file, max = 1800) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(b => b ? res(b) : rej(), 'image/jpeg', .85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  }
  async function drawPhotos(id) {
    const box = document.getElementById('photos'); if (!box) return;
    let list = []; try { list = (await listPhotos(id)).sort((a, b) => a.ts - b.ts); } catch { }
    PHOTOS.list.forEach(p => p.url && URL.revokeObjectURL(p.url));
    PHOTOS.examId = id; PHOTOS.list = list.map(p => ({ ...p, url: URL.createObjectURL(p.blob) }));
    document.getElementById('phN').textContent = list.length ? `(${list.length})` : '';
    const xb = document.getElementById('extract'); if (xb) xb.style.display = list.length ? '' : 'none';
    box.innerHTML = PHOTOS.list.map((p, i) => `<div class="ph"><img src="${p.url}" data-v="${i}" alt=""><button data-x="${p.id}" aria-label="מחק">×</button></div>`).join('');
    box.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { if (confirm('למחוק את התמונה?')) { await delPhoto(b.dataset.x); drawPhotos(id); } });
    box.querySelectorAll('[data-v]').forEach(im => im.onclick = () => {
      const sh = document.getElementById('sheet'), bg = document.getElementById('sheetBg');
      sh.innerHTML = `<img src="${PHOTOS.list[+im.dataset.v].url}" style="width:100%;border-radius:18px;max-height:75vh;object-fit:contain">`;
      sh.classList.add('on'); bg.classList.add('on'); bg.onclick = sh.onclick = () => { sh.classList.remove('on'); bg.classList.remove('on'); };
    });
  }

  /* ---------- in-app AI tutor ---------- */
  const API = /netlify\.app$|^localhost$/.test(location.hostname) && location.port !== '8765' ? '/api/tutor' : 'https://mivchanim-yud.netlify.app/api/tutor';
  let PENDING = null, BUSY = false;
  const QUICK = {
    explain: 'תסביר לי את החומר נושא אחרי נושא, מההתחלה.',
    quiz: 'תבחן אותי על החומר. שאלה אחת בכל פעם.',
    summary: 'תכין לי דף סיכום קצר וממוקד לפני המבחן.',
    exam: 'תכין לי מבחן לדוגמה קצר (5 שאלות). פתרונות רק אחרי שאענה.',
    cards: 'תכין 15 כרטיסיות לשינון. כל כרטיסיה בשורה אחת בפורמט: שאלה | תשובה. בלי מספור ובלי שום טקסט נוסף.',
  };
  function md(t) {
    const lines = esc(t).split('\n'); let h = '', list = null;
    const inl = s => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const close = () => { if (list) { h += `</${list}>`; list = null; } };
    for (const l of lines) {
      let m;
      if ((m = l.match(/^#{1,4}\s+(.*)/))) { close(); h += `<h4>${inl(m[1])}</h4>`; }
      else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); h += '<ul>'; list = 'ul'; } h += `<li>${inl(m[1])}</li>`; }
      else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); h += '<ol>'; list = 'ol'; } h += `<li>${inl(m[1])}</li>`; }
      else if (!l.trim()) { close(); }
      else { close(); h += `<p>${inl(l)}</p>`; }
    }
    close(); return h;
  }
  async function photoB64(max = 1280, limit = 5) {
    const list = PHOTOS.list.slice(-limit), out = [];
    for (const p of list) {
      const b = await shrink(new File([p.blob], 'p.jpg', { type: 'image/jpeg' }), max);
      out.push(await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(b); }));
    }
    return out;
  }
  async function callTutor(e, payload, onText) {
    const n = daysTo(e.date);
    const res = await fetch(API, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exam: { title: title(e), subject: subjName(e), date: fmt(e.date), when: n >= 0 ? when(n) : 'כבר עבר' }, notes: S.notes[e.id] || '', ...payload }),
    });
    if (res.status === 429) throw new Error('יותר מדי שאלות בדקה. חכה רגע ונסה שוב');
    if (!res.ok || !res.body) throw new Error((await res.text().catch(() => '')) || 'המורה לא זמין כרגע');
    const rd = res.body.getReader(), dec = new TextDecoder(); let all = '';
    for (; ;) { const { done, value } = await rd.read(); if (done) break; all += dec.decode(value, { stream: true }); onText(all); }
    return all;
  }
  async function extract(e) {
    const btn = document.getElementById('extract'), ta = document.getElementById('notes');
    if (BUSY) return; BUSY = true; btn.disabled = true; btn.textContent = 'קורא את התמונות...';
    const before = (S.notes[e.id] || '').trim();
    try {
      const imgs = await photoB64(1600, 6);
      const txt = await callTutor(e, { mode: 'extract', images: imgs }, t => { if (ta) ta.value = (before ? before + '\n\n' : '') + t; });
      S.notes[e.id] = (before ? before + '\n\n' : '') + txt.trim(); save(); toast('הסיכום נכנס ל"מה החומר" ✓');
    } catch (err) { toast(err.message); }
    BUSY = false; btn.disabled = false; btn.textContent = '✨ הפוך את התמונות לסיכום';
    if (ta) { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 600) + 'px'; }
  }
  const parseCards = t => t.split('\n').map(l => l.replace(/^\s*[\d\-•*.)]+\s*/, '').split(/\s*\|\s*/)).filter(x => x.length >= 2 && x[0] && x[1]).map(x => ({ q: x[0].replace(/\*\*/g, ''), a: x.slice(1).join(' | ').replace(/\*\*/g, '') }));

  async function chat(id) {
    const e = SCHED.find(x => x.id === id); if (!e) return go('home');
    if (PHOTOS.examId !== id) await drawPhotos(id).catch(() => { });
    const log = (S.chat[id] ||= []);
    $app.innerHTML = `<div class="row" style="justify-content:space-between;margin-top:16px">
        <a class="btn-light" href="#exam/${id}">→ ${esc(subjName(e))}</a>
        <span class="row"><button class="btn-light" id="chNew">שיחה חדשה</button></span></div>
      <div class="chat" id="chLog"></div>
      <div class="chips" id="chips">${Object.entries({ explain: 'תסביר לי', quiz: 'תבחן אותי', summary: 'סיכום', exam: 'מבחן לדוגמה', cards: 'כרטיסיות' }).map(([k, v]) => `<button data-q="${k}">${v}</button>`).join('')}</div>
      <div class="composer"><label class="att" title="צרף תמונה">📷<input type="file" accept="image/*" id="chImg" hidden></label>
        <textarea id="chIn" rows="1" placeholder="תשאל את המורה..."></textarea><button class="send" id="chSend">↑</button></div>`;
    const box = document.getElementById('chLog'), inp = document.getElementById('chIn');
    const bubble = (m, i) => `<div class="msg ${m.role}">${m.role === 'assistant' ? md(m.text) : esc(m.text).replace(/\n/g, '<br>')}${m.role === 'assistant' && parseCards(m.text).length >= 3 ? `<button class="btn-dark mini" data-cards="${i}">+ ${parseCards(m.text).length} לכרטיסיות</button>` : ''}</div>`;
    const draw = () => {
      box.innerHTML = (log.length ? '' : `<div class="msg assistant"><p>היי! אני המורה ל<b>${esc(title(e))}</b>. ${PHOTOS.list.length ? `ראיתי ${PHOTOS.list.length} תמונות של החומר.` : 'אפשר לצלם לי את החומר עם 📷.'} מה נעשה?</p></div>`) + log.map(bubble).join('');
      box.querySelectorAll('[data-cards]').forEach(b => b.onclick = () => { const c = parseCards(log[+b.dataset.cards].text); S.cards[id] = (S.cards[id] || []).concat(c); save(); b.remove(); toast(`נוספו ${c.length} כרטיסיות ✓`); });
      scrollTo(0, document.body.scrollHeight);
    };
    const send = async q => {
      q = (q || '').trim(); if (!q || BUSY) return;
      BUSY = true; log.push({ role: 'user', text: q }); log.push({ role: 'assistant', text: '' }); save(); draw();
      const last = box.lastElementChild; last.classList.add('typing'); last.innerHTML = '<span class="dots3"><i></i><i></i><i></i></span>';
      try {
        const imgs = PHOTOS.list.length ? await photoB64() : [];
        const txt = await callTutor(e, { messages: log.slice(0, -1).slice(-16), images: imgs }, t => { last.classList.remove('typing'); last.innerHTML = md(t); scrollTo(0, document.body.scrollHeight); });
        log[log.length - 1].text = txt.trim() || '...';
      } catch (err) { log.pop(); log.pop(); toast(err.message); inp.value = q; }
      BUSY = false; save(); draw();
    };
    draw();
    inp.oninput = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 140) + 'px'; };
    document.getElementById('chSend').onclick = () => { const q = inp.value; inp.value = ''; inp.oninput(); send(q); };
    inp.onkeydown = ev => { if (ev.key === 'Enter' && !ev.shiftKey && matchMedia('(pointer:fine)').matches) { ev.preventDefault(); document.getElementById('chSend').click(); } };
    document.getElementById('chips').querySelectorAll('[data-q]').forEach(b => b.onclick = () => send(QUICK[b.dataset.q]));
    document.getElementById('chNew').onclick = () => { if (!log.length || confirm('להתחיל שיחה חדשה?')) { S.chat[id] = []; save(); chat(id); } };
    document.getElementById('chImg').onchange = async ev => {
      const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
      await addPhoto(id, await shrink(f)); await drawPhotos(id); toast('התמונה נוספה לחומר ✓'); draw();
    };
    if (PENDING) { const q = PENDING; PENDING = null; send(q); }
  }

  function timer() {
    const clock = document.getElementById('tClock'); if (!clock) return;
    const T = timer.s ||= { left: 1500, run: false, focus: true, h: 0 };
    const draw = () => { clock.textContent = `${pad(Math.floor(T.left / 60))}:${pad(T.left % 60)}`; document.getElementById('tMode').textContent = T.focus ? 'פוקוס' : 'הפסקה'; document.getElementById('tGo').textContent = T.run ? 'עצור' : 'התחל'; };
    draw();
    document.getElementById('tGo').onclick = () => {
      T.run = !T.run; clearInterval(T.h);
      if (T.run) T.h = setInterval(() => {
        T.left--; if (T.left <= 0) { T.focus = !T.focus; T.left = T.focus ? 1500 : 300; notify(T.focus ? 'חזרה ללמוד 📚' : 'הפסקה! 5 דקות ☕', ''); navigator.vibrate && navigator.vibrate([200, 100, 200]); }
        if (document.getElementById('tClock')) draw();
      }, 1000);
      draw();
    };
    document.getElementById('tReset').onclick = () => { clearInterval(T.h); Object.assign(T, { left: 1500, run: false, focus: true }); draw(); };
  }

  let calM = null, calSel = TODAY;
  function cal() {
    const base = calM || parse(TODAY.slice(0, 8) + '01');
    const y = base.getFullYear(), m = base.getMonth(), first = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate();
    const byDay = {}; SCHED.forEach(e => { if (!S.hidden[e.id]) (byDay[e.date] ||= []).push(e); });
    let cells = ['א','ב','ג','ד','ה','ו','ש'].map(d => `<span class="h">${d}׳</span>`).join('');
    for (let i = 0; i < first; i++) cells += '<button class="o"></button>';
    for (let d = 1; d <= dim; d++) {
      const k = `${y}-${pad(m + 1)}-${pad(d)}`, list = byDay[k] || [], ex = list.filter(isExam);
      const hol = list.some(e => e.kind === 'holiday');
      cells += `<button data-d="${k}" class="${hol ? 'hol' : ''} ${k === TODAY ? 'today' : ''} ${k === calSel ? 'sel' : ''} ${!ex.length && list.length ? 'ev-only' : ''}">${d}
        <span class="dots">${(ex.length ? ex : list.slice(0, 1)).map(e => `<i style="background:${COLORS[e.subject] || '#77706a'}"></i>`).join('')}</span></button>`;
    }
    const sel = (byDay[calSel] || []);
    $app.innerHTML = `<div class="row" style="justify-content:space-between;margin-top:18px">
      <button class="btn-light" id="cPrev">→</button><h2 style="margin:0">${MONTHS[m]} ${y}</h2><button class="btn-light" id="cNext">←</button></div>
      <div class="cal" style="margin-top:12px">${cells}</div>
      <h2 style="font-size:19px">${fmt(calSel)}</h2>
      <div class="list">${sel.filter(isExam).map(exRow).join('')}</div>
      ${sel.filter(e => !isExam(e)).length ? `<div class="card" style="margin-top:10px">${sel.filter(e => !isExam(e)).map(e => `<div class="ev"><span class="k">${e.kind === 'holiday' ? 'חופש' : 'אירוע'}</span><span>${esc(e.title)}</span></div>`).join('')}</div>` : ''}
      ${!sel.length ? '<p class="muted">אין כלום ביום הזה.</p>' : ''}`;
    document.getElementById('cPrev').onclick = () => { calM = new Date(y, m - 1, 1); cal(); };
    document.getElementById('cNext').onclick = () => { calM = new Date(y, m + 1, 1); cal(); };
    $app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { calSel = b.dataset.d; cal(); });
  }

  function settings() {
    const hidden = SCHED.filter(e => S.hidden[e.id]);
    const feed = new URL('exams.ics', location.href).href;
    $app.innerHTML = `<h2>הגדרות</h2>
    <div class="card"><div class="label">+ התראות</div>
      <p style="margin:8px 0 12px">תזכורת 3 ימים לפני ויום לפני כל מבחן.</p>
      <div class="row"><button class="btn-dark" id="nOn">🔔 הפעל התראות</button><button class="btn-light" id="nTest">בדיקה</button></div>
      <p class="muted" id="nState"></p></div>

    <div class="card" style="margin-top:10px"><div class="label">+ כל המבחנים ביומן</div>
      <p style="margin:8px 0 12px">הכי בטוח: מוסיפים את הלוח ליומן גוגל, והוא מתעדכן לבד.</p>
      <div class="row"><a class="btn-dark" target="_blank" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feed.replace(/^https?:/, 'webcal:'))}">📅 הוסף ליומן גוגל</a>
      <a class="btn-light" href="${feed.replace(/^https?:/, 'webcal:')}">אייפון</a></div></div>

    <div class="card" style="margin-top:10px"><div class="label">+ האשכולות שלי</div>
      <p style="margin:8px 0 12px">מה המגמה שלך בכל אשכול? (נכתב במקום "אשכול א/ב")</p>
      <div class="grid2"><input type="text" id="rA" placeholder="אשכול א — למשל פיזיקה" value="${esc(S.rename.eshkolA || '')}">
      <input type="text" id="rB" placeholder="אשכול ב — למשל ביולוגיה" value="${esc(S.rename.eshkolB || '')}"></div></div>

    <div class="card" style="margin-top:10px"><div class="label">+ מוסתרים (${hidden.length})</div>
      ${hidden.map(e => `<div class="ev"><span class="k">${parse(e.date).getDate()}.${parse(e.date).getMonth() + 1}</span><span style="flex:1">${esc(e.title)}</span><button class="btn-light" data-un="${e.id}">החזר</button></div>`).join('') || '<p class="muted">אין.</p>'}</div>

    <div class="card" style="margin-top:10px"><div class="label">+ להתקין כאפליקציה</div>
      <p style="margin:8px 0 0">בכרום: ⋮ ← "הוספה למסך הבית". באייפון: שיתוף ← "הוסף למסך הבית".</p>
      <div class="row" style="margin-top:12px"><button class="btn-dark" id="inst" style="display:none">התקן עכשיו</button><button class="btn-light" id="shareApp">שתף לחברים</button></div></div>
    <p class="muted" style="text-align:center;margin-top:20px">הלוח מעודכן לפי הגיליון של שכבה י׳ תשפ״ז. הכל נשמר רק בטלפון שלך.</p>`;
    const $ = s => document.getElementById(s);
    const st = () => $('nState').textContent = !('Notification' in window) ? 'הדפדפן לא תומך בהתראות. תשתמש ביומן גוגל.' :
      Notification.permission === 'granted' ? 'פעיל ✓ — תתקין למסך הבית כדי לקבל גם כשהאפליקציה סגורה.' : Notification.permission === 'denied' ? 'חסום. פותחים בהגדרות האתר בכרום ומאשרים התראות.' : '';
    st();
    $('nOn').onclick = async () => { await enableNotif(); st(); };
    $('nTest').onclick = () => notify('ככה תיראה תזכורת', 'מחר: מבחן באנגלית. יאללה חזרה אחרונה');
    $('rA').oninput = ev => { S.rename.eshkolA = ev.target.value.trim(); save(); };
    $('rB').oninput = ev => { S.rename.eshkolB = ev.target.value.trim(); save(); };
    $app.querySelectorAll('[data-un]').forEach(b => b.onclick = () => { delete S.hidden[b.dataset.un]; save(); settings(); });
    $('shareApp').onclick = () => share('אפליקציה למבחנים של שכבה י׳ — ספירה לאחור, תזכורות ועוזר AI לכל מבחן', location.href.split('#')[0]);
    if (deferredInstall) { $('inst').style.display = ''; $('inst').onclick = () => deferredInstall.prompt(); }
  }

  function addTaskSheet() {
    const sh = document.getElementById('sheet'), bg = document.getElementById('sheetBg');
    sh.innerHTML = `<h2 style="margin-top:0">משימה חדשה</h2>
      <input type="text" id="tT" placeholder="למשל: הגשת עבודה בהיסטוריה">
      <div class="grid2" style="margin-top:10px"><input type="date" id="tD" value="${TODAY}">
      <select id="tK"><option value="task">משימה / הגשה</option><option value="exam">מבחן</option><option value="quiz">בוחן</option></select></div>
      <div class="row" style="margin-top:14px"><button class="btn-dark" id="tSave">שמור</button><button class="btn-light" id="tCancel">ביטול</button></div>`;
    const close = () => { sh.classList.remove('on'); bg.classList.remove('on'); };
    sh.classList.add('on'); bg.classList.add('on'); bg.onclick = close;
    document.getElementById('tCancel').onclick = close;
    document.getElementById('tSave').onclick = () => {
      const t = document.getElementById('tT').value.trim(), d = document.getElementById('tD').value, k = document.getElementById('tK').value;
      if (!t || !d) return toast('צריך שם ותאריך');
      const subj = (self.SUBJ_GUESS || []).find(([w]) => t.includes(w));
      const e = { id: 'c' + Date.now().toString(36), date: d, heb: '', title: t, kind: k, subject: subj ? subj[1] : 'task', subjectName: subj ? subj[2] : 'משימה' };
      S.custom.push(e); SCHED.push(e); save(); close(); go('exam/' + e.id);
    };
  }
  self.SUBJ_GUESS = [['מתמטיקה', 'math', 'מתמטיקה'], ['אנגלית', 'eng', 'אנגלית'], ['לשון', 'lashon', 'לשון'], ['תנ', 'tanach', 'תנ"ך'], ['היסטוריה', 'history', 'היסטוריה'],
    ['חברה', 'social', 'מדעי החברה'], ['ערבית', 'arabic', 'ערבית'], ['מחשבת', 'machshevet', 'מחשבת ישראל'], ['מחשב', 'cs', 'מדעי המחשב']];

  function gcal(e) {
    const d = e.date.replace(/-/g, ''), d2 = iso(new Date(parse(e.date).getTime() + 864e5)).replace(/-/g, '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title(e))}&dates=${d}/${d2}&details=${encodeURIComponent('עוזר למבחן: ' + location.href)}`;
  }
  async function share(text, url) {
    if (navigator.share) { try { await navigator.share({ text, url }); } catch { } }
    else { await navigator.clipboard?.writeText(text + ' ' + url); toast('הקישור הועתק'); }
  }

  /* ---------- notifications ---------- */
  let swReg = null;
  async function notify(t, body, url) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return toast(t);
    const opt = { body, icon: 'icon-192.png', badge: 'icon-192.png', dir: 'rtl', lang: 'he', data: { url: url || location.href }, tag: t };
    try { swReg ? await swReg.showNotification(t, opt) : new Notification(t, opt); } catch { toast(t); }
  }
  async function enableNotif() {
    if (!('Notification' in window)) return toast('לא נתמך — תשתמש ביומן גוגל');
    const p = await Notification.requestPermission();
    if (p === 'granted') {
      toast('התראות פעילות ✓');
      try { if (swReg?.periodicSync) await swReg.periodicSync.register('exam-check', { minInterval: 6 * 3600e3 }); } catch { }
      checkDue(true);
    }
    updBell();
  }
  function checkDue(force) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    upcoming().forEach(e => {
      const n = daysTo(e.date); if (S.done[e.id] && n > 0) return;
      if (![0, 1, 3].includes(n)) return;
      const k = e.id + ':' + n; if (S.notified[k] && !force) return;
      S.notified[k] = 1;
      notify(n === 0 ? `היום: ${title(e)} 🍀` : n === 1 ? `מחר: ${title(e)}` : `עוד 3 ימים: ${title(e)}`,
        n === 0 ? 'בהצלחה!' : `מוכנות ${progress(e)}%. לחץ לעוזר האישי`, location.href.split('#')[0] + '#exam/' + e.id);
    });
    save();
  }
  function syncSW() {
    navigator.serviceWorker?.controller?.postMessage({ type: 'state', hidden: S.hidden, done: S.done, rename: S.rename, custom: S.custom, notified: S.notified });
  }
  const updBell = () => { const b = document.getElementById('bellBtn'); if ('Notification' in window && Notification.permission === 'granted') { b.textContent = '🔔 פעיל'; b.className = 'btn-light'; } };
  document.getElementById('bellBtn').onclick = () => ('Notification' in window && Notification.permission === 'granted') ? go('settings') : enableNotif();

  let deferredInstall = null;
  addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); deferredInstall = ev; });

  /* ---------- grades: per-subject grades + everything that moves the final grade ---------- */
  S.grades ||= {};
  const GTYPES = { exam: 'מבחן', quiz: 'בוחן', task: 'עבודה / פרויקט', oral: 'בעל פה', bagrut: 'בגרות / מתכונת', other: 'אחר' };
  const GCAT = { exam: 'exam', bagrut: 'exam', quiz: 'quiz', oral: 'quiz', task: 'task', other: 'task' };
  const CATS = [['exam', 'מבחנים'], ['quiz', 'בחנים'], ['task', 'עבודות'], ['hw', 'שיעורי בית'], ['part', 'השתתפות'], ['att', 'נוכחות']];
  const DEFW = { exam: 60, quiz: 15, task: 10, hw: 5, part: 5, att: 5 };
  const NOT_SUBJ = new Set(['other', 'moedB', 'task']);
  const PART = ['', 'חלשה', 'בינונית', 'טובה', 'טובה מאוד', 'מצוינת'];
  const BASE = {}; SCHED.forEach(e => { if (isExam(e) && !NOT_SUBJ.has(e.subject)) BASE[e.subject] ||= e.subjectName; });
  const gName = k => S.rename[k] || S.grades[k]?.name || BASE[k] || k;
  const gColor = k => COLORS[k] || '#5b5bd6';
  const rec = k => {
    const r = (S.grades[k] ||= {});
    return Object.assign(r, { grades: r.grades || [], w: Object.assign({ ...DEFW }, r.w), abs: r.abs || 0, late: r.late || 0, lessons: r.lessons || 0,
      hwDone: r.hwDone || 0, hwMiss: r.hwMiss || 0, part: r.part || 0, bonus: r.bonus || 0, units: r.units || '', teacher: r.teacher || '', target: r.target || '', note: r.note || '' });
  };
  const gSubjects = () => [...new Set([...Object.keys(BASE), ...Object.keys(S.grades)])].filter(k => !S.grades[k]?.removed && !NOT_SUBJ.has(k));
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  function catScores(r, extra) {
    const by = { exam: [], quiz: [], task: [] };
    r.grades.forEach(g => by[GCAT[g.type] || 'task'].push(+g.score));
    if (extra != null) by.exam.push(extra);
    const out = { exam: avg(by.exam), quiz: avg(by.quiz), task: avg(by.task) };
    out.hw = r.hwDone + r.hwMiss ? 100 * r.hwDone / (r.hwDone + r.hwMiss) : null;
    out.part = r.part ? [0, 45, 65, 80, 92, 100][r.part] : null;
    out.att = r.attSet ? Math.max(0, Math.min(100, r.lessons ? 100 * (1 - (r.abs + r.late * .5) / r.lessons) : 100 - r.abs * 4 - r.late * 1.5)) : null;
    return out;
  }
  function finalOf(r, extra) {
    const c = catScores(r, extra); let s = 0, w = 0;
    for (const [k] of CATS) if (c[k] != null && +r.w[k] > 0) { s += c[k] * r.w[k]; w += +r.w[k]; }
    return w ? Math.min(100, s / w + (+r.bonus || 0)) : null;
  }
  function needed(r) {
    const t = +r.target; if (!t) return null;
    if (finalOf(r, 100) == null || finalOf(r, 100) < t - .001) return { x: null };
    for (let x = 0; x <= 100; x++) if (finalOf(r, x) >= t - .001) return { x };
    return { x: null };
  }
  const nextExamOf = k => upcoming().find(e => e.subject === k);
  const r0 = v => v == null ? '–' : Math.round(v);
  function spark(vals, color) {
    if (vals.length < 2) return '';
    const W = 120, H = 34, mn = Math.min(...vals, 50), mx = 100;
    const pts = vals.map((v, i) => `${(W - 4) * (1 - i / (vals.length - 1)) + 2},${H - 3 - (H - 6) * (v - mn) / (mx - mn || 1)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  function insights(k, r) {
    const out = [], c = catScores(r), f = finalOf(r), sorted = [...r.grades].sort((a, b) => a.date.localeCompare(b.date));
    const nx = nextExamOf(k), need = needed(r);
    if (nx) out.push(['📅', `${title(nx)} — ${when(daysTo(nx.date))}.` + (need?.x != null ? ` צריך ${need.x} כדי להגיע ליעד.` : need ? ' היעד לא בהישג מהמבחן הזה לבד.' : '')]);
    if (r.lessons && (r.abs / r.lessons) > .15) out.push(['⚠️', `חיסורים: ${Math.round(100 * r.abs / r.lessons)}% מהשיעורים. מעל 15% עלול לפגוע בזכאות לציון — כדאי לבדוק עם המחנך.`]);
    else if (r.abs >= 6) out.push(['⚠️', `${r.abs} חיסורים. שווה לבדוק אם זה פוגע בציון.`]);
    if (r.late >= 5) out.push(['⏰', `${r.late} איחורים — אצל הרבה מורים זה יורד מההשתתפות.`]);
    if (c.hw != null && c.hw < 75) out.push(['📝', `הגשת ${Math.round(c.hw)}% משיעורי הבית. כל הגשה מעלה את הציון בקלות.`]);
    if (sorted.length >= 2) {
      const last = +sorted.at(-1).score, prev = avg(sorted.slice(0, -1).map(g => +g.score));
      if (last < prev - 8) out.push(['📉', `ירידה בציון האחרון (${last} לעומת ממוצע ${Math.round(prev)}). כדאי לבקש מהמורה לעבור על הטעויות.`]);
      else if (last > prev + 5) out.push(['📈', `מגמת שיפור — ${last} לעומת ממוצע ${Math.round(prev)}. להמשיך ככה.`]);
    }
    if (r.part && r.part <= 2) out.push(['🙋', 'השתתפות נמוכה — שאלה אחת בכל שיעור כבר משנה את הרושם.']);
    if (f != null && +r.target && f >= +r.target) out.push(['✅', `אתה מעל היעד (${r.target}).`]);
    if (!r.grades.length) out.push(['➕', 'עוד אין ציונים. מוסיפים למטה, או מתוך עמוד המבחן אחרי שהוא עובר.']);
    return out;
  }
  const pendingGrades = () => exams().filter(e => daysTo(e.date) < 0 && daysTo(e.date) >= -60 && e.kind !== 'task' && !S.gradedExam?.[e.id] && !S.noGrade?.[e.id]);
  function saveExamGrade(e, score, subj) {
    const k = subj || e.subject; if (NOT_SUBJ.has(k)) return toast('בחר מקצוע');
    const r = rec(k); r.grades = r.grades.filter(g => g.examId !== e.id);
    r.grades.push({ id: 'g' + Date.now().toString(36), type: e.kind === 'quiz' ? 'quiz' : e.kind === 'task' ? 'task' : 'exam', score: +score, date: e.date, title: title(e), examId: e.id });
    (S.gradedExam ||= {})[e.id] = k; save();
  }
  function subjSelect(id) {
    return `<select id="${id}">${gSubjects().map(k => `<option value="${k}">${esc(gName(k))}</option>`).join('')}</select>`;
  }

  function grades() {
    const subs = gSubjects(), finals = subs.map(k => [k, finalOf(rec(k))]).filter(x => x[1] != null);
    const wsum = finals.reduce((s, [k]) => s + (+rec(k).units || 1), 0);
    const overall = finals.length ? finals.reduce((s, [k, f]) => s + f * (+rec(k).units || 1), 0) / wsum : null;
    const nGrades = subs.reduce((s, k) => s + rec(k).grades.length, 0), nAbs = subs.reduce((s, k) => s + rec(k).abs, 0);
    const pend = pendingGrades();
    let h = `<section class="hero fade" style="--hc:var(--green);min-height:200px">
      <div class="label">+ ממוצע משוער לתעודה</div>
      <h1 style="font-size:64px">${overall == null ? '—' : overall.toFixed(1)}</h1>
      <div class="when">${finals.length ? `לפי ${finals.length} מקצועות${finals.some(([k]) => rec(k).units) ? ', משוקלל לפי יח"ל' : ''}` : 'מוסיפים ציון ראשון ורואים את הממוצע'}</div>
      <div class="bar"><span>מה מוריד ומה מעלה?</span><button class="btn-dark" id="gAI">🧠 ניתוח</button></div></section>
    <div class="facts"><span class="plus">+</span>
      <span>${nGrades} ציונים<span class="chk" style="background:var(--purple)">✓</span></span>
      <span>${pend.length} ממתינים<span class="chk" style="background:var(--pink)">✓</span></span>
      <span>${nAbs} חיסורים<span class="chk" style="background:var(--blue)">✓</span></span></div>`;
    if (pend.length) h += `<h2>קיבלת כבר ציון?</h2><div class="list">${pend.slice(0, 6).map(e => `<div class="ex pend"><span class="dot" style="background:${gColor(e.subject)}">${ICONS[e.subject] || '•'}</span>
      <span class="t"><b>${esc(title(e))}</b><small>${fmt(e.date)}</small>${NOT_SUBJ.has(e.subject) ? subjSelect('ps-' + e.id) : ''}</span>
      <input type="number" inputmode="numeric" min="0" max="120" placeholder="ציון" data-pg="${e.id}" class="gin"><button class="mini" data-skip="${e.id}" title="עוד לא">×</button></div>`).join('')}</div>`;
    h += `<h2>המקצועות שלי</h2><div class="gsub">${subs.map(k => {
      const r = rec(k), f = finalOf(r), vals = [...r.grades].sort((a, b) => a.date.localeCompare(b.date)).map(g => +g.score);
      return `<a class="gcard fade" href="#grade/${k}" style="--c:${gColor(k)}"><span class="gtop"><span class="dot">${ICONS[k] || gName(k)[0]}</span><b>${esc(gName(k))}</b></span>
        <span class="gnum">${r0(f)}</span>${spark(vals, gColor(k))}
        <small>${r.grades.length ? `${r.grades.length} ציונים` : 'אין ציונים'}${r.target ? ` · יעד ${r.target}` : ''}${r.units ? ` · ${r.units} יח"ל` : ''}</small></a>`;
    }).join('')}</div>
    <p style="margin-top:14px"><button class="btn-light" id="gAdd">+ מקצוע</button></p>`;
    $app.innerHTML = h;
    $app.querySelectorAll('[data-pg]').forEach(inp => inp.onchange = () => {
      const e = SCHED.find(x => x.id === inp.dataset.pg), v = inp.value.trim(); if (!v) return;
      const sel = document.getElementById('ps-' + e.id); saveExamGrade(e, v, sel?.value); toast('נשמר ✓'); grades();
    });
    $app.querySelectorAll('[data-skip]').forEach(b => b.onclick = () => { (S.noGrade ||= {})[b.dataset.skip] = 1; save(); grades(); });
    document.getElementById('gAdd').onclick = () => {
      const n = prompt('שם המקצוע (למשל: פיזיקה, ביולוגיה, ספרות)'); if (!n?.trim()) return;
      const k = 's' + Date.now().toString(36); S.grades[k] = { name: n.trim() }; save(); go('grade/' + k);
    };
    document.getElementById('gAI').onclick = gradesAI;
  }

  function grade(k) {
    if (!gSubjects().includes(k)) return go('grades');
    const r = rec(k), f = finalOf(r), c = catScores(r), need = needed(r), col = gColor(k);
    const sorted = [...r.grades].sort((a, b) => b.date.localeCompare(a.date));
    const wTot = CATS.reduce((s, [q]) => s + (c[q] != null ? +r.w[q] || 0 : 0), 0) || 1;
    const up = upcoming().filter(e => e.subject === k);
    const step = (key, label, sub = '') => `<div class="stp"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span>
      <span class="sbtn"><button data-dec="${key}">−</button><b>${r[key]}</b><button data-inc="${key}">+</button></span></div>`;
    $app.innerHTML = `<a class="btn-light back" href="#grades">→ כל המקצועות</a>
    <section class="hero fade" style="--hc:${col};padding-bottom:86px">
      <div class="label">+ ${esc(gName(k))}${r.units ? ` · ${r.units} יח"ל` : ''}${r.teacher ? ` · ${esc(r.teacher)}` : ''}</div>
      <h1 style="font-size:64px">${f == null ? '—' : f.toFixed(1)}</h1>
      <div class="when">ציון משוער לתעודה${+r.bonus ? ` (כולל ${r.bonus} בונוס)` : ''}</div>
      <div class="bar"><span>יעד <input type="number" inputmode="numeric" id="gT" value="${esc(r.target)}" placeholder="90" class="gin" style="width:64px;margin-inline-start:6px"></span>
      <span class="need">${need == null ? 'קבע יעד' : need.x == null ? 'קשה להגיע מהמבחן הבא' : need.x === 0 ? 'כבר שם ✓' : `צריך ${need.x} במבחן הבא`}</span></div></section>

    <div class="card" style="margin-top:14px">${insights(k, r).map(([i, t]) => `<div class="ins"><span>${i}</span><span>${esc(t)}</span></div>`).join('')}</div>

    <h2>איך מורכב הציון</h2>
    <div class="card">${CATS.map(([q, n]) => `<div class="brk"><span class="bn">${n}</span><span class="bb"><i style="width:${c[q] ?? 0}%;background:${c[q] == null ? '#d9cfbf' : col}"></i></span>
      <span class="bv">${c[q] == null ? '–' : Math.round(c[q])}</span><span class="bw">${c[q] == null ? '' : Math.round(100 * r.w[q] / wTot) + '%'}</span></div>`).join('')}
      <details style="margin-top:10px"><summary class="muted">איך המורה מחשב/ת? (משקלות באחוזים)</summary>
      <div class="wgrid">${CATS.map(([q, n]) => `<label>${n}<input type="number" inputmode="numeric" data-w="${q}" value="${r.w[q]}"></label>`).join('')}</div>
      <p class="muted">קטגוריה בלי נתונים לא נספרת. אם המורה אמר/ה "מבחנים 70%, עבודות 30%" — כותבים כאן.</p></details></div>

    <h2>ציונים <span class="muted">(${r.grades.length})</span></h2>
    <div class="card">
      <div class="gform"><select id="gTy">${Object.entries(GTYPES).map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>
      <input type="number" inputmode="numeric" id="gS" placeholder="ציון" min="0" max="120"><input type="date" id="gD" value="${TODAY}"></div>
      <div class="row" style="margin-top:8px"><input type="text" id="gN" placeholder="על מה? (לא חובה)" style="flex:1"><button class="btn-dark" id="gSave">הוסף</button></div>
      ${sorted.map(g => `<div class="ev"><span class="k">${parse(g.date).getDate()}.${parse(g.date).getMonth() + 1}</span>
        <span style="flex:1">${esc(g.title || GTYPES[g.type])} <span class="tag">${GTYPES[g.type]}</span></span><b class="gsc" style="color:${+g.score >= 85 ? 'var(--green)' : +g.score < 56 ? 'var(--pink)' : 'inherit'}">${g.score}</b>
        <button class="mini" data-del="${g.id}">×</button></div>`).join('')}
    </div>

    <h2>מה עוד משפיע</h2>
    <div class="card">
      ${step('abs', 'חיסורים')}${step('late', 'איחורים')}${step('lessons', 'שיעורים עד עכשיו', 'לא חובה — לחישוב אחוז חיסורים')}
      ${step('hwDone', 'שיעורי בית שהגשתי')}${step('hwMiss', 'שיעורי בית שלא הגשתי')}
      <div class="stp"><span><b>השתתפות בשיעור</b><small>${PART[r.part] || 'לא סומן'}</small></span><span class="chips">${[1, 2, 3, 4, 5].map(i => `<button data-part="${i}" class="${r.part === i ? 'on' : ''}">${i}</button>`).join('')}</span></div>
      ${step('bonus', 'נקודות בונוס', 'עבודה נוספת, תחרות, מגמה')}
      <div class="wgrid" style="margin-top:12px">
        <label>יח"ל<select data-f="units">${['', '2', '3', '4', '5'].map(u => `<option ${r.units === u ? 'selected' : ''} value="${u}">${u || '—'}</option>`).join('')}</select></label>
        <label>מורה<input type="text" data-f="teacher" value="${esc(r.teacher)}"></label></div>
      <textarea data-f="note" placeholder="הערות: מה המורה אמר/ה על הציון, עבודה שחסרה, מועד ב..." style="margin-top:10px">${esc(r.note)}</textarea>
    </div>
    ${up.length ? `<h2>מבחנים קרובים</h2><div class="list">${up.map(exRow).join('')}</div>` : ''}
    <p style="margin-top:20px"><button class="btn-light" id="gRm">${BASE[k] ? 'הסתר מקצוע' : 'מחק מקצוע'}</button></p>`;

    const $ = s => document.getElementById(s), re = () => { save(); grade(k); };
    $('gT').onchange = ev => { r.target = ev.target.value.trim(); re(); };
    $app.querySelectorAll('[data-w]').forEach(i => i.onchange = () => { r.w[i.dataset.w] = Math.max(0, +i.value || 0); re(); });
    $app.querySelectorAll('[data-inc],[data-dec]').forEach(b => b.onclick = () => {
      const key = b.dataset.inc || b.dataset.dec; r[key] = Math.max(0, r[key] + (b.dataset.inc ? 1 : -1));
      if (['abs', 'late', 'lessons'].includes(key)) r.attSet = true; re();
    });
    $app.querySelectorAll('[data-part]').forEach(b => b.onclick = () => { r.part = r.part === +b.dataset.part ? 0 : +b.dataset.part; re(); });
    $app.querySelectorAll('[data-f]').forEach(i => i.onchange = () => { r[i.dataset.f] = i.value.trim(); re(); });
    $app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      if (!confirm('למחוק את הציון?')) return; const g = r.grades.find(x => x.id === b.dataset.del);
      if (g?.examId && S.gradedExam) delete S.gradedExam[g.examId]; r.grades = r.grades.filter(x => x !== g); re();
    });
    $('gSave').onclick = () => {
      const s = $('gS').value.trim(); if (s === '' || isNaN(+s)) return toast('כתוב ציון');
      r.grades.push({ id: 'g' + Date.now().toString(36), type: $('gTy').value, score: +s, date: $('gD').value || TODAY, title: $('gN').value.trim() }); re(); toast('נשמר ✓');
    };
    $('gRm').onclick = () => { if (!confirm(`להסיר את ${gName(k)}?`)) return; if (BASE[k]) { r.removed = true; save(); } else { delete S.grades[k]; save(); } go('grades'); };
  }

  async function gradesAI() {
    const lines = gSubjects().map(k => {
      const r = rec(k), f = finalOf(r), c = catScores(r); if (f == null && !r.abs && !r.grades.length) return null;
      return `${gName(k)}${r.units ? ` (${r.units} יח"ל)` : ''}: ציון משוער ${r0(f)}${r.target ? `, יעד ${r.target}` : ''}; ציונים: ${r.grades.map(g => `${GTYPES[g.type]} ${g.score}`).join(', ') || 'אין'}; ` +
        `חיסורים ${r.abs}, איחורים ${r.late}, ש"ב ${c.hw == null ? 'לא ידוע' : Math.round(c.hw) + '%'}, השתתפות ${PART[r.part] || 'לא ידוע'}` + (r.note ? `; הערה: ${r.note}` : '');
    }).filter(Boolean);
    if (!lines.length) return toast('קודם תוסיף כמה ציונים');
    const sh = document.getElementById('sheet'), bg = document.getElementById('sheetBg');
    sh.innerHTML = `<h2 style="margin-top:0">🧠 ניתוח הציונים</h2><div class="msg assistant" id="gaOut" style="max-width:100%;max-height:65vh;overflow:auto">חושב...</div>`;
    sh.classList.add('on'); bg.classList.add('on'); bg.onclick = () => { sh.classList.remove('on'); bg.classList.remove('on'); };
    const q = `אלה הציונים שלי וכל מה שמשפיע עליהם, לפי מקצוע:\n${lines.join('\n')}\n\nתן לי ניתוח קצר: איפה אני חזק, איפה בסיכון, ומה 3 הדברים הכי משתלמים לעשות עכשיו כדי להעלות את הממוצע. קונקרטי, בלי הקדמות.`;
    const fake = { id: 'grades', date: TODAY, subject: 'other', subjectName: 'כל המקצועות', title: 'ניתוח ציונים' };
    try { await callTutor(fake, { messages: [{ role: 'user', text: q }] }, t => { const o = document.getElementById('gaOut'); if (o) o.innerHTML = md(t); }); }
    catch (err) { const o = document.getElementById('gaOut'); if (o) o.textContent = err.message; }
  }

  /* ---------- router ---------- */
  function go(r) { location.hash = '#' + r; }
  function route() {
    const h = location.hash.slice(1) || 'home', [r, arg] = h.split('/');
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.r === r || (r === 'exam' && a.dataset.r === 'home') || (r === 'all' && a.dataset.r === 'home') || (r === 'grade' && a.dataset.r === 'grades')));
    document.body.classList.toggle('in-chat', r === 'chat');
    ({ home, all, cal, settings, grades, exam: () => exam(arg), chat: () => chat(arg), grade: () => grade(arg) }[r] || home)();
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route(); updBell();

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(r => { swReg = r; return navigator.serviceWorker.ready; }).then(r => { swReg = r; syncSW(); checkDue(); }).catch(() => checkDue());
  else checkDue();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDue(); });
})();
