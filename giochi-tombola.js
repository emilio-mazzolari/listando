// ═════════════════════ TOMBOLA PARTY ═════════════════════
// Il server estrae i numeri e controlla i premi; qui si mostrano cartelle, tabellone e Smorfia. Solo punti, niente soldi.
// Smorfia napoletana: significati tradizionali più diffusi (alcuni numeri hanno più versioni,
// per quelli si usa la variante adatta a tutta la famiglia).
const SMORFIA = ['', "L'Italia", 'La bambina', 'La gatta', 'Il maiale', 'La mano', 'Quella che guarda a terra', 'Il vaso di creta', 'La Madonna', 'La figliolanza', 'I fagioli',
    'I topolini', 'I soldati', "Sant'Antonio", "L'ubriaco", 'Il ragazzo', 'Il sedere', 'La disgrazia', 'Il sangue', 'La risata', 'La festa',
    'La donna nuda', 'Il pazzo', 'Lo scemo', 'Le guardie', 'Natale', 'Nannina', 'Il vaso da notte', 'Il seno', 'Il padre dei bambini', 'Le palle del tenente',
    'Il padrone di casa', 'Il capitone', 'Gli anni di Cristo', 'La testa', "L'uccellino", 'Le nacchere', 'Il monaco', 'Le botte', 'La corda al collo', 'La noia',
    'Il coltello', 'Il caffè', 'La donna al balcone', 'Il carcere', 'Il vino buono', 'I soldi', 'Il morto', 'Il morto che parla', 'La carne', 'Il pane',
    'Il giardino', 'La mamma', 'Il vecchio', 'Il cappello', 'La musica', 'La caduta', 'Il gobbo', 'Il pacco', 'I peli', 'Il lamento',
    'Il cacciatore', 'Il morto ammazzato', 'La sposa', 'La giacca', 'Il pianto', 'Le due zitelle', 'Il polpo nella chitarra', 'La zuppa cotta', 'Sottosopra', 'Il palazzo',
    "L'uomo da niente", 'La meraviglia', "L'ospedale", 'La grotta', 'Pulcinella', 'La fontana', 'Le gambe delle donne', 'La bella ragazza', 'Il ladro', 'La bocca',
    'I fiori', 'La tavola imbandita', 'Il maltempo', 'La chiesa', 'Le anime del purgatorio', 'La bottega', 'I pidocchi', 'I caciocavalli', 'La vecchia', 'La paura'];
const TB_PREMI = [['ambo', 'Ambo', 10], ['terno', 'Terno', 20], ['quaterna', 'Quaterna', 30], ['cinquina', 'Cinquina', 50], ['tombola', 'Tombola', 100]];
const TB_TEMI = [['classico', '🎲 Classico'], ['natale', '🎄 Natale'], ['tropicale', '🌴 Tropicale'], ['neon', '💡 Neon'], ['elegante', '🎩 Elegante'], ['cartoon', '🎨 Cartoon']];

xRegistra({
    id: 'tombola', titolo: 'Tombola Party', icona: 'tombola', colori: ['#dc2626', '#f59e0b'],
    intro: 'La tombola di sempre sul telefono: cartelle tradizionali, estrazione automatica, Smorfia napoletana e premi a punti.',
    regole: `<ul class="rules">
        <li>Ogni cartella ha <b>15 numeri</b> su 3 righe da 5. I numeri estratti si segnano da soli.</li>
        <li>Premi: <b>ambo</b> (2 numeri sulla stessa riga) 10 punti, <b>terno</b> 20, <b>quaterna</b> 30, <b>cinquina</b> (riga completa) 50, <b>tombola</b> (cartella completa) 100.</li>
        <li>Ogni premio va al primo che lo fa (a pari merito, a tutti). Con i premi <b>da dichiarare</b> bisogna premere il pulsante: chi è più svelto vince!</li>
        <li><b>Conduttore</b>: chi crea la stanza estrae i numeri e mostra il tabellone (anche su uno schermo grande), gli altri giocano.</li>
        <li><b>Sprint</b>: una cartella, un numero ogni 2 secondi.</li>
        <li>Si gioca solo a punti: niente soldi né scommesse.</li></ul>`,
    modi: {
        online: { t: 'Tutti insieme', ico: '🎉', d: 'Ognuno con le sue cartelle, estrazione automatica.' },
        solo: { t: 'Da solo', ico: '🧍', d: 'Tu contro i parenti virtuali.' },
        conduttore: { t: 'Con conduttore', ico: '🎤', d: 'Chi crea estrae i numeri e mostra il tabellone.' },
        sprint: { t: 'Sprint', ico: '⚡', d: 'Una cartella, un numero ogni 2 secondi.' },
        squadre: { t: 'A squadre', ico: '🤝', d: 'I premi dei giocatori vanno alla loro squadra.' }
    },
    cfgDefault: { modo: 'online', cartelle: 2, ritmo: 5, premi: 'auto', bots: 3, tema: 'classico', smorfia: true, squadre: 2, maxPl: 20 },
    usaSquadre: c => c.modo === 'squadre',
    conVoce: true,
    pollMs: 3000,
    cfgHtml(c) {
        return (c.modo !== 'sprint' ? xStep('Cartelle a testa', 'cartelle', 1, 6, c.cartelle) : '') +
            (c.modo !== 'sprint' ? xChips('Estrazione', 'ritmo', (c.modo === 'solo' ? [] : [['manuale', '👆 A mano']]).concat([[3, 'Ogni 3 s'], [5, 'Ogni 5 s'], [8, 'Ogni 8 s'], [12, 'Ogni 12 s']]), c.ritmo) : '') +
            (c.modo !== 'sprint' ? xChips('Premi', 'premi', [['auto', '🤖 Automatici'], ['dichiara', '✋ Da dichiarare']], c.premi) : '') +
            (c.modo === 'solo' ? xStep('Avversari virtuali', 'bots', 1, 5, c.bots) : '') +
            (c.modo === 'squadre' ? xStep('Numero di squadre', 'squadre', 2, 4, c.squadre) : '') +
            xChips('Tema', 'tema', TB_TEMI, c.tema) +
            xChips('Smorfia napoletana', 'smorfia', [[true, '📜 Sì'], [false, 'No']], c.smorfia) +
            (c.modo !== 'solo' ? xStep('Giocatori massimi', 'maxPl', 2, 20, c.maxPl) : '');
    },
    homeCfg(c) {
        if (c.modo !== 'solo') return '';
        return xHomeChips('Avversari virtuali', 'bots', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], c.bots) +
            xHomeChips('Cartelle', 'cartelle', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '6']], c.cartelle) +
            xHomeChips('Tema', 'tema', TB_TEMI, c.tema);
    },
    riassunto(c) {
        return `${c.cartelle} cartell${c.cartelle === 1 ? 'a' : 'e'} a testa · ${c.ritmo === 'manuale' ? 'estrazione a mano' : 'un numero ogni ' + c.ritmo + ' s'} · premi ${c.premi === 'auto' ? 'automatici' : 'da dichiarare'} · tema ${(TB_TEMI.find(t => t[0] === c.tema) || ['', ''])[1]}`;
    },
    async dopoCreazione() { if (X.pub && X.pub.cfg.modo === 'solo') { await xOp('ready', { v: true }); await xOp('start'); } },
    onApplica(prima, p, v) {
        if (!prima || p.phase !== 'play') return;
        const n0 = (prima.estratti || []).length, n1 = (p.estratti || []).length;
        if (n1 > n0) {
            xSuona('pop');
            const n = p.ultimo;
            xParla('Numero ' + n + (p.cfg.smorfia ? '. ' + SMORFIA[n] : ''));
            const mio = (v.cartelle || []).some(g => g.some(r => r.includes(n)));
            if (mio) xVibra(40);
        }
        const pr0 = (prima.premi || []).length, pr1 = (p.premi || []).length;
        if (pr1 > pr0) {
            const nuovi = p.premi.slice(pr0);
            const mio = nuovi.some(x => x.chi.some(c => c.id === X.me || c.e === xMiaEnt(p)));
            xSuona(mio ? 'win' : 'bell');
            if (mio) { xVibra([80, 40, 160]); xCoriandoli(); }
            X.stato.premioVisto = nuovi[nuovi.length - 1];
            X.stato.premioFino = Date.now() + 4000;
        }
    },
    tick(p, v, ora) {
        if (X.stato.premioFino && Date.now() > X.stato.premioFino) { X.stato.premioFino = 0; xRender(); }
    },
    render(p, v, msg) {
        const inner = p.phase === 'play' ? tbPlay(p, v, msg) : p.phase === 'final' ? tbFinale(p, v, msg) : '';
        return `<div class="tb tb-${p.cfg.tema}">${inner}</div>`;
    }
});

function tbNomePremio(k) { return (TB_PREMI.find(x => x[0] === k) || ['', k])[1]; }
function tbChi(c) { return c.map(x => esc(x.name)).join(', '); }
function tbPalla(n, grande) { return `<div class="tb-palla${grande ? ' big' : ''}"><span>${n}</span></div>`; }

function tbCartella(g, usciti, ultimo, idx) {
    return `<div class="tb-cart" aria-label="Cartella ${idx + 1}">${g.map(r => r.map(x => x == null ? '<span class="tb-n vuota"></span>' : `<span class="tb-n${usciti.has(x) ? ' si' : ''}${x === ultimo ? ' ult' : ''}">${x}</span>`).join('')).join('')}</div>`;
}
function tbTabellone(p, grande) {
    const usciti = new Set(p.estratti);
    return `<div class="tb-tab${grande ? ' big' : ''}">${Array.from({ length: 90 }, (_, i) => i + 1).map(n => `<span class="${usciti.has(n) ? 'si' : ''}${n === p.ultimo ? ' ult' : ''}">${n}</span>`).join('')}</div>`;
}
function tbPremiStrip(p) {
    return `<div class="tb-premi">${TB_PREMI.map(([k, t, pts]) => { const w = p.premi.find(x => x.premio === k); return `<div class="${w ? 'vinto' : ''}"><b>${t}</b><small>${w ? '🏅 ' + tbChi(w.chi) : pts + ' punti'}</small></div>`; }).join('')}</div>`;
}

function tbPlay(p, v, msg) {
    const ora = xOra();
    if (ora < p.T.start) return xTesta(p) + xHtmlCountdown(p, p.bots ? 'Contro ' + p.bots.map(b => esc(b.name)).join(', ') : 'Preparate le cartelle!');
    const usciti = new Set(p.estratti);
    const host = p.hostId === X.me;
    const conduce = host && (p.cfg.modo === 'conduttore' || p.cfg.ritmo === 'manuale');
    if (X.stato.big) {
        return `<div class="tb-schermo">${p.ultimo ? tbPalla(p.ultimo, true) : ''}<div class="tb-smorfia big">${p.ultimo && p.cfg.smorfia ? esc(SMORFIA[p.ultimo]) : ''}</div>${tbTabellone(p, true)}${tbPremiStrip(p)}</div>
            ${conduce && p.cfg.ritmo === 'manuale' ? `<button class="big-btn" onclick="tbEstrai()">🎱 Estrai</button>` : ''}
            <button class="big-btn tb-sec" onclick="X.stato.big=false;xRender()">✕ Chiudi schermo grande</button>`;
    }
    let h = xTesta(p, `${p.estratti.length}/90`) + msg;
    const pv = X.stato.premioFino && X.stato.premioVisto;
    if (pv) h += `<div class="tb-annuncio">🎉 ${tbNomePremio(pv.premio).toUpperCase()}! <span>${tbChi(pv.chi)} · +${pv.pts}</span></div>`;
    h += `<div class="tb-testa">${p.ultimo ? tbPalla(p.ultimo) : tbPalla('?')}<div class="tb-info">
            <div class="tb-smorfia">${p.ultimo ? (p.cfg.smorfia ? esc(SMORFIA[p.ultimo]) : 'Numero ' + p.ultimo) : 'Si parte!'}</div>
            <div class="tb-prec">${p.estratti.slice(-6, -1).reverse().map(n => `<span>${n}</span>`).join('')}</div>
            ${p.T.next ? `<div class="tb-prox">Prossimo tra <b id="xTimer">${xSecondi(p.T.next - ora)}</b></div>` : ''}
        </div></div>`;
    if (conduce && p.cfg.ritmo === 'manuale') h += `<button class="big-btn" onclick="tbEstrai()">🎱 Estrai il prossimo numero</button>`;
    h += tbPremiStrip(p);
    if (v.cartelle) {
        if (p.cfg.premi === 'dichiara') {
            const liberi = TB_PREMI.filter(([k]) => !p.premi.some(x => x.premio === k));
            h += `<div class="tb-dich">${liberi.map(([k, t]) => `<button onclick="tbDichiara('${k}')">${t}!</button>`).join('')}</div>`;
        }
        h += `<div class="tb-carts">${v.cartelle.map((g, i) => tbCartella(g, usciti, p.ultimo, i)).join('')}</div>`;
    } else if (p.cfg.modo === 'conduttore' && host) h += `<div class="hint center">Sei il conduttore: estrai i numeri e mostra il tabellone.</div>`;
    else h += `<div class="hint center">Sei entrato a partita in corso.</div>`;
    h += `<details class="tb-det"${p.cfg.modo === 'conduttore' && host ? ' open' : ''}><summary>📋 Tabellone</summary>${tbTabellone(p)}</details>
        <button class="big-btn tb-sec" onclick="X.stato.big=true;xRender()">📺 Schermo grande (per la TV)</button>`;
    return h;
}
async function tbEstrai() {
    if (X.pending) return;
    X.pending = true;
    await xOp('estrai', { n: X.pub.estratti.length });
    X.pending = false;
}
async function tbDichiara(k) {
    const j = await xOp('dichiara', { premio: k });
    if (j.esito && j.esito.premio) { xSuona('win'); xCoriandoli(); }
}
function tbFinale(p, v, msg) {
    const righe = (p.finale || []).map(f => ({ nome: xNomeEnt(p, f.e) === '?' ? f.name : xNomeEnt(p, f.e), pts: f.pts, premi: f.premi }));
    const tomb = p.premi.find(x => x.premio === 'tombola');
    return xTesta(p, `${p.estratti.length}/90`) + `<div class="result-banner k-win"><div class="rt">${tomb ? '🎉 TOMBOLA!' : '🏁 Fine'}</div><div class="rw">${tomb ? tbChi(tomb.chi) + ' al numero ' + tomb.num : 'Tutti i numeri sono usciti'}</div></div>` +
        xPodio(righe) + msg +
        `<div class="box"><div class="lbl">Premi</div>${p.premi.map(x => `<div class="coll-riga"><b>${tbNomePremio(x.premio)} · +${x.pts}</b><span>${tbChi(x.chi)} · ${x.n}° estratto (${x.num})</span></div>`).join('') || '<div class="hint">Nessun premio</div>'}</div>
        <div class="box"><div class="lbl">Classifica</div>${xTabella([['#', '30px'], ['Nome', '1fr'], ['Punti', '58px']], righe.map((r, i) => ({ cells: [XMEDAL[i] || i + 1, esc(r.nome), '<b>' + r.pts + '</b>'] })))}</div>
        ${v.cartelle ? `<details class="tb-det"><summary>🎴 Le tue cartelle</summary><div class="tb-carts">${v.cartelle.map((g, i) => tbCartella(g, new Set(p.estratti), null, i)).join('')}</div></details>` : ''}
        ${p.cfg.modo === 'solo' ? `<button class="big-btn" onclick="xRigioca()">🔁 Un'altra partita</button>` : p.hostId === X.me ? `<button class="big-btn" onclick="xOp('again')">🔁 Gioca ancora</button>` : `<div class="hint center">L'host può far ripartire la partita.</div>`}`;
}
