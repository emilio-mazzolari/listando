// ═════════════════════ QUATTRO IN FILA ═════════════════════
// Griglia 7×6, pedine che cadono, quattro in fila vince. Avversario virtuale facile/medio/difficile.
(function () {
const C = 7, R = 6;
const COL = ['#f43f5e', '#feb310'];
const NOMI_COL = ['Rosa', 'Gialla']; const NOMI_PL = ['rosa', 'gialle'];

function arStile(id, css) { if (document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s); }
arStile('q4css', `
.q4-wrap { max-width: 520px; margin: 0 auto; }
.q4-board { position: relative; display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; padding: 10px; background: #6a5ae0; border-radius: 22px; touch-action: manipulation; }
.q4-board::after { content: ''; position: absolute; left: 14px; right: 14px; bottom: -12px; height: 12px; background: #4c3fc2; border-radius: 0 0 14px 14px; }
.q4-cell { position: relative; aspect-ratio: 1; border-radius: 50%; background: #4c3fc2; box-shadow: inset 0 3px 0 rgba(0,0,0,.18); }
body.arc-scuro .q4-cell { background: #2e2670; }
.q4-disc { position: absolute; inset: 7%; border-radius: 50%; }
.q4-disc::after { content: ''; position: absolute; inset: 22%; border-radius: 50%; border: 3px solid rgba(255,255,255,.28); }
.q4-disc.cade { animation: q4Cade calc(.16s + var(--d) * .055s) cubic-bezier(.55,0,1,.45) both, q4Rimbalzo .22s calc(.16s + var(--d) * .055s) ease-out; }
@keyframes q4Cade { from { transform: translateY(calc(var(--d) * -116%)); } to { transform: translateY(0); } }
@keyframes q4Rimbalzo { 0% { transform: translateY(0); } 40% { transform: translateY(-12%); } 100% { transform: translateY(0); } }
.q4-disc.win { animation: q4Win .7s ease-in-out infinite alternate; box-shadow: 0 0 0 4px #fff, 0 0 0 7px var(--wc); }
@keyframes q4Win { to { transform: scale(.86); } }
.q4-cols { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(7, 1fr); padding: 0 10px; gap: 6px; }
.q4-cols button { background: none; border: 0; cursor: pointer; border-radius: 16px; }
.q4-cols button:hover, .q4-cols button:focus-visible { background: rgba(255,255,255,.12); outline: none; }
.q4-cols button:disabled { cursor: default; background: none; }
.q4-pre { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; padding: 0 10px; height: 34px; margin-bottom: 6px; }
.q4-pre i { display: block; width: 70%; aspect-ratio: 1; margin: 0 auto; border-radius: 50%; opacity: 0; transition: opacity .15s; }
.q4-pre i.on { opacity: .9; animation: q4Gal 1s ease-in-out infinite alternate; }
@keyframes q4Gal { to { transform: translateY(4px); } }
.q4-vs { display: flex; gap: 8px; margin-bottom: 12px; }
.q4-vs > div { flex: 1; display: flex; align-items: center; gap: 8px; padding: 10px; border-radius: 16px; border: 2.5px solid var(--a-line); background: var(--a-card); font-weight: 800; min-width: 0; transition: border-color .2s, transform .2s; }
.q4-vs > div.tocca { border-color: var(--pc); transform: translateY(-2px); }
.q4-vs .pd { width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0; }
.q4-vs .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14.5px; }
.q4-vs small { display: block; font-size: 11.5px; color: var(--a-sub); font-weight: 700; }
`);

// ── regole e intelligenza artificiale ──
const idx = (c, r) => r * C + c;
function rigaLibera(b, c) { for (let r = R - 1; r >= 0; r--) if (!b[idx(c, r)]) return r; return -1; }
function vincenti(b, n) {
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (b[idx(c, r)] !== n) continue;
        for (const [dc, dr] of dirs) {
            const cells = [];
            for (let k = 0; k < 4; k++) { const cc = c + dc * k, rr = r + dr * k; if (cc < 0 || cc >= C || rr < 0 || rr >= R || b[idx(cc, rr)] !== n) break; cells.push(idx(cc, rr)); }
            if (cells.length === 4) return cells;
        }
    }
    return null;
}
function valutaFinestra(w, n) {
    const o = 3 - n; let mie = 0, sue = 0, vuote = 0;
    for (const x of w) { if (x === n) mie++; else if (x === o) sue++; else vuote++; }
    if (mie === 4) return 1000;
    if (mie === 3 && vuote === 1) return 6;
    if (mie === 2 && vuote === 2) return 2;
    if (sue === 3 && vuote === 1) return -8;
    if (sue === 2 && vuote === 2) return -1;
    return 0;
}
function valuta(b, n) {
    let s = 0;
    for (let r = 0; r < R; r++) if (b[idx(3, r)] === n) s += 3;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (c <= C - 4) s += valutaFinestra([0, 1, 2, 3].map(k => b[idx(c + k, r)]), n);
        if (r <= R - 4) s += valutaFinestra([0, 1, 2, 3].map(k => b[idx(c, r + k)]), n);
        if (c <= C - 4 && r <= R - 4) s += valutaFinestra([0, 1, 2, 3].map(k => b[idx(c + k, r + k)]), n);
        if (c <= C - 4 && r >= 3) s += valutaFinestra([0, 1, 2, 3].map(k => b[idx(c + k, r - k)]), n);
    }
    return s;
}
const ORDINE = [3, 2, 4, 1, 5, 0, 6];
function negamax(b, prof, a, be, n, nodi) {
    nodi.n++;
    const mosse = ORDINE.filter(c => !b[idx(c, 0)]);
    if (!mosse.length) return 0;
    if (prof === 0 || nodi.n > 400000) return valuta(b, n) - valuta(b, 3 - n) * .9;
    let best = -Infinity;
    for (const c of mosse) {
        const r = rigaLibera(b, c); b[idx(c, r)] = n;
        let v;
        if (vincenti(b, n)) v = 100000 + prof;
        else v = -negamax(b, prof - 1, -be, -a, 3 - n, nodi);
        b[idx(c, r)] = 0;
        if (v > best) best = v;
        if (best > a) a = best;
        if (a >= be) break;
    }
    return best;
}
function mossaBot(b, n, diff) {
    b = b.slice();
    const mosse = ORDINE.filter(c => !b[idx(c, 0)]);
    const vince = who => mosse.find(c => { const r = rigaLibera(b, c); b[idx(c, r)] = who; const w = !!vincenti(b, who); b[idx(c, r)] = 0; return w; });
    const w = vince(n); if (w !== undefined) return w;
    const blocca = vince(3 - n);
    if (diff === 'facile') {
        if (blocca !== undefined && Math.random() < .6) return blocca;
        if (Math.random() < .5) return mosse[Math.floor(Math.random() * mosse.length)];
    } else if (blocca !== undefined) return blocca;
    const prof = diff === 'facile' ? 2 : diff === 'media' ? 4 : 7;
    let best = -Infinity, scelte = [];
    for (const c of mosse) {
        const r = rigaLibera(b, c); b[idx(c, r)] = n;
        const v = -negamax(b, prof - 1, -Infinity, Infinity, 3 - n, { n: 0 });
        b[idx(c, r)] = 0;
        if (v > best + .5) { best = v; scelte = [c]; } else if (Math.abs(v - best) <= .5) scelte.push(c);
    }
    if (diff === 'media' && Math.random() < .12) return mosse[Math.floor(Math.random() * Math.min(3, mosse.length))];
    return scelte[Math.floor(Math.random() * scelte.length)];
}

function applica(s, g, c) {
    const r = rigaLibera(g.b, c); if (r < 0) return false;
    g.b[idx(c, r)] = g.turno; g.n++;
    g.ultima = { c, r, n: g.n };
    const w = vincenti(g.b, g.turno);
    if (w) {
        g.vinc = w;
        const vid = g.p[g.turno - 1];
        s.fine = { vincitori: [vid], testo: `Quattro pedine ${NOMI_PL[g.turno - 1]} in fila in ${Math.ceil(g.n / 2)} mosse.` };
        if (g.p.includes('bot')) s.fine.titolo = vid === 'bot' ? 'Vince il computer' : 'Hai vinto!';
        return true;
    }
    if (g.n >= C * R) { s.fine = { vincitori: [], pari: true, testo: 'La griglia è piena e nessuno ha fatto quattro.' }; return true; }
    g.turno = 3 - g.turno;
    g.botAt = Date.now() + 650 + (6 - r) * 55;
    return true;
}

function copertina(cls) {
    const discs = [[0, 5, 0], [1, 5, 1], [2, 5, 0], [3, 5, 1], [2, 4, 1], [3, 4, 0], [3, 3, 1], [4, 5, 0], [4, 4, 0], [4, 3, 0], [5, 5, 1], [5, 4, 1], [1, 4, 0], [6, 5, 1]];
    const map = {}; discs.forEach(([c, r, k]) => map[c + ',' + r] = k);
    let holes = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
        const x = 104 + c * 26, y = 18 + r * 20, k = map[c + ',' + r];
        holes += `<circle cx="${x}" cy="${y}" r="8.6" fill="${k === undefined ? '#4c3fc2' : COL[k]}"/>`;
        if (k !== undefined) holes += `<circle cx="${x}" cy="${y}" r="4.4" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.6"/>`;
    }
    return `<svg class="cov ${cls || ''}" viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice"><rect width="320" height="140" fill="#ede9fe"/>
        <circle cx="38" cy="30" r="44" fill="#ddd6fe"/><circle cx="300" cy="128" r="54" fill="#ddd6fe"/>
        <rect x="88" y="6" width="190" height="128" rx="14" fill="#6a5ae0"/>${holes}
        <rect x="80" y="128" width="206" height="10" rx="5" fill="#4c3fc2"/>
        <g><circle cx="182" cy="-2" r="9" fill="${COL[1]}"/></g>
        <circle cx="44" cy="96" r="18" fill="${COL[0]}"/><circle cx="44" cy="96" r="9" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"/>
        <circle cx="64" cy="62" r="13" fill="${COL[1]}"/><circle cx="64" cy="62" r="6.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2.5"/>
        <path d="M100 79 L250 79" stroke="#fff" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" opacity=".0"/></svg>`;
}
function illTurni() {
    return `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#ede9fe"/><rect x="100" y="20" width="120" height="110" rx="12" fill="#6a5ae0"/>
    ${[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => `<circle cx="${122 + c * 25}" cy="${40 + r * 25}" r="9" fill="${r === 3 && c < 3 ? COL[c % 2] : r === 2 && c === 1 ? COL[1] : '#4c3fc2'}"/>`).join('')).join('')}
    <circle cx="172" cy="6" r="9" fill="${COL[0]}"/><path d="M172 20v10" stroke="#6a5ae0" stroke-width="3" stroke-linecap="round"/><path d="M167 26l5 5 5-5" fill="none" stroke="#6a5ae0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function illVittoria() {
    return `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#ede9fe"/><rect x="70" y="20" width="180" height="110" rx="12" fill="#6a5ae0"/>
    ${[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4, 5].map(c => { const w = r === 3 - (c - 1) && c >= 1 && c <= 4; return `<circle cx="${92 + c * 27}" cy="${40 + r * 25}" r="9.5" fill="${w ? COL[0] : (r + c) % 3 === 0 && r > 1 ? COL[1] : '#4c3fc2'}" ${w ? 'stroke="#fff" stroke-width="3"' : ''}/>`; }).join('')).join('')}
    <path d="M110 120 L200 40" stroke="#fff" stroke-width="2.5" stroke-dasharray="4 6" stroke-linecap="round"/></svg>`;
}

arRegistra({
    id: 'quattro', titolo: 'Quattro in fila', colore: '#6a5ae0', colore2: '#f43f5e',
    breve: 'Fai cadere le pedine e allineane quattro prima dell’avversario.',
    sottotitolo: 'Strategia pura: in orizzontale, in verticale o in diagonale.',
    giocatori: '2 giocatori', durata: '5 min', difficolta: 'Facile da imparare', min: 2, max: 2,
    soloTesto: 'Sfida il computer. Scegli quanto deve essere bravo.',
    onlineTesto: 'Una sfida a due in tempo reale: crea una stanza e manda il codice, oppure trova subito un avversario.',
    copertina,
    cfgDefault: { diff: 'media', inizi: 'tu' },
    soloCfg: [
        { k: 'diff', label: 'Difficoltà', opts: [['facile', 'Facile'], ['media', 'Media'], ['difficile', 'Difficile']] },
        { k: 'inizi', label: 'Chi inizia', opts: [['tu', 'Inizio io'], ['bot', 'Il computer'], ['caso', 'A caso']] }
    ],
    regole: `<ul><li>Si gioca in due, a turno. Tocca una <b>colonna</b>: la pedina cade fino al primo posto libero.</li>
        <li>Vince chi mette <b>quattro pedine del proprio colore</b> in fila: in orizzontale, in verticale o in diagonale.</li>
        <li>Se la griglia si riempie senza quattro in fila è <b>pareggio</b>.</li>
        <li>Nella rivincita inizia chi ha giocato per secondo.</li>
        <li>Consiglio: la colonna centrale è la più preziosa. E prima di attaccare, controlla sempre se l'avversario sta per fare quattro.</li></ul>`,
    tutorial: [
        { t: 'Fai cadere le pedine', d: 'Tocca una colonna: la tua pedina scivola fino in fondo. Poi tocca all’avversario.', img: illTurni },
        { t: 'Quattro in fila vince', d: 'Allinea quattro pedine del tuo colore in orizzontale, in verticale o in diagonale. Le quattro vincenti si illuminano.', img: illVittoria },
        { t: 'Difendi e attacca', d: 'Blocca le file dell’avversario e prepara due minacce insieme: non potrà fermarle entrambe.', img: copertina }
    ],
    bots: cfg => [{ id: 'bot', name: 'Computer ' + ({ facile: 'facile', media: 'medio', difficile: 'esperto' }[cfg.diff] || '') }],
    nuovo(s, cfg) {
        let p = s.inGioco.slice(0, 2);
        let primo = 1;
        if (p.includes('bot')) {
            const inizi = cfg.inizi === 'caso' ? (Math.random() < .5 ? 'tu' : 'bot') : cfg.inizi;
            primo = inizi === 'bot' ? 2 : 1;
            if (s.partite > 1) primo = (s.g && s.g.primo) === 1 ? 2 : 1;
        } else primo = s.partite % 2 === 1 ? 1 : 2;
        return { seed: Date.now() % 1e9, b: Array(C * R).fill(0), turno: primo, primo, p, n: 0, ultima: null, vinc: null, diff: cfg.diff || 'media', botAt: Date.now() + 900 };
    },
    azione(s, a, ctx) {
        const g = s.g;
        if (a.type !== 'mossa') return false;
        if (g.p[g.turno - 1] !== a.from) { ctx.rifiuta(a.from, 'Non è il tuo turno'); return false; }
        if (a.c < 0 || a.c >= C || rigaLibera(g.b, a.c) < 0) { ctx.rifiuta(a.from, 'Questa colonna è piena'); return false; }
        return applica(s, g, a.c);
    },
    tick(s, ctx) {
        const g = s.g, chi = g.p[g.turno - 1];
        const pl = ctx.giocatore(chi);
        if (pl && pl.bot && Date.now() >= g.botAt) return applica(s, g, mossaBot(g.b, g.turno, g.diff));
        if (!ctx.solo && ctx.offline(chi) > 90000) {
            const altro = g.p[2 - g.turno];
            s.fine = { vincitori: [altro], punti: { [altro]: 1, [chi]: 0 }, testo: `${esc(ctx.nome(chi))} si è disconnesso per più di un minuto e mezzo.` };
            return true;
        }
        return false;
    },
    suoni(pg, g, ctx) {
        if (g.n > pg.n) { setTimeout(() => arSuona('drop'), 160 + (g.ultima ? g.ultima.r * 55 : 0)); arVibra(15); }
        if (g.turno !== pg.turno && g.p[g.turno - 1] === ctx.me) setTimeout(() => arSuona('turno'), 500);
    },
    esito(s, id) { const f = s.fine; return { v: f.pari ? .5 : f.vincitori.includes(id) ? 1 : 0, punti: 0 }; },
    renderFine(s) { return `<div class="q4-wrap" style="margin-bottom:12px">${griglia(s, s.g, false)}</div>`; },
    render(s, ctx) {
        const g = s.g, mio = g.p.indexOf(ctx.me) + 1, tocca = mio && g.turno === mio;
        const chi = g.p[g.turno - 1];
        const off = !ctx.solo && ctx.offline(chi) > 3000;
        const sch = g.p.map((id, i) => {
            const pl = ctx.giocatore(id) || {};
            return `<div class="${g.turno === i + 1 ? 'tocca' : ''}" style="--pc:${COL[i]}"><span class="pd" style="background:${COL[i]}"></span><span style="min-width:0"><span class="nm">${esc(pl.name || '?')}${id === ctx.me ? ' (tu)' : ''}</span><small>${g.turno === i + 1 ? (pl.bot ? 'sta pensando…' : 'tocca a lui') : NOMI_COL[i]}</small></span></div>`;
        }).join('');
        const info = tocca ? `<div class="ar-banner" style="--ac:${COL[mio - 1]}">${arI('mano')}Tocca a te: scegli una colonna</div>`
            : off ? `<div class="ar-banner ko">${arI('nowifi')}${esc(ctx.nome(chi))} si è disconnesso: aspettiamo che rientri…</div>`
            : `<div class="ar-banner">${arI('attesa')}Turno di ${esc(ctx.nome(chi))}</div>`;
        return `<div class="q4-wrap"><div class="q4-vs">${sch}</div>${info}${griglia(s, g, tocca)}</div>`;
    },
    dopoRender(s) {
        const g = s.g; if (g.ultima) Q4.animata = g.ultima.n;
    }
});
const Q4 = { animata: 0 };
function griglia(s, g, attivo) {
    const win = new Set(g.vinc || []);
    let cells = '';
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const v = g.b[idx(c, r)];
        const nuova = g.ultima && g.ultima.c === c && g.ultima.r === r && g.ultima.n !== Q4.animata;
        cells += `<div class="q4-cell">${v ? `<div class="q4-disc${nuova ? ' cade' : ''}${win.has(idx(c, r)) ? ' win' : ''}" style="background:${COL[v - 1]};--d:${r + 1};--wc:${COL[v - 1]}"></div>` : ''}</div>`;
    }
    const mio = g.p.indexOf(AR.me) + 1;
    return `${attivo ? `<div class="q4-pre" id="q4pre">${Array.from({ length: C }, (_, c) => `<i style="background:${COL[mio - 1]}" data-c="${c}"></i>`).join('')}</div>` : ''}
        <div class="q4-board">${cells}${attivo ? `<div class="q4-cols">${Array.from({ length: C }, (_, c) => `<button aria-label="Colonna ${c + 1}" ${rigaLibera(g.b, c) < 0 ? 'disabled' : ''} onmouseenter="q4Pre(${c})" onfocus="q4Pre(${c})" onclick="q4Mossa(${c})"></button>`).join('')}</div>` : ''}</div>`;
}
window.q4Pre = c => { document.querySelectorAll('#q4pre i').forEach(i => i.classList.toggle('on', +i.dataset.c === c)); };
window.q4Mossa = c => { arSuona('tap'); arAction('mossa', { c }); };
})();
