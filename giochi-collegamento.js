// ═════════════════════ IL COLLEGAMENTO SEGRETO ═════════════════════
// Tre parole, un legame nascosto. Enigmi, soluzioni e punteggi stanno sul server.
const COLL_CAT = {
    cg: 'Cultura generale', cin: 'Cinema e TV', mus: 'Musica', spo: 'Sport', ani: 'Animali', geo: 'Geografia',
    sto: 'Storia', sci: 'Scienza', cib: 'Cibo', col: 'Colori', tec: 'Tecnologia', esp: 'Espressioni', cur: 'Curiosità', cre: 'Ragionamento creativo',
    stanza: 'Enigma della stanza', giocatori: 'Enigma di un giocatore'
};
const COLL_DIFF = { f: 'Facile', m: 'Medio', d: 'Difficile', e: 'Esperto' };
const COLL_ICO = ['🧩', '🔗', '🗝️'];
const COLL_LIVELLI = [['facile', '🟢 Facile'], ['medio', '🟡 Intermedio'], ['difficile', '🟠 Difficile'], ['esperto', '🔴 Esperto'], ['misti', '🎲 Misto']];

function collEnigmiSalvati() { try { return JSON.parse(localStorage.getItem('coll_miei') || '[]'); } catch (e) { return []; } }

xRegistra({
    id: 'collegamento', titolo: 'The Link', icona: 'collegamento', colori: ['#7c3aed', '#f59e0b'],
    intro: 'Tre parole apparentemente scollegate. Qual è il legame segreto? Chi lo trova prima e con meno indizi vince.',
    regole: `<ul class="rules">
        <li>Tutti vedono le stesse <b>tre parole</b> nello stesso momento. Scrivi sul tuo telefono <b>cosa le collega</b>.</li>
        <li>Con gli indizi automatici, a 8, 16 e 24 secondi compare un aiuto. Puoi anche <b>chiederlo prima</b>: costa punti solo a te.</li>
        <li>Punti: <b>100</b> senza indizi, 75 con uno, 50 con due, 25 con tre. Più un <b>bonus velocità</b> fino a 20. Ogni risposta sbagliata toglie 5 punti.</li>
        <li>Plurali, accenti e maiuscole non contano. Le risposte troppo generiche non valgono.</li>
        <li><b>A squadre</b>: i compagni suggeriscono in privato, il capitano invia la risposta.</li>
        <li><b>Maestro degli Enigmi</b>: a turno un giocatore inventa l'enigma. Prende un bonus se lo indovinano alcuni, ma non tutti.</li>
        <li><b>Contro l'app</b>: giochi da solo contro un avversario virtuale. Puoi sceglierne la bravura.</li>
        <li><b>Sfida lampo</b>: risolvi più enigmi che puoi nel tempo a disposizione. Ogni errore ti blocca per 3 secondi.</li></ul>`,
    modi: {
        solo: { t: 'Contro l\'app', ico: '🤖', d: 'Giochi da solo contro un avversario virtuale.' },
        tutti: { t: 'Tutti contro tutti', ico: '🧩', d: 'Stesse tre parole per tutti, ognuno risponde dal suo telefono.' },
        squadre: { t: 'A squadre', ico: '🤝', d: 'Ci si consulta in squadra, il capitano conferma la risposta.' },
        maestro: { t: 'Maestro degli Enigmi', ico: '🎩', d: 'A turno un giocatore inventa l\'enigma per gli altri.' },
        lampo: { t: 'Sfida lampo', ico: '⚡', d: 'Più enigmi possibili nel tempo: risposta giusta, subito il prossimo.' }
    },
    cfgDefault: { forza: 'normale', modo: 'tutti', diff: 'misti', cats: [], round: 8, tempo: 30, indizi: 'auto', bonus: 50, squadre: 2, lampo: 60, maxPl: 12, giro: true },
    usaSquadre: c => c.modo === 'squadre',
    conVoce: false,
    cfgHtml(c, p) {
        const cats = Object.entries(COLL_CAT).filter(([k]) => !['stanza', 'giocatori'].includes(k));
        const sel = c.cats || [];
        return (c.modo === 'solo' ? xChips('Bravura dell\'app', 'forza', [['facile', '😴 Distratta'], ['normale', '🙂 Normale'], ['forte', '🧠 Geniale']], c.forza) : '') + xChips('Livello', 'diff', COLL_LIVELLI, c.diff) +
            `<div class="k-set col"><span>Categorie</span><div class="chips-wrap">
                <button class="chip-cat${!sel.length ? ' on' : ''}" onclick="xCfg('cats',[])">Tutte</button>
                ${cats.map(([k, t]) => `<button class="chip-cat${sel.includes(k) ? ' on' : ''}" onclick='collCat(${JSON.stringify(k)})'>${t}</button>`).join('')}</div></div>` +
            (c.modo === 'lampo'
                ? xChips('Durata della sfida', 'lampo', [[30, '30 s'], [60, '60 s'], [90, '90 s'], [120, '2 min']], c.lampo) + xStep('Numero di sfide', 'round', 1, 10, c.round)
                : (c.modo === 'maestro' ? xChips('Manche', 'giro', [[true, 'Un giro: ognuno crea un enigma'], [false, 'Numero fisso']], c.giro) : '') +
                  (c.modo !== 'maestro' || !c.giro ? xStep('Numero di enigmi', 'round', 1, 20, c.round) : '') +
                  xChips('Tempo per enigma', 'tempo', [[30, '30 s'], [45, '45 s'], [60, '1 min'], [90, '1:30']], c.tempo) +
                  xChips('Indizi', 'indizi', [['auto', 'Automatici'], ['richiesta', 'Solo su richiesta']], c.indizi) +
                  (c.modo === 'maestro' ? xChips('Bonus al Maestro', 'bonus', [[0, 'Nessuno'], [25, '25'], [50, '50'], [100, '100']], c.bonus) : '') +
                  (c.modo === 'squadre' ? xStep('Numero di squadre', 'squadre', 2, 4, c.squadre) : '')) +
            xStep('Giocatori massimi', 'maxPl', 2, 12, c.maxPl) +
            `<details class="inf-new" style="margin-top:12px"><summary>➕ Enigmi della stanza (${p.nExtra || 0})</summary>
                <div class="hint" style="font-size:12px;margin:6px 0">Gli enigmi che aggiungi escono per primi in questa partita. Solo tu li vedi.</div>
                ${collFormEnigma('add')}
                <button class="big-btn" style="margin-top:8px;padding:12px;font-size:15px" onclick="collAggiungi()">Aggiungi enigma</button>
                ${collEnigmiSalvati().length ? `<button class="link-btn" onclick="collRicarica()">↻ Ricarica i miei ${collEnigmiSalvati().length} enigmi salvati</button>` : ''}
            </details>`;
    },
    riassunto(c) {
        const d = { misti: 'difficoltà mista', facile: 'facile', medio: 'media', difficile: 'difficile', esperto: 'esperto' }[c.diff];
        return c.modo === 'lampo' ? `${c.lampo} secondi a sfida · ${c.round} sfide · ${d}`
            : `${c.modo === 'maestro' && c.giro ? 'un enigma a testa' : c.round + ' enigmi'} · ${c.tempo} s ciascuno · indizi ${c.indizi === 'auto' ? 'automatici' : 'su richiesta'} · ${d}${(c.cats || []).length ? ' · ' + c.cats.map(k => COLL_CAT[k]).join(', ') : ''}`;
    },
    homeCfg(c) {
        return xHomeChips('Livello', 'diff', COLL_LIVELLI, c.diff) +
            (c.modo === 'solo' ? xHomeChips('Bravura dell\'app', 'forza', [['facile', '😴 Distratta'], ['normale', '🙂 Normale'], ['forte', '🧠 Geniale']], c.forza) : '');
    },
    async dopoCreazione() { if (X.pub && X.pub.cfg.modo === 'solo') { await xOp('ready', { v: true }); await xOp('start'); } },
    onApplica(prima, p, v) {
        if (!prima) return;
        if (p.phase === 'play' && prima.phase !== 'play') { X.stato.risp = ''; X.stato.hintVisti = 0; }
        const nh = (v.hints || []).length;
        if (p.phase === 'play' && nh > (X.stato.hintVisti || 0)) { if (X.stato.hintVisti != null) { xSuona('bell'); xVibra(30); } X.stato.hintVisti = nh; }
        if (p.phase === 'reveal' && prima.phase === 'play') xSuona('pop');
    },
    tick(p, v, ora) {
        // quando scatta un indizio automatico si chiede al server il suo testo
        if (p.phase === 'play' && p.cfg.indizi === 'auto' && p.T.start) {
            const n = [8, 16, 24].filter(s => ora - p.T.start >= s * p.cfg.tempo / 30 * 1000).length;
            if (n > (X.stato.hintChiesti || 0)) { X.stato.hintChiesti = n; xAggiorna(); }
        }
        if (p.phase === 'play' && !p.T.start) return;
        const lk = document.getElementById('collLock');
        if (lk && v.lampo) { const r = v.lampo.lock - ora; if (r <= 0) { X.stato.lockFinito = true; xRender(); } else lk.textContent = Math.ceil(r / 1000); }
    },
    render(p, v, msg) {
        return ({ play: collPlay, crea: collCrea, lampo: collLampo, reveal: collReveal, final: collFinale }[p.phase] || (() => ''))(p, v, msg);
    },
    onSquadra(payload) {
        // i compagni vedono subito il suggerimento, prima ancora che arrivi dal server
        if (payload && payload.tipo === 'sugg') xAggiorna();
    }
});

function collCat(k) {
    const c = X.pub.cfg.cats || [];
    xCfg('cats', c.includes(k) ? c.filter(x => x !== k) : c.concat([k]));
}
function collFormEnigma(pre) {
    return `<div class="coll-form">
        <div class="coll-3">${[0, 1, 2].map(i => `<input class="inp upper" id="${pre}W${i}" data-keep="${pre}W${i}" maxlength="40" placeholder="Parola ${i + 1} *" autocomplete="off">`).join('')}</div>
        <input class="inp upper" id="${pre}Sol" data-keep="${pre}Sol" maxlength="40" placeholder="Soluzione *" autocomplete="off">
        <input class="inp" id="${pre}Alt" data-keep="${pre}Alt" maxlength="200" placeholder="Altre risposte accettate, separate da virgola" autocomplete="off">
        ${[0, 1, 2].map(i => `<input class="inp" id="${pre}H${i}" data-keep="${pre}H${i}" maxlength="100" placeholder="Indizio ${i + 1}${i === 0 ? ' (il più difficile)' : i === 2 ? ' (il più facile)' : ''}" autocomplete="off">`).join('')}
        <textarea class="inp" id="${pre}Sp" data-keep="${pre}Sp" maxlength="300" rows="2" placeholder="Spiegazione del collegamento (mostrata alla fine)"></textarea>
    </div>`;
}
function collLeggiForm(pre) {
    const v = id => (document.getElementById(pre + id) || {}).value || '';
    return { words: [0, 1, 2].map(i => v('W' + i).trim()), sol: v('Sol').trim(), alt: v('Alt'), hints: [0, 1, 2].map(i => v('H' + i).trim()).filter(Boolean), spieg: v('Sp').trim() };
}
function collSvuotaForm(pre) { document.querySelectorAll(`[id^="${pre}"]`).forEach(el => { if ('value' in el) el.value = ''; }); }
async function collAggiungi() {
    const en = collLeggiForm('add');
    const j = await xOp('addEnigma', { enigma: en });
    if (j.ok) {
        const m = collEnigmiSalvati(); m.push(en); localStorage.setItem('coll_miei', JSON.stringify(m.slice(-50)));
        collSvuotaForm('add'); X.msg = '✔ Enigma aggiunto'; xRender();
    }
}
async function collRicarica() {
    for (const en of collEnigmiSalvati()) await xPost('addEnigma', { enigma: en });
    await xAggiorna(); X.msg = '✔ Enigmi ricaricati'; xRender(); xAvvisaAltri();
}

function collTesta(p) {
    const tot = p.cfg.modo === 'maestro' && p.cfg.giro ? p.order.length : p.cfg.round;
    return xTesta(p, `${p.cfg.modo === 'lampo' ? 'Sfida' : 'Enigma'} ${p.round}/${tot}`);
}
function collParole(words, piccole) {
    return `<div class="coll-words${piccole ? ' small' : ''}">${words.map((w, i) => `<div class="coll-w" style="animation-delay:${i * .12}s">${esc(w.toUpperCase())}</div>`).join('<div class="coll-plus">+</div>')}</div>`;
}
function collStato(p) {
    if (!p.prog) return '';
    return `<div class="coll-stato">${Object.entries(p.prog).map(([e, s]) => `<span class="${s.solved ? 'ok' : ''}">${s.solved ? '✅' : '⏳'} ${esc(xNomeEnt(p, e))}${p.phase === 'lampo' ? ' · ' + (s.ok || 0) : ''}</span>`).join('')}</div>`;
}
function collInputRisposta(placeholder, azione, bottone, disab) {
    return `<div class="coll-in">
        <input class="inp upper coll-inp" id="collIn" data-keep="collIn" maxlength="60" placeholder="${placeholder}" autocomplete="off" autocapitalize="characters" ${disab ? 'disabled' : ''} onkeydown="if(event.key==='Enter')${azione}">
        <button class="big-btn" ${disab || X.pending ? 'disabled style="opacity:.5"' : ''} onclick="${azione}">${bottone}</button></div>`;
}

function collPlay(p, v, msg) {
    const ora = xOra();
    if (ora < p.T.start) return collTesta(p) + xHtmlCountdown(p, p.enigma ? `${COLL_CAT[p.enigma.cat] || ''} · ${COLL_DIFF[p.enigma.diff] || ''}` : '');
    let h = collTesta(p) + xHtmlTimer(p.T.end - ora) + msg;
    h += `<div class="coll-meta">${COLL_CAT[p.enigma.cat] || ''} · ${COLL_DIFF[p.enigma.diff] || ''}</div>` + collParole(p.enigma.words);
    const hints = v.hints || [];
    // il Maestro guarda: vede soluzione e tentativi di tutti
    if (v.mioEnigma) {
        const me = v.mioEnigma;
        return h + `<div class="box"><div class="lbl">Il tuo enigma</div><div class="who" style="font-size:22px">${esc(me.sol.toUpperCase())}</div>
            ${me.hints.map((x, i) => `<div class="coll-hint vis"><b>💡 ${i + 1}</b> ${esc(x)}</div>`).join('')}</div>
            <div class="box"><div class="lbl">Le risposte degli altri</div>${Object.entries(v.tutti || {}).map(([id, s]) => `<div class="coll-riga"><b>${s.ok ? '✅' : '⏳'} ${esc(xNomeEnt(p, id))}</b><span>${s.tent.map(t => esc(t)).join(' · ') || '—'}</span></div>`).join('')}</div>`;
    }
    h += `<div class="coll-hints">${[0, 1, 2].slice(0, p.enigma.nh).map(i => hints[i]
        ? `<div class="coll-hint vis"><b>💡 Indizio ${i + 1}</b> ${esc(hints[i])}</div>`
        : `<div class="coll-hint"><b>💡 Indizio ${i + 1}</b> ${p.cfg.indizi === 'auto' ? 'arriva tra ' + Math.max(0, Math.ceil(((i + 1) * 8 * p.cfg.tempo / 30 * 1000 - (ora - p.T.start)) / 1000)) + ' s' : 'nascosto'}</div>`).join('')}</div>`;
    const mio = v.mio;
    if (!mio) return h + `<div class="box center"><div class="emoji-big">👀</div><div class="hint">Sei entrato a enigma in corso: giocherai dal prossimo.</div></div><div class="box"><div class="lbl">Chi l'ha trovato</div>${collStato(p)}</div>`;
    if (mio.ok) {
        h += `<div class="result-banner k-win"><div class="rt">🎉 Collegamento trovato!</div><div class="rw">+${mio.pts} punti${mio.hintsUsati ? ` · ${mio.hintsUsati} indizi usati` : ' · senza indizi'}</div></div><div class="hint center">La soluzione verrà mostrata a tutti alla fine dell'enigma.</div>`;
    } else {
        const sq = p.cfg.modo === 'squadre' ? p.teams[+xMiaEnt(p).slice(1)] : null;
        const cap = !sq || sq.cap === X.me;
        if (cap) h += collInputRisposta('Qual è il collegamento?', 'collInvia()', 'Invia risposta');
        else h += `<div class="k-cap">Il capitano <b>${esc((p.players.find(x => x.id === sq.cap) || {}).name || '')}</b> invia la risposta. Tu suggeriscigliela!</div>` + collInputRisposta('Suggerisci alla squadra…', 'collSuggerisci()', '💬 Suggerisci');
        if (mio.sugg && mio.sugg.length) h += `<div class="box"><div class="lbl">Suggerimenti della squadra (solo voi li vedete)</div>${mio.sugg.map(s => `<button class="coll-sugg" ${cap ? `onclick='document.getElementById("collIn").value=${JSON.stringify(s.text)};document.getElementById("collIn").focus()'` : ''}><b>${esc(s.by)}</b> ${esc(s.text)}</button>`).join('')}</div>`;
        if (hints.length < p.enigma.nh) h += `<div class="center"><button class="coll-chiedi" onclick="collIndizio()">💡 Chiedi un indizio adesso <small>(−25 punti solo per ${sq ? 'la tua squadra' : 'te'})</small></button></div>`;
        if (mio.tent.length) h += `<div class="coll-sbagli">${mio.tent.map(t => `<span>✗ ${esc(t.toUpperCase())}</span>`).join('')}</div><div class="hint center" style="font-size:12px">${mio.wrong} errori · −${mio.wrong * 5} punti se indovini</div>`;
    }
    return h + `<div class="box" style="margin-top:12px"><div class="lbl">Chi l'ha trovato</div>${collStato(p)}</div>`;
}
async function collInvia() {
    const el = document.getElementById('collIn'); if (!el || X.pending) return;
    const t = el.value.trim(); if (!t) return;
    X.pending = true;
    const j = await xOp('risposta', { text: t }, { tieniMsg: true });
    X.pending = false;
    if (j.esito && j.esito.ok) { xSuona('win'); xVibra([60, 40, 120]); xCoriandoli(); X.msg = ''; }
    else if (j.esito) { xSuona('no'); xVibra(120); X.msg = '✗ Non è questo il collegamento'; el.value = ''; document.getElementById('collIn').value = ''; }
    else if (j.doppio) X.msg = j.error;
    xRender();
    const nuovo = document.getElementById('collIn'); if (nuovo && j.esito && !j.esito.ok) { nuovo.value = ''; nuovo.focus(); }
}
async function collSuggerisci() {
    const el = document.getElementById('collIn'); if (!el) return;
    const t = el.value.trim(); if (!t) return;
    const j = await xOp('suggerisci', { text: t });
    if (j.ok) { xSquadraInvia({ tipo: 'sugg' }); const n = document.getElementById('collIn'); if (n) n.value = ''; X.msg = '💬 Suggerimento inviato alla squadra'; xRender(); }
}
function collIndizio() {
    if (!confirm('Vuoi un indizio subito? Il premio massimo scende di 25 punti.')) return;
    xOp('indizio');
}

function collCrea(p, v, msg) {
    const cr = p.players.find(x => x.id === p.creatore) || { name: '?' };
    if (p.creatore === X.me) {
        return collTesta(p) + `<div class="k-card"><div class="wl">🎩 Sei il Maestro degli Enigmi</div><div class="w">Crea l'enigma</div><div class="wl" style="margin-top:6px">Tre parole con un legame nascosto. Dopo l'invio non si cambia più.</div></div>${msg}
            <div class="box">${collFormEnigma('cr')}<div class="hint" style="font-size:12px;margin-top:6px">* obbligatori. Inventa un enigma risolvibile: prendi il bonus solo se lo indovina qualcuno, ma non tutti.</div></div>
            <button class="big-btn" onclick="collInviaEnigma()">🔒 Conferma l'enigma</button>
            <div class="center"><button class="link-btn" onclick="if(confirm('Usare un enigma a caso dell\\'archivio? Niente bonus.'))xOp('salta')">🎲 Usa un enigma dell'archivio</button></div>`;
    }
    return collTesta(p) + `<div class="box center"><div class="emoji-big k-attesa">🎩</div><div class="who" style="font-size:22px">${esc(cr.name)} sta creando l'enigma…</div><div class="hint">Preparatevi: appena lo conferma parte il conto alla rovescia.</div></div>${msg}
        ${p.hostId === X.me ? `<div class="center"><button class="link-btn" onclick="if(confirm('Usare un enigma dell\\'archivio?'))xOp('salta')">${esc(cr.name)} non c'è? Usa un enigma dell'archivio</button></div>` : ''}`;
}
async function collInviaEnigma() {
    const en = collLeggiForm('cr');
    if (en.words.some(w => !w) || !en.sol) { X.msg = 'Servono le tre parole e la soluzione'; xRender(); return; }
    if (!confirm('Confermi l\'enigma? Dopo non potrai più modificarlo.')) return;
    const j = await xOp('crea', { enigma: en });
    if (j.ok) collSvuotaForm('cr');
}

function collLampo(p, v, msg) {
    const ora = xOra();
    if (ora < p.T.start) return collTesta(p) + xHtmlCountdown(p, `${p.cfg.lampo} secondi: risolvi più enigmi che puoi!`);
    const L = v.lampo;
    let h = collTesta(p) + xHtmlTimer(p.T.end - ora, '⚡') + msg;
    if (!L) return h + `<div class="box center"><div class="hint">Giocherai dalla prossima sfida.</div></div><div class="box"><div class="lbl">Classifica in diretta</div>${collStato(p)}</div>`;
    h += `<div class="coll-lampo-cont"><div><b>${L.ok}</b><span>risolti</span></div><div><b>${L.wrong}</b><span>errori</span></div></div>`;
    if (L.prima) h += `<div class="coll-prima${L.prima.saltato ? ' salt' : ''}">${L.prima.saltato ? '⏭ Saltato' : '✔ Giusto'}: ${esc(L.prima.words.join(' · '))} → <b>${esc(L.prima.sol.toUpperCase())}</b></div>`;
    if (!L.words) return h + `<div class="box center"><div class="who" style="font-size:22px">Hai finito gli enigmi! 🤯</div></div>`;
    h += `<div class="coll-meta">${COLL_CAT[L.cat] || ''}</div>` + collParole(L.words);
    const bloccato = L.lock > ora;
    if (bloccato) h += `<div class="coll-lock">⛔ Penalità: <b id="collLock">${Math.ceil((L.lock - ora) / 1000)}</b> s</div>`;
    h += collInputRisposta('Qual è il collegamento?', 'collLampoInvia()', 'Invia', bloccato);
    h += `<div class="center"><button class="link-btn" ${bloccato ? 'disabled' : ''} onclick="collLampoSalta()">⏭ Salta (3 s di penalità)</button></div>`;
    return h + `<div class="box" style="margin-top:10px"><div class="lbl">Classifica in diretta</div>${collStato(p)}</div>`;
}
async function collLampoInvia() {
    const el = document.getElementById('collIn'); if (!el || X.pending) return;
    const t = el.value.trim(); if (!t) return;
    X.pending = true;
    const j = await xOp('risposta', { text: t });
    X.pending = false;
    if (j.esito && j.esito.ok) { xSuona('ok'); xVibra(40); }
    else if (j.esito) { xSuona('no'); xVibra(150); }
    const n = document.getElementById('collIn'); if (n) { n.value = ''; if (!(j.esito && !j.esito.ok)) n.focus(); }
}
function collLampoSalta() { xOp('risposta', { text: '-', skip: true }).then(() => { const n = document.getElementById('collIn'); if (n) n.value = ''; }); }

function collTabellaManche(p, L) {
    if (L.lampo) return xTabella([['#', '30px'], ['Nome', '1fr'], ['Risolti', '58px'], ['Errori', '52px'], ['Punti', '52px']],
        L.cl.map(r => ({ mio: r.e === xMiaEnt(p), cells: [r.place ? XMEDAL[r.place - 1] || r.place : '–', esc(xNomeEnt(p, r.e)), r.ok, r.wrong, '<b>+' + r.pts + '</b>'] })));
    return xTabella([['#', '30px'], ['Nome', '1fr'], ['Indizi', '46px'], ['Errori', '46px'], ['Tempo', '54px'], ['Punti', '48px']],
        L.cl.map(r => ({ mio: r.e === xMiaEnt(p), cells: [r.place ? XMEDAL[r.place - 1] || r.place : '–', esc(xNomeEnt(p, r.e)), r.solved ? r.hints : '✗', r.wrong || 0, r.solved ? xDurata(r.t) : '—', '<b>+' + r.pts + '</b>'] }))) +
        (L.bonus ? `<div class="hint center" style="margin-top:6px">🎩 Bonus di ${L.bonus} punti a ${esc(xNomeEnt(p, L.creatore))}: l'enigma l'hanno risolto alcuni, ma non tutti!</div>` : '');
}
function collSoluzione(L) {
    if (L.lampo) return `<div class="box"><div class="lbl">Le soluzioni della sfida</div>${L.seq.map(s => `<div class="coll-riga"><b>${esc(s.sol.toUpperCase())}</b><span>${esc(s.words.join(' · '))}</span></div>`).join('')}</div>`;
    return `<div class="coll-sol"><div class="wl">Il collegamento segreto era</div><div class="w">${esc(L.sol.toUpperCase())}</div>${collParole(L.words, true)}
        ${L.spieg ? `<div class="coll-spieg">${esc(L.spieg)}</div>` : ''}
        ${L.alt && L.alt.length ? `<div class="coll-alt">Valevano anche: ${L.alt.map(esc).join(', ')}</div>` : ''}</div>`;
}
function collTotali(p) {
    return xTabella([['#', '30px'], ['Nome', '1fr'], ['Risolti', '58px'], ['Punti', '58px']],
        (p.finale || []).map((f, i) => ({ mio: f.e === xMiaEnt(p), cells: [XMEDAL[i] || i + 1, esc(xNomeEnt(p, f.e)), f.ok, '<b>' + f.pts + '</b>'] })));
}
function collReveal(p, v, msg) {
    const L = p.last || { cl: [] };
    return collTesta(p) + collSoluzione(L) + msg +
        `<div class="box"><div class="lbl">Risultati</div>${collTabellaManche(p, L)}</div>
        <div class="box"><div class="lbl">Classifica generale</div>${collTotali(p)}</div>
        <div class="k-timer-box" style="font-size:14px;font-weight:800;color:#777">Prossimo enigma tra&nbsp;<b id="xTimer" style="font-size:20px">${xSecondi(p.T.next - xOra())}</b></div>
        <button class="big-btn" onclick="xOp('avanti')">▶ Avanti subito</button>
        ${L.lampo ? '' : `<div class="center"><button class="link-btn" onclick="collSegnala()">🚩 Segnala questo enigma come ambiguo</button></div>`}`;
}
async function collSegnala() {
    const nota = prompt('Cosa non va in questo enigma? (facoltativo)', '');
    if (nota === null) return;
    const j = await xPost('segnala', { nota });
    X.msg = j.ok ? '🚩 Grazie! Enigma segnalato.' : (j.error || 'Errore'); xRender();
}
function collFinale(p, v, msg) {
    const L = p.last || { cl: [] };
    const righe = (p.finale || []).map(f => ({ nome: xNomeEnt(p, f.e), pts: f.pts }));
    return collTesta(p) + `<div class="result-banner k-win"><div class="rt">🏆 ${righe[0] ? esc(righe[0].nome) : ''}</div><div class="rw">vince con ${righe[0] ? righe[0].pts : 0} punti!</div></div>` +
        xPodio(righe) + collSoluzione(L) + msg +
        `<div class="box"><div class="lbl">Ultimo enigma</div>${collTabellaManche(p, L)}</div>
        <div class="box"><div class="lbl">Classifica finale</div>${collTotali(p)}<div class="hint" style="margin-top:6px;font-size:12px">A pari punti: più enigmi risolti, poi meno tempo.</div></div>
        ${p.cfg.modo === 'solo' ? `<div class="box"><div class="lbl">Gioca ancora contro l'app · scegli il livello</div><div class="chips-wrap">${COLL_LIVELLI.map(([d, t]) => `<button class="chip-cat${p.cfg.diff === d ? ' on' : ''}" onclick="xRigioca({diff:'${d}'})">${t}</button>`).join('')}</div></div>` : p.hostId === X.me ? `<button class="big-btn" onclick="xOp('again')">🔁 Gioca ancora con lo stesso gruppo</button>` : `<div class="hint center">L'host può far ripartire la partita.</div>`}`;
}
