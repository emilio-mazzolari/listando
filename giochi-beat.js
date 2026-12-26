// ═════════════════════ BEAT BATTLE ═════════════════════
// Party game musicale: quiz, ascolto dal vivo, tararea o mima, canta con la parola.
// Il server sceglie le prove e tiene le soluzioni; qui si mostrano le schermate del "palco".
// La musica non passa dall'app: nell'ascolto dal vivo il DJ di turno la fa partire dal suo telefono o da una cassa.
const BB_MANCHE = {
    1: { t: 'Quiz musicale', ico: 'quiz', d: 'Quattro risposte, una sola giusta. Più sei veloce, più punti prendi.' },
    2: { t: 'Ascolto dal vivo', ico: 'cuffie', d: 'A turno un DJ fa partire una canzone vera dal suo telefono o da una cassa: indovina titolo e artista.' },
    3: { t: 'Tararea o mima', ico: 'mani', d: 'Chi interpreta vede il titolo di una canzone famosa: la canticchia senza parole o la mima, i compagni indovinano.' },
    4: { t: 'Canta con la parola', ico: 'buzz', d: 'Esce una parola: premi BUZZ! e trova una canzone che la contiene o che le è legata.' },
    5: { t: 'Spareggio', ico: 'quiz', d: 'Parità in testa! Una domanda: vince chi risponde giusto per primo.' }
};
const BB_GENERI = [['pop', 'Pop'], ['rock', 'Rock'], ['dance', 'Dance ed elettronica'], ['jazz', 'Jazz e swing'], ['cantautori', 'Cantautori e folk'], ['mondo', 'Ritmi dal mondo'], ['classica', 'Classica e lirica']];
const BB_DECENNI = [['tutti', 'Tutti'], ['50', 'Anni \'50'], ['60', '\'60'], ['70', '\'70'], ['80', '\'80'], ['90', '\'90'], ['00', '2000'], ['10', '2010'], ['20', '2020']];
const BB_DIFF = [['facile', '🟢 Facile'], ['medio', '🟡 Media'], ['difficile', '🔴 Difficile'], ['misto', '🎲 Mista']];
const BB_STILI = { tararea: ['🎵 Tararea', 'Canticchia la melodia, senza parole.'], mima: ['🙌 Mima', 'Solo gesti: niente suoni né parole.'], libera: ['✨ Libera', 'Gesti e vocalizzi, ma mai le parole del titolo.'] };
const BB_LETTERE = ['A', 'B', 'C', 'D', 'E', 'F'];

// ─── illustrazioni originali ───
const BB_SVG = {
    microfono: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="bbMg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs><rect x="22" y="6" width="20" height="30" rx="10" fill="url(#bbMg)"/><path d="M26 14h12M26 20h12M26 26h12" stroke="#b45309" stroke-width="2" stroke-linecap="round" opacity=".55"/><path d="M15 30a17 17 0 0 0 34 0" fill="none" stroke="#a78bfa" stroke-width="4" stroke-linecap="round"/><path d="M32 47v9M22 58h20" stroke="#a78bfa" stroke-width="4" stroke-linecap="round"/></svg>`,
    cuffie: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 38V32a22 22 0 0 1 44 0v6" fill="none" stroke="#a78bfa" stroke-width="5" stroke-linecap="round"/><rect x="6" y="34" width="14" height="22" rx="6" fill="#2dd4bf"/><rect x="44" y="34" width="14" height="22" rx="6" fill="#2dd4bf"/><rect x="10" y="39" width="6" height="12" rx="3" fill="#0f766e"/><rect x="48" y="39" width="6" height="12" rx="3" fill="#0f766e"/><path d="M28 22l9-3v13" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="33" r="3.5" fill="#fbbf24"/><circle cx="35" cy="31" r="3.5" fill="#fbbf24"/></svg>`,
    mani: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 46c-4-6-6-13-4-16 2-2 4 0 5 2l3 6V14a3 3 0 0 1 6 0v14-18a3 3 0 0 1 6 0v18-14a3 3 0 0 1 6 0v16-10a3 3 0 0 1 6 0v18c0 10-6 18-16 18-7 0-13-4-18-10z" fill="#fbbf24" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/><path d="M50 8l3 3M55 18h4M46 4v4" stroke="#2dd4bf" stroke-width="3" stroke-linecap="round"/></svg>`,
    buzz: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="48" rx="24" ry="8" fill="#4c1d95"/><rect x="8" y="36" width="48" height="12" fill="#5b21b6"/><ellipse cx="32" cy="36" rx="24" ry="8" fill="#7c3aed"/><path d="M14 30a18 10 0 0 1 36 0v4a18 8 0 0 1-36 0z" fill="#f43f5e"/><ellipse cx="32" cy="28" rx="18" ry="8" fill="#fb7185"/><path d="M8 14l5 4M56 14l-5 4M32 4v6" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/></svg>`,
    quiz: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="#312e81" stroke="#a78bfa" stroke-width="3"/><path d="M25 25a7 7 0 1 1 10 6c-2 1-3 3-3 5v2" fill="none" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="46" r="3.2" fill="#fbbf24"/><path d="M52 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#2dd4bf"/></svg>`,
    coppa: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 8h28v12a14 14 0 0 1-28 0z" fill="#fbbf24"/><path d="M18 12H8a8 8 0 0 0 10 10M46 12h10a8 8 0 0 1-10 10" fill="none" stroke="#fbbf24" stroke-width="3.5"/><path d="M28 34h8v10h-8z" fill="#f59e0b"/><rect x="18" y="44" width="28" height="8" rx="2" fill="#a78bfa"/><path d="M32 13l2 4 4 .6-3 3 .8 4.4-3.8-2-3.8 2 .8-4.4-3-3 4-.6z" fill="#fff7ed"/></svg>`
};
const bbEq = (on) => `<div class="bb-eq${on ? ' on' : ''}" aria-hidden="true">${'<i></i>'.repeat(9)}</div>`;

// ─── suono del buzzer ───
const BB = { ctx: null, out: null };
function bbCtx() {
    if (BB.ctx) return BB.ctx;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    BB.ctx = new C();
    BB.out = BB.ctx.createGain(); BB.out.gain.value = .55;
    BB.out.connect(BB.ctx.destination);
    return BB.ctx;
}
function bbSblocca() { try { const c = bbCtx(); if (c && c.state !== 'running') c.resume(); } catch (e) {} }
document.addEventListener('pointerdown', () => { if (X.def && X.def.id === 'beat') bbSblocca(); }, { capture: true });
// il buzzer: un ronzio breve e originale
function bbSuonoBuzz() {
    if (!xOpt('suoni', true)) return;
    const c = bbCtx(); if (!c) return;
    const t = c.currentTime;
    [[180, 'sawtooth', .12], [90, 'square', .08], [360, 'triangle', .06]].forEach(([f, tipo, v]) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.25, t + .25);
        g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .32);
        o.connect(g).connect(BB.out); o.start(t); o.stop(t + .34);
    });
}

// ─── impostazioni ───
function bbCfgLista(k, val) {
    const c = X.pub ? X.pub.cfg : X.cfg;
    let l = (c[k] || []).slice();
    if (k === 'generi' && !l.length) l = BB_GENERI.map(g => g[0]);
    l = l.includes(val) ? l.filter(x => x !== val) : l.concat(val);
    if (!l.length) return;
    if (X.pub && X.pub.phase === 'lobby') xCfg(k, l);
    else { X.cfg[k] = l; localStorage.setItem('cfg_beat', JSON.stringify(X.cfg)); xRenderHome(); }
}
function bbChipsLista(lbl, k, opts, scelti) {
    return `<div class="k-set col"><span>${lbl}</span><div class="chips-wrap">${opts.map(([v, t]) => `<button class="chip-cat${scelti.includes(v) ? ' on' : ''}" onclick='bbCfgLista(${JSON.stringify(k)},${JSON.stringify(v)})'>${t}</button>`).join('')}</div></div>`;
}
const bbGeneriScelti = c => c.generi && c.generi.length ? c.generi : BB_GENERI.map(g => g[0]);

xRegistra({
    id: 'beat', titolo: 'Beat Battle', icona: 'beat', colori: ['#7c3aed', '#14b8a6'],
    intro: 'Il party game musicale: quiz, ascolto dal vivo di canzoni vere, canticchia o mima e sfida al buzzer. Da solo, tutti contro tutti, a squadre o con un conduttore.',
    regole: `<ul class="rules">
        <li><b>1 · Quiz musicale</b>: 4 risposte, 100 punti se giusta e fino a 50 di bonus velocità.</li>
        <li><b>2 · Ascolto dal vivo</b>: a turno un DJ scrive di nascosto la canzone e la fa partire dal suo Spotify, YouTube o radio, a volume alto. Gli altri scrivono titolo e artista: 100 punti il titolo, 50 l'artista, +50 se indovini tutto nei primi 10 secondi. Il DJ può accettare una risposta scritta in modo diverso.</li>
        <li><b>3 · Tararea o mima</b>: chi interpreta vede il titolo di una canzone famosa e lo fa indovinare canticchiando senza parole o con i gesti. 100 punti a chi indovina, 2 tentativi a testa.</li>
        <li><b>4 · Canta con la parola</b>: esce una parola, premi <b>BUZZ!</b> per primo e trova una canzone che la contiene o che le è legata: 150 punti. Se sbagli, la parola passa al prossimo che ha premuto.</li>
        <li><b>A squadre</b> tutti propongono, il <b>capitano</b> conferma la risposta. In caso di parità finale c'è un quiz di spareggio.</li>
        <li><b>Festa</b>: il conduttore fa il DJ, guida la serata, mostra lo schermo sulla TV e conferma i punti di mima e canto.</li>
        <li><b>Da solo</b>: quiz, allenamento di mimica e parole (l'ascolto dal vivo si fa in compagnia).</li></ul>`,
    modi: {
        squadre: { t: 'A squadre', ico: '🤝', d: 'Da 4 a 12, almeno 2 squadre con nome e colore.' },
        tutti: { t: 'Tutti contro tutti', ico: '⚔️', d: 'Da 2 a 12, stesse domande per tutti.' },
        festa: { t: 'Festa con conduttore', ico: '🎤', d: 'Il conduttore guida e proietta sulla TV.' },
        solo: { t: 'Da solo', ico: '🎧', d: 'Quiz e parole, con i tuoi record.' }
    },
    cfgDefault: { modo: 'squadre', squadre: 2, maxPl: 12, manche: [1, 2, 3, 4], nQuiz: 10, tQuiz: 15, nAudio: 8, tAscolto: 30, chiedi: 'titolo', nMima: 4, tMima: 30, stile: 'libera', nParole: 8, tBuzz: 10, diff: 'misto', generi: [], dec: 'tutti' },
    usaSquadre: c => c.modo === 'squadre' || c.modo === 'festa',
    pollMs: 2500,
    homeCfg(c) {
        if (c.modo !== 'solo') return '';
        return xHomeChips('Difficoltà', 'diff', BB_DIFF, c.diff) +
            bbChipsLista('Generi musicali', 'generi', BB_GENERI, bbGeneriScelti(c)) +
            xHomeChips('Decennio', 'dec', BB_DECENNI, c.dec) +
            bbChipsLista('Manche', 'manche', [[1, '❓ Quiz'], [3, '🙌 Allenamento mimica'], [4, '🔔 Parola']], c.manche.filter(n => n !== 2));
    },
    cfgHtml(c) {
        const m = c.manche;
        let h = (c.modo === 'squadre' || c.modo === 'festa' ? xStep('Numero di squadre', 'squadre', 2, 4, c.squadre) : '') +
            bbChipsLista('Manche da giocare', 'manche', [[1, '1 · Quiz'], [2, '2 · Ascolto dal vivo'], [3, '3 · Tararea o mima'], [4, '4 · Parola']], m) +
            xChips('Difficoltà', 'diff', BB_DIFF, c.diff) +
            bbChipsLista('Generi musicali', 'generi', BB_GENERI, bbGeneriScelti(c)) +
            xChips('Decennio', 'dec', BB_DECENNI, c.dec);
        if (m.includes(1)) h += xStep('Domande del quiz', 'nQuiz', 3, 20, c.nQuiz) + xChips('Tempo per domanda', 'tQuiz', [[10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s']], c.tQuiz);
        if (m.includes(2)) h += xStep('Canzoni dal vivo', 'nAudio', 3, 12, c.nAudio) +
            xChips('Tempo per rispondere', 'tAscolto', [[20, '20 s'], [30, '30 s'], [45, '45 s'], [60, '60 s'], [90, '90 s']], c.tAscolto) +
            xChips('Cosa indovinare', 'chiedi', [['titolo', 'Titolo'], ['artista', 'Artista'], ['entrambi', 'Entrambi']], c.chiedi);
        if (m.includes(3) && c.modo !== 'solo') h += xStep(c.modo === 'tutti' ? 'Prove di mimica (in tutto)' : 'Prove di mimica per squadra', 'nMima', 1, 6, c.nMima) +
            xChips('Tempo per interpretare', 'tMima', [[20, '20 s'], [30, '30 s'], [45, '45 s'], [60, '60 s']], c.tMima) +
            xChips('Come si interpreta', 'stile', Object.entries(BB_STILI).map(([k, v]) => [k, v[0]]), c.stile);
        if (m.includes(4)) h += xStep('Parole della manche finale', 'nParole', 3, 12, c.nParole) + xChips('Tempo per rispondere al buzzer', 'tBuzz', [[5, '5 s'], [10, '10 s'], [15, '15 s']], c.tBuzz);
        if (c.modo !== 'solo') h += xStep('Giocatori massimi', 'maxPl', 2, 12, c.maxPl);
        if (c.modo === 'festa') h += `<div class="hint" style="margin-top:8px">🎤 Chi crea la stanza fa il conduttore: non gioca, guida le manche e conferma i punti di mima e canto.</div>`;
        return h;
    },
    riassunto(c) {
        return `Manche: ${c.manche.map(n => BB_MANCHE[n].t).join(', ')} · difficoltà ${(BB_DIFF.find(d => d[0] === c.diff) || ['', ''])[1]} · ${c.generi.length ? c.generi.map(g => (BB_GENERI.find(x => x[0] === g) || ['', g])[1]).join(', ') : 'tutti i generi'}${c.dec !== 'tutti' ? ' · anni ' + c.dec : ''}`;
    },
    async dopoCreazione() { if (X.pub && X.pub.cfg.modo === 'solo') { bbSblocca(); await xOp('ready', { v: true }); await xOp('start'); } },
    // l'organizzatore porta con sé le domande già viste, così il server ne sceglie di nuove
    cfgCrea(c) { c.evita = bbViste(); return c; },
    onApplica(prima, p, v) {
        if (p && p.item && p.item.tipo === 'quiz' && p.item.id) bbSegnaVista(p.item.id);
        const k0 = prima && prima.phase === 'play' ? `${prima.mn}-${prima.ii}-${prima.stato}` : '';
        const k1 = p.phase === 'play' ? `${p.mn}-${p.ii}-${p.stato}` : '';
        if (k0 === k1) {
            // parola: tocca a me rispondere
            if (p.item && p.item.tipo === 'parola' && prima.item && prima.item.chi !== p.item.chi && p.item.chi === xMiaEnt(p)) { xSuona('via'); xVibra([60, 40, 60]); }
            return;
        }
        X.stato.sel = {}; X.stato.inviata = null;
        X.stato.cambioAt = Date.now();
        if (p.stato === 'rivela' && p.esito) {
            const io = xMiaEnt(p);
            const r = p.esito.res ? p.esito.res[io] : null;
            const ok = r ? r.pts > 0 || r.ok : p.esito.chi === io;
            if (r || p.esito.chi) { xSuona(ok ? 'ok' : 'no'); if (ok) xVibra(60); }
        }
        if (p.stato === 'intro') xSuona('bell');
        // il conduttore della festa parte con la vista da proiettare
        if (p.phase === 'play' && p.cfg.modo === 'festa' && p.hostId === X.me && X.stato.tv == null) X.stato.tv = true;
    },
    tick(p, v, ora) {
        // anello del timer
        const ring = document.getElementById('bbRing');
        if (ring && p.T && p.T.end) {
            const da = +ring.dataset.da, a = p.T.end;
            const fr = Math.max(0, Math.min(1, (a - ora) / Math.max(1, a - da)));
            ring.style.strokeDashoffset = (1 - fr) * 289;
            const s = document.getElementById('bbSec');
            if (s) { const n = Math.max(0, Math.ceil((a - ora) / 1000)); if (s.textContent !== String(n)) { s.textContent = n; if (n <= 3 && n > 0 && p.stato === 'q') xSuona('tic'); } }
            ring.parentNode.parentNode.classList.toggle('urg', a - ora < 5000);
        }
    },
    render(p, v, msg) {
        let inner = '';
        if (p.phase === 'play') inner = bbPlay(p, v, msg);
        else if (p.phase === 'final') inner = bbFinale(p, v, msg);
        return `<div class="bb${xOpt('anim', true) ? '' : ' calmo'}${X.stato.tv ? ' tv' : ''}">${inner}</div>` + bbBarra(p);
    }
});

function bbBarra(p) {
    const host = p.hostId === X.me;
    return `<div class="bb-barra">
        <button onclick="X.stato.tv=!X.stato.tv;xRender()">${X.stato.tv ? '📱 Vista telefono' : '📺 Schermo TV'}</button>
        <button onclick="xOptToggle('suoni')">${xOpt('suoni', true) ? '🔊 Suoni' : '🔇 Silenzioso'}</button>
        <button onclick="xOptToggle('anim')">${xOpt('anim', true) ? '✨ Animazioni' : '🐢 Animazioni ridotte'}</button>
        ${host && p.phase === 'play' ? `<button onclick="xOp('pause')">⏸ Pausa</button>` : ''}
    </div>`;
}
function bbRing(p, da) {
    const n = Math.max(0, Math.ceil((p.T.end - xOra()) / 1000));
    return `<div class="bb-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="bg"/><circle id="bbRing" data-da="${da}" cx="50" cy="50" r="46" class="fg" style="stroke-dashoffset:${(1 - Math.max(0, Math.min(1, (p.T.end - xOra()) / Math.max(1, p.T.end - da)))) * 289}"/></svg><b id="bbSec">${n}</b></div>`;
}
function bbTesta(p) {
    const m = BB_MANCHE[p.mn] || { t: '' };
    const io = xMiaEnt(p);
    const n = p.mn === 5 ? 'Spareggio' : `Manche ${p.mi + 1}/${p.manche.length}`;
    const prova = p.stato === 'q' || p.stato === 'rivela' ? ` · ${p.ii + 1}/${p.ni}` : '';
    return `<div class="bb-testa"><span>${n} · ${m.t}${prova}</span>${io && p.scores[io] != null ? `<b>${p.scores[io]} pt</b>` : ''}</div>`;
}
// un tocco arrivato subito dopo il cambio di schermata era destinato alla schermata precedente: si ignora
const bbAppena = () => Date.now() - (X.stato.cambioAt || 0) < 800;
function bbViste() { try { return JSON.parse(localStorage.getItem('beat_viste') || '[]'); } catch { return []; } }
function bbSegnaVista(id) {
    const l = bbViste().filter(x => x !== id); l.push(id);
    localStorage.setItem('beat_viste', JSON.stringify(l.slice(-250)));
}
const bbSelez = () => X.stato.sel || (X.stato.sel = {});
const bbK = v => `k:'${v.k || ''}'`;

function bbPlay(p, v, msg) {
    const ora = xOra();
    if (p.T.start && ora < p.T.start) return `<div class="bb-intro">${BB_SVG.microfono}<div class="bb-titolo">BEAT BATTLE</div>${bbEq(true)}</div>` + xHtmlCountdown(p, 'Alzate il volume!');
    let h = bbTesta(p) + msg;
    const host = p.hostId === X.me;
    const avanti = (t) => host ? `<button class="bb-btn sec" onclick="xOp('avanti')">${t || '⏭ Avanti'}</button>` : '';
    if (p.stato === 'intro') {
        const m = BB_MANCHE[p.mn];
        const tra = p.mn === 5 ? `<div class="bb-sotto">Tra: ${p.spar.ents.map(e => esc(xNomeEnt(p, e))).join(' · ')}</div>` : '';
        h += `<div class="bb-intro">${BB_SVG[m.ico]}<div class="bb-kicker">${p.mn === 5 ? 'Parità!' : 'Manche ' + (p.mi + 1)}</div><div class="bb-titolo">${m.t}</div>${bbEq(true)}<div class="bb-sotto">${m.d}</div>${tra}</div>`;
        if (p.mn === 3 && p.cfg.modo === 'solo') h += `<div class="hint center bb-chiaro">Allenamento facoltativo: niente punti.</div>${host ? `<button class="bb-btn sec" onclick="xOp('saltaManche')">⏭ Salta l'allenamento</button>` : ''}`;
        return h + avanti('⏭ Inizia subito');
    }
    if (p.stato === 'classifica') return h + bbClassifica(p, true) + avanti('⏭ Avanti');
    const it = p.item;
    if (p.stato === 'rivela') return h + bbRivela(p, v) + avanti('⏭ Avanti');
    if (it.tipo === 'quiz') h += bbQuiz(p, v);
    else if (it.tipo === 'live') h += bbLive(p, v);
    else if (it.tipo === 'mima') h += bbMima(p, v);
    else if (it.tipo === 'parola') h += bbParola(p, v);
    if (host) h += `<div class="bb-host"><button class="bb-btn sec" onclick="if(confirm('Chiudere questa prova e passare alla successiva?'))xOp('avanti')">⏭ Salta la prova</button></div>`;
    return h;
}

// a squadre: chi non è capitano propone, il capitano conferma
function bbRuolo(p) {
    const io = xMiaEnt(p);
    if (!io) return { gioca: false };
    if (p.mn === 5 && !p.spar.ents.includes(io)) return { gioca: false, spettatore: true };
    const sq = p.teams && X.def.usaSquadre(p.cfg);
    // chi conferma per la squadra lo dice il server (se il capitano fa il DJ, conferma un compagno)
    const cap = !sq || (X.v.confermo != null ? X.v.confermo : p.teams.some(t => t.cap === X.me));
    return { gioca: true, io, sq, cap };
}
function bbProposte(v) {
    if (!v.proposte || !v.proposte.length) return '';
    return `<div class="bb-prop"><b>Proposte della squadra</b>${v.proposte.map(x => `<span>${esc(x.chi)}: ${x.s != null ? BB_LETTERE[x.s] : esc([x.t, x.a].filter(y => y != null && y !== '').map(y => typeof y === 'number' ? '#' + (y + 1) : y).join(' · '))}</span>`).join('')}</div>`;
}
function bbStatoRisposte(p) {
    const dj = p.item && p.item.tipo === 'live' ? p.item.dj : null;
    const tot = p.mn === 5 ? p.spar.ents.length : (p.teams && X.def.usaSquadre(p.cfg) ? p.teams.filter(t => t.members.some(m => m !== dj)).length : p.players.filter(x => x.id !== dj).length);
    return `<div class="bb-conta">${p.risposto.length}/${tot} ${p.teams && X.def.usaSquadre(p.cfg) ? 'squadre hanno' : 'hanno'} risposto</div>`;
}

function bbQuiz(p, v) {
    const it = p.item, r = bbRuolo(p);
    const mia = v.mia ? v.mia.s : X.stato.inviata && X.stato.inviata.k === v.k ? X.stato.inviata.s : null;
    let h = `<div class="bb-q"><div class="bb-cat">${esc(it.cat)}</div>${bbRing(p, p.T.q0)}<div class="bb-dom">${esc(it.q)}</div></div>`;
    if (p.mn === 5 && !r.gioca) h += `<div class="hint center bb-chiaro">Spareggio tra ${p.spar.ents.map(e => esc(xNomeEnt(p, e))).join(' e ')}: guarda chi vince!</div>`;
    h += `<div class="bb-opts">${it.opts.map((o, i) => `<button class="bb-opt o${i}${mia === i ? ' sel' : ''}${bbSelez().q === i && mia == null ? ' prop' : ''}" ${!r.gioca || mia != null ? 'disabled' : ''} onclick="bbRispQuiz(${i})"><span>${BB_LETTERE[i]}</span>${esc(o)}</button>`).join('')}</div>`;
    if (r.gioca && r.sq && !r.cap) h += `<div class="hint center bb-chiaro">Tocca per <b>proporre</b>: conferma il capitano.</div>`;
    if (mia != null) h += `<div class="bb-ok">✔ Risposta inviata</div>`;
    return h + bbProposte(v) + bbStatoRisposte(p);
}
async function bbRispQuiz(i) {
    if (bbAppena()) return;
    if (X.pending) return;
    const p = X.pub, r = bbRuolo(p);
    X.pending = true; bbSelez().q = i;
    const j = await xOp('rispondi', { s: i, k: X.v.k });
    X.pending = false;
    if (j.ok && j.esito && j.esito.inviata) { X.stato.inviata = { k: X.v.k, s: i }; xSuona('tap'); xVibra(25); xRender(); }
    else if (j.ok && j.esito && j.esito.proposta) { X.msg = '💡 Proposta inviata al capitano'; xRender(); }
}

function bbLive(p, v) {
    const it = p.item, r = bbRuolo(p), dj = it.dj === X.me, host = p.hostId === X.me;
    const nomeDj = esc(xNomeEnt(p, it.dj));
    if (it.fase === 'scegli') {
        let h = `<div class="bb-q">${bbRing(p, p.T.end - 90000)}<div class="bb-cuffie">${BB_SVG.cuffie}${bbEq(true)}</div><div class="bb-kicker">DJ di turno</div><div class="bb-dom">${dj ? 'Tocca a te!' : nomeDj}</div></div>`;
        if (dj) {
            h += `<div class="bb-segreto"><div class="bb-sotto">Scegli una canzone e scrivila qui: la vedi solo tu</div>
                <div class="bb-form"><input class="inp" data-keep="bbLT" id="bbLT" maxlength="80" placeholder="Titolo" autocomplete="off">
                <input class="inp" data-keep="bbLA" id="bbLA" maxlength="60" placeholder="${p.cfg.chiedi === 'titolo' ? 'Artista (facoltativo)' : 'Artista'}" autocomplete="off"></div></div>
                <div class="hint center bb-chiaro">Poi falla partire dal tuo Spotify, YouTube o radio, a volume alto, e premi il pulsante.</div>
                <button class="bb-btn" onclick="bbBrano()">▶ La musica è partita!</button>`;
        } else h += `<div class="hint center bb-chiaro">🎧 ${nomeDj} sta scegliendo una canzone… preparatevi ad ascoltare!</div>`;
        return h;
    }
    let h = `<div class="bb-q">${bbRing(p, p.T.q0)}<div class="bb-cuffie">${BB_SVG.cuffie}${bbEq(true)}</div><div class="bb-kicker">In onda · DJ ${nomeDj}</div><div class="bb-sotto">Che canzone è?</div></div>`;
    if (dj) {
        const b = v.mioBrano || {};
        return h + `<div class="bb-segreto"><div class="bb-sotto">Stai facendo ascoltare</div><div class="bb-dom">${esc(b.titolo || '')}</div><div class="bb-sotto">${esc(b.artista || '')}</div></div>
            <div class="hint center bb-chiaro">Tieni la musica accesa finché scade il tempo.</div>
            <button class="bb-btn sec" onclick="if(confirm('Far ripartire il tempo? Le risposte già date si cancellano.'))xOp('ripeti',{${bbK(v)}})">🔁 La musica si è fermata: riparti</button>` + bbStatoRisposte(p);
    }
    if (!r.gioca) return h + `<div class="hint center bb-chiaro">${r.spettatore ? 'Guarda la sfida!' : 'Ascolta e goditi la sfida.'}</div>` + bbStatoRisposte(p);
    if (v.mia || (X.stato.inviata && X.stato.inviata.k === v.k)) return h + `<div class="bb-ok">✔ Risposta inviata</div>` + bbProposte(v) + bbStatoRisposte(p);
    h += `<div class="bb-form">${it.chiedi !== 'artista' ? `<input class="inp" data-keep="bbT" id="bbT" maxlength="80" placeholder="Titolo della canzone" autocomplete="off">` : ''}
        ${it.chiedi !== 'titolo' ? `<input class="inp" data-keep="bbA" id="bbA" maxlength="60" placeholder="Artista" autocomplete="off">` : ''}
        <button class="bb-btn" onclick="bbRispLive()">${r.sq && !r.cap ? '💡 Proponi' : '✔ Invia'}</button></div>`;
    if (r.sq && !r.cap) h += `<div class="hint center bb-chiaro">La tua proposta va a chi conferma per la squadra.</div>`;
    return h + bbProposte(v) + bbStatoRisposte(p);
}
async function bbBrano() {
    if (bbAppena()) return;
    if (X.pending) return;
    const t = (document.getElementById('bbLT') || {}).value || '', a = (document.getElementById('bbLA') || {}).value || '';
    if (!t.trim()) { X.msg = 'Scrivi il titolo della canzone'; xRender(); return; }
    X.pending = true;
    await xOp('brano', { titolo: t, artista: a, k: X.v.k });
    X.pending = false;
}
async function bbRispLive() {
    if (bbAppena()) return;
    if (X.pending) return;
    const it = X.pub.item;
    const t = (document.getElementById('bbT') || {}).value || '', a = (document.getElementById('bbA') || {}).value || '';
    if (it.chiedi !== 'artista' && !t.trim()) { X.msg = 'Scrivi il titolo'; xRender(); return; }
    if (it.chiedi !== 'titolo' && !a.trim()) { X.msg = 'Scrivi l\'artista'; xRender(); return; }
    X.pending = true;
    const j = await xOp('rispondi', { t, a, k: X.v.k });
    X.pending = false;
    if (j.ok && j.esito && j.esito.inviata) { X.stato.inviata = { k: X.v.k }; xSuona('tap'); xVibra(25); xRender(); }
    else if (j.ok && j.esito && j.esito.proposta) { X.msg = '💡 Proposta inviata'; xRender(); }
}

function bbMima(p, v) {
    const it = p.item, host = p.hostId === X.me, io = xMiaEnt(p);
    const chi = esc(xNomeEnt(p, it.pr)), sq = it.pe[0] === 't' ? esc(xNomeEnt(p, it.pe)) : '';
    const stile = BB_STILI[it.stile];
    const sonoIo = it.pr === X.me;
    let h = '';
    if (it.allena) {
        return `<div class="bb-q">${bbRing(p, p.T.q0 || p.T.end - 15000)}<div class="bb-kicker">Allenamento</div><div class="bb-segreto"><div class="bb-sotto">La canzone è</div><div class="bb-dom">${esc((v.segreto || {}).titolo || '')}</div><div class="bb-sotto">${esc((v.segreto || {}).artista || '')}</div></div>
            <div class="hint center bb-chiaro" style="margin-top:10px">1. Prova a <b>canticchiarla senza parole</b>.<br>2. Poi prova a <b>mimare il titolo</b> davanti allo specchio, parola per parola.</div>
            <button class="bb-btn" onclick="xOp('fatto',{${bbK(v)}})">✔ Fatto, avanti</button></div>`;
    }
    const segreto = v.segreto ? `<div class="bb-segreto"><div class="bb-sotto">${sonoIo ? 'Fai indovinare' : 'Il brano da indovinare (solo tu lo vedi)'}</div><div class="bb-dom">${esc(v.segreto.titolo)}</div><div class="bb-sotto">${esc(v.segreto.artista)}${v.segreto.anno ? ' · ' + v.segreto.anno : ''}</div></div>` : '';
    if (it.fase === 'prep') {
        h += `<div class="bb-q">${BB_SVG.mani}<div class="bb-kicker">${stile[0]}</div><div class="bb-dom">${sonoIo ? 'Tocca a te!' : `Interpreta ${chi}${sq ? ' per ' + sq : ''}`}</div><div class="bb-sotto">${stile[1]}</div></div>` + segreto;
        if (sonoIo) h += `<div class="hint center bb-chiaro">Non far vedere lo schermo! Quando sei pronto premi Via.</div>`;
        if (sonoIo || host) h += `<button class="bb-btn" onclick="xOp('via',{${bbK(v)}})">▶ Via! Parte il tempo</button>`;
        else h += `<div class="hint center bb-chiaro">Pronti a guardare e ascoltare: si parte tra poco.</div>`;
        return h;
    }
    h += `<div class="bb-q">${bbRing(p, p.T.q0)}<div class="bb-kicker">${stile[0]} · ${chi}${sq ? ' · ' + sq : ''}</div></div>` + segreto;
    if (p.cfg.modo === 'festa') {
        if (host) h += `<div class="bb-giudice"><button class="bb-btn ok" onclick="xOp('giudica',{ok:true,${bbK(v)}})">✔ Indovinato!</button><button class="bb-btn sec" onclick="xOp('passa',{${bbK(v)}})">⏭ Passa</button></div><div class="hint center bb-chiaro">Conferma quando la squadra dice il titolo giusto.</div>`;
        else if (!sonoIo) h += `<div class="hint center bb-chiaro">Dite il titolo ad alta voce: conferma il conduttore.</div>`;
        if (sonoIo) h += `<button class="bb-btn sec" onclick="xOp('passa',{${bbK(v)}})">🙅 Passa</button>`;
        return h;
    }
    if (sonoIo) return h + `<div class="hint center bb-chiaro">${stile[1]} I compagni rispondono dal loro telefono.</div><button class="bb-btn sec" onclick="xOp('passa',{${bbK(v)}})">🙅 Passa</button>`;
    const squadraPe = it.pe[0] === 't' ? p.teams[+it.pe.slice(1)] : null;
    const possoRispondere = io && (!squadraPe || squadraPe.members.length < 2 || io === it.pe);
    if (!possoRispondere) return h + `<div class="hint center bb-chiaro">Tocca a ${sq || chi}: guardate e fate il tifo!</div>`;
    const usati = it.tent[io] || 0;
    if (usati >= 2) return h + `<div class="hint center bb-chiaro">Hai usato i tuoi 2 tentativi.</div>`;
    h += `<div class="bb-lbl">Qual è la canzone? · ${2 - usati} tentativ${2 - usati === 1 ? 'o' : 'i'}</div><div class="bb-opts">${it.opts.map((o, i) => `<div class="bb-optr"><button class="bb-opt o${i % 4}" onclick="bbRispMima(${i})"><span>${BB_LETTERE[i]}</span>${esc(o)}</button></div>`).join('')}</div>
        <div class="bb-form"><input class="inp" data-keep="bbM" id="bbM" maxlength="60" placeholder="…oppure scrivi il titolo" autocomplete="off" onkeydown="if(event.key==='Enter')bbRispMima(null)"><button class="bb-btn" onclick="bbRispMima(null)">✔ Invia</button></div>`;
    if (squadraPe && squadraPe.cap === X.me) h += `<button class="bb-btn sec" onclick="xOp('passa',{${bbK(v)}})">⏭ La squadra passa</button>`;
    return h;
}
async function bbRispMima(i) {
    if (bbAppena()) return;
    if (X.pending) return;
    const dati = { k: X.v.k };
    if (i == null) { const t = (document.getElementById('bbM') || {}).value || ''; if (!t.trim()) return; dati.testo = t; } else dati.s = i;
    X.pending = true;
    const j = await xOp('rispondi', dati);
    X.pending = false;
    if (j.ok && j.esito && j.esito.ok === false) { X.msg = j.esito.rimasti > 0 ? '❌ No! Ti resta un tentativo' : '❌ No! Tentativi finiti'; xSuona('no'); xVibra(120); const el = document.getElementById('bbM'); if (el) el.value = ''; xRender(); }
}

function bbParola(p, v) {
    const it = p.item, io = xMiaEnt(p), host = p.hostId === X.me;
    let h = `<div class="bb-q">${bbRing(p, it.fase === 'risp' ? p.T.end - p.cfg.tBuzz * 1000 - (p.cfg.modo === 'solo' ? 5000 : 0) : p.T.end - 15000)}<div class="bb-kicker">La parola è</div><div class="bb-parola">${esc(it.parola).toUpperCase()}</div>
        <div class="bb-sotto">${p.cfg.modo === 'festa' ? 'Cantate una canzone che contiene questa parola o che le è legata!' : 'Trova una canzone che contiene questa parola o che le è legata.'}</div></div>`;
    if (it.ultimoErrore && it.fase === 'risp') h += `<div class="bb-errore">❌ ${esc(xNomeEnt(p, it.ultimoErrore.e))}: «${esc(it.ultimoErrore.scelto || '')}» non va bene</div>`;
    if (it.coda.length && p.cfg.modo !== 'solo') h += `<div class="bb-coda">${it.coda.map((e, i) => `<span class="${e === it.chi ? 'on' : ''}${it.falliti.includes(e) ? ' ko' : ''}">${i + 1}. ${esc(xNomeEnt(p, e))}</span>`).join('')}</div>`;
    if (it.fase === 'risp' && it.chi === io && p.cfg.modo !== 'festa') {
        h += `<div class="bb-turno">🎤 Tocca a te! Scegli o scrivi la canzone</div>`;
        if (v.opz) h += `<div class="bb-opts">${v.opz.map((o, i) => `<button class="bb-opt o${i}" onclick="bbRispParola(${i})"><span>${BB_LETTERE[i]}</span>${esc(o)}</button>`).join('')}</div>`;
        h += `<div class="bb-form"><input class="inp" data-keep="bbP" id="bbP" maxlength="60" placeholder="…oppure scrivi il titolo" autocomplete="off" onkeydown="if(event.key==='Enter')bbRispParola(null)"><button class="bb-btn" onclick="bbRispParola(null)">✔ Invia</button></div>`;
        return h;
    }
    if (it.fase === 'risp') {
        h += `<div class="bb-turno altro">${p.cfg.modo === 'festa' ? '🎶 Canta' : '⏳ Risponde'}: <b>${esc(xNomeEnt(p, it.chi))}</b></div>`;
        if (p.cfg.modo === 'festa' && host) h += `<div class="bb-giudice"><button class="bb-btn ok" onclick="xOp('giudica',{ok:true,${bbK(v)}})">✔ Valida · 150</button><button class="bb-btn ko" onclick="xOp('giudica',{ok:false,${bbK(v)}})">✘ Non valida</button></div>`;
    }
    if (p.cfg.modo === 'festa' && host && v.esempi) h += `<div class="bb-prop"><b>Per esempio</b>${v.esempi.map(x => `<span>${esc(x)}</span>`).join('')}</div>`;
    const possoPremere = io && !it.coda.includes(io) && !it.falliti.includes(io);
    if (possoPremere) h += `<button class="bb-buzz${it.fase === 'risp' ? ' coda' : ''}" onclick="bbBuzz(this)"><span>BUZZ!</span>${it.fase === 'risp' ? '<small>mettiti in coda</small>' : ''}</button>`;
    else if (io && it.coda.includes(io) && it.chi !== io && !it.falliti.includes(io)) h += `<div class="bb-ok">🔔 Sei in coda: posizione ${it.coda.indexOf(io) + 1}</div>`;
    else if (io && it.falliti.includes(io)) h += `<div class="hint center bb-chiaro">Hai già provato con questa parola.</div>`;
    return h;
}
async function bbBuzz(btn) {
    if (bbAppena()) return;
    if (X.pending) return;
    X.pending = true;
    if (btn) btn.classList.add('premuto');
    bbSuonoBuzz(); xVibra(70);
    const j = await xOp('buzz', { k: X.v.k });
    X.pending = false;
    if (j.ok && j.esito) { X.msg = j.esito.pos === 1 ? '🔔 Primo! Tocca a te' : `🔔 Sei ${j.esito.pos}° in coda`; xRender(); setTimeout(() => { if (X.msg.startsWith('🔔')) { X.msg = ''; xRender(); } }, 2500); }
}
async function bbRispParola(i) {
    if (bbAppena()) return;
    if (X.pending) return;
    const dati = { k: X.v.k };
    if (i == null) { const t = (document.getElementById('bbP') || {}).value || ''; if (!t.trim()) return; dati.testo = t; } else dati.s = i;
    X.pending = true;
    await xOp('rispondi', dati);
    X.pending = false;
}

function bbRivela(p, v) {
    const it = p.item, e = p.esito, io = xMiaEnt(p);
    let h = '';
    if (it.tipo === 'quiz') {
        const r = e.res[io];
        h += `<div class="bb-q"><div class="bb-cat">${esc(it.cat)}</div><div class="bb-dom">${esc(it.q)}</div></div>
            <div class="bb-opts">${it.opts.map((o, i) => `<div class="bb-opt o${i} ${i === e.giusta ? 'giusta' : r && r.s === i ? 'sbagliata' : 'spenta'}"><span>${BB_LETTERE[i]}</span>${esc(o)}</div>`).join('')}</div>
            ${r ? `<div class="bb-esito ${r.ok ? 'ok' : 'ko'}">${r.ok ? (p.mn === 5 ? '✔ Giusto!' : `✔ Giusto! +${r.pts}`) : r.nr ? '⏰ Nessuna risposta' : '✘ Sbagliato'}</div>` : ''}
            <div class="bb-spieg">💡 ${esc(e.spieg)}</div>`;
        if (p.mn === 5) h += `<div class="bb-esito ${p.spar.vincitore ? 'ok' : 'ko'}">${p.spar.vincitore ? `🏆 Spareggio vinto da ${esc(xNomeEnt(p, p.spar.vincitore))}` : 'Nessuno ha indovinato: si prova ancora'}</div>`;
    } else if (it.tipo === 'live') {
        if (e.saltato) h += `<div class="bb-q">${BB_SVG.cuffie}<div class="bb-kicker">Prova saltata</div><div class="bb-sotto">${esc(xNomeEnt(p, e.dj))} non ha scelto una canzone in tempo.</div></div>`;
        else {
            const giudice = e.dj === X.me || p.hostId === X.me;
            h += `<div class="bb-q bb-svela">${BB_SVG.cuffie}<div class="bb-kicker">Era</div><div class="bb-dom">${esc(e.titolo)}</div><div class="bb-sotto">${esc(e.artista || '')}</div></div>`;
            const r = e.res[io];
            if (r) h += `<div class="bb-esito ${r.pts ? 'ok' : 'ko'}">${r.nr ? '⏰ Nessuna risposta' : [r.tOk != null ? (r.tOk ? '✔ Titolo' : '✘ Titolo') : '', r.aOk != null ? (r.aOk ? '✔ Artista' : '✘ Artista') : ''].filter(Boolean).join(' · ') + (r.pts ? ` · +${r.pts}` : '')}</div>`;
            const righe = Object.entries(e.res).filter(([, x]) => !x.nr);
            if (righe.length) h += `<div class="bb-live-r">${giudice ? '<div class="bb-lbl">Tocca ✔ o ✘ per correggere</div>' : ''}${righe.map(([ent, x]) => `<div class="bb-lr"><b>${esc(xNomeEnt(p, ent))}</b>
                ${x.tOk != null ? `<button class="${x.tOk ? 'ok' : 'ko'}" ${giudice ? `onclick="xOp('correggi',{e:'${ent}',campo:'t'})"` : 'disabled'}>${x.tOk ? '✔' : '✘'} ${esc(x.t || '—')}</button>` : ''}
                ${x.aOk != null ? `<button class="${x.aOk ? 'ok' : 'ko'}" ${giudice ? `onclick="xOp('correggi',{e:'${ent}',campo:'a'})"` : 'disabled'}>${x.aOk ? '✔' : '✘'} ${esc(x.a || '—')}</button>` : ''}<span>+${x.pts}</span></div>`).join('')}</div>`;
        }
        return h;
    } else if (it.tipo === 'mima') {
        h += `<div class="bb-q bb-svela">${BB_SVG.mani}<div class="bb-kicker">${e.ok ? 'Indovinato!' : it.allena ? 'Allenamento' : 'Nessuno ha indovinato'}</div><div class="bb-dom">${esc(e.titolo)}</div><div class="bb-sotto">${esc(e.artista)}${e.anno ? ' · ' + e.anno : ''}</div></div>`;
        if (e.ok) h += `<div class="bb-esito ok">🎉 ${esc(xNomeEnt(p, e.chi))} +100${e.chi !== e.pe ? ` · ${esc(xNomeEnt(p, e.pe))} +50` : ''}</div>`;
    } else if (it.tipo === 'parola') {
        h += `<div class="bb-q"><div class="bb-kicker">La parola era</div><div class="bb-parola">${esc(e.parola).toUpperCase()}</div></div>`;
        h += e.ok ? `<div class="bb-esito ok">🎉 ${esc(xNomeEnt(p, e.chi))} +150${e.scelto ? ` · «${esc(e.scelto)}»` : ''}</div>` : `<div class="bb-esito ko">${e.annullato ? 'Risposta annullata da chi conduce' : 'Nessun punto per questa parola'}</div>`;
        if (e.ok && p.hostId === X.me && p.cfg.modo !== 'festa') h += `<button class="bb-btn sec" onclick="if(confirm('Annullare i 150 punti? (per esempio se la canzone non esiste)'))xOp('correggi',{})">✘ Annulla: la canzone non vale</button>`;
        h += `<div class="bb-prop"><b>Per esempio</b>${e.validi.slice(0, 6).map(x => `<span>${esc(x)}</span>`).join('')}</div>`;
    }
    if (e.res && Object.keys(e.res).length > 1) {
        h += `<div class="bb-risultati">${Object.entries(e.res).map(([ent, r]) => `<span class="${r.pts > 0 || r.ok ? 'ok' : 'ko'}${ent === io ? ' io' : ''}">${esc(xNomeEnt(p, ent))} ${r.pts ? '+' + r.pts : r.ok ? '✔' : '✘'}</span>`).join('')}</div>`;
    }
    return h;
}

function bbClassifica(p, conTitolo) {
    const io = xMiaEnt(p);
    const ents = Object.keys(p.scores).sort((a, b) => p.scores[b] - p.scores[a]);
    const max = Math.max(1, ...ents.map(e => p.scores[e]));
    const prossima = p.mi + 1 < p.manche.length ? BB_MANCHE[p.manche[p.mi + 1]].t : null;
    return `${conTitolo ? `<div class="bb-q"><div class="bb-kicker">Fine manche ${p.mi + 1}</div><div class="bb-dom">Classifica</div></div>` : ''}
        <div class="bb-class">${ents.map((e, i) => { const s = p.stat[e] || { m: [0, 0, 0, 0] }; const col = e[0] === 't' && p.teams ? (p.teams[+e.slice(1)].color || XSQ_COL[+e.slice(1)]) : ''; return `<div class="bb-cr${e === io ? ' io' : ''}"><span class="pos">${XMEDAL[i] || i + 1}</span><span class="nm">${col ? `<i style="background:${col}"></i>` : ''}${esc(xNomeEnt(p, e))}</span><span class="bar"><i style="width:${Math.round(100 * p.scores[e] / max)}%"></i></span><b>${p.scores[e]}</b>${p.mn && p.mn <= 4 ? `<small>+${s.m[p.mn - 1]}</small>` : ''}</div>`; }).join('')}</div>
        ${prossima ? `<div class="hint center bb-chiaro">Prossima manche: <b>${prossima}</b></div>` : ''}`;
}

function bbFinale(p, v, msg) {
    const host = p.hostId === X.me, io = xMiaEnt(p);
    const f = p.finale || [];
    const vinc = p.vincitore ? f.find(r => r.e === p.vincitore) : null;
    let rec = '';
    if (p.cfg.modo === 'solo' && f[0]) {
        const k = 'beat_record_' + p.cfg.diff;
        const prima = +localStorage.getItem(k) || 0;
        if (!X.stato.recordVisto || X.stato.recordVisto !== p.rev) {
            X.stato.recordVisto = p.rev;
            X.stato.nuovoRecord = f[0].pts > prima;
            if (f[0].pts > prima) localStorage.setItem(k, f[0].pts);
            X.stato.recordPrima = prima;
        }
        rec = `<div class="bb-esito ${X.stato.nuovoRecord ? 'ok' : ''}">${X.stato.nuovoRecord ? `🏅 Nuovo record personale (difficoltà ${p.cfg.diff})!` : `Il tuo record (difficoltà ${p.cfg.diff}): ${Math.max(X.stato.recordPrima || 0, f[0].pts)} punti`}</div>`;
    }
    const righe = f.map(r => ({ nome: r.name, pts: r.pts }));
    let h = `<div class="bb-q bb-vince">${BB_SVG.coppa}<div class="bb-kicker">${p.cfg.modo === 'solo' ? 'Partita finita' : vinc ? 'Vince' : 'Pari merito'}</div><div class="bb-titolo">${p.cfg.modo === 'solo' ? f[0].pts + ' punti' : vinc ? esc(vinc.e[0] === 't' ? xNomeEnt(p, vinc.e) : vinc.name) : f.filter(r => r.pts === f[0].pts).map(r => esc(r.name)).join(' · ')}</div>${vinc && p.spar && p.spar.vincitore ? '<div class="bb-sotto">dopo lo spareggio</div>' : ''}${bbEq(true)}</div>` + rec;
    if (p.cfg.modo !== 'solo') h += xPodio(righe);
    h += msg;
    const manche = p.manche;
    h += `<div class="bb-tab" style="--n:${manche.length + 3}"><div class="bb-tr th"><span>#</span><span>${p.teams && X.def.usaSquadre(p.cfg) ? 'Squadra' : 'Giocatore'}</span>${manche.map(n => `<span title="${BB_MANCHE[n].t}">M${n}</span>`).join('')}<span>✔</span><span>✘</span><span>Tot</span></div>
        ${f.map((r, i) => `<div class="bb-tr${r.e === io ? ' io' : ''}"><span>${XMEDAL[i] || i + 1}</span><span>${esc(r.e[0] === 't' ? xNomeEnt(p, r.e) : r.name)}</span>${manche.map(n => `<span>${r.m[n - 1]}</span>`).join('')}<span>${r.ok}</span><span>${r.ko}</span><b>${r.pts}</b></div>`).join('')}</div>`;
    const mg = p.migliori || {};
    if (mg.quiz || mg.audio) h += `<div class="bb-migliori">${mg.quiz ? `<div>❓ Miglior quiz<b>${mg.quiz.nomi.map(esc).join(', ')}</b><small>${mg.quiz.pts} punti</small></div>` : ''}${mg.audio ? `<div>🎧 Miglior orecchio dal vivo<b>${mg.audio.nomi.map(esc).join(', ')}</b><small>${mg.audio.pts} punti</small></div>` : ''}</div>`;
    if (host) {
        h += `<div class="bb-fine">
            <button class="bb-btn" onclick="bbRivincita()">🔁 Rivincita</button>
            ${p.cfg.modo === 'solo' ? '' : `<button class="bb-btn sec" onclick="xOp('again')">🏠 Torna alla stanza</button>`}
            ${p.teams && X.def.usaSquadre(p.cfg) ? `<button class="bb-btn sec" onclick="bbCambiaSquadre()">🔀 Cambia squadre</button>` : ''}
            <button class="bb-btn sec" onclick="bbCambiaGenere()">🎼 Cambia genere musicale</button>
            <button class="bb-btn sec" onclick="bbNuova()">✨ Nuova partita</button></div>`;
    } else h += `<div class="hint center bb-chiaro">Chi ha creato la stanza può avviare la rivincita.</div><button class="bb-btn sec" onclick="bbNuova()">✨ Nuova partita</button>`;
    return h;
}
async function bbRivincita() {
    bbSblocca();
    if (X.pub.cfg.modo === 'solo') return xRigioca();
    await xOp('again');
    await xOp('ready', { v: true });
    const j = await xOp('start');
    if (!j.ok) X.msg = (j.error || '') + ' · Siete tornati nella stanza.';
}
async function bbCambiaSquadre() { await xOp('again'); await xOp('shuffle'); X.msg = '🔀 Squadre rimescolate: puoi spostare i giocatori a mano.'; xRender(); }
async function bbCambiaGenere() {
    if (X.pub.cfg.modo === 'solo') { xEsci(); xApri('beat'); return; }
    await xOp('again'); X.msg = '🎼 Scegli i generi nelle impostazioni qui sotto'; xRender();
}
function bbNuova() { xEsci(); xApri('beat'); }
