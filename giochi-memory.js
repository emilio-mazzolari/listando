// ═════════════════════ MEMORY MATCH ═════════════════════
// La disposizione delle carte la conosce solo il server: il telefono vede soltanto quelle scoperte.
const MEM_RAPIDE = [4, 6, 8, 12, 18, 24, 32, 40, 50];
const MEM_PREV = [[0, 'No'], [3, '3 s'], [5, '5 s'], [10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s']];
function memColonne(n) { return n <= 12 ? 3 : n <= 24 ? 4 : n <= 42 ? 6 : n <= 70 ? 7 : 8; }
function memCoppie(c) { return c.coppie || { '3x4': 6, '4x4': 8, '4x6': 12, '6x6': 18 }[c.griglia] || 8; }
// scelta del numero di coppie: − / + e scorciatoie; nella stanza passa dal server, prima di crearla resta sul telefono
function memCoppieHtml(c, home) {
    const v = memCoppie(c);
    const set = n => home ? `X.cfg.coppie=${n};localStorage.setItem('cfg_memory',JSON.stringify(X.cfg));xRenderHome()` : `xCfg('coppie',${n})`;
    return `<div class="k-set col"><span>Coppie di carte sul tavolo (da 2 a 50)</span>
        <div class="stepper" style="margin:4px 0 8px"><button aria-label="Meno" onclick="${set(Math.max(2, v - 1))}">−</button><div class="val">${v}</div><button aria-label="Più" onclick="${set(Math.min(50, v + 1))}">+</button></div>
        <div class="chips-wrap">${MEM_RAPIDE.map(n => `<button class="chip-cat${v === n ? ' on' : ''}" onclick="${set(n)}">${n}</button>`).join('')}</div>
        <div class="hint" style="font-size:12px;margin-top:4px">${v * 2} carte</div></div>`;
}

function memRecord() { try { return JSON.parse(localStorage.getItem('memory_record') || '{}'); } catch (e) { return {}; } }
function memChiaveRecord(c) { return [memCoppie(c), c.prev, c.soloTipo].join('-'); }

xRegistra({
    id: 'memory', titolo: 'Memory Match', icona: 'memory', colori: ['#8b5cf6', '#ec4899'],
    intro: 'Gira le carte e trova le coppie di illustrazioni uguali. Da solo per battere il tuo record, o in sfida con gli amici.',
    regole: `<ul class="rules">
        <li>Tocca due carte: se sono uguali restano scoperte, altrimenti si richiudono dopo un secondo.</li>
        <li><b>Memorizza!</b> All'inizio tutte le carte restano scoperte per qualche secondo: guardale bene.</li>
        <li><b>Da solo</b>: allenamento libero o a tempo. Il gioco ricorda i tuoi record per ogni numero di coppie.</li>
        <li><b>Tutti contro tutti</b>: ognuno ha la stessa griglia sul suo telefono. Vince chi la completa per primo (a parità, con meno mosse).</li>
        <li><b>A punti</b>: 10 punti a coppia, più 5 per ogni coppia trovata di fila senza errori.</li>
        <li><b>A turni</b> e <b>A squadre</b>: una sola griglia per tutti. Chi trova una coppia continua, chi sbaglia passa la mano. Ogni turno dura al massimo 20 secondi.</li></ul>`,
    modi: {
        solo: { t: 'Da solo', ico: '🧍', d: 'Allenati o sfida il cronometro e batti i tuoi record.' },
        tutti: { t: 'Tutti contro tutti', ico: '🏁', d: 'Stessa griglia per tutti: vince chi finisce per primo.' },
        punti: { t: 'A punti', ico: '⭐', d: 'Più coppie di fila trovi, più punti fai.' },
        turni: { t: 'A turni', ico: '🔄', d: 'Una griglia condivisa: si gioca uno alla volta.' },
        squadre: { t: 'A squadre', ico: '🤝', d: 'Le squadre si alternano sulla stessa griglia.' }
    },
    cfgDefault: { modo: 'tutti', coppie: 8, prev: 3, cats: [], tempo: 0, round: 1, squadre: 2, maxPl: 12, soloTipo: 'pratica' },
    usaSquadre: c => c.modo === 'squadre',
    cfgHtml(c) {
        const cats = window.MEMORY_ARTE ? Object.entries(MEMORY_ARTE.categorie) : [];
        const parallela = ['solo', 'tutti', 'punti'].includes(c.modo);
        return memCoppieHtml(c) +
            xChips('Memorizza! (carte scoperte all\'inizio)', 'prev', MEM_PREV, c.prev) +
            (c.modo === 'solo' ? xChips('Tipo di partita', 'soloTipo', [['pratica', '🧘 Allenamento libero'], ['tempo', '⏱ A tempo']], c.soloTipo) : '') +
            (parallela && (c.modo !== 'solo' || c.soloTipo === 'tempo') ? xChips('Tempo limite', 'tempo', (c.modo === 'solo' ? [] : [[0, 'Nessuno']]).concat([[60, '1 min'], [90, '1:30'], [120, '2 min'], [180, '3 min'], [300, '5 min']]), c.modo === 'solo' && !c.tempo ? 120 : c.tempo) : '') +
            `<div class="k-set col"><span>Illustrazioni</span><div class="chips-wrap">
                <button class="chip-cat${!(c.cats || []).length ? ' on' : ''}" onclick="xCfg('cats',[])">Tutte</button>
                ${cats.map(([k, t]) => `<button class="chip-cat${(c.cats || []).includes(k) ? ' on' : ''}" onclick='memCat(${JSON.stringify(k)})'>${t}</button>`).join('')}</div></div>` +
            (c.modo !== 'solo' ? xStep('Manche', 'round', 1, 5, c.round) : '') +
            (c.modo === 'squadre' ? xStep('Numero di squadre', 'squadre', 2, 4, c.squadre) : '') +
            (c.modo !== 'solo' ? xStep('Giocatori massimi', 'maxPl', 2, 12, c.maxPl) : '');
    },
    riassunto(c) {
        return `${memCoppie(c)} coppie · ${c.prev ? 'memorizza ' + c.prev + ' s' : 'senza anteprima'}${c.tempo ? ' · ' + xSecondi(c.tempo * 1000) + ' di tempo' : ''} · ${c.round} manche`;
    },
    solo() {
        const r = memRecord(), k = Object.keys(r);
        if (!k.length) return '';
        return `<div class="lbl">🏆 I tuoi record da solo</div>${k.slice(0, 8).map(x => { const [g, p, t] = x.split('-'); return `<div class="coll-riga"><b>${isNaN(g) ? g : g + ' coppie'} · ${t === 'tempo' ? 'a tempo' : 'allenamento'} · memorizza ${p} s</b><span>${xDurata(r[x].t)} · ${r[x].mosse} mosse</span></div>`; }).join('')}`;
    },
    homeCfg(c) {
        return memCoppieHtml(c, true) + xHomeChips('Memorizza!', 'prev', MEM_PREV, c.prev) +
            (c.modo === 'solo' ? xHomeChips('Tipo di partita', 'soloTipo', [['pratica', '🧘 Allenamento libero'], ['tempo', '⏱ A tempo']], c.soloTipo) : '');
    },
    async dopoCreazione() { if (X.pub && X.pub.cfg.modo === 'solo') { await xOp('ready', { v: true }); await xOp('start'); } },
    onApplica(prima, p, v) {
        if (p.phase === 'play' && (!prima || prima.phase !== 'play' || prima.round !== p.round)) X.stato.visti = {};
        if (prima && prima.phase === 'play' && p.phase !== 'play' && p.cfg.modo === 'solo' && p.last) memSalvaRecord(p);
        if (p.phase === 'play' && prima && prima.turno !== p.turno && p.giro && p.giro[p.turno] === xMiaEnt(p)) { xSuona('bell'); xVibra(60); }
    },
    tick(p, v, ora) {
        if (p.phase !== 'play') return;
        const pv = document.getElementById('memPrev');
        if (pv) { if (ora >= p.T.prev) xRender(); else pv.textContent = Math.ceil((p.T.prev - ora) / 1000); }
        const t = v.tavolo;
        // due carte sbagliate restano visibili un secondo, poi si richiudono
        if (t && t.missFine && ora >= t.missFine) {
            t.sbagliate.forEach(i => { t.carte[i] = null; });
            t.missFine = null; t.sbagliate = [];
            xRender();
        }
    },
    dopoRender() { memAdatta(); },
    render(p, v, msg) {
        return ({ play: memPlay, reveal: memReveal, final: memFinale }[p.phase] || (() => ''))(p, v, msg);
    }
});

// le carte si dimensionano per stare tutte nello schermo, su telefono come su PC
function memAdatta() {
    const g = document.querySelector('.mm-grid'); if (!g) return;
    const n = g.children.length; if (!n) return;
    // su schermi larghi la griglia può uscire dalla colonna centrale, in modo simmetrico
    const par = g.parentElement.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const sb = document.querySelector('.ls-sidebar');
    const sinistra = sb && getComputedStyle(sb).display !== 'none' ? sb.getBoundingClientRect().right : 0;
    const extra = Math.max(0, Math.min(par.left - sinistra, vw - par.right) - 16);
    const W = Math.min(par.width + 2 * extra, 1400);
    const top = g.getBoundingClientRect().top + window.scrollY;
    const H = Math.max(260, window.innerHeight - Math.min(top, window.innerHeight * .45) - 12);
    const gap = n > 36 ? 4 : n > 16 ? 6 : 8;
    let best = { c: 4, s: 0 };
    for (let c = 2; c <= Math.min(n, 16); c++) {
        const r = Math.ceil(n / c);
        const s = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r, 170);
        if (s > best.s) best = { c, s };
    }
    // sotto i 42 px le carte non si riconoscono più: meglio scorrere un po'
    if (best.s < 42) { best.s = Math.min(42, (W - gap * 2) / 3); best.c = Math.max(3, Math.floor((W + gap) / (best.s + gap))); }
    const s = Math.floor(best.s), larga = best.c * s + (best.c - 1) * gap;
    g.style.gridTemplateColumns = `repeat(${best.c}, ${s}px)`;
    g.style.gap = gap + 'px';
    g.style.width = larga + 'px';
    g.style.marginLeft = g.style.marginRight = Math.round((par.width - larga) / 2) + 'px';
    g.style.borderRadius = '';
    g.classList.toggle('piccole', best.s < 64);
}
window.addEventListener('resize', () => { if (X.def && X.def.id === 'memory') memAdatta(); });

function memCat(k) {
    const c = X.pub.cfg.cats || [];
    xCfg('cats', c.includes(k) ? c.filter(x => x !== k) : c.concat([k]));
}
function memSalvaRecord(p) {
    const r = (p.last.cl || [])[0];
    if (!r || !r.finito) return;
    const rec = memRecord(), k = memChiaveRecord(p.cfg), vecchio = rec[k];
    if (!vecchio || r.t < vecchio.t || (r.t === vecchio.t && r.mosse < vecchio.mosse)) {
        rec[k] = { t: r.t, mosse: r.mosse, quando: Date.now() };
        localStorage.setItem('memory_record', JSON.stringify(rec));
        X.stato.nuovoRecord = true;
    } else X.stato.nuovoRecord = false;
    X.stato.recordPrima = vecchio || null;
}

function memTesta(p) { return xTesta(p, p.cfg.round > 1 ? `Manche ${p.round}/${p.cfg.round}` : ''); }

function memCarta(p, t, i, mioTurno) {
    const id = t.carte[i];
    const trovata = t.trovate[i] === '1';
    const sbagliata = t.sbagliate.includes(i);
    const aperta = t.aperte.includes(i);
    const visti = X.stato.visti || (X.stato.visti = {});
    const nuova = id && !visti[i];
    if (id) visti[i] = true; else delete visti[i];
    const nomeImg = id && MEMORY_ARTE.LIB[id] ? MEMORY_ARTE.LIB[id].nome : '';
    const cls = ['mm-c', id ? 'su' : '', trovata ? 'ok' : '', sbagliata ? 'ko' : '', aperta ? 'ap' : '', nuova ? 'flip' : ''].join(' ');
    const attiva = !id && mioTurno;
    return `<button class="${cls}" ${attiva ? `onclick="memGira(${i})"` : 'tabindex="-1"'} aria-label="${id ? esc(nomeImg) + (trovata ? ', coppia trovata' : '') : 'Carta ' + (i + 1) + ', coperta'}">
        ${id ? `<span class="mm-f">${MEMORY_ARTE.svg(id)}</span>` : `<span class="mm-b">${MEMORY_ARTE.DORSO}</span>`}</button>`;
}

function memPlay(p, v, msg) {
    const ora = xOra();
    if (ora < p.T.start) return memTesta(p) + xHtmlCountdown(p, `${p.coppieTot} coppie da trovare`);
    const t = v.tavolo;
    if (!t) return memTesta(p) + `<div class="box center"><div class="emoji-big">👀</div><div class="hint">Sei entrato a manche in corso: giocherai dalla prossima.</div></div>`;
    const col = memColonne(p.ncarte);
    const anteprima = ora < p.T.prev;
    const condivisa = !!p.giro;
    const mia = xMiaEnt(p);
    const diTurno = condivisa ? p.giro[p.turno] : mia;
    const mioTurno = !anteprima && (!condivisa || diTurno === mia) && t.done == null;
    let h = memTesta(p) + msg;
    if (anteprima) h += `<div class="mm-prev">👀 Memorizza! <b id="memPrev">${Math.ceil((p.T.prev - ora) / 1000)}</b></div>`;
    else if (condivisa) h += `<div class="mm-turno${diTurno === mia ? ' mio' : ''}">${diTurno === mia ? '👉 Tocca a te!' : '⏳ Tocca a ' + esc(xNomeEnt(p, diTurno))}<span>⏱ <b id="xTimer">${xSecondi(p.T.end - ora)}</b></span></div>`;
    else if (p.T.end) h += xHtmlTimer(p.T.end - ora);
    h += `<div class="mm-stat"><span>🃏 <b>${t.coppie}</b>/${p.coppieTot} coppie</span><span>👆 <b>${t.mosse}</b> mosse</span>${p.cfg.modo === 'punti' ? `<span>⭐ <b>${t.pts}</b>${t.combo > 1 ? ` · 🔥 x${t.combo}` : ''}</span>` : ''}${p.cfg.modo === 'solo' && !p.T.end ? `<span>⏱ <b id="memCrono">${xSecondi(Math.max(0, ora - p.T.prev))}</b></span>` : ''}</div>`;
    h += `<div class="mm-grid g${col >= 6 ? 6 : col}" style="grid-template-columns:repeat(${col},1fr)">${t.carte.map((_, i) => memCarta(p, t, i, mioTurno)).join('')}</div>`;
    if (t.done != null) h += `<div class="result-banner k-win"><div class="rt">🎉 Griglia completata!</div><div class="rw">${t.mosse} mosse · ${xDurata(t.done - p.T.prev)}</div></div>${p.cfg.modo !== 'solo' ? '<div class="hint center">Aspettiamo gli altri…</div>' : ''}`;
    if (p.cfg.modo !== 'solo') h += `<div class="box" style="margin-top:10px"><div class="lbl">${condivisa ? 'Coppie trovate' : 'Gli avversari'}</div><div class="coll-stato">${Object.entries(p.prog).map(([e, s]) => `<span class="${s.done != null && s.done !== undefined ? 'ok' : ''}">${s.done != null ? '✅' : condivisa && p.giro[p.turno] === e ? '👉' : '🃏'} ${esc(xNomeEnt(p, e))} · ${s.coppie}${p.cfg.modo === 'punti' ? ' · ' + s.pts + ' pt' : ''}</span>`).join('')}</div></div>`;
    return h;
}
async function memGira(i) {
    if (X.pending) return;
    X.pending = true;
    xSuona('tap');
    const j = await xOp('gira', { i });
    X.pending = false;
    const e = j.esito;
    if (!e) return;
    if (e.ok === true) { xSuona(e.finito ? 'win' : 'ok'); xVibra(e.finito ? [60, 40, 120] : 40); if (e.finito) xCoriandoli(); }
    else if (e.ok === false) { xSuona('no'); xVibra(120); }
}

function memTabellaManche(p, L) {
    const cond = ['turni', 'squadre'].includes(p.cfg.modo);
    if (cond || p.cfg.modo === 'punti') return xTabella([['#', '30px'], ['Nome', '1fr'], ['Coppie', '58px'], ['Mosse', '54px'], ['Punti', '52px']],
        L.cl.map(r => ({ mio: r.e === xMiaEnt(p), cells: [XMEDAL[r.place - 1] || r.place, esc(xNomeEnt(p, r.e)), r.coppie, r.mosse, '<b>+' + r.pts + '</b>'] })));
    return xTabella([['#', '30px'], ['Nome', '1fr'], ['Tempo', '62px'], ['Mosse', '52px'], ['Punti', '48px']],
        L.cl.map(r => ({ mio: r.e === xMiaEnt(p), cells: [XMEDAL[r.place - 1] || r.place, esc(xNomeEnt(p, r.e)), r.finito ? xDurata(r.t) : r.coppie + ' cp.', r.mosse, '<b>+' + r.pts + '</b>'] })));
}
function memTotali(p) {
    return xTabella([['#', '30px'], ['Nome', '1fr'], ['Coppie', '58px'], ['Punti', '58px']],
        (p.finale || []).map((f, i) => ({ mio: f.e === xMiaEnt(p), cells: [XMEDAL[i] || i + 1, esc(xNomeEnt(p, f.e)), f.coppie, '<b>' + f.pts + '</b>'] })));
}
function memReveal(p, v, msg) {
    const L = p.last || { cl: [] };
    return memTesta(p) + msg + `<div class="box"><div class="lbl">Manche ${p.round}</div>${memTabellaManche(p, L)}</div>
        <div class="box"><div class="lbl">Classifica generale</div>${memTotali(p)}</div>
        <div class="k-timer-box" style="font-size:14px;font-weight:800;color:#777">Prossima manche tra&nbsp;<b id="xTimer" style="font-size:20px">${xSecondi(p.T.next - xOra())}</b></div>
        <button class="big-btn" onclick="xOp('avanti')">▶ Avanti subito</button>`;
}
function memFinale(p, v, msg) {
    const L = p.last || { cl: [] };
    if (p.cfg.modo === 'solo') {
        const r = L.cl[0] || {};
        const prima = X.stato.recordPrima;
        return memTesta(p) + (r.finito
            ? `<div class="result-banner k-win"><div class="rt">🎉 Griglia completata!</div><div class="rw">${xDurata(r.t)} · ${r.mosse} mosse · ${r.err} errori${X.stato.nuovoRecord ? '<br>🏆 Nuovo record!' : ''}</div></div>`
            : `<div class="result-banner k-lose"><div class="rt">⏰ Tempo scaduto</div><div class="rw">Hai trovato ${r.coppie} coppie su ${p.coppieTot}</div></div>`) + msg +
            `<div class="box"><div class="lbl">Il tuo record con queste regole</div><div class="hint">${prima ? `${xDurata(prima.t)} · ${prima.mosse} mosse` : 'Questo è il primo!'}</div>
            ${r.maxCombo > 1 ? `<div class="hint">🔥 Serie migliore: ${r.maxCombo} coppie di fila</div>` : ''}</div>
            <button class="big-btn" onclick="xOp('again').then(()=>xOp('ready',{v:true})).then(()=>xOp('start'))">🔁 Gioca ancora</button>
            <div class="center"><button class="link-btn" onclick="xOp('again')">⚙️ Cambia coppie o regole</button></div>`;
    }
    const righe = (p.finale || []).map(f => ({ nome: xNomeEnt(p, f.e), pts: f.pts }));
    return memTesta(p) + `<div class="result-banner k-win"><div class="rt">🏆 ${righe[0] ? esc(righe[0].nome) : ''}</div><div class="rw">vince con ${righe[0] ? righe[0].pts : 0} punti!</div></div>` +
        xPodio(righe) + msg +
        `<div class="box"><div class="lbl">Ultima manche</div>${memTabellaManche(p, L)}</div>
        <div class="box"><div class="lbl">Classifica finale</div>${memTotali(p)}</div>
        ${p.hostId === X.me ? `<button class="big-btn" onclick="xOp('again')">🔁 Gioca ancora con lo stesso gruppo</button>` : `<div class="hint center">L'host può far ripartire la partita.</div>`}`;
}
// cronometro della partita da soli senza limite
setInterval(() => { const el = document.getElementById('memCrono'); if (el && X.pub && X.pub.T && X.pub.T.prev && !X.pub.paused) el.textContent = xSecondi(Math.max(0, xOra() - X.pub.T.prev)); }, 500);
