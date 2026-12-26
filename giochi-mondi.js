// ═════════════════════ MONDI SEGRETI ═════════════════════
// Un narratore descrive una carta illustrata, gli altri giocano la carta più simile per confondere.
function mgCarta(id, opz) {
    opz = opz || {};
    return `<button class="mg-c${opz.sel ? ' sel' : ''}${opz.cls ? ' ' + opz.cls : ''}" ${opz.click ? `onclick="${opz.click}"` : 'tabindex="-1"'} aria-label="${opz.label || 'Carta'}">
        ${MONDI_ARTE.svg(id)}${opz.badge ? `<span class="mg-badge">${opz.badge}</span>` : ''}</button>`;
}
function mgNomeCarta(id) { const c = MONDI_CARTE.CARTE.find(x => x.id === id); return c ? c.nome : ''; }

xRegistra({
    id: 'mondi', titolo: 'Mondi Immaginari', icona: 'mondi', colori: ['#6d28d9', '#db2777'],
    intro: 'Un narratore descrive una carta con un indizio. Gli altri giocano la loro carta più simile per confondere. Trovate quella giusta!',
    regole: `<ul class="rules">
        <li>A turno un giocatore fa il <b>narratore</b>: sceglie una carta dalla sua mano e dà un indizio (una parola, una frase, un titolo, un suono…).</li>
        <li>Gli altri scelgono dalla propria mano la carta che più si avvicina all'indizio.</li>
        <li>Le carte vengono mescolate e scoperte: ognuno vota quella che pensa sia del narratore (non si può votare la propria).</li>
        <li>Se <b>tutti</b> o <b>nessuno</b> trovano la carta, il narratore prende 0 e gli altri 2 punti. Altrimenti narratore e chi l'ha trovata prendono 3 punti.</li>
        <li>Ogni giocatore prende 1 punto per ogni voto ricevuto dalla sua carta (al massimo 3).</li>
        <li>Il segreto è un indizio né troppo facile né troppo difficile!</li></ul>`,
    modi: {
        classico: { t: 'Classica', ico: '🌙', d: 'Le regole di sempre, con i tempi che preferite.' },
        lampo: { t: 'Indizio lampo', ico: '⚡', d: 'Pochi secondi per ogni fase: niente tempo per pensarci troppo.' },
        parola: { t: 'Solo una parola', ico: '🔤', d: 'L\'indizio del narratore deve essere una parola sola.' },
        squadre: { t: 'A squadre', ico: '🤝', d: 'Ogni squadra ha la sua mano: si propone in squadra, conferma il capitano.' },
        tempo: { t: 'Contro il tempo', ico: '⏱', d: 'Tempi stretti e un punto in più a chi trova per primo la carta.' },
        solo: { t: 'Allenamento', ico: '🧍', d: 'Da solo: leggi l\'indizio e trova la carta giusta tra sei.' }
    },
    cfgDefault: { modo: 'classico', fine: 'punti', obiettivo: 30, giri: 2, tempi: 'normale', squadre: 3, maxPl: 8, round: 8 },
    usaSquadre: c => c.modo === 'squadre',
    pollMs: 4000,
    cfgHtml(c) {
        if (c.modo === 'solo') return xStep('Numero di carte da indovinare', 'round', 3, 20, c.round);
        return xChips('Fine della partita', 'fine', [['punti', 'A punti'], ['giri', 'A giri di narratori']], c.fine) +
            (c.fine === 'punti' ? xChips('Punti per vincere', 'obiettivo', [[15, '15'], [20, '20'], [30, '30']], c.obiettivo) : xStep('Giri (ognuno fa il narratore)', 'giri', 1, 3, c.giri)) +
            (['classico', 'parola', 'squadre'].includes(c.modo) ? xChips('Tempi', 'tempi', [['normale', '⏱ 2 min · 1 min · 1 min'], ['nessuno', '🐢 Senza limiti']], c.tempi) : '') +
            (c.modo === 'squadre' ? xStep('Numero di squadre', 'squadre', 3, 4, c.squadre) : xStep('Giocatori massimi', 'maxPl', 3, 8, c.maxPl));
    },
    riassunto(c) {
        if (c.modo === 'solo') return `${c.round} carte da trovare`;
        return `${c.fine === 'punti' ? 'vince chi arriva a ' + c.obiettivo + ' punti' : c.giri + ' giri di narratori'} · ${c.tempi === 'nessuno' ? 'senza limiti di tempo' : c.tempi === 'normale' ? 'tempi normali' : 'tempi stretti'}`;
    },
    async dopoCreazione() { if (X.pub && X.pub.cfg.modo === 'solo') { await xOp('ready', { v: true }); await xOp('start'); } },
    onApplica(prima, p, v) {
        if (!prima || prima.phase !== p.phase) { X.stato.sel = null; X.stato.zoom = null; }
        if (prima && prima.phase !== p.phase) {
            if (p.phase === 'racconto' && p.narr === v.mia) { xSuona('bell'); xVibra(80); }
            if (['scelta', 'voto'].includes(p.phase) && p.narr !== v.mia) { xSuona('pop'); xVibra(40); }
            if (p.phase === 'esito') xSuona('ok');
        }
    },
    render(p, v, msg) {
        if (X.stato.zoom) return mgZoom(p, v);
        return ({ racconto: mgRacconto, scelta: mgScelta, voto: mgVoto, esito: mgEsito, final: mgFinale, allena: mgAllena }[p.phase] || (() => ''))(p, v, msg);
    },
    onSquadra() { xAggiorna(); }
});

function mgTesta(p, extra) { return xTesta(p, extra || (p.cfg.modo === 'solo' ? `Carta ${p.round}/${p.cfg.round}` : '')); }
function mgTimer(p) { return p.T && p.T.end ? xHtmlTimer(p.T.end - xOra()) : ''; }
function mgCap(p) { return p.cfg.modo !== 'squadre' || p.teams.some(t => t.cap === X.me); }
function mgIndizio(p) { return `<div class="mg-ind"><div class="wl">L'indizio di ${esc(xNomeEnt(p, p.narr))}</div><div class="w">“${esc(p.indizio)}”</div></div>`; }
function mgStato(p, cosa) {
    return `<div class="coll-stato">${p.giro.filter(e => e !== p.narr).map(e => `<span class="${p.fatto[e] ? 'ok' : ''}">${p.fatto[e] ? '✅' : '⏳'} ${esc(xNomeEnt(p, e))}</span>`).join('')}</div><div class="hint center" style="font-size:12px;margin-top:4px">${cosa}</div>`;
}
function mgProposte(v, fase) {
    const pr = (v.prop || []).filter(x => x.fase === fase);
    if (!pr.length) return '';
    return `<div class="box"><div class="lbl">Proposte della squadra (solo voi le vedete)</div><div class="mg-prop">${pr.map(x => `<div>${mgCarta(x.card, { click: `mgSeleziona('${x.card}')`, label: 'Proposta di ' + esc(x.by) })}<b>${esc(x.by)}</b>${x.testo ? `<small>“${esc(x.testo)}”</small>` : ''}</div>`).join('')}</div></div>`;
}
function mgSeleziona(id) { X.stato.sel = X.stato.sel === id ? null : id; xRender(); }
function mgApriZoom(id) { X.stato.zoom = id; xRender(); }
function mgZoom(p, v) {
    const id = X.stato.zoom;
    return `<div class="mg-zoom">${MONDI_ARTE.svg(id)}</div><div class="hint center">${esc(mgNomeCarta(id))}</div><button class="big-btn" onclick="X.stato.zoom=null;xRender()">← Torna al gioco</button>`;
}
function mgMano(cards, opz) {
    opz = opz || {};
    return `<div class="mg-mano">${cards.map(id => mgCarta(id, { sel: X.stato.sel === id, click: opz.attiva ? `mgSeleziona('${id}')` : `mgApriZoom('${id}')`, label: mgNomeCarta(id), cls: opz.cls && opz.cls(id), badge: opz.badge && opz.badge(id) })).join('')}</div>`;
}

function mgRacconto(p, v, msg) {
    const io = v.mia === p.narr;
    let h = mgTesta(p) + mgTimer(p) + msg;
    if (p.saltato) h += `<div class="hint center">⏰ ${esc(xNomeEnt(p, p.saltato))} non ha scelto in tempo: tocca al prossimo.</div>`;
    if (!io) return h + `<div class="box center"><div class="emoji-big k-attesa">🌙</div><div class="who" style="font-size:20px">${esc(xNomeEnt(p, p.narr))} sta scegliendo una carta…</div><div class="hint">Intanto guarda le tue carte: tocca per ingrandirle.</div></div>${v.mano ? mgMano(v.mano) : ''}`;
    const cap = mgCap(p);
    h += `<div class="k-card"><div class="wl">🌙 Sei il narratore</div><div class="w">Scegli una carta e dai un indizio</div></div>`;
    h += mgMano(v.mano, { attiva: true });
    h += mgProposte(v, 'racconto');
    const sel = X.stato.sel;
    if (cap) h += `<input class="inp" id="mgClue" data-keep="mgClue" maxlength="60" placeholder="${p.cfg.modo === 'parola' ? 'Una parola sola' : 'Il tuo indizio: una parola, una frase, un titolo…'}" autocomplete="off" style="margin-top:10px">
        <button class="big-btn" ${sel ? '' : 'disabled style="opacity:.5"'} onclick="mgRacconta()">✨ Racconta${sel ? '' : ' (scegli una carta)'}</button>`;
    else h += `<div class="k-cap">Il capitano conferma carta e indizio. Tu puoi proporre:</div>
        <input class="inp" id="mgClue" data-keep="mgClue" maxlength="40" placeholder="Idea per l'indizio (facoltativo)" autocomplete="off">
        <button class="big-btn" ${sel ? '' : 'disabled style="opacity:.5"'} onclick="mgProponi()">💬 Proponi questa carta</button>`;
    return h;
}
async function mgRacconta() {
    const clue = (document.getElementById('mgClue') || {}).value || '';
    if (!clue.trim()) { X.msg = 'Scrivi l\'indizio'; xRender(); return; }
    const j = await xOp('racconta', { card: X.stato.sel, clue });
    if (j.ok) { X.stato.sel = null; const el = document.getElementById('mgClue'); if (el) el.value = ''; }
}
async function mgProponi() {
    const testo = (document.getElementById('mgClue') || {}).value || '';
    const j = await xOp('proponi', { card: X.stato.sel, testo });
    if (j.ok) { xSquadraInvia({ tipo: 'prop' }); X.msg = '💬 Proposta inviata alla squadra'; xRender(); }
}

function mgScelta(p, v, msg) {
    let h = mgTesta(p) + mgTimer(p) + msg + mgIndizio(p);
    if (v.mia === p.narr) return h + `<div class="box center"><div class="lbl">La tua carta</div><div class="mg-una">${mgCarta(v.storia, { label: mgNomeCarta(v.storia) })}</div></div><div class="box"><div class="lbl">Gli altri stanno scegliendo</div>${mgStato(p, 'Aspetta che tutti giochino una carta.')}</div>`;
    if (!v.mano) return h + `<div class="box center"><div class="hint">Giocherai dal prossimo turno.</div></div>`;
    const cap = mgCap(p);
    if (v.scelta && cap) h += `<div class="result-banner k-win"><div class="rt">✔ Carta giocata</div><div class="rw">Puoi cambiarla finché tutti non hanno scelto</div></div>`;
    h += `<div class="hint center" style="margin-bottom:6px">Scegli la carta che più si avvicina all'indizio, per confondere gli altri.</div>`;
    h += mgMano(v.mano, { attiva: true, cls: id => id === v.scelta ? 'gioc' : '', badge: id => id === v.scelta ? '✔' : '' });
    h += mgProposte(v, 'scelta');
    if (cap) h += `<button class="big-btn" style="margin-top:10px" ${X.stato.sel ? '' : 'disabled style="opacity:.5"'} onclick="mgGioca('scegli')">🃏 Gioca questa carta</button>`;
    else h += `<button class="big-btn" style="margin-top:10px" ${X.stato.sel ? '' : 'disabled style="opacity:.5"'} onclick="mgProponi()">💬 Proponi al capitano</button>`;
    return h + `<div class="box" style="margin-top:10px"><div class="lbl">Chi ha già giocato</div>${mgStato(p, '')}</div>`;
}
async function mgGioca(op) {
    if (!X.stato.sel) return;
    const j = await xOp(op, { card: X.stato.sel });
    if (j.ok) { xSuona('tap'); X.stato.sel = null; xRender(); }
}

function mgVoto(p, v, msg) {
    let h = mgTesta(p) + mgTimer(p) + msg + mgIndizio(p);
    const io = v.mia === p.narr;
    const cap = mgCap(p);
    const tavolo = `<div class="mg-tavolo">${p.tavolo.map((id, i) => {
        const mia = id === v.mia_carta || (io && id === v.storia);
        return `<div class="mg-tv">${mgCarta(id, { sel: X.stato.sel === id || v.voto === id, click: !io && !mia && v.mia_carta ? `mgSeleziona('${id}')` : `mgApriZoom('${id}')`, label: 'Carta ' + (i + 1) + ': ' + mgNomeCarta(id), cls: mia ? 'mia' : '', badge: mia ? 'TUA' : v.voto === id ? '🗳' : String(i + 1) })}</div>`;
    }).join('')}</div>`;
    if (io) return h + `<div class="hint center">Gli altri stanno votando la carta che pensano sia la tua.</div>` + tavolo + `<div class="box" style="margin-top:10px">${mgStato(p, 'Aspetta i voti.')}</div>`;
    if (!v.mia_carta) return h + `<div class="hint center">Voterai dal prossimo turno.</div>` + tavolo;
    h += `<div class="hint center" style="margin-bottom:6px">Qual è la carta di ${esc(xNomeEnt(p, p.narr))}? Tocca per selezionarla.</div>` + tavolo + mgProposte(v, 'voto');
    if (cap) h += `<button class="big-btn" style="margin-top:10px" ${X.stato.sel ? '' : 'disabled style="opacity:.5"'} onclick="mgGioca('vota')">🗳 ${v.voto ? 'Cambia voto' : 'Vota questa carta'}</button>`;
    else h += `<button class="big-btn" style="margin-top:10px" ${X.stato.sel ? '' : 'disabled style="opacity:.5"'} onclick="mgProponi()">💬 Proponi al capitano</button>`;
    return h + `<div class="box" style="margin-top:10px"><div class="lbl">Chi ha già votato</div>${mgStato(p, '')}</div>`;
}

function mgClassifica(p) {
    return xTabella([['#', '30px'], ['Nome', '1fr'], ['Punti', '58px']],
        (p.classifica || []).map((r, i) => ({ mio: r.e === X.v.mia, cells: [XMEDAL[i] || i + 1, esc(xNomeEnt(p, r.e)), '<b>' + r.pts + '</b>'] })));
}
function mgRivelazione(p) {
    const E = p.esito;
    const spieg = { tutti: 'Tutti hanno trovato la carta: troppo facile! Il narratore prende 0 punti, gli altri 2.', nessuno: 'Nessuno ha trovato la carta: troppo difficile! Il narratore prende 0 punti, gli altri 2.', alcuni: 'Qualcuno l\'ha trovata e qualcuno no: perfetto! Il narratore e chi l\'ha trovata prendono 3 punti.' }[E.caso];
    return `<div class="mg-ind"><div class="wl">${esc(xNomeEnt(p, E.narr))} aveva detto</div><div class="w">“${esc(E.indizio)}”</div></div>
        <div class="mg-tavolo">${E.tavolo.map(t => `<div class="mg-tv${t.c === E.carta ? ' narr' : ''}">${mgCarta(t.c, { click: `mgApriZoom('${t.c}')`, label: mgNomeCarta(t.c), badge: t.c === E.carta ? '🌙' : '' })}
            <div class="mg-di">${t.c === E.carta ? '🌙 ' : ''}${esc(xNomeEnt(p, t.di))}</div>
            <div class="mg-voti">${t.voti.length ? t.voti.map(x => `<span>🗳 ${esc(xNomeEnt(p, x))}</span>`).join('') : '<span class="vuoto">nessun voto</span>'}</div></div>`).join('')}</div>
        <div class="box"><div class="hint">${spieg}${E.lampo ? `<br>⚡ +1 a ${esc(xNomeEnt(p, E.lampo))}, il più veloce a trovarla.` : ''}</div>
        <div class="mg-delta">${Object.entries(E.delta).sort((a, b) => b[1] - a[1]).map(([e, d]) => `<span class="${d ? 'pos' : ''}">${esc(xNomeEnt(p, e))} <b>+${d}</b></span>`).join('')}</div></div>`;
}
function mgEsito(p, v, msg) {
    if (p.cfg.modo === 'solo') return mgEsitoSolo(p, v, msg) + `<div class="k-timer-box" style="font-size:14px;font-weight:800;color:#777">Prossima carta tra&nbsp;<b id="xTimer" style="font-size:20px">${xSecondi(p.T.next - xOra())}</b></div><button class="big-btn" onclick="xOp('avanti')">▶ Avanti</button>`;
    return mgTesta(p) + msg + mgRivelazione(p) + `<div class="box"><div class="lbl">Classifica${p.cfg.fine === 'punti' ? ' · si vince a ' + p.cfg.obiettivo : ''}</div>${mgClassifica(p)}</div>
        <div class="k-timer-box" style="font-size:14px;font-weight:800;color:#777">Prossimo narratore tra&nbsp;<b id="xTimer" style="font-size:20px">${xSecondi(p.T.next - xOra())}</b></div>
        <button class="big-btn" onclick="xOp('avanti')">▶ Avanti subito</button>`;
}
function mgFinale(p, v, msg) {
    if (p.cfg.modo === 'solo') {
        const tot = (p.classifica[0] || {}).pts || 0;
        return mgEsitoSolo(p, v, msg) + `<div class="result-banner k-win"><div class="rt">🏁 Allenamento finito</div><div class="rw">${tot} punti su ${p.cfg.round * 3}</div></div>
            <button class="big-btn" onclick="xOp('again').then(()=>xOp('ready',{v:true})).then(()=>xOp('start'))">🔁 Ancora</button>`;
    }
    const righe = (p.classifica || []).map(r => ({ nome: xNomeEnt(p, r.e), pts: r.pts }));
    return mgTesta(p) + `<div class="result-banner k-win"><div class="rt">🏆 ${righe[0] ? esc(righe[0].nome) : ''}</div><div class="rw">vince con ${righe[0] ? righe[0].pts : 0} punti!</div></div>` + xPodio(righe) + msg +
        (p.esito ? `<div class="lbl" style="margin:10px 4px">Ultimo turno</div>` + mgRivelazione(p) : '') +
        `<div class="box"><div class="lbl">Classifica finale</div>${mgClassifica(p)}</div>
        ${p.hostId === X.me ? `<button class="big-btn" onclick="xOp('again')">🔁 Gioca ancora con lo stesso gruppo</button>` : `<div class="hint center">L'host può far ripartire la partita.</div>`}`;
}

// ─── allenamento da soli ───
function mgAllena(p, v, msg) {
    return mgTesta(p) + msg + `<div class="mg-ind"><div class="wl">L'indizio</div><div class="w">“${esc(p.indizio)}”</div></div>
        <div class="hint center" style="margin-bottom:6px">Quale carta racconta meglio questo indizio? Hai due tentativi: 3 punti al primo, 1 al secondo.</div>
        <div class="mg-tavolo">${p.tavolo.map(id => `<div class="mg-tv">${mgCarta(id, { click: p.tentativi.includes(id) ? '' : `mgIndovina('${id}')`, label: mgNomeCarta(id), cls: p.tentativi.includes(id) ? 'no' : '', badge: p.tentativi.includes(id) ? '✗' : '' })}</div>`).join('')}</div>`;
}
async function mgIndovina(id) {
    const j = await xOp('indovina', { card: id });
    if (j.esito && j.esito.ok) { xSuona('win'); xVibra([50, 30, 90]); }
    else if (j.esito) { xSuona('no'); xVibra(120); }
}
function mgEsitoSolo(p, v, msg) {
    const E = p.esito; if (!E) return mgTesta(p) + msg;
    return mgTesta(p) + msg + `<div class="result-banner ${E.punti ? 'k-win' : 'k-lose'}"><div class="rt">${E.punti === 3 ? '🎯 Al primo colpo!' : E.punti ? '👍 Trovata al secondo tentativo' : '😅 Non era quella'}</div><div class="rw">+${E.punti} punti · totale ${(p.classifica[0] || {}).pts || 0}</div></div>
        <div class="mg-una">${mgCarta(E.carta, { label: mgNomeCarta(E.carta) })}</div>
        <div class="hint center">${esc(mgNomeCarta(E.carta))}<br>Altri temi di questa carta: ${E.temi.map(esc).join(', ')}</div>`;
}
