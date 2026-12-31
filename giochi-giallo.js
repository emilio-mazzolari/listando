// ═════════════════════ GIALLO A VILLA ORTENSIA ═════════════════════
// Gioco investigativo originale: tabellone con 9 stanze, dado, ipotesi smentite con carte private,
// taccuino personale e accusa finale. Investigatori virtuali con tre livelli di bravura.
(function () {
function arStile(id, css) { if (document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s); }
arStile('gvcss', `
.gv-board { width: 100%; height: auto; display: block; border-radius: 20px; border: 3px solid #3b2a1a; background: #3b2a1a; touch-action: manipulation; }
.gv-room { cursor: default; }
.gv-room.ok { cursor: pointer; }
.gv-room.ok .bordo { stroke: #feb310; stroke-width: 5; animation: gvGlow 1s ease-in-out infinite alternate; }
@keyframes gvGlow { to { stroke-opacity: .35; } }
.gv-cell.ok { cursor: pointer; }
.gv-cell.ok circle.dot { fill: #feb310; animation: gvGlow .8s ease-in-out infinite alternate; }
.gv-pawn { transition: transform .45s cubic-bezier(.3,1.2,.5,1); }
.gv-dado { width: 64px; height: 64px; border-radius: 16px; background: #fff; border: 3px solid #16181d; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); padding: 7px; flex-shrink: 0; }
.gv-dado i { width: 11px; height: 11px; border-radius: 50%; background: #16181d; margin: auto; visibility: hidden; }
.gv-dado i.on { visibility: visible; }
.gv-dado.rolla { animation: gvRoll .6s cubic-bezier(.3,1.4,.5,1); }
@keyframes gvRoll { 0% { transform: rotate(-200deg) scale(.5); } 100% { transform: none; } }
.gv-mano { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: thin; }
.gv-carta { flex: 0 0 86px; border-radius: 14px; border: 2.5px solid var(--a-line); background: var(--a-card); overflow: hidden; text-align: center; font: inherit; color: var(--a-text); padding: 0; cursor: default; }
.gv-carta .ill { height: 74px; display: flex; align-items: center; justify-content: center; }
.gv-carta .ill svg { width: 100%; height: 100%; }
.gv-carta .t { font-size: 11px; font-weight: 900; padding: 4px 4px 6px; line-height: 1.15; min-height: 34px; display: flex; align-items: center; justify-content: center; }
.gv-carta.sel { border-color: var(--ac); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ac) 30%, transparent); }
.gv-carta.btn { cursor: pointer; }
.gv-carta.btn:active { transform: scale(.96); }
.gv-carta.nuova { animation: gvFlip .6s; }
@keyframes gvFlip { from { transform: perspective(500px) rotateY(90deg); } }
.gv-pick { display: grid; grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); gap: 8px; }
.gv-pick .gv-carta { flex: none; }
.gv-tac { width: 100%; border-collapse: collapse; font-size: 13px; }
.gv-tac td { padding: 5px 4px; border-top: 1.5px solid var(--a-line); }
.gv-tac td.n { font-weight: 800; }
.gv-tac td.n.x { text-decoration: line-through; color: var(--a-sub); }
.gv-tac button { width: 34px; height: 30px; border-radius: 9px; border: 2px solid var(--a-line); background: var(--a-card); color: var(--a-text); font: inherit; font-weight: 900; cursor: pointer; }
.gv-tac button.x { background: var(--a-soft); color: var(--a-sub); }
.gv-tac button.f { border-color: #feb310; color: #b7791f; }
.gv-tac button.s { border-color: var(--a-ok); color: var(--a-ok); }
.gv-tac small { color: var(--a-sub); font-weight: 700; }
.gv-log { max-height: 200px; overflow: auto; }
.gv-log div { padding: 7px 0; border-top: 1.5px solid var(--a-line); font-size: 13.5px; font-weight: 600; line-height: 1.35; }
.gv-log div:first-child { border-top: 0; }
.gv-log div.priv { color: var(--ac); font-weight: 800; }
.gv-gioc { display: flex; gap: 6px; overflow-x: auto; margin-bottom: 10px; }
.gv-gioc > div { flex-shrink: 0; display: flex; align-items: center; gap: 6px; padding: 6px 10px 6px 6px; border-radius: 13px; border: 2px solid var(--a-line); background: var(--a-card); font-size: 12.5px; font-weight: 800; }
.gv-gioc > div.tocca { border-color: var(--pc); }
.gv-gioc > div.fuori { opacity: .45; text-decoration: line-through; }
.gv-gioc i { width: 16px; height: 16px; border-radius: 50%; display: block; }
.gv-tabs { display: flex; gap: 6px; margin: 12px 0 10px; }
`);

// ── il mistero ──
const SOSP = [
    { id: 's0', nome: 'Ottavia Lanzi', ruolo: 'l’archeologa', r: { sesso: 'd', pelle: 'chiara', capelli: 'rossi', taglio: 'coda', occhi: 'verdi', espr: 'serio', cappello: 'paglia', nastro: '#a16207', sfondo: '#fde68a', maglia: '#a16207' } },
    { id: 's1', nome: 'Corrado Fenoglio', ruolo: 'il pilota', r: { sesso: 'u', pelle: 'media', capelli: 'neri', taglio: 'corti', occhi: 'scuri', espr: 'sorride', barba: 'baffi', acc: 'sciarpa', colAcc: '#e8483f', sfondo: '#bfdbfe', maglia: '#3b5b2e' } },
    { id: 's2', nome: 'Nina Sorrentino', ruolo: 'la fotografa', r: { sesso: 'd', pelle: 'ambra', capelli: 'neri', taglio: 'ricci', lunghi: 1, occhi: 'scuri', espr: 'sorpreso', occhiali: 1, sfondo: '#fbcfe8', maglia: '#16181d' } },
    { id: 's3', nome: 'Gualtiero Bassi', ruolo: 'il notaio', r: { sesso: 'u', pelle: 'chiara', capelli: 'bianchi', taglio: 'calvo', occhi: 'azzurri', espr: 'serio', occhiali: 1, acc: 'papillon', colAcc: '#6a5ae0', sfondo: '#e2e8f0', maglia: '#2b2b33' } },
    { id: 's4', nome: 'Marisa Crespi', ruolo: 'la pianista', r: { sesso: 'd', pelle: 'rosata', capelli: 'biondi', taglio: 'lunghi', occhi: 'azzurri', espr: 'sorride', acc: 'collana', sfondo: '#ddd6fe', maglia: '#7c2d5a' } },
    { id: 's5', nome: 'Elia Moro', ruolo: 'l’avventuriero', r: { sesso: 'u', pelle: 'scura', capelli: 'castani', taglio: 'ricci', occhi: 'scuri', espr: 'sorride', barba: 'barba', cappello: 'coppola', nastro: '#7c5a3a', sfondo: '#bbf7d0', maglia: '#c2410c' } }
];
const ARMI = [
    { id: 'a0', art: 'il', nome: 'Fermacarte di cristallo', svg: '<path d="M30 70 L50 30 L70 70Z" fill="#bae6fd" stroke="#0369a1" stroke-width="3" stroke-linejoin="round"/><path d="M50 30 L50 70 M40 50 L60 50" stroke="#0369a1" stroke-width="2" opacity=".5"/><ellipse cx="50" cy="72" rx="24" ry="5" fill="#0369a1" opacity=".25"/>' },
    { id: 'a1', art: 'il', nome: 'Tagliacarte d’argento', svg: '<path d="M26 74 L66 28 L72 32 L34 78Z" fill="#e2e8f0" stroke="#475569" stroke-width="3" stroke-linejoin="round"/><path d="M22 72 L34 84 L30 88 L18 76Z" fill="#a16207" stroke="#713f12" stroke-width="2.5"/>' },
    { id: 'a2', art: 'la', nome: 'Fiala di veleno', svg: '<rect x="42" y="22" width="16" height="10" rx="3" fill="#7c2d12"/><path d="M44 32 V44 L32 70 A8 8 0 0 0 40 80 H60 A8 8 0 0 0 68 70 L56 44 V32Z" fill="#bbf7d0" stroke="#15803d" stroke-width="3" stroke-linejoin="round"/><path d="M36 64 H64 L68 70 A8 8 0 0 1 60 78 H40 A8 8 0 0 1 32 70Z" fill="#22c55e"/><circle cx="46" cy="68" r="2.4" fill="#fff"/>' },
    { id: 'a3', art: 'la', nome: 'Statuetta di bronzo', svg: '<circle cx="50" cy="28" r="9" fill="#b45309"/><path d="M42 38 H58 L62 64 H38Z" fill="#c2410c"/><path d="M42 42 L30 52 M58 42 L70 34" stroke="#b45309" stroke-width="6" stroke-linecap="round"/><rect x="32" y="64" width="36" height="14" rx="3" fill="#78350f"/>' },
    { id: 'a4', art: 'il', nome: 'Bastone da passeggio', svg: '<path d="M58 84 L44 30" stroke="#78350f" stroke-width="7" stroke-linecap="round"/><path d="M44 30 C40 16 24 18 26 30" stroke="#78350f" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="44.5" cy="31" r="4.5" fill="#feb310"/><path d="M56 78 L60 86" stroke="#16181d" stroke-width="7" stroke-linecap="round"/>' },
    { id: 'a5', art: 'la', nome: 'Sciarpa di seta', svg: '<path d="M22 36 C40 24 60 48 78 34 L80 46 C62 60 42 36 24 48Z" fill="#f43f5e"/><path d="M60 44 L56 80 L66 80 L70 44Z" fill="#e11d48"/><path d="M56 80 l-2 6 M60 80 v6 M64 80 l2 6" stroke="#e11d48" stroke-width="2"/>' }
];
const STANZE = [
    { id: 'r0', nome: 'Osservatorio', c: 0, r: 0, col: '#1e3a5f', svg: '<path d="M20 70 A30 30 0 0 1 80 70Z" fill="#cbd5e1"/><path d="M50 40 L74 22" stroke="#feb310" stroke-width="8" stroke-linecap="round"/><rect x="18" y="70" width="64" height="10" fill="#94a3b8"/><circle cx="24" cy="24" r="2" fill="#fff"/><circle cx="36" cy="14" r="1.6" fill="#fff"/><circle cx="84" cy="44" r="1.8" fill="#fff"/>' },
    { id: 'r1', nome: 'Galleria dei quadri', c: 3, r: 0, col: '#7c2d5a', svg: '<rect x="22" y="22" width="56" height="44" rx="3" fill="#feb310"/><rect x="28" y="28" width="44" height="32" fill="#bae6fd"/><path d="M28 60 L42 44 L52 54 L60 46 L72 60Z" fill="#0fba8d"/><circle cx="62" cy="36" r="4" fill="#fff"/><rect x="30" y="72" width="40" height="6" rx="3" fill="#fbcfe8"/>' },
    { id: 'r2', nome: 'Torre dell’orologio', c: 6, r: 0, col: '#5b4636', svg: '<rect x="34" y="34" width="32" height="48" fill="#d6c7b2"/><path d="M30 36 L50 14 L70 36Z" fill="#9a3412"/><circle cx="50" cy="52" r="11" fill="#fff" stroke="#16181d" stroke-width="2.5"/><path d="M50 52 V45 M50 52 L56 55" stroke="#16181d" stroke-width="2.5" stroke-linecap="round"/><rect x="44" y="68" width="12" height="14" fill="#5b4636"/>' },
    { id: 'r3', nome: 'Archivio', c: 0, r: 3, col: '#3f4a3a', svg: '<rect x="20" y="20" width="60" height="62" rx="3" fill="#a16207"/>' + [0, 1, 2].map(i => `<rect x="24" y="${26 + i * 19}" width="52" height="3" fill="#713f12"/>` + [0, 1, 2, 3, 4, 5].map(k => `<rect x="${26 + k * 8}" y="${12 + i * 19 + 2}" width="6" height="12" fill="${['#f43f5e', '#3384d4', '#feb310', '#0fba8d', '#e2e8f0', '#6a5ae0'][(k + i) % 6]}"/>`).join('')).join('') },
    { id: 'r4', nome: 'Cortile', c: 3, r: 3, col: '#2f5d3a', svg: '<ellipse cx="50" cy="70" rx="30" ry="8" fill="#93c5fd"/><rect x="46" y="40" width="8" height="30" fill="#cbd5e1"/><path d="M38 40 Q50 24 62 40Z" fill="#93c5fd"/><path d="M50 26 C46 34 42 36 38 40 M50 26 C54 34 58 36 62 40" stroke="#bfdbfe" stroke-width="2" fill="none"/><circle cx="22" cy="44" r="12" fill="#22c55e"/><circle cx="80" cy="46" r="10" fill="#16a34a"/>' },
    { id: 'r5', nome: 'Sala della musica', c: 6, r: 3, col: '#4c1d95', svg: '<path d="M22 44 H70 C80 44 82 60 72 62 H22Z" fill="#16181d"/>' + [0, 1, 2, 3, 4, 5, 6].map(k => `<rect x="${25 + k * 6.5}" y="62" width="5.5" height="10" fill="#fff"/>`).join('') + '<rect x="26" y="72" width="4" height="12" fill="#16181d"/><rect x="66" y="66" width="4" height="18" fill="#16181d"/><path d="M60 30 V16 L72 13 V26" stroke="#feb310" stroke-width="3" fill="none"/><circle cx="57" cy="30" r="4" fill="#feb310"/><circle cx="69" cy="27" r="4" fill="#feb310"/>' },
    { id: 'r6', nome: 'Cantina', c: 0, r: 6, col: '#4a2a16', svg: '<ellipse cx="36" cy="58" rx="16" ry="20" fill="#92400e"/><path d="M22 50 H50 M22 66 H50" stroke="#451a03" stroke-width="3"/><ellipse cx="68" cy="62" rx="13" ry="16" fill="#a16207"/><path d="M56 56 H80 M56 68 H80" stroke="#451a03" stroke-width="3"/><rect x="62" y="20" width="6" height="18" rx="2" fill="#14532d"/><rect x="63.5" y="14" width="3" height="7" fill="#14532d"/>' },
    { id: 'r7', nome: 'Cappella', c: 3, r: 6, col: '#334155', svg: '<path d="M30 82 V40 A20 20 0 0 1 70 40 V82Z" fill="#e2e8f0"/><path d="M36 82 V42 A14 14 0 0 1 64 42 V82Z" fill="#93c5fd"/><path d="M50 30 V82 M36 56 H64" stroke="#e2e8f0" stroke-width="3"/><circle cx="50" cy="44" r="5" fill="#f43f5e"/><path d="M48 12 h4 v8 h5 v4 h-5 v6 h-4 v-6 h-5 v-4 h5z" fill="#feb310"/>' },
    { id: 'r8', nome: 'Darsena', c: 6, r: 6, col: '#0c4a6e', svg: '<path d="M10 66 Q22 60 34 66 T58 66 T82 66 T100 66 V90 H10Z" fill="#38bdf8"/><path d="M26 58 H74 L66 70 H34Z" fill="#a16207"/><path d="M50 58 V22 L70 52 H50" fill="#fff" stroke="#e2e8f0" stroke-width="1"/><path d="M50 22 V58" stroke="#713f12" stroke-width="3"/>' }
];
const INV = [
    { nome: 'Commissaria Velli', col: '#f43f5e' }, { nome: 'Detective Ricci', col: '#3384d4' }, { nome: 'Agente Bruni', col: '#feb310' },
    { nome: 'Dottor Ferraro', col: '#0fba8d' }, { nome: 'Signora Galli', col: '#a855f7' }, { nome: 'Cronista Neri', col: '#f7931e' }
];
const CARTE = {}; SOSP.forEach(x => CARTE[x.id] = Object.assign({ tipo: 's' }, x)); ARMI.forEach(x => CARTE[x.id] = Object.assign({ tipo: 'a' }, x)); STANZE.forEach(x => CARTE[x.id] = Object.assign({ tipo: 'r' }, x));
const NOME = id => CARTE[id] ? CARTE[id].nome : '?';
const PREP = { r0: 'nell’', r1: 'nella ', r2: 'nella ', r3: 'nell’', r4: 'nel ', r5: 'nella ', r6: 'nella ', r7: 'nella ', r8: 'nella ' };
const CON = id => (CARTE[id].art === 'la' ? 'la ' : 'il ') + NOME(id).toLowerCase();
const IN = id => (PREP[id] || 'in ') + NOME(id);
const sigla = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');

// ── tabellone: griglia 7×7, stanze agli incroci 0/3/6, corridoi in mezzo ──
const ROOM_AT = {}; STANZE.forEach(s => ROOM_AT[s.c + ',' + s.r] = s.id);
const NODI = {};
for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    const k = c + ',' + r;
    if (ROOM_AT[k]) NODI[ROOM_AT[k]] = { c, r, room: true };
    else if ((r % 3 === 0) || (c % 3 === 0)) NODI['c' + c + '_' + r] = { c, r, room: false };
}
const nodoA = (c, r) => ROOM_AT[c + ',' + r] || (NODI['c' + c + '_' + r] ? 'c' + c + '_' + r : null);
function vicini(id) { const n = NODI[id]; return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, dr]) => nodoA(n.c + dc, n.r + dr)).filter(Boolean); }
function distanze(da) { // le stanze fermano il movimento: si entra ma non si attraversa
    const d = { [da]: 0 }, q = [da];
    while (q.length) { const x = q.shift(); if (x !== da && NODI[x].room) continue; for (const y of vicini(x)) if (d[y] == null) { d[y] = d[x] + 1; q.push(y); } }
    return d;
}
function raggiungibili(da, passi) {
    const d = distanze(da), out = [];
    Object.entries(d).forEach(([id, k]) => { if (id === da || !k) return; if (NODI[id].room ? k <= passi : k === passi) out.push(id); });
    if (!out.length) Object.entries(d).forEach(([id, k]) => { if (id !== da && k && k <= passi && !NODI[id].room) out.push(id); });
    return out;
}
const PARTENZE = ['c2_3', 'c4_3', 'c3_2', 'c3_4', 'c1_3', 'c5_3'];
const W = [100, 30, 30, 100, 30, 30, 100];
const X0 = W.reduce((a, w, i) => (a.push(i ? a[i - 1] + W[i - 1] : 0), a), []);
const centro = (c, r) => [X0[c] + W[c] / 2, X0[r] + W[r] / 2];

function cartaHtml(id, cls, extra) {
    const c = CARTE[id]; if (!c) return '';
    const ill = c.tipo === 's' ? window.CHI_RITRATTO(Object.assign({ nome: c.nome }, c.r)) : `<svg viewBox="0 0 100 100" style="background:${c.tipo === 'r' ? c.col : '#f6f1e7'}">${c.svg}</svg>`;
    return `<div class="gv-carta ${cls || ''}" ${extra || ''}><div class="ill" style="background:${c.tipo === 's' ? c.r.sfondo : c.tipo === 'r' ? c.col : '#f6f1e7'}">${ill}</div><div class="t">${esc(c.nome)}</div></div>`;
}
const GV = { tab: 'tavolo', sS: null, sA: null, accusa: null, ultDado: 0, ultMostra: '' };

function taccuino(g) { try { return JSON.parse(localStorage.getItem('gv_tac_' + g.seed) || '{}'); } catch (e) { return {}; } }
function salvaTac(g, t) { localStorage.setItem('gv_tac_' + g.seed, JSON.stringify(t)); }

// ── turni ──
function chiTocca(g) { return g.ordine[g.k % g.ordine.length]; }
function prossimoTurno(s, g) {
    for (let i = 0; i < g.ordine.length; i++) { g.k++; if (!g.fuori[chiTocca(g)]) break; }
    g.fase = 'tira'; g.dado = 0; g.ip = null; g.attesa = null; g.botAt = Date.now() + 1300; g.turnoDa = Date.now();
}
function log(g, testo, priv) { g.log.push({ t: Date.now(), testo, priv: priv || null }); if (g.log.length > 80) g.log.shift(); }
function avviaRisposte(s, g, ctx) {
    const ip = g.ip, idx = g.ordine.indexOf(ip.da);
    for (let i = 1; i < g.ordine.length; i++) {
        const id = g.ordine[(idx + i) % g.ordine.length];
        const ha = g.mani[id].filter(c => c === ip.s || c === ip.a || c === ip.r);
        if (!ha.length) { ip.passano.push(id); continue; }
        const pl = ctx.giocatore(id);
        if (ha.length === 1 || (pl && pl.bot) || ctx.offline(id) > 2000) {
            const giaVista = (g.visteDa[ip.da] || []).filter(c => ha.includes(c));
            mostra(s, g, id, giaVista.length ? giaVista[0] : arScegli(ha), ctx);
        } else { g.fase = 'mostra'; g.attesa = { da: id, carte: ha, fino: Date.now() + 40000 }; }
        return;
    }
    // nessuno ha potuto smentire
    ip.nessuno = true;
    log(g, `Nessuno ha potuto smentire l’ipotesi di ${esc(ctx.nome(ip.da))}.`);
    (g.bk[ip.da] ? [ip.s, ip.a, ip.r] : []).forEach(c => { if (!g.mani[ip.da].includes(c)) g.bk[ip.da].sol[CARTE[c].tipo] = c; });
    Object.keys(g.bk).forEach(b => { if (b !== ip.da && g.bk[b].bravura === 'difficile') ip.passano.forEach(p => { g.bk[b].nonHa[p] = (g.bk[b].nonHa[p] || []).concat([ip.s, ip.a, ip.r]); }); });
    g.fase = 'dopo';
}
function mostra(s, g, chi, carta, ctx) {
    const ip = g.ip; ip.mostrataDa = chi; ip.carta = carta;
    g.visteDa[ip.da] = (g.visteDa[ip.da] || []).concat(carta);
    if (g.bk[ip.da]) g.bk[ip.da].noti.push(carta);
    log(g, `${esc(ctx.nome(chi))} ha mostrato una carta a ${esc(ctx.nome(ip.da))}.`);
    log(g, `${esc(ctx.nome(chi))} ti ha mostrato: <b>${esc(NOME(carta))}</b>`, ip.da);
    log(g, `Hai mostrato <b>${esc(NOME(carta))}</b> a ${esc(ctx.nome(ip.da))}.`, chi);
    g.attesa = null; g.fase = 'dopo';
}
function candidatiBot(g, b) {
    const k = g.bk[b], noti = new Set(k.noti.concat(g.mani[b]));
    const per = t => k.sol[t] ? [k.sol[t]] : Object.keys(CARTE).filter(c => CARTE[c].tipo === t && !noti.has(c));
    return { s: per('s'), a: per('a'), r: per('r') };
}
function botTurno(s, g, b, ctx) {
    const k = g.bk[b], cand = candidatiBot(g, b);
    const certo = cand.s.length === 1 && cand.a.length === 1 && cand.r.length === 1;
    if (g.fase === 'tira') {
        const azzardo = k.bravura === 'facile' && cand.s.length * cand.a.length * cand.r.length <= 3 && Math.random() < .3;
        if (certo || azzardo) return accusa(s, g, b, arScegli(cand.s), arScegli(cand.a), arScegli(cand.r), ctx);
        g.dado = 1 + Math.floor(Math.random() * 6); g.fase = 'muovi'; g.botAt = Date.now() + 1100; arSuonaRemoto(g, 'dado');
        return true;
    }
    if (g.fase === 'muovi') {
        const opz = raggiungibili(g.pos[b], g.dado);
        const target = new Set(cand.r.filter(r => r !== g.ultimaStanza[b]));
        let scelta = opz.find(x => target.has(x));
        if (!scelta) {
            // avvicinati alla stanza ancora sospetta più vicina
            let best = null, bd = 1e9;
            opz.forEach(x => { const d = distanze(x); [...target].forEach(t => { if (d[t] != null && d[t] < bd) { bd = d[t]; best = x; } }); });
            scelta = best || arScegli(opz);
        }
        return muovi(s, g, b, scelta, ctx);
    }
    if (g.fase === 'ipotesi') {
        const scegli = (lista, t) => {
            if (k.bravura === 'facile' && Math.random() < .35) return arScegli(Object.keys(CARTE).filter(c => CARTE[c].tipo === t));
            return arScegli(lista);
        };
        return ipotesi(s, g, b, scegli(cand.s, 's'), scegli(cand.a, 'a'), ctx);
    }
    if (g.fase === 'dopo') {
        const c2 = candidatiBot(g, b);
        if (c2.s.length === 1 && c2.a.length === 1 && c2.r.length === 1) return accusa(s, g, b, c2.s[0], c2.a[0], c2.r[0], ctx);
        prossimoTurno(s, g); return true;
    }
    return false;
}
function arSuonaRemoto(g, t) { g.suono = { t, n: (g.suono ? g.suono.n : 0) + 1 }; }
function muovi(s, g, id, dove, ctx) {
    g.pos[id] = dove; g.mosse++;
    if (NODI[dove].room) { g.fase = 'ipotesi'; g.ultimaStanza[id] = dove; log(g, `${esc(ctx.nome(id))} entra ${esc(IN(dove))}.`); }
    else { prossimoTurno(s, g); }
    g.botAt = Date.now() + 1400;
    return true;
}
function ipotesi(s, g, id, sosp, arma, ctx) {
    const room = g.pos[id];
    g.ip = { da: id, s: sosp, a: arma, r: room, passano: [] };
    log(g, `${esc(ctx.nome(id))} ipotizza: <b>${esc(NOME(sosp))}</b> con <b>${esc(CON(arma))}</b> <b>${esc(IN(room))}</b>.`);
    avviaRisposte(s, g, ctx);
    g.botAt = Date.now() + 2200;
    return true;
}
function accusa(s, g, id, so, ar, ro, ctx) {
    const giusta = so === g.sol.s && ar === g.sol.a && ro === g.sol.r;
    log(g, `${esc(ctx.nome(id))} accusa: <b>${esc(NOME(so))}</b> con <b>${esc(CON(ar))}</b> <b>${esc(IN(ro))}</b>… ${giusta ? 'ed è la verità!' : 'ma sbaglia ed è fuori dal gioco.'}`);
    if (giusta) {
        s.fine = { vincitori: [id], punti: Object.fromEntries(g.ordine.map(x => [x, x === id ? 1 : 0])), testo: soluzioneTesto(g) };
        if (AR.locale) s.fine.titolo = id === AR.me ? 'Caso risolto!' : `${ctx.nome(id)} ha risolto il caso`;
        return true;
    }
    g.fuori[id] = true;
    const restano = g.ordine.filter(x => !g.fuori[x]);
    if (!restano.length) {
        s.fine = { vincitori: [], titolo: 'Il colpevole l’ha fatta franca', testo: soluzioneTesto(g) }; return true;
    }
    if (restano.length === 1 && g.ordine.length > 1) {
        s.fine = { vincitori: restano, punti: Object.fromEntries(g.ordine.map(x => [x, restano.includes(x) ? 1 : 0])), testo: 'Gli altri investigatori hanno sbagliato l’accusa. ' + soluzioneTesto(g) };
        return true;
    }
    if (chiTocca(g) === id) prossimoTurno(s, g);
    return true;
}
const soluzioneTesto = g => `È stato <b>${esc(NOME(g.sol.s))}</b> con <b>${esc(CON(g.sol.a))}</b> <b>${esc(IN(g.sol.r))}</b>.`;

function copertina(cls) {
    return `<svg class="cov ${cls || ''}" viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice"><rect width="320" height="140" fill="#1f1a2e"/>
        <circle cx="262" cy="34" r="20" fill="#fef3c7"/><circle cx="270" cy="28" r="18" fill="#1f1a2e"/>
        ${[[30, 20], [70, 40], [120, 14], [200, 26], [300, 60], [180, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".8"/>`).join('')}
        <path d="M70 140 V70 L120 40 L170 70 V140Z" fill="#3b2a4a"/><path d="M60 72 L120 34 L180 72" stroke="#5b4636" stroke-width="8" fill="none" stroke-linejoin="round"/>
        <rect x="150" y="56" width="70" height="84" fill="#2e2440"/><path d="M146 58 L185 30 L224 58" stroke="#5b4636" stroke-width="7" fill="none" stroke-linejoin="round"/>
        <rect x="160" y="40" width="10" height="22" fill="#2e2440"/>
        ${[[86, 82], [108, 82], [86, 108], [132, 82], [164, 74], [196, 74], [164, 102], [196, 102]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="14" height="18" rx="2" fill="${i === 5 ? '#feb310' : '#4a3c5e'}"/>`).join('')}
        <path d="M200 80 L208 92" stroke="#1f1a2e" stroke-width="2"/>
        <rect x="112" y="116" width="16" height="24" rx="2" fill="#feb310" opacity=".9"/>
        <g transform="translate(28 84)"><circle r="22" fill="none" stroke="#feb310" stroke-width="6"/><path d="M15 15 L34 34" stroke="#feb310" stroke-width="8" stroke-linecap="round"/><circle r="16" fill="#feb310" opacity=".15"/></g>
        <path d="M230 140 C240 120 252 112 270 110 C290 108 300 120 320 116 V140Z" fill="#2f5d3a"/></svg>`;
}
const illTab = () => `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#3b2a1a"/>${[0, 1, 2].map(i => `<rect x="${20 + i * 100}" y="20" width="80" height="50" rx="8" fill="${STANZE[i].col}"/><text x="${60 + i * 100}" y="50" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="10" fill="#fff">${STANZE[i].nome}</text>`).join('')}<path d="M100 45 H120 M200 45 H220" stroke="#d6c7b2" stroke-width="10"/><rect x="40" y="96" width="44" height="44" rx="10" fill="#fff"/><circle cx="52" cy="108" r="4.5" fill="#16181d"/><circle cx="72" cy="128" r="4.5" fill="#16181d"/><circle cx="62" cy="118" r="4.5" fill="#16181d"/><circle cx="160" cy="45" r="9" fill="#f43f5e" stroke="#fff" stroke-width="3"/><path d="M100 118 H150" stroke="#feb310" stroke-width="3" stroke-dasharray="4 5"/></svg>`;
const illIpotesi = () => `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#f6f1e7"/><g transform="translate(40 22)"><rect width="66" height="92" rx="9" fill="#fff" stroke="#e3e6e8" stroke-width="2"/><svg x="3" y="3" width="60" height="66" viewBox="0 0 100 110">${window.CHI_RITRATTO ? window.CHI_RITRATTO(Object.assign({}, SOSP[1].r)).replace(/^<svg[^>]*>|<\/svg>$/g, '') : ''}</svg></g><g transform="translate(127 22)"><rect width="66" height="92" rx="9" fill="#fff" stroke="#e3e6e8" stroke-width="2"/><svg x="3" y="3" width="60" height="60" viewBox="0 0 100 100">${ARMI[2].svg}</svg></g><g transform="translate(214 22)"><rect width="66" height="92" rx="9" fill="${STANZE[6].col}"/><svg x="3" y="3" width="60" height="60" viewBox="0 0 100 100">${STANZE[6].svg}</svg></g><text x="160" y="140" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="13" fill="#6b7280">chi · con che cosa · dove</text></svg>`;

arRegistra({
    id: 'giallo', titolo: 'Giallo a Villa Ortensia', colore: '#7c3a8a', colore2: '#feb310',
    breve: 'Un mistero nella villa: indaga tra le stanze, raccogli indizi e scopri chi, con cosa e dove.',
    sottotitolo: 'Il conte Ascanio è stato colpito durante la festa e la sua collezione è sparita. Chi è stato?',
    giocatori: '2–6 giocatori', durata: '25 min', difficolta: 'Impegnativo', min: 2, max: 6, rapidaMax: 4,
    soloTesto: 'Indaga contro investigatori virtuali che ragionano davvero: annotano, deducono e accusano.',
    onlineTesto: 'Da 2 a 6 investigatori, ognuno vede solo le sue carte e il suo taccuino.',
    copertina,
    cfgDefault: { avv: 3, bravura: 'media' },
    soloCfg: [
        { k: 'avv', label: 'Investigatori virtuali', opts: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']] },
        { k: 'bravura', label: 'Bravura', opts: [['facile', 'Principianti'], ['media', 'Esperti'], ['difficile', 'Infallibili']] }
    ],
    regole: `<ul><li>Il <b>mistero</b>: tre carte nascoste dicono <b>chi</b> ha colpito il conte, <b>con che cosa</b> e <b>dove</b>. Le altre carte sono divise tra gli investigatori.</li>
        <li>Al tuo turno <b>tira il dado</b> e muoviti lungo i corridoi. Puoi entrare in una stanza anche con meno passi del dado.</li>
        <li>Quando entri in una stanza fai un’<b>ipotesi</b>: un sospettato e un oggetto, nella stanza in cui sei.</li>
        <li>A partire da chi siede dopo di te, il primo che ha una delle tre carte te ne <b>mostra una</b>, solo a te.</li>
        <li>Segna tutto sul <b>taccuino</b>: le tue carte e quelle mostrate si segnano da sole.</li>
        <li>Quando sei sicuro, fai l’<b>accusa</b> (all’inizio del turno o dopo un’ipotesi). Se è giusta vinci, se è sbagliata sei fuori, ma continui a mostrare le tue carte.</li></ul>`,
    tutorial: [
        { t: 'Muoviti nella villa', d: 'Tira il dado e tocca una casella o una stanza illuminata. Nelle stanze ci si ferma.', img: illTab },
        { t: 'Fai un’ipotesi', d: 'In una stanza scegli un sospettato e un oggetto. Chi può smentirti ti mostra una carta in segreto.', img: illIpotesi },
        { t: 'Il taccuino e l’accusa', d: 'Escludi le carte viste. Quando resta un solo nome, un solo oggetto e una sola stanza: accusa!', img: copertina }
    ],
    bots: cfg => INV.slice(1, 1 + (+cfg.avv || 3)).map((v, i) => ({ id: 'bot' + i, name: v.nome, bravura: cfg.bravura || 'media' })),
    nuovo(s, cfg) {
        const ordine = arMescola(s.inGioco);
        const sol = { s: arScegli(SOSP).id, a: arScegli(ARMI).id, r: arScegli(STANZE).id };
        const resto = arMescola(Object.keys(CARTE).filter(c => c !== sol.s && c !== sol.a && c !== sol.r));
        const mani = {}; ordine.forEach(id => mani[id] = []);
        resto.forEach((c, i) => mani[ordine[i % ordine.length]].push(c));
        const pos = {}, colori = {}, inv = {};
        ordine.forEach((id, i) => { pos[id] = PARTENZE[i]; colori[id] = INV[i].col; inv[id] = INV[i].nome; });
        const bk = {};
        s.players.filter(p => p.bot && s.inGioco.includes(p.id)).forEach(p => bk[p.id] = { bravura: p.bravura || cfg.bravura || 'media', noti: [], sol: {}, nonHa: {} });
        GV.tab = 'tavolo'; GV.sS = GV.sA = null; GV.accusa = null;
        return { seed: Math.floor(Math.random() * 1e9), sol, mani, ordine, k: 0, fase: 'tira', dado: 0, pos, colori, inv, fuori: {}, log: [{ t: Date.now(), testo: 'Il conte Ascanio è stato trovato privo di sensi e la sua collezione di monete antiche è sparita. Che le indagini abbiano inizio!' }], ip: null, attesa: null, visteDa: {}, bk, ultimaStanza: {}, botAt: Date.now() + 1800, mosse: 0, turnoDa: Date.now() };
    },
    azione(s, a, ctx) {
        const g = s.g, me = a.from, mio = chiTocca(g) === me;
        if (a.type === 'mostra') {
            if (g.fase !== 'mostra' || !g.attesa || g.attesa.da !== me || !g.attesa.carte.includes(a.c)) return false;
            mostra(s, g, me, a.c, ctx); return true;
        }
        if (a.type === 'accusa') {
            if (!mio || g.fuori[me] || !['tira', 'dopo'].includes(g.fase)) { ctx.rifiuta(me, 'Puoi accusare all’inizio del tuo turno o dopo un’ipotesi'); return false; }
            if (!CARTE[a.s] || !CARTE[a.a] || !CARTE[a.r]) return false;
            return accusa(s, g, me, a.s, a.a, a.r, ctx);
        }
        if (!mio) { ctx.rifiuta(me, 'Aspetta il tuo turno'); return false; }
        if (a.type === 'tira' && g.fase === 'tira') { g.dado = 1 + Math.floor(Math.random() * 6); g.fase = 'muovi'; arSuonaRemoto(g, 'dado'); return true; }
        if (a.type === 'muovi' && g.fase === 'muovi') {
            if (!raggiungibili(g.pos[me], g.dado).includes(a.n)) { ctx.rifiuta(me, 'Non ci arrivi con questo tiro'); return false; }
            return muovi(s, g, me, a.n, ctx);
        }
        if (a.type === 'ipotesi' && g.fase === 'ipotesi') {
            if (!CARTE[a.s] || CARTE[a.s].tipo !== 's' || !CARTE[a.a] || CARTE[a.a].tipo !== 'a') return false;
            return ipotesi(s, g, me, a.s, a.a, ctx);
        }
        if (a.type === 'salta' && (g.fase === 'ipotesi' || g.fase === 'dopo')) { prossimoTurno(s, g); return true; }
        return false;
    },
    tick(s, ctx) {
        const g = s.g, now = Date.now(), chi = chiTocca(g), pl = ctx.giocatore(chi);
        if (g.fase === 'mostra' && g.attesa) {
            const pa = ctx.giocatore(g.attesa.da);
            if (now > g.attesa.fino || (!ctx.solo && ctx.offline(g.attesa.da) > 8000) || (pa && pa.bot)) { mostra(s, g, g.attesa.da, arScegli(g.attesa.carte), ctx); return true; }
            return false;
        }
        if (g.fuori[chi]) { prossimoTurno(s, g); return true; }
        if (pl && pl.bot && now >= g.botAt) return botTurno(s, g, chi, ctx);
        if (!ctx.solo && ctx.offline(chi) > 60000) { log(g, `${esc(ctx.nome(chi))} è disconnesso: salta il turno.`); prossimoTurno(s, g); return true; }
        return false;
    },
    suoni(pg, g, ctx) {
        if (g.suono && (!pg.suono || g.suono.n !== pg.suono.n)) arSuona(g.suono.t);
        if (chiTocca(g) === ctx.me && (chiTocca(pg) !== ctx.me || pg.k !== g.k) && g.fase === 'tira') { arFlash('Tocca a te indagare'); arSuona('turno'); }
        if (g.fase === 'mostra' && g.attesa && g.attesa.da === ctx.me && pg.fase !== 'mostra') { arSuona('turno'); arVibra([80, 40, 80]); }
        const priv = g.log.filter(l => l.priv === ctx.me).length, privP = pg.log.filter(l => l.priv === ctx.me).length;
        if (priv > privP) { arSuona('carta'); arVibra(40); }
        if (Object.keys(g.fuori).length > Object.keys(pg.fuori).length) arSuona('no');
    },
    esito(s, id) { return { v: s.fine.vincitori.includes(id) ? 1 : 0, punti: 0 }; },
    renderFine(s, ctx) {
        const g = s.g;
        return `<div class="ar-card"><div class="ar-lbl">La soluzione</div><div class="gv-mano" style="justify-content:center">${[g.sol.s, g.sol.a, g.sol.r].map(c => cartaHtml(c, 'nuova')).join('')}</div></div>
            <div class="ar-card"><div class="ar-lbl">Diario dell’indagine</div><div class="gv-log">${g.log.filter(l => !l.priv || l.priv === ctx.me).slice().reverse().map(l => `<div class="${l.priv ? 'priv' : ''}">${l.testo}</div>`).join('')}</div></div>`;
    },
    render(s, ctx) {
        const g = s.g, me = ctx.me, gioco = g.ordine.includes(me), chi = chiTocca(g), mio = chi === me && gioco && !g.fuori[me];
        let h = `<div class="gv-gioc">${g.ordine.map(id => `<div class="${id === chi ? 'tocca' : ''}${g.fuori[id] ? ' fuori' : ''}" style="--pc:${g.colori[id]}"><i style="background:${g.colori[id]}"></i>${esc(ctx.nome(id))}${id === me ? ' (tu)' : ''}${!ctx.solo && !(ctx.giocatore(id) || {}).bot && !ctx.present[id] ? ' · off' : ''}</div>`).join('')}</div>`;
        // pannello azione
        const nomeChi = esc(ctx.nome(chi));
        if (g.fase === 'mostra' && g.attesa) {
            if (g.attesa.da === me) h += `<div class="ar-card ac"><div class="ar-lbl">Devi mostrare una carta a ${esc(ctx.nome(g.ip.da))}</div><div class="ar-sub" style="margin-bottom:10px">Ipotesi: ${esc(NOME(g.ip.s))} · ${esc(NOME(g.ip.a))} · ${esc(NOME(g.ip.r))}. Scegli quale mostrare: la vedrà solo lei/lui.</div><div class="gv-pick">${g.attesa.carte.map(c => cartaHtml(c, 'btn', `onclick="gvMostra('${c}')"`)).join('')}</div></div>`;
            else h += `<div class="ar-banner">${arI('attesa')}${esc(ctx.nome(g.attesa.da))} sta scegliendo quale carta mostrare a ${esc(ctx.nome(g.ip.da))}…</div>`;
        } else if (mio && g.fase === 'tira') {
            h += `<div class="ar-card ac"><div class="ar-lbl">Tocca a te · ${esc(g.inv[me])}</div><div class="ar-row"><button class="ar-btn" onclick="gvAz('tira')">${arI('dado')}Tira il dado</button><button class="ar-btn sec" style="flex:0 0 auto;width:auto" onclick="gvApriAccusa()">${arI('martello')}Accusa</button></div></div>`;
        } else if (mio && g.fase === 'muovi') {
            h += `<div class="ar-card ac"><div style="display:flex;gap:14px;align-items:center">${dadoHtml(g.dado)}<div><div class="ar-h" style="font-size:18px">Hai fatto ${g.dado}</div><div class="ar-sub">Tocca sul tabellone una stanza o una casella illuminata.</div></div></div></div>`;
        } else if (mio && g.fase === 'ipotesi') {
            h += `<div class="ar-card ac"><div class="ar-lbl">Ipotesi ${esc(IN(g.pos[me]))}</div>
                <div class="ar-sub" style="margin-bottom:8px">Chi è stato?</div><div class="gv-pick">${SOSP.map(x => cartaHtml(x.id, 'btn' + (GV.sS === x.id ? ' sel' : ''), `onclick="gvSel('sS','${x.id}')"`)).join('')}</div>
                <div class="ar-sub" style="margin:12px 0 8px">Con che cosa?</div><div class="gv-pick">${ARMI.map(x => cartaHtml(x.id, 'btn' + (GV.sA === x.id ? ' sel' : ''), `onclick="gvSel('sA','${x.id}')"`)).join('')}</div>
                <div class="ar-row" style="margin-top:12px"><button class="ar-btn sec" style="flex:0 0 auto;width:auto" onclick="gvAz('salta')">Passa</button><button class="ar-btn" ${GV.sS && GV.sA ? '' : 'disabled'} onclick="gvIpotesi()">${arI('cerca')}Fai l’ipotesi</button></div></div>`;
        } else if (mio && g.fase === 'dopo') {
            const ip = g.ip;
            h += `<div class="ar-card ac"><div class="ar-lbl">Risultato della tua ipotesi</div>${ip && ip.carta ? `<div style="display:flex;gap:12px;align-items:center">${cartaHtml(ip.carta, GV.ultMostra === g.log.length + '' ? '' : 'nuova')}<div class="ar-sub"><b>${esc(ctx.nome(ip.mostrataDa))}</b> ti ha mostrato questa carta: non fa parte della soluzione.</div></div>` : `<div class="ar-banner ok" style="margin:0">${arI('stella')}Nessuno ha potuto smentirti! Le carte che non hai tu potrebbero essere la soluzione.</div>`}
                <div class="ar-row" style="margin-top:12px"><button class="ar-btn sec" onclick="gvApriAccusa()">${arI('martello')}Accusa</button><button class="ar-btn" onclick="gvAz('salta')">${arI('avanti')}Fine turno</button></div></div>`;
            setTimeout(() => { GV.ultMostra = g.log.length + ''; }, 0);
        } else if (gioco && g.fuori[me]) {
            h += `<div class="ar-banner ko">${arI('croce')}La tua accusa era sbagliata: sei fuori, ma continui a mostrare le tue carte agli altri.</div>`;
        } else {
            const cosa = g.fase === 'tira' ? 'sta per tirare il dado' : g.fase === 'muovi' ? `ha fatto ${g.dado} e si sta muovendo` : g.fase === 'ipotesi' ? 'sta formulando un’ipotesi' : 'sta riflettendo';
            h += `<div class="ar-banner">${arI((ctx.giocatore(chi) || {}).bot ? 'bot' : 'attesa')}${nomeChi} ${cosa}…${g.fase === 'muovi' ? ' ' + dadoMini(g.dado) : ''}</div>`;
        }
        if (GV.accusa && mio) h += accusaHtml();
        h += `<div class="gv-tabs"><button class="ar-chip${GV.tab === 'tavolo' ? ' on' : ''}" onclick="gvTab('tavolo')">Tabellone</button><button class="ar-chip${GV.tab === 'tac' ? ' on' : ''}" onclick="gvTab('tac')">Taccuino</button><button class="ar-chip${GV.tab === 'log' ? ' on' : ''}" onclick="gvTab('log')">Diario</button></div>`;
        if (GV.tab === 'tavolo') h += tabellone(g, mio && g.fase === 'muovi' ? raggiungibili(g.pos[me], g.dado) : [], ctx);
        else if (GV.tab === 'tac') h += taccuinoHtml(g, me, ctx);
        else h += `<div class="ar-card"><div class="gv-log">${g.log.filter(l => !l.priv || l.priv === me).slice().reverse().map(l => `<div class="${l.priv ? 'priv' : ''}">${l.testo}</div>`).join('')}</div></div>`;
        if (gioco) h += `<div class="ar-card" style="margin-top:12px"><div class="ar-lbl">Le tue carte (solo tu le vedi)</div><div class="gv-mano">${g.mani[me].map(c => cartaHtml(c)).join('')}</div></div>`;
        if (GV.tab === 'tavolo') { const ul = g.log.filter(l => !l.priv || l.priv === me).slice(-3).reverse(); h += `<div class="ar-card"><div class="ar-lbl">Ultime notizie</div><div class="gv-log">${ul.map(l => `<div class="${l.priv ? 'priv' : ''}">${l.testo}</div>`).join('')}</div></div>`; }
        return h;
    },
    dopoRender(s) { const g = s.g; if (g.dado && g.suono && GV.ultDado !== g.suono.n) { const d = document.querySelector('.gv-dado'); if (d) d.classList.add('rolla'); GV.ultDado = g.suono.n; } }
});
function dadoHtml(n) { const on = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n] || []; return `<div class="gv-dado">${Array.from({ length: 9 }, (_, i) => `<i class="${on.includes(i) ? 'on' : ''}"></i>`).join('')}</div>`; }
function dadoMini(n) { return `<b style="display:inline-flex;width:24px;height:24px;border-radius:7px;background:#fff;color:#16181d;border:2px solid #16181d;align-items:center;justify-content:center;font-size:13px">${n}</b>`; }
function tabellone(g, ok, ctx) {
    const okSet = new Set(ok);
    let out = `<svg class="gv-board" viewBox="-6 -6 432 432">`;
    // corridoi
    Object.entries(NODI).forEach(([id, n]) => {
        if (n.room) return;
        const [x, y] = centro(n.c, n.r);
        out += `<g class="gv-cell${okSet.has(id) ? ' ok' : ''}" ${okSet.has(id) ? `onclick="gvMuovi('${id}')"` : ''}><rect x="${x - 15}" y="${y - 15}" width="30" height="30" fill="#d6c7b2" stroke="#b8a68c" stroke-width="1"/><circle class="dot" cx="${x}" cy="${y}" r="${okSet.has(id) ? 7 : 3}" fill="#b8a68c"/></g>`;
    });
    STANZE.forEach(st => {
        const x = X0[st.c], y = X0[st.r];
        out += `<g class="gv-room${okSet.has(st.id) ? ' ok' : ''}" ${okSet.has(st.id) ? `onclick="gvMuovi('${st.id}')"` : ''}>
            <rect class="bordo" x="${x + 3}" y="${y + 3}" width="94" height="94" rx="12" fill="${st.col}" stroke="#2a1d12" stroke-width="3"/>
            <svg x="${x + 22}" y="${y + 8}" width="56" height="56" viewBox="0 0 100 100">${st.svg}</svg>
            <text x="${x + 50}" y="${y + 82}" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="${st.nome.length > 14 ? 8.6 : 10}" fill="#fff">${esc(st.nome)}</text></g>`;
    });
    // pedine: più pedine nello stesso posto si dispongono in cerchio
    const per = {}; g.ordine.forEach(id => { (per[g.pos[id]] = per[g.pos[id]] || []).push(id); });
    Object.entries(per).forEach(([pid, ids]) => {
        const n = NODI[pid]; const [cx, cy] = centro(n.c, n.r);
        ids.forEach((id, i) => {
            const room = n.room, k = ids.length;
            const ang = (i / k) * Math.PI * 2 - Math.PI / 2, rad = k > 1 ? (room ? 26 : 8) : 0;
            const px = cx + rad * Math.cos(ang), py = cy + (room ? -6 : 0) + rad * Math.sin(ang);
            const sz = room ? 11 : (k > 1 ? 7 : 10);
            out += `<g class="gv-pawn" style="transform:translate(${px}px,${py}px)"><circle r="${sz}" fill="${g.colori[id]}" stroke="#fff" stroke-width="2.5" ${g.fuori[id] ? 'opacity=".4"' : ''}/>${id === chiTocca(g) ? `<circle r="${sz + 4}" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/>` : ''}<text y="${sz * .38}" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="${sz * (sigla(ctx.nome(id)).length > 1 ? .8 : 1.05)}" fill="#fff">${esc(sigla(ctx.nome(id)))}</text></g>`;
        });
    });
    return out + '</svg>';
}
function taccuinoHtml(g, me, ctx) {
    const t = taccuino(g), mie = new Set(g.mani[me] || []);
    const viste = {}; g.log.filter(l => l.priv === me).forEach(l => { const m = l.testo.match(/^(.*) ti ha mostrato: <b>(.*)<\/b>$/); if (m) { const c = Object.keys(CARTE).find(k => esc(NOME(k)) === m[2]); if (c) viste[c] = m[1]; } });
    const riga = id => {
        const auto = mie.has(id) ? 'tua' : viste[id] ? 'da ' + viste[id] : '';
        const v = auto ? 'x' : (t[id] || '');
        const lab = { '': '', x: '✕', f: '?', s: '!' }[v];
        return `<tr><td class="n${v === 'x' ? ' x' : ''}">${esc(NOME(id))}${auto ? ` <small>(${auto})</small>` : ''}</td><td style="text-align:right"><button class="${v}" ${auto ? 'disabled' : ''} onclick="gvTac('${id}')" aria-label="Segna">${lab}</button></td></tr>`;
    };
    const sez = (titolo, lista) => `<tr><td colspan="2" class="ar-lbl" style="padding-top:14px;border-top:0">${titolo}</td></tr>` + lista.map(x => riga(x.id)).join('');
    return `<div class="ar-card"><div class="ar-sub" style="font-size:12.5px;margin-bottom:4px">Tocca il pulsante per segnare: ✕ escluso · ? sospetto · ! quasi certo. Le tue carte e quelle viste si segnano da sole.</div>
        <table class="gv-tac">${sez('Sospettati', SOSP)}${sez('Oggetti', ARMI)}${sez('Stanze', STANZE)}</table></div>`;
}
function accusaHtml() {
    const A = GV.accusa;
    const riga = (titolo, lista, k) => `<div class="ar-sub" style="margin:10px 0 8px">${titolo}</div><div class="gv-pick">${lista.map(x => cartaHtml(x.id, 'btn' + (A[k] === x.id ? ' sel' : ''), `onclick="gvAcc('${k}','${x.id}')"`)).join('')}</div>`;
    return `<div class="ar-card" style="border-color:var(--a-ko)"><div class="ar-lbl" style="color:var(--a-ko)">Accusa finale: se sbagli sei fuori</div>${riga('Chi?', SOSP, 's')}${riga('Con che cosa?', ARMI, 'a')}${riga('Dove?', STANZE, 'r')}
        <div class="ar-row" style="margin-top:12px"><button class="ar-btn sec" onclick="gvChiudiAccusa()">Annulla</button><button class="ar-btn ko" ${A.s && A.a && A.r ? '' : 'disabled'} onclick="gvAccusa()">${arI('martello')}Accuso!</button></div></div>`;
}
window.gvAz = t => { arSuona('tap'); arAction(t); };
window.gvMuovi = n => { arSuona('pop'); arAction('muovi', { n }); };
window.gvSel = (k, v) => { GV[k] = v; arSuona('tap'); arRender(); };
window.gvIpotesi = () => { const sS = GV.sS, sA = GV.sA; GV.sS = GV.sA = null; arAction('ipotesi', { s: sS, a: sA }); };
window.gvMostra = c => { arSuona('carta'); arAction('mostra', { c }); };
window.gvTab = t => { GV.tab = t; arRender(); };
window.gvTac = id => { const g = AR.state.g, t = taccuino(g); t[id] = { '': 'x', x: 'f', f: 's', s: '' }[t[id] || '']; salvaTac(g, t); arSuona('tap'); arRender(); };
window.gvApriAccusa = () => { GV.accusa = { s: null, a: null, r: null }; arRender(); setTimeout(() => { const el = document.querySelector('.ar-card[style*="a-ko"]'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); };
window.gvChiudiAccusa = () => { GV.accusa = null; arRender(); };
window.gvAcc = (k, v) => { GV.accusa[k] = v; arSuona('tap'); arRender(); };
window.gvAccusa = () => { const A = GV.accusa; if (!confirm(`Accusi ${NOME(A.s)} con ${CON(A.a)} ${IN(A.r)}? Se sbagli sei fuori.`)) return; GV.accusa = null; arAction('accusa', A); };
})();
