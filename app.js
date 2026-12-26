'use strict';
(() => {
/* Memo Family – app web per la famiglia */
const CFG = window.MEMO_CONFIG || {};
const $app = document.getElementById('app');

// ---------- utilità ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const GG = ['DOM', 'LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDay = (s) => { const d = parseISO(s); return `${cap(GIORNI[d.getDay()])} ${d.getDate()} ${MESI[d.getMonth()]}`; };
const fmtShort = (s) => { const d = parseISO(s); return `${d.getDate()} ${MESI[d.getMonth()].slice(0, 3)}`; };
const relDay = (s) => { const t = today(); if (s === t) return 'Oggi'; if (s === addDays(t, 1)) return 'Domani'; if (s === addDays(t, -1)) return 'Ieri'; const diff = (parseISO(s) - parseISO(t)) / 864e5; if (diff > 0 && diff < 7) return cap(GIORNI[parseISO(s).getDay()]) + ' ' + parseISO(s).getDate(); return fmtShort(s); };
const euro = (n) => (Number(n) || 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const euro0 = (n) => (Number(n) || 0).toLocaleString('it-IT', { maximumFractionDigits: 0 }) + ' €';
const num = (v) => { if (typeof v === 'number') return v; const t = String(v ?? '').trim(); return Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t) || 0; };
const timeAgo = (ts) => { const d = new Date(ts); const m = Math.round((Date.now() - d) / 6e4); if (m < 1) return 'ora'; if (m < 60) return m + ' min'; const t = iso(d); if (t === today()) return `${pad(d.getHours())}:${pad(d.getMinutes())}`; return relDay(t) + ` ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const hm = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h + (m || 0) / 60; };

// ---------- versioni dell'app ----------
const CHANGES = [
  { n: '1.9', d: '2026-12-26', t: ['Tasto X per chiudere i fogli, sempre visibile in alto', 'Tasto Salva di nuovo alto come deve essere', "Numero di versione e avviso quando l'app si aggiorna"] },
  { n: '1.8', d: '2026-12-23', t: ['Orari: ore di lavoro (8 di default) con ora di fine calcolata da sola', 'Orari: giorno di Riposo'] },
  { n: '1.7', d: '2026-12-16', t: ['Aggiornamenti raggruppati per giorno (oggi, ieri…)', 'Voci della spesa unite'] },
  { n: '1.6', d: '2026-12-16', t: ['Compleanni e Scadenze', 'Novità in tempo reale'] },
  { n: '1.5', d: '2026-12-16', t: ['Niente zoom con due dita', 'Date e orari più grandi e chiari'] },
];
const APP_N = CHANGES[0].n;
const ICON = {
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  orari: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  app: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  memo: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>',
  spesa: '<circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.5 11h11L21 8H6.5"/>',
  eco: '<path d="M17 6a7 7 0 1 0 0 12"/><path d="M4 10h10M4 14h10"/>',
  salva: '<path d="M19 10.5c0-3.6-3.6-6.5-8-6.5S3 6.9 3 10.5c0 2.2 1.3 4.1 3.3 5.3V19h3v-2h4v2h3v-3.2c1.4-.8 2.4-2 2.9-3.3H21v-3h-1.4"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  share: '<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v12M7 8l5-5 5 5"/>',
  pin: '<path d="M9 4h6l-1 6 4 3H6l4-3z"/><path d="M12 13v8"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  flame: '<path d="M12 3c3 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7z"/>',
  car: '<path d="M3 13l2-6h14l2 6v5H3z"/><path d="M3 13h18"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0"/>',
  drop: '<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1"/>',
  gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12"/><path d="M12 9c-1.5-3.5-6-4-6-1.2C6 9.5 12 9 12 9zm0 0c1.5-3.5 6-4 6-1.2C18 9.5 12 9 12 9z"/>',
  alarm: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3L2 6M19 3l3 3"/>',
  card: '<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="9" cy="12" r="2"/><path d="M14 11h4M14 14h3"/>',
  school: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
};
const svg = (name, color = '#fff', w = 2.2) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ICON[name] || ''}</svg>`;
const icBox = (name, bg, color = '#fff') => `<span class="ic" style="background:${bg}">${svg(name, color, 2.4)}</span>`;

const KIND = {
  turno: { label: 'Orario di lavoro', icon: 'orari', color: 'var(--orari)' },
  appuntamento: { label: 'Appuntamento', icon: 'app', color: 'var(--app)' },
  memo: { label: 'Memo', icon: 'memo', color: 'var(--memo)', fg: '#101828' },
  spesa: { label: 'Lista spesa', icon: 'spesa', color: 'var(--spesa)' },
  bolletta: { label: 'Spesa fissa', icon: 'eco', color: 'var(--eco)' },
  obiettivo: { label: 'Obiettivo', icon: 'salva', color: 'var(--salva)' },
  movimento: { label: 'Salvadanaio', icon: 'salva', color: 'var(--salva)' },
  compleanno: { label: 'Compleanno', icon: 'gift', color: '#C026D3' },
  scadenza: { label: 'Scadenza', icon: 'alarm', color: '#0E7490' },
  famiglia: { label: 'Famiglia', icon: 'user', color: '#101828' },
  eliminato: { label: 'Eliminato', icon: 'trash', color: '#667085' },
};
const BILL_CAT = {
  mutuo: { label: 'Mutuo / affitto', icon: 'home', color: '#7C3AED' },
  luce: { label: 'Luce', icon: 'bolt', color: '#CA8A04' },
  gas: { label: 'Gas', icon: 'flame', color: '#EA580C' },
  acqua: { label: 'Acqua', icon: 'drop', color: '#0891B2' },
  auto: { label: 'Auto', icon: 'car', color: '#2563EB' },
  internet: { label: 'Internet / telefono', icon: 'wifi', color: '#0E9384' },
  assicurazione: { label: 'Assicurazione', icon: 'shield', color: '#4F46E5' },
  altro: { label: 'Altro', icon: 'tag', color: '#475467' },
};
const SCAD_CAT = {
  auto: { label: 'Auto e moto', icon: 'car', color: '#2563EB' },
  documento: { label: 'Documenti', icon: 'card', color: '#4F46E5' },
  casa: { label: 'Casa', icon: 'home', color: '#7C3AED' },
  salute: { label: 'Salute', icon: 'shield', color: '#059669' },
  scuola: { label: 'Scuola', icon: 'school', color: '#D97706' },
  altro: { label: 'Altro', icon: 'alarm', color: '#0E7490' },
};
const SCAD_REP = { 0: 'Una volta', 6: 'Ogni 6 mesi', 12: 'Ogni anno', 24: 'Ogni 2 anni', 60: 'Ogni 5 anni', 120: 'Ogni 10 anni' };
const FREQ = { 1: 'Ogni mese', 2: 'Ogni 2 mesi', 3: 'Ogni 3 mesi', 6: 'Ogni 6 mesi', 12: 'Ogni anno', 0: 'Una volta' };
const GOAL_COLORS = ['#0E9384', '#2563EB', '#DB2777', '#EA580C', '#7C3AED', '#CA8A04'];

// ---------- stato ----------
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const S = { session: JSON.parse(ls.get('memo_session') || 'null'), items: [], activity: [], members: {}, family: null, myId: null, loaded: false, error: null, formError: null, joinInfo: null, selDay: today(), feedFilter: 'tutto', memoFilter: 'tutti', sheet: null };
const saveSession = (s) => { S.session = s; ls.set('memo_session', s ? JSON.stringify(s) : null); };
const items = (kind) => S.items.filter((i) => i.kind === kind);
const daysTo = (d) => Math.round((parseISO(d) - parseISO(today())) / 864e5);
const inDays = (n) => (n === 0 ? 'Oggi' : n === 1 ? 'Domani' : n < 0 ? (n === -1 ? 'Ieri' : `${-n} giorni fa`) : n >= 60 ? `tra ${Math.round(n / 30.4)} mesi` : `tra ${n} giorni`);
function nextBday(date) { const [y, m, d] = String(date).split('-').map(Number); const t = parseISO(today()); for (const yy of [t.getFullYear(), t.getFullYear() + 1]) { const last = new Date(yy, m, 0).getDate(); const c = iso(new Date(yy, m - 1, Math.min(d, last))); if (c >= today()) return { date: c, age: yy - y }; } }
const bdays = () => items('compleanno').filter((i) => i.data.date).map((i) => ({ ...i, next: nextBday(i.data.date) })).sort((a, b) => (a.next.date > b.next.date ? 1 : -1));
const scadAlert = (i) => !i.data.done && daysTo(i.data.date) <= Number(i.data.remind ?? 7);
const memberList = () => Object.entries(S.members).map(([id, m]) => ({ id, ...m })).sort((a, b) => (a.joined || '').localeCompare(b.joined || ''));
const mname = (id) => (id === 'tutti' ? 'Tutti' : S.members[id]?.name || (id ? 'Qualcuno' : ''));
const memberColor = (id) => S.members[id]?.color || '#D0D5DD';
const av = (id) => `<span class="av" style="background:${memberColor(id)}">${esc((mname(id) || '?').trim().charAt(0).toUpperCase())}</span>`;
const COLORS = ['#FDBA74', '#F9A8D4', '#93C5FD', '#86EFAC', '#C4B5FD', '#FDE68A', '#99F6E4', '#FCA5A5'];
const me = () => ({ id: S.myId, ...(S.members[S.myId] || {}) });

// ---------- server ----------
async function api(fn, args) {
  if (!CFG.SUPABASE_URL) throw new Error("L'app non è ancora collegata al database.");
  let r;
  try {
    r = await fetch(`${CFG.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.SUPABASE_ANON_KEY }, body: JSON.stringify(args) });
  } catch { throw new Error('Nessuna connessione. Riprova tra poco.'); }
  const txt = await r.text(); let body = null; try { body = txt ? JSON.parse(txt) : null; } catch {}
  if (!r.ok) {
    const m = (body && (body.message || body.error)) || 'errore';
    const map = { password_errata: 'Password sbagliata.', sessione_non_valida: 'Devi rientrare con la password.', password_corta: 'La password deve avere almeno 4 caratteri.', dati_mancanti: 'Compila tutti i campi.', solo_admin: 'Solo chi ha creato la famiglia può farlo.', non_trovato: 'Questa voce non esiste più.', troppo_grande: 'Testo troppo lungo.' };
    const e = new Error(map[m] || (/duplicate key/.test(m) ? 'Questo nome è già usato da un altro membro.' : 'Qualcosa è andato storto: ' + String(m).slice(0, 160))); e.code = m; throw e;
  }
  return body;
}
async function refresh() {
  if (!S.session) return;
  try {
    const d = await api('get_state', { p_token: S.session.token });
    S.items = d.items; S.activity = d.activity; S.family = d.family; S.myId = d.me;
    S.members = Object.fromEntries(d.members.map((m) => [m.id, m]));
    if (d.family.slug !== S.session.slug) saveSession({ ...S.session, slug: d.family.slug });
    S.loaded = true; S.error = null; realtime();
  } catch (e) {
    if (e.code === 'sessione_non_valida') { saveSession(null); S.loaded = false; toast('La password è cambiata: rientra con quella nuova.'); }
    else if (!S.loaded) S.error = e.message;
  }
  render();
}
let rtClient = null, rtCh = null, rtSlug = null, rtT = null;
function realtime() {
  try {
    if (!window.supabase || !S.family || !CFG.SUPABASE_URL || rtSlug === S.family.slug) return;
    rtClient = rtClient || window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    if (rtCh) rtClient.removeChannel(rtCh);
    rtSlug = S.family.slug;
    rtCh = rtClient.channel('memo-' + rtSlug, { config: { broadcast: { self: false } } });
    rtCh.on('broadcast', { event: 'changed' }, () => { clearTimeout(rtT); rtT = setTimeout(() => refresh(), 250); }).subscribe();
  } catch (e) { console.warn('tempo reale non disponibile', e); }
}
function ping() { try { const r = rtCh?.send({ type: 'broadcast', event: 'changed', payload: {} }); r?.catch?.(() => {}); } catch {} }
async function save(kind, data, summary, id = null) { await api('save_item', { p_token: S.session.token, p_id: id, p_kind: kind, p_data: data, p_summary: summary || '' }); }
async function del(id, summary) { await api('delete_item', { p_token: S.session.token, p_id: id, p_summary: summary || '' }); }
async function act(fn) { try { await fn(); ping(); closeSheet(); await refresh(); } catch (e) { console.error(e); toast(e.message); await refresh(); } }

let toastT;
function toast(msg) { clearTimeout(toastT); document.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = msg; document.body.appendChild(d); toastT = setTimeout(() => d.remove(), 2800); }

// ---------- navigazione ----------
const route = () => location.hash.replace(/^#\/?/, '') || 'casa';
const top = (title, sub, right = '', backTo = 'casa') => `<div class="top">${backTo ? `<a class="back" href="#${backTo}" aria-label="Indietro">${svg('back', '#101828')}</a>` : ''}<div class="grow">${sub ? `<p class="sub">${esc(sub)}</p>` : ''}<h1>${esc(title)}</h1></div>${right}</div>`;
function unread() { const last = ls.get('memo_seen') || ''; return S.activity.filter((a) => a.created_at > last && a.by !== S.myId).length; }
function nav(r) {
  const n = unread();
  const tab = (h, ic, l, extra = '') => `<a href="#${h}" class="${r === h ? 'on' : ''}">${svg(ic, r === h ? '#101828' : '#475467', r === h ? 2.2 : 2)}${l}${extra}</a>`;
  return `<nav class="tabs">${tab('casa', 'home', 'Casa')}${tab('settimana', 'app', 'Settimana')}<button class="plus" data-a="add" aria-label="Aggiungi">${svg('plus', '#fff', 2.6)}</button>${tab('novita', 'bell', 'Novità', n && r !== 'novita' ? `<span class="badge">${n > 9 ? '9+' : n}</span>` : '')}${tab('famiglia', 'user', 'Famiglia')}</nav>`;
}

// ---------- schermate ----------
function viewAccess() {
  const slug = new URLSearchParams(location.search).get('f');
  const colors = (sel) => `<div class="field"><span style="font-size:13px;font-weight:700;color:var(--ink2)">Il tuo colore</span><div style="display:flex;gap:10px;flex-wrap:wrap">${COLORS.map((c, k) => `<label style="cursor:pointer"><input type="radio" name="color" value="${c}" ${k === sel ? 'checked' : ''} class="sr"><span class="cdot" style="display:block;width:32px;height:32px;border-radius:50%;background:${c}"></span></label>`).join('')}</div></div>`;
  if (slug) {
    if (!S.joinInfo || S.joinInfo.slug !== slug) { S.joinInfo = { slug, loading: true }; api('family_info', { p_slug: slug }).then((r) => { S.joinInfo = { slug, data: r }; render(); }).catch((e) => { S.joinInfo = { slug, error: e.message }; render(); }); }
    const d = S.joinInfo.data; const bad = !S.joinInfo.loading && !d;
    const names = d ? d.members.map((m) => m.name) : [];
    return `<div class="access"><div class="hero">${logo()}<p>Sei stato invitato a unirti a</p><h1>${d ? esc(d.name) : bad ? 'Link non valido' : '…'}</h1>${names.length ? `<p>${esc(names.slice(0, 3).join(', '))}${names.length > 3 ? ` e altri ${names.length - 3}` : ''} ti aspettano.</p>` : ''}</div>
      <form class="panel" data-form="join">
        ${bad ? `<div class="err">${esc(S.joinInfo.error || 'Questo link non esiste o è stato cambiato. Chiedi il link nuovo a chi ti ha invitato.')}</div>` : ''}
        <div class="field"><label for="j-name">Il tuo nome</label><input class="input" id="j-name" name="name" autocomplete="given-name" placeholder="Come ti vedranno gli altri" required></div>
        <div class="field"><label for="j-pass">Password della famiglia</label><input class="input" id="j-pass" name="password" type="password" autocomplete="current-password" required></div>
        ${S.formError ? `<div class="err">${esc(S.formError)}</div>` : ''}
        <button class="btn big" ${bad ? 'disabled' : ''}>Entra</button>
        <div class="note">Se sei già entrato da un altro telefono, usa lo stesso nome: ritrovi tutto com'era.</div>
      </form></div>`;
  }
  return `<div class="access"><div class="hero">${logo()}<p>Benvenuto in</p><h1>Memo Family</h1><p>Orari, appuntamenti, memo, spesa e conti di casa, condivisi con la famiglia.</p></div>
    <form class="panel" data-form="create">
      <h2 style="margin:0;font-size:18px">Crea la tua famiglia</h2>
      <div class="field"><label for="c-fam">Nome della famiglia</label><input class="input" id="c-fam" name="family" placeholder="Es. Casa Rossi" required></div>
      <div class="field"><label for="c-name">Il tuo nome</label><input class="input" id="c-name" name="name" autocomplete="given-name" required></div>
      <div class="field"><label for="c-pass">Scegli una password per la famiglia</label><input class="input" id="c-pass" name="password" type="password" autocomplete="new-password" minlength="4" required></div>
      ${S.formError ? `<div class="err">${esc(S.formError)}</div>` : ''}
      <button class="btn big">Crea famiglia</button>
      <div class="note">Poi dalla sezione Famiglia mandi a tutti il link. La password la dici tu a parte.</div>
      <p style="margin:0;font-size:13px;color:var(--muted);text-align:center">Hai ricevuto un link? Aprilo direttamente, oppure <button type="button" data-a="new" data-k="paste" style="background:none;border:0;padding:0;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;color:var(--ink)">incollalo qui</button>.</p>
    </form></div>`;
}
const logo = () => `<div class="logo"><span style="background:#F97316"></span><span style="background:#3B82F6"></span><span style="background:#EAB308"></span><span style="background:#22C55E"></span><b>memo family</b></div>`;

function viewCasa() {
  const t = today();
  const m0 = me();
  const allT = items('turno').filter((i) => i.data.date === t);
  const turni = allT.filter((i) => !i.data.rest).sort((a, b) => hm(a.data.start) - hm(b.data.start));
  const riposi = allT.filter((i) => i.data.rest);
  const apps = items('appuntamento').filter((i) => i.data.date === t).sort((a, b) => hm(a.data.time) - hm(b.data.time));
  const oggi = [...turni.map((i) => ({ c: 'var(--orari)', l: `${mname(i.data.who)} ${i.data.place ? '· ' + i.data.place : 'al lavoro'}`, r: `${i.data.start}–${i.data.end}` })), ...riposi.map((i) => ({ c: '#98A2B3', l: `${mname(i.data.who)} a riposo`, r: '' })), ...apps.map((i) => ({ c: '#3B82F6', l: i.data.title, r: i.data.time || '' }))];
  const weekEnd = addDays(t, 7);
  const nApp = items('appuntamento').filter((i) => i.data.date >= t && i.data.date < weekEnd).length;
  const nMemo = items('memo').filter((i) => !i.data.done).length;
  const nSpesa = items('spesa').filter((i) => !i.data.done).length;
  const nTurni = new Set(turni.map((i) => i.data.who)).size;
  const bills = items('bolletta').filter((i) => !i.data.paid).sort((a, b) => (a.data.due > b.data.due ? 1 : -1));
  const nb = bills[0];
  const saved = items('movimento').reduce((s, i) => s + (Number(i.data.amount) || 0), 0);
  const tile = (h, ic, bg, title, sub, fg) => `<a class="tile" href="#${h}">${icBox(ic, bg, fg)}<div><div class="t">${title}</div><div class="s">${sub}</div></div></a>`;
  const acts = mergeActs(S.activity).slice(0, 3);
  const bd = bdays(); const bdToday = bd.filter((b) => b.next.date === t);
  bdToday.forEach((b) => oggi.unshift({ c: '#E879F9', l: `Compleanno di ${b.data.name}${b.data.noYear ? '' : ` (${b.next.age} anni)`}`, r: '' }));
  const soonB = bd.filter((b) => b.next.date !== t && daysTo(b.next.date) <= 7);
  const soonS = items('scadenza').filter(scadAlert).sort((a, b) => (a.data.date > b.data.date ? 1 : -1));
  const alerts = [...soonS.map((i) => { const n = daysTo(i.data.date); const c = SCAD_CAT[i.data.cat] || SCAD_CAT.altro; return { id: i.id, ic: c.icon, bg: c.color, t: i.data.title, s: n < 0 ? 'Scaduta ' + inDays(n).toLowerCase() : 'Scade ' + inDays(n).toLowerCase(), red: n <= 3 }; }), ...soonB.map((b) => ({ href: 'compleanni', ic: 'gift', bg: '#C026D3', t: `Compleanno di ${b.data.name}`, s: `${inDays(daysTo(b.next.date))}${b.data.noYear ? '' : ` · compie ${b.next.age} anni`}` }))];
  const nScad = items('scadenza').filter((i) => !i.data.done).length;
  const nextB = bd[0];
  return `<div class="screen">
    <div class="top"><div class="grow"><p class="sub">${fmtDay(t)} <button class="vtag" data-a="new" data-k="changelog">v${APP_N}</button></p><h1>Ciao, ${esc(m0.name)}</h1></div><a href="#famiglia" aria-label="Famiglia" style="text-decoration:none">${av(m0.id).replace('class="av" style="', 'class="av" style="width:44px;height:44px;font-size:16px;')}</a></div>
    ${S.newV ? `<button class="upd" data-a="doupdate">${svg('orari', '#fff', 2.2)}<span class="grow"><b>C'è una versione nuova</b><br>Tocca per aggiornare</span></button>` : ''}
    ${ls.get('memo_ver') !== APP_N ? `<div class="card updok"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1">App aggiornata alla v${APP_N}</b><button class="xbtn" data-a="verok" aria-label="Chiudi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><ul>${CHANGES[0].t.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><button class="lnk" data-a="new" data-k="changelog">Tutte le novità dell'app</button></div>` : ''}
    <div class="dark"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:15px">Oggi in famiglia</h2><a href="#settimana" style="font-size:13px;font-weight:700;color:#fff">Settimana</a></div>
      ${oggi.length ? oggi.map((o) => `<div style="display:flex;align-items:center;gap:10px"><span class="dot" style="background:${o.c}"></span><span style="font-size:14px;flex:1">${esc(o.l)}</span><span style="font-size:13px;color:#D0D5DD">${esc(o.r)}</span></div>`).join('') : '<div style="font-size:14px;color:#D0D5DD">Niente in programma oggi. Tocca + per aggiungere un orario o un appuntamento.</div>'}
    </div>
    ${alerts.length ? `<div class="card" style="border-color:#FECDCA"><div style="padding:12px 14px 2px;font-size:12px;font-weight:800;color:var(--red);text-transform:uppercase;letter-spacing:.6px">In arrivo</div>${alerts.map((a) => `<${a.href ? `a href="#${a.href}"` : `button data-a="edit" data-id="${a.id}"`} class="row" style="text-decoration:none;color:inherit">${icBox(a.ic, a.bg)}<div class="grow"><div class="t" style="font-size:14px">${esc(a.t)}</div><div class="s" style="${a.red ? 'color:var(--red);font-weight:700' : ''}">${esc(a.s)}</div></div></${a.href ? 'a' : 'button'}>`).join('')}</div>` : ''}
    <div class="tiles">
      ${tile('settimana', 'orari', 'var(--orari)', 'Orari', nTurni ? `${nTurni} al lavoro oggi` : 'Nessun turno oggi')}
      ${tile('settimana', 'app', 'var(--app)', 'Appuntamenti', nApp ? `${nApp} nei prossimi 7 giorni` : 'Nessuno in vista')}
      ${tile('memo', 'memo', 'var(--memo)', 'Memo', nMemo ? `${nMemo} da ricordare` : 'Tutto fatto', '#101828')}
      ${tile('spesa', 'spesa', 'var(--spesa)', 'Spesa', nSpesa ? `${nSpesa} da prendere` : 'Lista vuota')}
      <a class="tile h" href="#economia">${icBox('eco', 'var(--eco)')}<div class="grow"><div class="t" style="font-size:14px">Economia</div><div class="s" style="${nb && nb.data.due <= addDays(t, 3) ? 'color:var(--red);font-weight:600' : ''}">${nb ? esc(nb.data.name) + ': ' + relDay(nb.data.due) : 'Tutto pagato'}</div></div></a>
      <a class="tile h" href="#salvadanaio">${icBox('salva', 'var(--salva)')}<div class="grow"><div class="t" style="font-size:14px">Salvadanaio</div><div class="s">${euro0(saved)} da parte</div></div></a>
      <a class="tile h" href="#scadenze">${icBox('alarm', '#0E7490')}<div class="grow"><div class="t" style="font-size:14px">Scadenze</div><div class="s" style="${soonS.length ? 'color:var(--red);font-weight:600' : ''}">${soonS.length ? soonS.length + ' in arrivo' : nScad ? nScad + ' segnate' : 'Nessuna'}</div></div></a>
      <a class="tile h" href="#compleanni">${icBox('gift', '#C026D3')}<div class="grow"><div class="t" style="font-size:14px">Compleanni</div><div class="s">${nextB ? esc(nextB.data.name.split(' ')[0]) + ': ' + (nextB.next.date === t ? 'oggi!' : relDay(nextB.next.date).toLowerCase()) : 'Aggiungili'}</div></div></a>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:15px;font-weight:800">Ultime novità</h2><a href="#novita" style="font-size:13px;font-weight:700">Vedi tutte</a></div>
    <div class="card">${acts.length ? acts.map(actRow).join('') : '<div class="empty">Ancora nessuna novità.</div>'}</div>
  </div>`;
}
const actRow = (a) => `<div class="row" style="cursor:default">${av(a.by)}<div class="grow" style="font-size:14px;line-height:1.4"><b>${esc(mname(a.by))}</b> ${esc(a.summary)}</div><span class="s" style="white-space:nowrap">${timeAgo(a.created_at)}</span></div>`;

function viewSettimana() {
  const t = today();
  const base = parseISO(S.selDay); const dow = (base.getDay() + 6) % 7; const mon = addDays(S.selDay, -dow);
  const days = [...Array(7)].map((_, i) => addDays(mon, i));
  const apps = items('appuntamento');
  const sel = S.selDay;
  const allT = items('turno').filter((i) => i.data.date === sel);
  const turni = allT.filter((i) => !i.data.rest).sort((a, b) => hm(a.data.start) - hm(b.data.start));
  const riposi = allT.filter((i) => i.data.rest);
  const dayApps = apps.filter((i) => i.data.date === sel).sort((a, b) => hm(a.data.time) - hm(b.data.time));
  const next = apps.filter((i) => i.data.date > sel).sort((a, b) => (a.data.date + a.data.time > b.data.date + b.data.time ? 1 : -1)).slice(0, 4);
  const minH = Math.min(6, ...turni.map((x) => Math.floor(hm(x.data.start)))); const maxH = Math.max(22, ...turni.map((x) => Math.ceil(hm(x.data.end) < hm(x.data.start) ? 24 : hm(x.data.end))));
  const span = maxH - minH;
  const ticks = [0, 1, 2, 3, 4].map((k) => Math.round(minH + (span * k) / 4));
  const d0 = parseISO(mon);
  const appRow = (i, showDay) => `<button class="row" data-a="edit" data-id="${i.id}"><div style="width:48px;font-size:13px;font-weight:800">${esc(i.data.time || '—')}</div><div class="grow" style="border-left:3px solid var(--app);padding-left:10px"><div class="t" style="font-size:14px">${esc(i.data.title)}</div><div class="s">${showDay ? relDay(i.data.date) + ' · ' : ''}${esc([mname(i.data.who), i.data.where].filter(Boolean).join(' · ') || '')}</div></div></button>`;
  return `<div class="screen">
    ${top('La settimana', cap(MESI[d0.getMonth()]) + ' ' + d0.getFullYear(), `<button class="btn ghost" data-a="week" data-d="-7" aria-label="Settimana prima">‹</button><button class="btn ghost" data-a="week" data-d="7" aria-label="Settimana dopo">›</button>`, null)}
    <div class="week">${days.map((d) => { const dd = parseISO(d); const has = apps.some((i) => i.data.date === d) || bdays().some((x) => x.next.date === d); return `<button class="day ${d === sel ? 'on' : ''}" data-a="day" data-d="${d}"><div class="d1">${GG[dd.getDay()]}</div><div class="d2" style="${d === t && d !== sel ? 'color:var(--app)' : ''}">${dd.getDate()}</div>${has ? '<span class="mk"></span>' : ''}</button>`; }).join('')}</div>
    <div class="card" style="padding:14px;display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;align-items:center;gap:8px">${icBox('orari', 'var(--orari)').replace('class="ic"', 'class="ic" style="width:28px;height:28px;border-radius:8px;background:var(--orari)"')}<h2 style="margin:0;font-size:15px;flex:1">Orari · ${relDay(sel)}</h2><button class="btn ghost" style="height:36px" data-a="new" data-k="turno">+ Orario</button></div>
      ${turni.length ? `<div style="display:flex;justify-content:space-between;padding-left:72px;font-size:10px;font-weight:600;color:var(--muted)">${ticks.map((h) => `<span>${h}</span>`).join('')}</div>
      ${turni.map((i) => { const s = hm(i.data.start); let e = hm(i.data.end); if (e <= s) e = 24; const c = memberColor(i.data.who); return `<button data-a="edit" data-id="${i.id}" style="display:flex;align-items:center;gap:8px;background:none;border:0;padding:0;cursor:pointer;text-align:left"><span style="width:64px;font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis">${esc(mname(i.data.who))}</span><span class="track"><div style="left:${((s - minH) / span) * 100}%;width:${Math.max(((e - s) / span) * 100, 18)}%;background:${c}">${esc(i.data.start)}–${esc(i.data.end)} · ${fmtH(shiftHours(i.data))}${i.data.place ? ' · ' + esc(i.data.place) : ''}</div></span></button>`; }).join('')}` : ''}
      ${riposi.map((i) => `<button data-a="edit" data-id="${i.id}" style="display:flex;align-items:center;gap:8px;background:none;border:0;padding:0;cursor:pointer;text-align:left"><span style="width:64px;font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis">${esc(mname(i.data.who))}</span><span class="track rest">${svg('moon', '#667085', 2.2).replace('<svg', '<svg style="width:14px;height:14px"')}Riposo</span></button>`).join('')}
      ${allT.length ? '' : '<div class="empty" style="padding:8px">Nessun orario per questo giorno.</div>'}
    </div>
    <div class="card"><div style="display:flex;align-items:center;gap:8px;padding:14px 14px 4px">${icBox('app', 'var(--app)').replace('class="ic"', 'class="ic" style="width:28px;height:28px;border-radius:8px;background:var(--app)"')}<h2 style="margin:0;font-size:15px;flex:1">Appuntamenti · ${relDay(sel)}</h2><button class="btn ghost" style="height:36px" data-a="new" data-k="appuntamento">+ Nuovo</button></div>
      ${bdays().filter((x) => x.next.date === sel).map((x) => `<a class="row" href="#compleanni" style="text-decoration:none;color:inherit"><div style="width:48px">${svg('gift', '#C026D3', 2.2).replace('<svg', '<svg style="width:20px;height:20px"')}</div><div class="grow" style="border-left:3px solid #C026D3;padding-left:10px"><div class="t" style="font-size:14px">Compleanno di ${esc(x.data.name)}</div><div class="s">${x.data.noYear ? 'Fai gli auguri!' : `Compie ${x.next.age} anni`}</div></div></a>`).join('')}
      ${dayApps.length ? dayApps.map((i) => appRow(i)).join('') : bdays().some((x) => x.next.date === sel) ? '' : '<div class="empty" style="padding:12px">Nessun appuntamento.</div>'}
    </div>
    ${next.length ? `<h2 class="h2">Prossimi</h2><div class="card">${next.map((i) => appRow(i, true)).join('')}</div>` : ''}
  </div>`;
}

function mergeActs(list) {
  const out = [];
  const pat = [[/^ha aggiunto (.+) alla spesa$/, (n, xs) => `ha aggiunto ${n} cose alla spesa: ${xs.join(', ')}`], [/^ha preso (.+)$/, (n, xs) => `ha preso ${xs.join(', ')}`]];
  for (const a of list) {
    const prev = out[out.length - 1];
    let done = false;
    if (prev && a.kind === 'spesa' && prev.kind === 'spesa' && prev.by === a.by && Math.abs(new Date(prev.created_at) - new Date(a.created_at)) < 36e5) {
      for (const [re, fmt] of pat) {
        const m = a.summary.match(re); const pm = (prev._items ? prev._pat === re : prev.summary.match(re));
        if (m && pm) { if (!prev._items) { prev._items = [prev.summary.match(re)[1]]; prev._pat = re; prev._fmt = fmt; } prev._items.push(m[1]); prev.summary = fmt(prev._items.length, [...prev._items].reverse()); done = true; break; }
      }
    }
    if (!done) out.push({ ...a });
  }
  return out;
}
function viewNovita() {
  const all = S.activity;
  if (S.novitaSeen == null) S.novitaSeen = ls.get('memo_seen') || '';
  if (all[0]) ls.set('memo_seen', all[0].created_at);
  const f = S.feedFilter;
  const groups = { orari: ['turno'], appuntamenti: ['appuntamento'], memo: ['memo'], spesa: ['spesa'], soldi: ['bolletta', 'obiettivo', 'movimento'], scadenze: ['scadenza'], compleanni: ['compleanno'] };
  const list = mergeActs(f === 'tutto' ? all : all.filter((a) => groups[f]?.includes(a.kind)));
  const byDay = {};
  list.forEach((a) => { const d = iso(new Date(a.created_at)); (byDay[d] = byDay[d] || []).push(a); });
  const t = today();
  const label = (d) => (d === t ? 'Oggi' : d === addDays(t, -1) ? 'Ieri' : dateText(d));
  const chip = (k, l, c) => `<button class="chip ${f === k ? 'on' : ''}" data-a="feed" data-f="${k}">${c ? `<span class="dot" style="background:${c}"></span>` : ''}${l}</button>`;
  S.openDays = S.openDays || {};
  const row = (a) => { const k = KIND[a.kind] || KIND.famiglia; const tm = new Date(a.created_at); const isNew = a.created_at > S.novitaSeen && a.by !== S.myId; return `<div class="row" style="cursor:default;align-items:flex-start">${icBox(k.icon, k.color, k.fg)}<div class="grow"><div style="font-size:14px;line-height:1.4"><b>${esc(mname(a.by))}</b> ${esc(a.summary)}</div><div class="s" style="margin-top:3px">${pad(tm.getHours())}:${pad(tm.getMinutes())}</div></div>${isNew ? '<span class="dot" style="background:#F04438;margin-top:6px" aria-label="Nuovo"></span>' : ''}</div>`; };
  const box = ([d, arr]) => {
    const isToday = d === t; const limit = isToday || S.openDays[d] ? arr.length : 4; const more = arr.length - limit;
    return `<section class="card daybox ${isToday ? 'today' : ''}"><div class="dayhead"><h2>${label(d)}</h2><span>${arr.length} ${arr.length === 1 ? 'novità' : 'novità'}</span></div>${arr.slice(0, limit).map(row).join('')}${more > 0 ? `<button class="more" data-a="openday" data-d="${d}">Mostra altre ${more}</button>` : ''}</section>`;
  };
  return `<div class="screen">
    ${top('Aggiornamenti', S.family?.name || '', '', null)}
    <div class="chips">${chip('tutto', 'Tutto')}${chip('orari', 'Orari', '#F97316')}${chip('appuntamenti', 'Appuntamenti', '#2563EB')}${chip('memo', 'Memo', '#EAB308')}${chip('spesa', 'Spesa', '#16A34A')}${chip('soldi', 'Soldi', '#7C3AED')}${chip('scadenze', 'Scadenze', '#0E7490')}${chip('compleanni', 'Compleanni', '#C026D3')}</div>
    ${Object.keys(byDay).length ? Object.entries(byDay).map(box).join('') : '<div class="card empty">Nessun aggiornamento qui.</div>'}
  </div>`;
}

function viewSpesa() {
  const list = items('spesa');
  const todo = list.filter((i) => !i.data.done); const done = list.filter((i) => i.data.done);
  const row = (i) => `<div class="row ${i.data.done ? 'done' : ''}" style="cursor:default"><button data-a="toggle-spesa" data-id="${i.id}" aria-label="${i.data.done ? 'Rimetti in lista' : 'Segna come preso'}" style="background:none;border:0;padding:0;cursor:pointer;display:flex;align-items:center;gap:12px;flex:1;min-width:0;text-align:left"><span class="check ${i.data.done ? 'on' : ''}">${i.data.done ? svg('check', '#fff', 3.4).replace('<svg', '<svg style="width:14px;height:14px"') : ''}</span><span class="grow"><span class="t" style="display:block">${esc(i.data.name)}</span>${i.data.note ? `<span class="s">${esc(i.data.note)}</span>` : ''}</span></button><span class="s">${esc(mname(i.by))}</span><button data-a="edit" data-id="${i.id}" aria-label="Modifica" style="background:none;border:0;cursor:pointer;width:32px;height:32px;color:var(--muted);font-size:18px">⋯</button></div>`;
  const pct = list.length ? Math.round((done.length / list.length) * 100) : 0;
  return `<div class="screen">
    ${top('Lista spesa', '', icBox('spesa', 'var(--spesa)'))}
    ${list.length ? `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:var(--muted)"><span>${done.length} di ${list.length} presi</span>${done.length ? '<button data-a="clear-spesa" style="background:none;border:0;color:var(--red);font-weight:700;cursor:pointer;padding:0">Togli i presi</button>' : ''}</div><div class="bar"><div style="width:${pct}%;background:var(--spesa)"></div></div></div>` : ''}
    <form data-form="spesa-quick" style="display:flex;gap:8px"><label class="sr" for="sq">Aggiungi alla spesa</label><input class="input" id="sq" name="name" placeholder="Aggiungi un prodotto" autocomplete="off"><button class="btn" style="width:48px;height:48px;padding:0" aria-label="Aggiungi">${svg('plus', '#fff', 2.6).replace('<svg', '<svg style="width:22px;height:22px"')}</button></form>
    <div class="card">${list.length ? [...todo, ...done].map(row).join('') : '<div class="empty">La lista è vuota. Scrivi qui sopra cosa serve.</div>'}</div>
  </div>`;
}

function viewMemo() {
  const f = S.memoFilter; const myId = S.myId;
  let list = items('memo');
  if (f === 'tutti') list = list.filter((i) => !i.data.done); else if (f === 'miei') list = list.filter((i) => !i.data.done && (i.data.for === myId || !i.data.for)); else list = list.filter((i) => i.data.done);
  list.sort((a, b) => (b.data.pinned ? 1 : 0) - (a.data.pinned ? 1 : 0) || (a.data.due || '9') .localeCompare(b.data.due || '9'));
  const pinned = list.filter((i) => i.data.pinned && !i.data.done); const rest = list.filter((i) => !(i.data.pinned && !i.data.done));
  const nOpen = items('memo').filter((i) => !i.data.done).length;
  const chip = (k, l) => `<button class="chip ${f === k ? 'on' : ''}" data-a="memof" data-f="${k}">${l}</button>`;
  const meta = (i) => [mname(i.by), i.data.for ? 'per ' + mname(i.data.for) : '', i.data.due ? 'entro ' + relDay(i.data.due).toLowerCase() : ''].filter(Boolean).join(' · ');
  return `<div class="screen">
    ${top('Memo', '', `<button class="btn" data-a="new" data-k="memo">${svg('plus', '#fff', 2.6).replace('<svg', '<svg style="width:16px;height:16px"')}Nuovo</button>`)}
    <div class="chips">${chip('tutti', `Da fare · ${nOpen}`)}${chip('miei', 'Per me')}${chip('fatti', 'Fatti')}</div>
    ${pinned.map((i) => `<button data-a="edit" data-id="${i.id}" style="background:#FEF08A;border:0;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:10px;text-align:left;cursor:pointer;color:#422006"><span style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#713F12">${svg('pin', '#713F12', 2.4).replace('<svg', '<svg style="width:14px;height:14px"')}FISSATO IN ALTO</span><span style="font-size:18px;font-weight:800;line-height:1.3">${esc(i.data.text)}</span><span style="font-size:12px;color:#713F12">${esc(meta(i))}</span></button>`).join('')}
    ${rest.length ? `<div style="display:flex;flex-direction:column;gap:10px">${rest.map((i) => `<div class="card ${i.data.done ? 'done' : ''}" style="display:flex;gap:12px;padding:14px;align-items:center"><button data-a="toggle-memo" data-id="${i.id}" aria-label="${i.data.done ? 'Riapri' : 'Segna come fatto'}" class="check ${i.data.done ? 'on' : ''}" style="background:${i.data.done ? 'var(--spesa)' : '#fff'};cursor:pointer;padding:0">${i.data.done ? svg('check', '#fff', 3.4).replace('<svg', '<svg style="width:12px;height:12px"') : ''}</button><button data-a="edit" data-id="${i.id}" class="grow" style="background:none;border:0;padding:0;text-align:left;cursor:pointer"><div class="t" style="font-size:15px;font-weight:700">${esc(i.data.text)}</div><div class="s" style="font-size:12px;color:var(--muted);margin-top:3px">${esc(meta(i))}</div></button></div>`).join('')}</div>` : (pinned.length ? '' : `<div class="card empty">${f === 'fatti' ? 'Nessun memo fatto.' : 'Nessun memo. Tocca Nuovo per scriverne uno.'}</div>`)}
  </div>`;
}

function viewEconomia() {
  const t = today(); const ym = t.slice(0, 7);
  const bills = items('bolletta');
  const due = bills.filter((i) => !i.data.paid).sort((a, b) => (a.data.due > b.data.due ? 1 : -1));
  const paid = bills.filter((i) => i.data.paid && (i.data.paid_on || '').slice(0, 7) === ym);
  const dueMonth = due.filter((i) => i.data.due.slice(0, 7) <= ym);
  const totPaid = paid.reduce((s, i) => s + num(i.data.amount), 0);
  const totDue = dueMonth.reduce((s, i) => s + num(i.data.amount), 0);
  const tot = totPaid + totDue; const pct = tot ? Math.round((totPaid / tot) * 100) : 0;
  const d0 = new Date();
  const row = (i) => { const c = BILL_CAT[i.data.cat] || BILL_CAT.altro; const late = !i.data.paid && i.data.due < t; const soon = !i.data.paid && i.data.due <= addDays(t, 3);
    const pill = i.data.paid ? `<span class="pill" style="background:#ECFDF3;color:#05603A">Pagato ${fmtShort(i.data.paid_on)}</span>` : `<span class="pill" style="background:${late || soon ? '#FEF3F2' : '#F2F4F7'};color:${late || soon ? '#B42318' : '#344054'}">${late ? 'Scaduta ' : ''}${relDay(i.data.due)}</span>`;
    return `<button class="row" data-a="edit" data-id="${i.id}">${icBox(c.icon, c.color)}<div class="grow"><div class="t" style="font-size:14px;${i.data.paid ? 'color:var(--muted)' : ''}">${esc(i.data.name)}</div><div class="s">${FREQ[i.data.freq] || ''}${i.data.payer ? ' · ' + esc(mname(i.data.payer)) : ''}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px"><b style="font-size:14px;${i.data.paid ? 'color:var(--muted)' : ''}">${euro(num(i.data.amount))}</b>${pill}</div></button>`; };
  return `<div class="screen">
    ${top('Economia', '', `<button class="btn" data-a="new" data-k="bolletta">${svg('plus', '#fff', 2.6).replace('<svg', '<svg style="width:16px;height:16px"')}Spesa fissa</button>`)}
    <div class="dark"><div style="display:flex;justify-content:space-between" class="lbl"><span>${cap(MESI[d0.getMonth()])} ${d0.getFullYear()}</span><span>${due.length} da pagare</span></div>
      <div style="font-size:32px;font-weight:800;letter-spacing:-.8px">${euro(tot)}</div>
      <div class="bar" style="background:#344054"><div style="width:${pct}%;background:#32D583"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:13px"><span style="color:#A6F4C5">Pagato ${euro(totPaid)}</span><span style="color:#FECDCA">Da pagare ${euro(totDue)}</span></div></div>
    <h2 class="h2">Da pagare</h2>
    <div class="card">${due.length ? due.map(row).join('') : '<div class="empty">Niente da pagare. Aggiungi bollette, rate, mutuo e utenze con "Spesa fissa".</div>'}</div>
    ${paid.length ? `<h2 class="h2">Pagati questo mese</h2><div class="card">${paid.map(row).join('')}</div>` : ''}
  </div>`;
}

function viewSalvadanaio() {
  const goals = items('obiettivo'); const moves = items('movimento').sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const total = moves.reduce((s, i) => s + num(i.data.amount), 0);
  const ym = today().slice(0, 7);
  const month = moves.filter((i) => (i.data.date || '').slice(0, 7) === ym).reduce((s, i) => s + num(i.data.amount), 0);
  const byGoal = (id) => moves.filter((m) => m.data.goal === id).reduce((s, m) => s + num(m.data.amount), 0);
  const free = moves.filter((m) => !m.data.goal || !goals.some((g) => g.id === m.data.goal)).reduce((s, m) => s + num(m.data.amount), 0);
  const gName = (id) => goals.find((g) => g.id === id)?.data.name || 'Generale';
  return `<div class="screen">
    ${top('Salvadanaio', '', `<button class="btn ghost" data-a="new" data-k="obiettivo">+ Obiettivo</button>`)}
    <div style="background:#DB2777;color:#fff;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:13px;font-weight:600;color:#FDF2F8">Messo da parte in famiglia</span>${svg('salva', '#fff', 1.8).replace('<svg', '<svg style="width:28px;height:28px"')}</div>
      <div style="font-size:36px;font-weight:800;letter-spacing:-1px;line-height:1">${euro(total)}</div>
      <div style="font-size:13px;color:#FDF2F8">${month >= 0 ? '+' : ''}${euro(month)} questo mese</div>
      <div style="display:flex;gap:8px"><button class="btn" style="flex:1;background:#fff;color:#9D174D;font-weight:800" data-a="new" data-k="movimento" data-sign="1">+ Metti da parte</button><button class="btn" style="flex:1;background:transparent;border:1.5px solid #FBCFE8" data-a="new" data-k="movimento" data-sign="-1">Preleva</button></div>
    </div>
    <h2 class="h2">Obiettivi</h2>
    ${goals.length ? `<div class="tiles">${goals.map((g) => { const cur = byGoal(g.id); const tg = num(g.data.target); const p = tg ? Math.min(100, Math.round((cur / tg) * 100)) : 0; return `<button class="tile" data-a="edit" data-id="${g.id}" style="gap:8px"><div class="t" style="font-size:14px;line-height:1.3">${esc(g.data.name)}</div><div style="font-size:18px;font-weight:800">${euro0(cur)}</div><div class="bar" style="height:6px"><div style="width:${p}%;background:${g.data.color || '#DB2777'}"></div></div><div class="s">${tg ? 'di ' + euro0(tg) + (p >= 100 ? ' · raggiunto!' : '') : 'senza traguardo'}</div></button>`; }).join('')}</div>` : '<div class="card empty">Crea un obiettivo (vacanze, emergenze, un regalo…) per tenere i soldi divisi.</div>'}
    ${free && goals.length ? `<div class="s" style="font-size:13px;color:var(--muted)">Non assegnati a un obiettivo: ${euro(free)}</div>` : ''}
    <h2 class="h2">Ultimi movimenti</h2>
    <div class="card">${moves.length ? moves.slice(0, 15).map((m) => `<button class="row" data-a="edit" data-id="${m.id}">${av(m.by)}<div class="grow"><div style="font-size:13px;font-weight:600">${esc(mname(m.by))} → ${esc(gName(m.data.goal))}</div><div class="s">${m.data.note ? esc(m.data.note) + ' · ' : ''}${relDay(m.data.date)}</div></div><b style="font-size:14px;color:${num(m.data.amount) >= 0 ? '#067647' : '#B42318'}">${num(m.data.amount) >= 0 ? '+' : ''}${euro0(num(m.data.amount))}</b></button>`).join('') : '<div class="empty">Ancora nessun movimento.</div>'}</div>
  </div>`;
}

function viewCompleanni() {
  const bd = bdays(); const t = today();
  const byMonth = {};
  bd.forEach((b) => { const k = b.next.date.slice(0, 7); (byMonth[k] = byMonth[k] || []).push(b); });
  return `<div class="screen">
    ${top('Compleanni', '', `<button class="btn" data-a="new" data-k="compleanno">${svg('plus', '#fff', 2.6).replace('<svg', '<svg style="width:16px;height:16px"')}Aggiungi</button>`)}
    ${bd.filter((b) => b.next.date === t).map((b) => `<button data-a="edit" data-id="${b.id}" style="border:0;border-radius:20px;padding:20px;background:#C026D3;color:#fff;text-align:left;display:flex;align-items:center;gap:14px;cursor:pointer">${svg('gift', '#fff', 2).replace('<svg', '<svg style="width:40px;height:40px;flex-shrink:0"')}<span><span style="display:block;font-size:13px;font-weight:600;color:#FAE8FF">Oggi è il compleanno di</span><span style="display:block;font-size:24px;font-weight:800">${esc(b.data.name)}</span>${b.data.noYear ? '' : `<span style="font-size:14px;color:#FAE8FF">compie ${b.next.age} anni</span>`}</span></button>`).join('')}
    ${bd.length ? Object.entries(byMonth).map(([k, arr]) => { const d = parseISO(k + '-01'); return `<h2 class="h2">${cap(MESI[d.getMonth()])} ${d.getFullYear()}</h2><div class="card">${arr.map((b) => { const n = daysTo(b.next.date); const dd = parseISO(b.next.date); return `<button class="row" data-a="edit" data-id="${b.id}"><span class="ic" style="background:#FAE8FF;flex-direction:column;gap:0;line-height:1.1"><b style="font-size:16px;color:#86198F">${dd.getDate()}</b><span style="font-size:9px;font-weight:700;color:#86198F">${GG[dd.getDay()]}</span></span><div class="grow"><div class="t" style="font-size:15px">${esc(b.data.name)}</div><div class="s">${[b.data.noYear ? '' : `Compie ${b.next.age} anni`, b.data.note || ''].filter(Boolean).map(esc).join(' · ')}</div></div><span class="pill" style="background:${n <= 7 ? '#FAE8FF' : '#F2F4F7'};color:${n <= 7 ? '#86198F' : '#344054'}">${n === 0 ? 'Oggi!' : inDays(n)}</span></button>`; }).join('')}</div>`; }).join('') : '<div class="card empty">Aggiungi i compleanni di famiglia e amici: li vedrai qui e in Casa una settimana prima.</div>'}
  </div>`;
}

function viewScadenze() {
  const all = items('scadenza');
  const open = all.filter((i) => !i.data.done).sort((a, b) => (a.data.date > b.data.date ? 1 : -1));
  const done = all.filter((i) => i.data.done).sort((a, b) => ((b.data.done_on || '') > (a.data.done_on || '') ? 1 : -1)).slice(0, 10);
  const row = (i) => { const c = SCAD_CAT[i.data.cat] || SCAD_CAT.altro; const n = daysTo(i.data.date); const al = scadAlert(i);
    return `<button class="row" data-a="edit" data-id="${i.id}">${icBox(c.icon, c.color)}<div class="grow"><div class="t" style="font-size:14px;${i.data.done ? 'color:var(--muted)' : ''}">${esc(i.data.title)}</div><div class="s">${esc(dateText(i.data.date))}${Number(i.data.repeat) ? ' · ' + SCAD_REP[i.data.repeat].toLowerCase() : ''}</div></div>${i.data.done ? `<span class="pill" style="background:#ECFDF3;color:#05603A">Fatta</span>` : `<span class="pill" style="background:${al ? '#FEF3F2' : '#F2F4F7'};color:${al ? '#B42318' : '#344054'}">${n < 0 ? 'Scaduta' : cap(inDays(n))}</span>`}</button>`; };
  return `<div class="screen">
    ${top('Scadenze', '', `<button class="btn" data-a="new" data-k="scadenza">${svg('plus', '#fff', 2.6).replace('<svg', '<svg style="width:16px;height:16px"')}Aggiungi</button>`)}
    <div class="note" style="background:#ECFEFF;color:#155E75">Bollo, revisione, assicurazione, carta d'identità, passaporto, visite… Ognuna compare in Casa qualche giorno prima, come scegli tu.</div>
    <h2 class="h2">Da fare</h2>
    <div class="card">${open.length ? open.map(row).join('') : '<div class="empty">Nessuna scadenza segnata.</div>'}</div>
    ${done.length ? `<h2 class="h2">Fatte di recente</h2><div class="card">${done.map(row).join('')}</div>` : ''}
  </div>`;
}

function viewFamiglia() {
  const m0 = me(); const list = memberList(); const link = joinLink();
  const ago = (ts) => { if (!ts) return ''; const m = (Date.now() - new Date(ts)) / 6e4; if (m < 5) return 'Attivo ora'; if (m < 60) return `Attivo ${Math.round(m)} min fa`; if (m < 1440) return `Attivo ${Math.round(m / 60)} h fa`; return `Attivo ${Math.round(m / 1440)} g fa`; };
  return `<div class="screen">
    ${top(S.family.name, 'Famiglia', `<button class="btn ghost" data-a="new" data-k="famname">Rinomina</button>`, null)}
    <div class="dark"><h2 style="margin:0;font-size:15px">Invita qualcuno</h2>
      <div style="display:flex;flex-direction:column;gap:6px"><span class="lbl" style="font-size:12px">Link della famiglia</span><div style="display:flex;align-items:center;gap:8px;background:#1D2939;border-radius:12px;padding:4px 4px 4px 12px"><span style="flex:1;min-width:0;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(link.replace(/^https?:\/\//, ''))}</span><button class="btn" style="height:36px;background:#fff;color:#101828" data-a="copy">Copia</button></div></div>
      <button class="btn big" style="background:#fff;color:#101828" data-a="share">${svg('share', '#101828').replace('<svg', '<svg style="width:18px;height:18px"')}Invia il link</button>
      <div class="lbl" style="font-size:13px;line-height:1.45">Chi riceve il link apre la pagina, scrive il suo nome e la password della famiglia. Non serve nessun account. La password non è nel link: dilla tu a parte.</div>
    </div>
    <h2 class="h2">Membri · ${list.length}</h2>
    <div class="card">${list.map((m) => `<div class="row" style="cursor:default">${av(m.id)}<div class="grow"><div class="t" style="font-size:14px">${esc(m.name)}${m.id === m0.id ? ' (tu)' : ''}</div><div class="s">${m.is_admin ? 'Ha creato la famiglia' : ago(m.last_seen)}</div></div>${m.is_admin ? '<span class="pill" style="background:#F2F4F7">Admin</span>' : ''}</div>`).join('')}</div>
    <div class="card">
      <button class="row" data-a="new" data-k="profilo">${av(m0.id)}<div class="grow"><div class="t" style="font-size:14px">Il tuo nome e colore</div><div class="s">${esc(m0.name || '')}</div></div></button>
      ${m0.is_admin ? `<button class="row" data-a="new" data-k="password">${icBox('lock', '#101828')}<div class="grow"><div class="t" style="font-size:14px">Cambia password o link</div><div class="s">Chi ha la vecchia password dovrà rientrare</div></div></button>` : ''}
      <button class="row" data-a="new" data-k="install">${icBox('phone', '#475467')}<div class="grow"><div class="t" style="font-size:14px">Metti l'app sulla Home</div><div class="s">Come averla come un'app sull'iPhone</div></div></button>
      <button class="row" data-a="new" data-k="logout">${icBox('back', '#B42318')}<div class="grow"><div class="t" style="font-size:14px;color:var(--red)">Esci da questo telefono</div><div class="s">Potrai rientrare con link e password</div></div></button>
    </div>
  </div>`;
}
const joinLink = () => `${location.origin}${location.pathname}?f=${encodeURIComponent(S.family.slug)}`;


// ---------- campi data e ora ----------
const dateText = (v) => { if (!v) return ''; const d = parseISO(v); return `${cap(GIORNI[d.getDay()])} ${d.getDate()} ${MESI[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`; };
const dateTag = (v) => { const t = today(); return v === t ? 'Oggi' : v === addDays(t, 1) ? 'Domani' : ''; };
function dateField(id, name, label, value, opt = {}) {
  const t = today(); const days = [...Array(7)].map((_, i) => addDays(t, i));
  const chip = (d, l) => `<button type="button" class="dchip ${d === value ? 'on' : ''}" data-a="setdate" data-for="${id}" data-d="${d}">${l}</button>`;
  return `<div class="field"><label for="${id}">${label}</label>
    <label class="dt">${svg('app', '#101828', 2).replace('<svg', '<svg class="dti"')}<span class="dtv ${value ? '' : 'ph'}" data-for="${id}">${value ? esc(dateText(value)) : 'Nessuna data'}</span><span class="dtag" data-for="${id}">${esc(dateTag(value))}</span>
    <input class="dtin" type="date" id="${id}" name="${name}" value="${esc(value || '')}" ${opt.required ? 'required' : ''}></label>
    ${opt.noChips ? '' : `<div class="dchips">${opt.optional ? chip('', 'Nessuna') : ''}${days.map((d, i) => { const dd = parseISO(d); return chip(d, i === 0 ? 'Oggi' : i === 1 ? 'Domani' : `${GG[dd.getDay()].charAt(0) + GG[dd.getDay()].slice(1).toLowerCase()} ${dd.getDate()}`); }).join('')}</div>`}</div>`;
}
function timeField(id, name, label, value, opt = {}) {
  return `<div class="field"><label for="${id}">${label}</label>
    <label class="dt">${svg('orari', '#101828', 2).replace('<svg', '<svg class="dti"')}<span class="dtv big ${value ? '' : 'ph'}" data-for="${id}">${value ? esc(value) : 'Scegli'}</span>
    <input class="dtin" type="time" id="${id}" name="${name}" value="${esc(value || '')}" ${opt.required ? 'required' : ''}></label></div>`;
}
function syncDT(input) {
  const v = input.value; const id = input.id; const isDate = input.type === 'date';
  const sp = document.querySelector(`.dtv[data-for="${id}"]`); if (sp) { sp.textContent = v ? (isDate ? dateText(v) : v) : (isDate ? 'Nessuna data' : 'Scegli'); sp.classList.toggle('ph', !v); }
  const tg = document.querySelector(`.dtag[data-for="${id}"]`); if (tg) tg.textContent = isDate ? dateTag(v) : '';
  document.querySelectorAll(`.dchip[data-for="${id}"]`).forEach((c) => c.classList.toggle('on', c.dataset.d === v));
}

// ---------- ore di lavoro ----------
const fmtH = (h) => { const n = Math.round(h * 4) / 4; return (Number.isInteger(n) ? String(n) : String(n).replace('.', ',')) + ' h'; };
const toHM = (x) => { const m = ((Math.round(x * 60) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const shiftHours = (d) => { if (d.rest) return 0; if (d.hours != null && d.hours !== '') return Number(d.hours); if (!d.start || !d.end) return 0; let h = hm(d.end) - hm(d.start); if (h <= 0) h += 24; return Math.round(h * 4) / 4; };
const shiftText = (d) => d.rest ? 'Riposo' : `${d.start}–${d.end}`;
function syncHours(from) {
  const s = document.getElementById('f-s'), e = document.getElementById('f-e'), h = document.getElementById('f-h'); if (!s || !e || !h) return;
  if (from === 'end') { if (s.value && e.value) { let x = hm(e.value) - hm(s.value); if (x <= 0) x += 24; h.value = Math.round(x * 4) / 4; } }
  else if (s.value) { e.value = toHM(hm(s.value) + Number(h.value || 0)); syncDT(e); }
  const lab = document.getElementById('f-hv'); if (lab) lab.textContent = fmtH(Number(h.value || 0));
  document.querySelectorAll('.hchip').forEach((c) => c.classList.toggle('on', Number(c.dataset.h) === Number(h.value)));
}

// ---------- fogli (aggiungi / modifica) ----------
function openSheet(s) { S.sheet = s; renderSheet(); }
function closeSheet() { S.sheet = null; document.querySelector('.sheet-bg')?.remove(); }
const opt = (v, l, sel) => `<option value="${esc(v)}" ${String(v) === String(sel) ? 'selected' : ''}>${esc(l)}</option>`;
const memberOpts = (sel, withNone) => (withNone ? opt('', withNone, sel) : '') + memberList().map((m) => opt(m.id, m.name, sel)).join('');
function sheetHTML() {
  const s = S.sheet; const it = s.id ? S.items.find((i) => i.id === s.id) : null; const d = it?.data || {};
  const myId = S.myId;
  const del = it ? `<button type="button" class="btn danger big" data-a="delete" data-id="${it.id}">Elimina</button>` : '';
  const head = (t) => `<div class="grab"></div><div class="shead"><h3>${t}</h3><button type="button" class="xbtn" data-a="close" aria-label="Chiudi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
  const f = (id, label, input) => `<div class="field"><label for="${id}">${label}</label>${input}</div>`;
  switch (s.kind) {
    case 'changelog': return `${head(`Versione ${APP_N}`)}<div class="clog">${CHANGES.map((c) => `<div><div class="clh"><b>v${c.n}</b><span>${esc(fmtDay(c.d))}</span></div><ul>${c.t.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    case 'pick': {
      const p = (k, ic, bg, l, fg) => `<button type="button" class="tile" data-a="new" data-k="${k}">${icBox(ic, bg, fg)}<div class="t" style="font-size:14px">${l}</div></button>`;
      return `${head('Cosa vuoi aggiungere?')}<div class="pick">${p('turno', 'orari', 'var(--orari)', 'Orario di lavoro')}${p('appuntamento', 'app', 'var(--app)', 'Appuntamento')}${p('memo', 'memo', 'var(--memo)', 'Memo', '#101828')}${p('spesa', 'spesa', 'var(--spesa)', 'Cosa da comprare')}${p('bolletta', 'eco', 'var(--eco)', 'Spesa fissa')}${p('movimento', 'salva', 'var(--salva)', 'Salvadanaio')}${p('scadenza', 'alarm', '#0E7490', 'Scadenza')}${p('compleanno', 'gift', '#C026D3', 'Compleanno')}</div>`;
    }
    case 'turno': return `${head(it ? 'Modifica orario' : 'Nuovo orario di lavoro')}
      ${f('f-who', 'Chi', `<select class="input" id="f-who" name="who">${memberOpts(d.who || myId)}</select>`)}
      ${dateField('f-date', 'date', 'Giorno', d.date || S.selDay, { required: true })}
      <input type="hidden" id="f-type" name="type" value="${d.rest ? 'rest' : 'work'}">
      <div class="seg"><button type="button" class="${d.rest ? '' : 'on'}" data-a="tmode" data-m="work">${svg('orari', 'currentColor', 2.2)}Lavoro</button><button type="button" class="${d.rest ? 'on' : ''}" data-a="tmode" data-m="rest">${svg('moon', 'currentColor', 2.2)}Riposo</button></div>
      <div class="workonly" ${d.rest ? 'hidden' : ''}>
      <div class="field"><label>Ore di lavoro</label><input type="hidden" id="f-h" name="hours" value="${esc(String(it ? shiftHours(d) || 8 : 8))}">
        <div class="hstep"><button type="button" data-a="hstep" data-d="-0.5" aria-label="Meno mezz'ora">−</button><b id="f-hv">${fmtH(it ? shiftHours(d) || 8 : 8)}</b><button type="button" data-a="hstep" data-d="0.5" aria-label="Più mezz'ora">+</button></div>
        <div class="dchips">${[4, 5, 6, 7, 8, 9, 10, 12].map((h) => `<button type="button" class="dchip hchip ${h === (it ? shiftHours(d) || 8 : 8) ? 'on' : ''}" data-a="hset" data-h="${h}">${h} h</button>`).join('')}</div></div>
      <div class="two">${timeField('f-s', 'start', 'Dalle', d.start || '08:00')}${timeField('f-e', 'end', 'Alle (si calcola da sola)', d.end || '16:00')}</div>
      ${f('f-p', 'Dove (facoltativo)', `<input class="input" id="f-p" name="place" value="${esc(d.place || '')}" placeholder="Es. Ufficio, Smart working">`)}
      </div>
      ${it ? '' : f('f-rep', 'Ripeti', `<select class="input" id="f-rep" name="repeat">${opt('0', 'Solo questo giorno')}${opt('5', 'Anche i prossimi 4 giorni lavorativi')}${opt('7', 'Ogni giorno per una settimana')}</select>`)}
      <button class="btn big">Salva</button>${del}`;
    case 'appuntamento': return `${head(it ? 'Modifica appuntamento' : 'Nuovo appuntamento')}
      ${f('f-t', 'Cosa', `<input class="input" id="f-t" name="title" value="${esc(d.title || '')}" placeholder="Es. Dentista" required>`)}
      ${dateField('f-date', 'date', 'Giorno', d.date || S.selDay, { required: true })}
      ${timeField('f-time', 'time', 'Ora (facoltativa)', d.time || '')}
      ${f('f-w', 'Per chi', `<select class="input" id="f-w" name="who">${opt('Tutti', 'Tutti', d.who)}${memberOpts(d.who || myId)}</select>`)}
      ${f('f-wh', 'Dove (facoltativo)', `<input class="input" id="f-wh" name="where" value="${esc(d.where || '')}">`)}
      <button class="btn big">Salva</button>${del}`;
    case 'memo': return `${head(it ? 'Modifica memo' : 'Nuovo memo')}
      ${f('f-tx', 'Cosa ricordare', `<textarea class="input" id="f-tx" name="text" required>${esc(d.text || '')}</textarea>`)}
      ${f('f-for', 'Per', `<select class="input" id="f-for" name="for">${memberOpts(d.for || '', 'Tutti')}</select>`)}
      ${dateField('f-due', 'due', 'Entro (facoltativo)', d.due || '', { optional: true })}
      <label style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600"><input type="checkbox" name="pinned" ${d.pinned ? 'checked' : ''} style="width:22px;height:22px"> Fissa in alto</label>
      <button class="btn big">Salva</button>${del}`;
    case 'spesa': return `${head(it ? 'Modifica' : 'Aggiungi alla spesa')}
      ${f('f-n', 'Cosa', `<input class="input" id="f-n" name="name" value="${esc(d.name || '')}" required>`)}
      ${f('f-no', 'Nota (facoltativa)', `<input class="input" id="f-no" name="note" value="${esc(d.note || '')}" placeholder="Es. 2 litri, marca, reparto">`)}
      <button class="btn big">Salva</button>${del}`;
    case 'bolletta': return `${head(it ? 'Spesa fissa' : 'Nuova spesa fissa')}
      ${it && !d.paid ? `<button type="button" class="btn big" style="background:var(--spesa)" data-a="pay" data-id="${it.id}">${svg('check', '#fff', 2.8).replace('<svg', '<svg style="width:18px;height:18px"')}Segna come pagata</button>` : ''}
      ${it && d.paid ? `<button type="button" class="btn ghost big" data-a="unpay" data-id="${it.id}">Pagata il ${fmtShort(d.paid_on)} · annulla</button>` : ''}
      ${f('f-n', 'Nome', `<input class="input" id="f-n" name="name" value="${esc(d.name || '')}" placeholder="Es. Bolletta luce, Rata auto, Mutuo" required>`)}
      ${f('f-c', 'Tipo', `<select class="input" id="f-c" name="cat">${Object.entries(BILL_CAT).map(([k, v]) => opt(k, v.label, d.cat || 'altro')).join('')}</select>`)}
      ${f('f-a', 'Importo (€)', `<input class="input" id="f-a" name="amount" inputmode="decimal" value="${esc(d.amount != null && d.amount !== '' ? String(d.amount).replace('.', ',') : '')}" placeholder="0,00" required>`)}
      ${dateField('f-d', 'due', 'Scadenza', d.due || today(), { required: true })}
      <div class="two">${f('f-fr', 'Si ripete', `<select class="input" id="f-fr" name="freq">${Object.entries(FREQ).map(([k, v]) => opt(k, v, d.freq ?? 1)).join('')}</select>`)}${f('f-py', 'Chi paga', `<select class="input" id="f-py" name="payer">${memberOpts(d.payer || '', '—')}</select>`)}</div>
      <button class="btn big">Salva</button>${del}`;
    case 'obiettivo': return `${head(it ? 'Modifica obiettivo' : 'Nuovo obiettivo')}
      ${f('f-n', 'Nome', `<input class="input" id="f-n" name="name" value="${esc(d.name || '')}" placeholder="Es. Vacanze estate" required>`)}
      ${f('f-tg', 'Traguardo in € (facoltativo)', `<input class="input" id="f-tg" name="target" inputmode="decimal" value="${esc(d.target ?? '')}">`)}
      <div class="field"><span style="font-size:13px;font-weight:700;color:var(--ink2)">Colore</span><div style="display:flex;gap:10px">${GOAL_COLORS.map((c, k) => `<label style="cursor:pointer"><input type="radio" name="color" value="${c}" ${(d.color || GOAL_COLORS[items('obiettivo').length % 6]) === c ? 'checked' : ''} class="sr"><span class="cdot" style="display:block;width:36px;height:36px;border-radius:50%;background:${c}"></span></label>`).join('')}</div></div>
      ${it ? `<button type="button" class="btn ghost big" data-a="new" data-k="movimento" data-goal="${it.id}" data-sign="1">+ Metti soldi qui</button>` : ''}
      <button class="btn big">Salva</button>${del}`;
    case 'movimento': { const sign = s.sign ?? (num(d.amount) < 0 ? -1 : 1); return `${head(it ? 'Movimento' : sign > 0 ? 'Metti da parte' : 'Preleva')}
      <input type="hidden" name="sign" value="${sign}">
      ${f('f-a', 'Quanto (€)', `<input class="input" id="f-a" name="amount" inputmode="decimal" value="${it ? esc(String(Math.abs(num(d.amount))).replace('.', ',')) : ''}" required>`)}
      ${f('f-g', 'Obiettivo', `<select class="input" id="f-g" name="goal">${opt('', 'Generale', d.goal ?? s.goal)}${items('obiettivo').map((g) => opt(g.id, g.data.name, d.goal ?? s.goal)).join('')}</select>`)}
      ${f('f-no', 'Nota (facoltativa)', `<input class="input" id="f-no" name="note" value="${esc(d.note || '')}">`)}
      <button class="btn big">Salva</button>${del}`; }
    case 'install': return `${head("Mettila sulla Home dell'iPhone")}
      <div style="display:flex;flex-direction:column;gap:12px;font-size:15px;line-height:1.5">
      <div><b>1.</b> Apri il link della famiglia con <b>Safari</b> ed entra.</div>
      <div><b>2.</b> Tocca il tasto <b>Condividi</b> di Safari (il quadrato con la freccia in su).</div>
      <div><b>3.</b> Scegli <b>Aggiungi alla schermata Home</b>, poi <b>Aggiungi</b>.</div>
      <div>Da quel momento Memo Family si apre dall'icona sulla Home.</div></div>
      <button type="button" class="btn big" data-a="close">Ho capito</button>`;
    case 'confirm': return `${head('Eliminare?')}<p style="margin:0;font-size:15px;color:var(--muted)">Lo vedranno sparire tutti i membri della famiglia.</p><button type="button" class="btn big" style="background:var(--red)" data-a="really-delete" data-id="${esc(s.id)}">Sì, elimina</button><button type="button" class="btn ghost big" data-a="close">Annulla</button>`;
    case 'password': return `${head('Cambia password')}
      <div class="note">Tutti gli altri dovranno rientrare con la nuova password. Se cambi anche il link, quello vecchio smette di funzionare.</div>
      ${f('f-pw', 'Nuova password', `<input class="input" id="f-pw" name="password" type="password" minlength="4" autocomplete="new-password" required>`)}
      <label style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600"><input type="checkbox" name="newlink" style="width:22px;height:22px"> Crea anche un link nuovo</label>
      <button class="btn big">Cambia</button>`;
    case 'logout': return `${head('Uscire da questo telefono?')}<p style="margin:0;font-size:15px;color:var(--muted)">Potrai rientrare quando vuoi con il link e la password della famiglia.</p><button type="button" class="btn big" style="background:var(--red)" data-a="logout">Esci</button><button type="button" class="btn ghost big" data-a="close">Annulla</button>`;
    case 'paste': return `${head('Incolla il link')}
      ${f('f-l', 'Link di invito', `<input class="input" id="f-l" name="link" placeholder="https://…?f=…" required>`)}
      <button class="btn big">Continua</button>`;
    case 'compleanno': return `${head(it ? 'Compleanno' : 'Nuovo compleanno')}
      ${f('f-n', 'Di chi', `<input class="input" id="f-n" name="name" value="${esc(d.name || '')}" placeholder="Es. Nonna Anna" required>`)}
      ${dateField('f-bd', 'date', 'Data di nascita', d.date || '', { required: true, noChips: true })}
      <label style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600"><input type="checkbox" name="noYear" ${d.noYear ? 'checked' : ''} style="width:22px;height:22px"> Non so l'anno (non mostrare l'età)</label>
      ${f('f-no', 'Nota (facoltativa)', `<input class="input" id="f-no" name="note" value="${esc(d.note || '')}" placeholder="Es. idea regalo">`)}
      <button class="btn big">Salva</button>${del}`;
    case 'scadenza': return `${head(it ? 'Scadenza' : 'Nuova scadenza')}
      ${it && !d.done ? `<button type="button" class="btn big" style="background:var(--spesa)" data-a="scad-done" data-id="${it.id}">${svg('check', '#fff', 2.8).replace('<svg', '<svg style="width:18px;height:18px"')}${Number(d.repeat) ? 'Fatto, passa alla prossima' : 'Segna come fatta'}</button>` : ''}
      ${it && d.done ? `<button type="button" class="btn ghost big" data-a="scad-undo" data-id="${it.id}">Fatta · rimetti da fare</button>` : ''}
      ${f('f-t', 'Cosa', `<input class="input" id="f-t" name="title" value="${esc(d.title || '')}" placeholder="Es. Bollo auto, Revisione, Carta d'identità" required>`)}
      ${f('f-c', 'Tipo', `<select class="input" id="f-c" name="cat">${Object.entries(SCAD_CAT).map(([k, v]) => opt(k, v.label, d.cat || 'auto')).join('')}</select>`)}
      ${dateField('f-sd', 'date', 'Scade il', d.date || '', { required: true, noChips: true })}
      ${f('f-r', 'Avvisami', `<select class="input" id="f-r" name="remind">${[[3, '3 giorni prima'], [7, '1 settimana prima'], [14, '2 settimane prima'], [30, '1 mese prima'], [60, '2 mesi prima']].map(([v, l]) => opt(v, l, d.remind ?? 14)).join('')}</select>`)}${f('f-rp', 'Si ripete', `<select class="input" id="f-rp" name="repeat">${Object.entries(SCAD_REP).map(([k, v]) => opt(k, v, d.repeat ?? 12)).join('')}</select>`)}
      ${f('f-no', 'Nota (facoltativa)', `<input class="input" id="f-no" name="note" value="${esc(d.note || '')}" placeholder="Es. targa, numero documento">`)}
      <button class="btn big">Salva</button>${del}`;
    case 'famname': return `${head('Nome della famiglia')}
      ${f('f-fn', 'Nome', `<input class="input" id="f-fn" name="family" value="${esc(S.family?.name || '')}" required>`)}
      <button class="btn big">Salva</button>`;
    case 'profilo': { const m0 = me(); return `${head('Il tuo nome e colore')}
      ${f('f-nm', 'Nome', `<input class="input" id="f-nm" name="name" value="${esc(m0.name || '')}" required>`)}
      <div class="field"><span style="font-size:13px;font-weight:700;color:var(--ink2)">Colore</span><div style="display:flex;gap:10px;flex-wrap:wrap">${COLORS.map((c) => `<label style="cursor:pointer"><input type="radio" name="color" value="${c}" ${m0.color === c ? 'checked' : ''} class="sr"><span class="cdot" style="display:block;width:36px;height:36px;border-radius:50%;background:${c}"></span></label>`).join('')}</div></div>
      <button class="btn big">Salva</button>`; }
  }
  return '';
}
function renderSheet() {
  document.querySelector('.sheet-bg')?.remove();
  if (!S.sheet) return;
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<form class="sheet" data-form="sheet" role="dialog" aria-modal="true">${sheetHTML()}</form>`;
  bg.addEventListener('click', (e) => { if (e.target === bg) closeSheet(); });
  document.body.appendChild(bg);
  bindForms(bg);
  bg.querySelectorAll('.dtin').forEach((i) => { i.addEventListener('input', () => syncDT(i)); i.addEventListener('change', () => syncDT(i)); });
  const fs = bg.querySelector('#f-s'), fe = bg.querySelector('#f-e');
  if (fs && fe && bg.querySelector('#f-h')) { ['input', 'change'].forEach((ev) => { fs.addEventListener(ev, () => syncHours('start')); fe.addEventListener(ev, () => syncHours('end')); }); }
  const first = bg.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea');
  if (first && !S.sheet.id && !['pick', 'install'].includes(S.sheet.kind)) setTimeout(() => first.focus(), 250);
}

async function submitSheet(fd) {
  const s = S.sheet; const it = s.id ? S.items.find((i) => i.id === s.id) : null; const old = it?.data || {};
  const v = Object.fromEntries(fd.entries());
  const k = s.kind;
  if (k === 'turno') {
    const rest = v.type === 'rest';
    if (!rest && (!v.start || !v.end)) return toast('Scegli gli orari');
    const data = rest ? { who: v.who, date: v.date, rest: true } : { who: v.who, date: v.date, start: v.start, end: v.end, hours: Number(v.hours) || shiftHours({ start: v.start, end: v.end }), place: v.place.trim() };
    const what = (d) => rest ? `il riposo di ${mname(data.who)} ${relDay(d).toLowerCase()}` : `l'orario di ${mname(data.who)}: ${relDay(d).toLowerCase()} ${data.start}–${data.end} (${fmtH(data.hours)})`;
    if (it) return act(() => save('turno', data, `ha modificato ${what(data.date)}`, it.id));
    const rep = Number(v.repeat || 0);
    return act(async () => {
      const dates = [data.date];
      if (rep === 7) for (let i = 1; i < 7; i++) dates.push(addDays(data.date, i));
      if (rep === 5) { let d = data.date; while (dates.length < 5) { d = addDays(d, 1); const w = parseISO(d).getDay(); if (w !== 0 && w !== 6) dates.push(d); } }
      for (let i = 0; i < dates.length; i++) await save('turno', { ...data, date: dates[i] }, i === 0 ? `${rest ? 'ha segnato' : 'ha inserito'} ${what(data.date)}${dates.length > 1 ? ` (e altri ${dates.length - 1} giorni)` : ''}` : '');
    });
  }
  if (k === 'appuntamento') { const data = { title: v.title.trim(), date: v.date, time: v.time, who: v.who, where: v.where.trim() }; return act(() => save('appuntamento', data, `${it ? 'ha modificato' : 'ha aggiunto'} l'appuntamento «${data.title}» ${relDay(data.date).toLowerCase()}${data.time ? ' alle ' + data.time : ''}`, it?.id)); }
  if (k === 'memo') { const data = { ...old, text: v.text.trim(), for: v.for, due: v.due, pinned: !!v.pinned }; return act(() => save('memo', data, `${it ? 'ha modificato' : 'ha scritto'} un memo: «${data.text.slice(0, 80)}»`, it?.id)); }
  if (k === 'spesa') { const data = { ...old, name: v.name.trim(), note: v.note.trim(), done: !!old.done }; return act(() => save('spesa', data, it ? '' : `ha aggiunto ${data.name} alla spesa`, it?.id)); }
  if (k === 'bolletta') { const data = { ...old, name: v.name.trim(), cat: v.cat, amount: num(v.amount), due: v.due, freq: Number(v.freq), payer: v.payer, paid: !!old.paid }; return act(() => save('bolletta', data, `${it ? 'ha modificato' : 'ha aggiunto'} la spesa fissa «${data.name}» (${euro(data.amount)}, scade ${relDay(data.due).toLowerCase()})`, it?.id)); }
  if (k === 'obiettivo') { const data = { name: v.name.trim(), target: num(v.target), color: v.color }; return act(() => save('obiettivo', data, `${it ? 'ha modificato' : 'ha creato'} l'obiettivo «${data.name}»`, it?.id)); }
  if (k === 'movimento') { const amt = Math.abs(num(v.amount)) * Number(v.sign); if (!amt) return toast('Scrivi un importo'); const gn = items('obiettivo').find((g) => g.id === v.goal)?.data.name; const data = { amount: amt, goal: v.goal, note: v.note.trim(), date: old.date || today() }; return act(() => save('movimento', data, it ? `ha modificato un movimento del salvadanaio` : amt > 0 ? `ha messo da parte ${euro(amt)}${gn ? ' per «' + gn + '»' : ''}` : `ha prelevato ${euro(-amt)} dal salvadanaio${gn ? ' («' + gn + '»)' : ''}`, it?.id)); }
  if (k === 'compleanno') { if (!v.date) return toast('Scegli la data'); const data = { name: v.name.trim(), date: v.date, noYear: !!v.noYear, note: v.note.trim() }; const dd = parseISO(data.date); return act(() => save('compleanno', data, it ? `ha modificato il compleanno di ${data.name}` : `ha aggiunto il compleanno di ${data.name} (${dd.getDate()} ${MESI[dd.getMonth()]})`, it?.id)); }
  if (k === 'scadenza') { if (!v.date) return toast('Scegli la data'); const data = { ...old, title: v.title.trim(), cat: v.cat, date: v.date, remind: Number(v.remind), repeat: Number(v.repeat), note: v.note.trim(), done: !!old.done }; return act(() => save('scadenza', data, `${it ? 'ha modificato' : 'ha aggiunto'} la scadenza «${data.title}» (${dateText(data.date).toLowerCase()})`, it?.id)); }
  if (k === 'famname') return act(() => api('rename_family', { p_token: S.session.token, p_name: v.family }));
  if (k === 'profilo') return act(() => api('update_me', { p_token: S.session.token, p_name: v.name, p_color: v.color || me().color }));
  if (k === 'password') return act(async () => { await api('change_password', { p_token: S.session.token, p_password: v.password, p_new_link: !!v.newlink }); toast(v.newlink ? 'Password e link cambiati: manda il link nuovo' : 'Password cambiata'); });
  if (k === 'paste') { try { const u = new URL(v.link.trim()); const f = u.searchParams.get('f'); if (!f) throw 0; location.href = `${location.pathname}?f=${encodeURIComponent(f)}`; } catch { toast('Link non valido'); } }
}

function nextDue(due, months) { const d = parseISO(due); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + months); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return iso(d); }

// ---------- eventi ----------
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a; const id = b.dataset.id;
  const it = id ? S.items.find((i) => i.id === id) : null;
  if (b.tagName === 'A' || a !== 'x') e.preventDefault();
  switch (a) {
    case 'add': return openSheet({ kind: 'pick' });
    case 'verok': ls.set('memo_ver', APP_N); return render();
    case 'doupdate': { const u = new URL(location.href); u.searchParams.set('u', S.newV || Date.now()); location.replace(u.pathname + u.search + u.hash); return; }
    case 'new': return openSheet({ kind: b.dataset.k, sign: b.dataset.sign ? Number(b.dataset.sign) : undefined, goal: b.dataset.goal });
    case 'edit': return openSheet({ kind: it.kind, id });
    case 'close': return closeSheet();
    case 'tmode': { const r = b.dataset.m === 'rest'; document.getElementById('f-type').value = r ? 'rest' : 'work'; b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); const w = document.querySelector('.workonly'); if (w) w.hidden = r; return; }
    case 'hstep': { const h = document.getElementById('f-h'); h.value = Math.min(16, Math.max(0.5, Number(h.value || 0) + Number(b.dataset.d))); return syncHours('hours'); }
    case 'hset': { document.getElementById('f-h').value = b.dataset.h; return syncHours('hours'); }
    case 'setdate': { const inp = document.getElementById(b.dataset.for); if (inp) { inp.value = b.dataset.d; syncDT(inp); } return; }
    case 'day': S.selDay = b.dataset.d; return render();
    case 'week': S.selDay = addDays(S.selDay, Number(b.dataset.d)); return render();
    case 'feed': S.feedFilter = b.dataset.f; return render();
    case 'openday': S.openDays[b.dataset.d] = true; return render();
    case 'memof': S.memoFilter = b.dataset.f; return render();
    case 'toggle-spesa': { const d = { ...it.data, done: !it.data.done }; it.data = d; render(); return act(() => save('spesa', d, d.done ? `ha preso ${d.name}` : '', id)); }
    case 'clear-spesa': return act(async () => { const done = items('spesa').filter((i) => i.data.done); for (let i = 0; i < done.length; i++) await del(done[i].id, i === 0 ? `ha tolto ${done.length} cose già prese dalla spesa` : ''); });
    case 'toggle-memo': { const d = { ...it.data, done: !it.data.done }; return act(() => save('memo', d, d.done ? `ha fatto: «${d.text.slice(0, 80)}»` : `ha riaperto il memo «${d.text.slice(0, 60)}»`, id)); }
    case 'delete': return openSheet({ kind: 'confirm', id });
    case 'really-delete': { const k = KIND[it.kind]; const name = it.data.name || it.data.title || it.data.text || (it.kind === 'turno' ? `orario di ${mname(it.data.who)}` : 'un movimento'); return act(() => del(id, `ha eliminato ${k ? k.label.toLowerCase() + ' ' : ''}«${String(name).slice(0, 60)}»`)); }
    case 'pay': return act(async () => { const d = it.data; await save('bolletta', { ...d, paid: true, paid_on: today() }, `ha pagato «${d.name}» (${euro(d.amount)})`, id); if (Number(d.freq) > 0) await save('bolletta', { ...d, paid: false, paid_on: null, due: nextDue(d.due, Number(d.freq)) }, ''); });
    case 'scad-done': return act(async () => { const d = it.data; const r = Number(d.repeat); if (r > 0) await save('scadenza', { ...d, date: nextDue(d.date, r) }, `ha fatto «${d.title}»: la prossima è ${dateText(nextDue(d.date, r)).toLowerCase()}`, id); else await save('scadenza', { ...d, done: true, done_on: today() }, `ha fatto «${d.title}»`, id); });
    case 'scad-undo': return act(() => save('scadenza', { ...it.data, done: false, done_on: null }, '', id));
    case 'unpay': return act(() => save('bolletta', { ...it.data, paid: false, paid_on: null }, '', id));
    case 'install': return openSheet({ kind: 'install' });
    case 'copy': try { await navigator.clipboard.writeText(joinLink()); toast('Link copiato'); } catch { toast('Tieni premuto sul link per copiarlo'); } return;
    case 'share': { const text = `Unisciti a «${S.family.name}» su Memo Family: ${joinLink()}\nLa password te la dico a parte.`; if (navigator.share) { try { await navigator.share({ title: 'Memo Family', text }); } catch {} } else { try { await navigator.clipboard.writeText(text); toast('Invito copiato: incollalo in un messaggio'); } catch {} } return; }
    case 'logout': try { await api('leave_session', { p_token: S.session.token }); } catch {} saveSession(null); S.loaded = false; closeSheet(); history.replaceState(null, '', location.pathname); return render();
  }
});

function bindForms(root) {
  root.querySelectorAll('form[data-form]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = f.querySelector('button:not([type=button])'); if (btn) btn.disabled = true;
    const fd = new FormData(f); const kind = f.dataset.form;
    try {
      if (kind === 'sheet') await submitSheet(fd);
      else if (kind === 'spesa-quick') { const n = String(fd.get('name') || '').trim(); if (!n) return; await act(() => save('spesa', { name: n, note: '', done: false }, `ha aggiunto ${n} alla spesa`)); setTimeout(() => document.getElementById('sq')?.focus(), 50); }
      else if (kind === 'join' || kind === 'create') {
        S.formError = null;
        const r = kind === 'join'
          ? await api('join_family', { p_slug: new URLSearchParams(location.search).get('f'), p_password: fd.get('password'), p_member: fd.get('name') })
          : await api('create_family', { p_name: fd.get('family'), p_password: fd.get('password'), p_member: fd.get('name') });
        saveSession(r);
        history.replaceState(null, '', location.pathname + (kind === 'create' ? '#famiglia' : '#casa'));
        await refresh();
        if (kind === 'create') toast('Famiglia creata! Ora manda il link agli altri.');
      }
    } catch (err) { console.error(err); if (kind === 'join' || kind === 'create') { S.formError = err.message; render(); } else toast(err.message); }
    finally { if (btn && btn.isConnected) btn.disabled = false; }
  }));
}

// ---------- render ----------
function render() {
  const keepFocus = document.activeElement?.id;
  if (!S.session) { if (!document.querySelector('.access') || S.formError !== null || S.joinInfo) { const vals = {}; document.querySelectorAll('.access input').forEach((i) => (vals[i.id] = i.value)); $app.innerHTML = viewAccess(); Object.entries(vals).forEach(([id, v]) => { const el = document.getElementById(id); if (el && v) el.value = v; }); bindForms($app); if (keepFocus) document.getElementById(keepFocus)?.focus(); } return; }
  if (!S.loaded) { $app.innerHTML = `<div class="screen nonav"><div style="padding-top:30vh;display:flex;flex-direction:column;align-items:center;gap:16px">${logo()}<div class="empty">${S.error ? esc(S.error) + '<br><br><button class="btn" data-a="retry">Riprova</button>' : 'Caricamento…'}</div></div></div>`; return; }
  const r = route();
  const views = { compleanni: viewCompleanni, scadenze: viewScadenze, casa: viewCasa, settimana: viewSettimana, novita: viewNovita, spesa: viewSpesa, memo: viewMemo, economia: viewEconomia, salvadanaio: viewSalvadanaio, famiglia: viewFamiglia };
  const y = window.scrollY;
  $app.innerHTML = (views[r] || viewCasa)() + nav(r);
  bindForms($app);
  window.scrollTo(0, y);
  if (keepFocus === 'sq') document.getElementById('sq')?.focus();
}
window.addEventListener('hashchange', () => { S.novitaSeen = null; closeSheet(); render(); window.scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
setInterval(() => { if (S.session && !document.hidden && !S.sheet && document.activeElement?.tagName !== 'INPUT') refresh(); }, 20000);
document.addEventListener('click', (e) => { if (e.target.closest('[data-a=retry]')) { S.error = null; render(); refresh(); } });
(() => { const f = new URLSearchParams(location.search).get('f'); if (f && S.session && S.session.slug !== f) saveSession(null); else if (f && S.session) history.replaceState(null, '', location.pathname + location.hash); })();
['gesturestart', 'gesturechange'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
render();
refresh();

// ---------- aggiornamento automatico (evita la versione vecchia in cache su iPhone) ----------
const APP_V = (() => { try { return new URL(document.querySelector('script[src*="app.js"]').src).searchParams.get('v') || ''; } catch { return ''; } })();
(() => { const u = new URL(location.href); if (u.searchParams.has('u')) { u.searchParams.delete('u'); history.replaceState(null, '', u.pathname + u.search + u.hash); } })();
async function checkUpdate() {
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
    const { v } = await r.json();
    if (v && APP_V && v !== APP_V) { if (S.newV !== v) { S.newV = v; if (!S.sheet) render(); } }
    if (v && APP_V && v !== APP_V && !S.sheet) { try { if (sessionStorage.getItem('memo_upd') === v) return; sessionStorage.setItem('memo_upd', v); } catch {} const u = new URL(location.href); u.searchParams.set('u', v); location.replace(u.pathname + u.search + u.hash); }
  } catch {}
}
checkUpdate();
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
setInterval(checkUpdate, 5 * 60 * 1000);

})();
