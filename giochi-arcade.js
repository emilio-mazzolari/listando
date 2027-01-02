// ═════════════════════ Motore comune dei giochi "arcade" ═════════════════════
// Sangue Freddo, Indomimando, Chi sarà?, Quattro in fila, Giallo a Villa Ortensia.
// Da solo: la partita gira sul telefono con avversari virtuali.
// Online: stanze di giochi.html (codice di 4 lettere, stato salvato sul server, Supabase Realtime).
// Arbitro = chi ha creato la stanza se è collegato, altrimenti il primo giocatore presente:
// solo l'arbitro applica le regole, gli altri mandano azioni e ricevono lo stato.
// Ogni gioco sta in un suo file e si registra con arRegistra({...}).

const ARGIOCHI = {};
const AR = {
    def: null, locale: false, code: '', me: '', name: '', state: null, present: {}, ch: null, off: 0, msg: '',
    tick: null, viz: null, salvaT: null, salvaUlt: 0, offDa: {}, cfg: {}, rapida: null, flashKey: '', registrati: null
};
const AR_COL = ['#6a5ae0', '#f43f5e', '#2bb3c0', '#feb310', '#0fba8d', '#f7931e', '#3384d4', '#e8483f'];

// ─── icone a linea (stile Listando) ───
const AR_ICO = {
    solo: '<circle cx="12" cy="8" r="3.8"/><path d="M5 20.5a7 7 0 0 1 14 0"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="3.5"/><path d="M12 8V4.5M9.5 13h.1M14.5 13h.1M9.5 16.2h5"/><circle cx="12" cy="4" r="1"/>',
    online: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>',
    rapida: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    crea: '<path d="M12 5v14M5 12h14"/>',
    entra: '<path d="M10 17l5-5-5-5"/><path d="M15 12H3.5"/><path d="M14 4h4.5A2 2 0 0 1 20.5 6v12a2 2 0 0 1-2 2H14"/>',
    rientra: '<path d="M20 11.5A8 8 0 0 0 5.6 7"/><path d="M4.5 3.5V7.5h4"/><path d="M4 12.5A8 8 0 0 0 18.4 17"/><path d="M19.5 20.5v-4h-4"/>',
    regole: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5V20"/>',
    coppa: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5"/>',
    persone: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 6.1"/><path d="M17.5 14.5a5.5 5.5 0 0 1 3 5"/>',
    orologio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    livello: '<path d="M4 20V14M10 20V9M16 20V4"/><path d="M2.5 20.5h19"/>',
    copia: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    condividi: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M4 13.5v4A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5v-4"/>',
    check: '<path d="M4.5 12.5l4.5 4.5 10.5-10.5"/>',
    croce: '<path d="M6 6l12 12M18 6 6 18"/>',
    suono: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    muto: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    sole: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    luna: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    esci: '<path d="M14 4H6.5A2 2 0 0 0 4.5 6v12a2 2 0 0 0 2 2H14"/><path d="M17 16l4-4-4-4M21 12H9.5"/>',
    lucchetto: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5"/>',
    stella: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    fiamma: '<path d="M12 21c-4 0-6.5-2.7-6.5-6.3 0-3.7 3-5.6 3.8-9.2 2.2 1.4 3.2 3.4 3.2 5.5 1-.6 1.7-1.6 2-2.9 2 1.7 4 4 4 6.6 0 3.6-2.5 6.3-6.5 6.3z"/>',
    via: '<path d="M8 5.5v13l10.5-6.5z"/>',
    attesa: '<path d="M6.5 3h11M6.5 21h11M7.5 3v3.5a4.5 4.5 0 0 0 9 0V3M7.5 21v-3.5a4.5 4.5 0 0 1 9 0V21"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0"/><path d="M8.7 16a4.6 4.6 0 0 1 6.6 0"/><path d="M12 19.5h.01"/>',
    nowifi: '<path d="M2.5 9a14 14 0 0 1 5-2.8M12 5.5a14 14 0 0 1 9.5 3.5M5.5 12.5a9.5 9.5 0 0 1 3.7-2.2M15.6 10.8a9.5 9.5 0 0 1 2.9 1.7M8.7 16a4.6 4.6 0 0 1 6.6 0M12 19.5h.01M3 3l18 18"/>',
    avanti: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    indietro: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    salta: '<path d="M5.5 5.5v13l9-6.5z"/><path d="M18.5 5.5v13"/>',
    occhio: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    nascondi: '<path d="M2.5 12S6 5.5 12 5.5c2 0 3.7.7 5.1 1.7M21.5 12s-3.5 6.5-9.5 6.5c-2 0-3.7-.7-5.1-1.7M4 20 20 4"/>',
    cerca: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
    domanda: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
    matita: '<path d="M4 20l4.2-1 10.3-10.3a2.1 2.1 0 0 0-3-3L5.2 16z"/><path d="M13.8 7.2l3 3"/>',
    taccuino: '<path d="M6.5 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/><path d="M3 7h3M3 12h3M3 17h3"/>',
    carte: '<rect x="3" y="5" width="11" height="15" rx="2" transform="rotate(-8 8.5 12.5)"/><rect x="10" y="4" width="11" height="15" rx="2"/>',
    dado: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.1M15.5 8.5h.1M12 12h.1M8.5 15.5h.1M15.5 15.5h.1" stroke-width="2.8"/>',
    martello: '<path d="M14.5 3.5l6 6-2.5 2.5-6-6z"/><path d="M13.3 7.7 4 17a1.8 1.8 0 0 0 2.5 2.5l9.3-9.3"/>',
    mano: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10V6a1.5 1.5 0 0 1 3 0v8a6.5 6.5 0 0 1-12 3.5l-2-4a1.5 1.5 0 0 1 2.6-1.5L8 14"/>',
    pronto: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8L16.3 9.6"/>',
    grafico: '<path d="M4 19.5V4.5M4 19.5h16"/><path d="M7.5 15l3.5-4 3 2.5 4.5-6"/>',
    maschera: '<path d="M4 4.5h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M6.5 8h.1M10.5 8h.1M6.5 11.5a2.5 2.5 0 0 0 4 0"/><path d="M15 9.5h5v5a4.5 4.5 0 0 1-7.6 3.3"/><path d="M16.5 13h.1"/>'
};
function arI(n, extra) { return `<svg class="i" viewBox="0 0 24 24"${extra ? ' ' + extra : ''}>${AR_ICO[n] || ''}</svg>`; }
function arIniziali(n) { return String(n || '?').trim().slice(0, 1).toUpperCase(); }
function arAvatar(p, i) { const c = p && p.col || AR_COL[(i || 0) % AR_COL.length]; return `<span class="ar-av" style="background:${c}">${p && p.bot ? arI('bot') : esc(arIniziali(p && p.name))}</span>`; }

function arRegistra(def) { ARGIOCHI[def.id] = def; }
function arOra() { return Date.now() + AR.off; }
function arRnd(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function arMescola(a, rnd) { a = a.slice(); rnd = rnd || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function arScegli(a, rnd) { return a[Math.floor((rnd || Math.random)() * a.length)]; }

// ─── preferenze: suoni e tema ───
function arSuoniOn() { return localStorage.getItem('xg_suoni') !== '0'; }
function arToggleSuoni() { localStorage.setItem('xg_suoni', arSuoniOn() ? '0' : '1'); arRidisegna(); }
function arScuro() { const t = localStorage.getItem('arc_tema'); return t ? t === 'scuro' : matchMedia('(prefers-color-scheme: dark)').matches; }
function arToggleTema() { localStorage.setItem('arc_tema', arScuro() ? 'chiaro' : 'scuro'); arApplicaTema(); arRidisegna(); }
function arApplicaTema() { document.body.classList.toggle('arc-scuro', (current === 'aHome' || current === 'aPlay') && arScuro()); }
let _arAudio = null;
function arSuona(tipo) {
    if (!arSuoniOn()) return;
    try {
        _arAudio = _arAudio || new (window.AudioContext || window.webkitAudioContext)();
        const N = {
            tap: [[660, .05, 'triangle']], ok: [[587, .08], [880, .14]], no: [[220, .18, 'sawtooth']], win: [[523, .12], [659, .12], [784, .12], [1046, .35]],
            lose: [[392, .18], [330, .18], [262, .35]], turno: [[740, .09], [988, .12]], tic: [[1100, .03, 'square']], drop: [[300, .06], [180, .09]],
            pop: [[900, .05], [1200, .06]], via: [[523, .1], [523, .1], [1046, .3]], carta: [[500, .04, 'square'], [700, .04, 'square']], dado: [[200, .03, 'square'], [260, .03, 'square'], [220, .03, 'square'], [300, .05, 'square']]
        }[tipo] || [];
        let t = _arAudio.currentTime;
        for (const [f, d, w] of N) {
            const o = _arAudio.createOscillator(), g = _arAudio.createGain();
            o.type = w || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(w === 'sawtooth' || w === 'square' ? .07 : .17, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
            o.connect(g).connect(_arAudio.destination); o.start(t); o.stop(t + d + .02); t += d * .92;
        }
    } catch (e) {}
}
function arVibra(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
function arFlash(testo) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = document.createElement('div'); el.className = 'ar-flash'; el.textContent = testo;
    if (AR.def) el.style.setProperty('--ac', AR.def.colore);
    document.body.appendChild(el); setTimeout(() => el.remove(), 1500);
}
function arCoriandoli() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'k-confetti';
    const col = [AR.def ? AR.def.colore : '#6a5ae0', AR.def ? AR.def.colore2 : '#feb310', '#0fba8d', '#f43f5e', '#3384d4', '#feb310'];
    box.innerHTML = Array.from({ length: 70 }, () => `<i style="left:${Math.random() * 100}%;background:${col[Math.floor(Math.random() * col.length)]};animation-delay:${Math.random() * .6}s;animation-duration:${1.6 + Math.random() * 1.3}s"></i>`).join('');
    document.body.appendChild(box); setTimeout(() => box.remove(), 3600);
}

// ─── statistiche personali (sul telefono) ───
function arStatsTutte() { try { return JSON.parse(localStorage.getItem('arc_stats') || '{}'); } catch (e) { return {}; } }
function arStats(id) { return Object.assign({ giocate: 0, vinte: 0, pari: 0, perse: 0, punti: 0, record: 0, serie: 0, serieMax: 0, top: [] }, arStatsTutte()[id] || {}); }
function arRegistraEsito(s) {
    const def = AR.def; if (!def || !s || !s.fine || s.tel || s.fine.interrotta || !(s.inGioco || []).includes(AR.me)) return;
    const chiave = (AR.locale ? 'solo' : AR.code) + '-' + s.partite + '-' + (s.g && s.g.seed || '');
    let fatti; try { fatti = JSON.parse(localStorage.getItem('arc_fatti') || '[]'); } catch (e) { fatti = []; }
    if (fatti.includes(chiave)) return;
    fatti.push(chiave); localStorage.setItem('arc_fatti', JSON.stringify(fatti.slice(-200)));
    const e = def.esito ? def.esito(s, AR.me) : { v: (s.fine.vincitori || []).includes(AR.me) ? 1 : 0, punti: (s.fine.punti || {})[AR.me] || 0 };
    const tutte = arStatsTutte(), st = arStats(def.id);
    st.giocate++;
    if (e.v === 1) { st.vinte++; st.serie++; st.serieMax = Math.max(st.serieMax, st.serie); }
    else if (e.v === .5) { st.pari++; st.serie = 0; }
    else { st.perse++; st.serie = 0; }
    st.punti += e.punti || 0;
    const nuovoRecord = (e.punti || 0) > st.record && (e.punti || 0) > 0;
    if (nuovoRecord) st.record = e.punti;
    if (e.punti) {
        st.top.push({ p: e.punti, d: Date.now(), m: AR.locale ? 'Da solo' : 'Online' });
        st.top = st.top.sort((a, b) => b.p - a.p).slice(0, 5);
    }
    tutte[def.id] = st; localStorage.setItem('arc_stats', JSON.stringify(tutte));
    s._nuovoRecord = nuovoRecord;
    AR.esitoUltimo = { chiave, nuovoRecord, e };
}
function arHtmlStats(id) {
    const st = arStats(id), def = ARGIOCHI[id];
    const pct = st.giocate ? Math.round(st.vinte / st.giocate * 100) : 0;
    return `<div class="ar-stats">
        <div class="ar-stat"><b>${st.giocate}</b><span>Partite</span></div>
        <div class="ar-stat"><b>${st.vinte}</b><span>Vittorie</span></div>
        <div class="ar-stat"><b>${pct}%</b><span>Vinte</span></div>
        <div class="ar-stat"><b>${def.conRecord ? st.record : st.serieMax}</b><span>${def.conRecord ? 'Record' : 'Serie max'}</span></div></div>
        ${st.top.length ? `<div class="ar-lbl" style="margin-top:14px">I tuoi migliori punteggi</div>${st.top.map((t, i) => `<div class="ar-rank p${i + 1}"><span class="pos">${i + 1}</span><span class="nm">${t.m} · ${new Date(t.d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}</span><span class="pt">${t.p}</span></div>`).join('')}` : ''}`;
}

// ─── schermata del gioco ───
function arApri(id) {
    const def = ARGIOCHI[id]; if (!def) return;
    if (AR.def && AR.def.id !== id) arStacca();
    AR.def = def; AR.me = mId(); AR.msg = '';
    let saved = {}; try { saved = JSON.parse(localStorage.getItem('arc_cfg_' + id) || '{}'); } catch (e) {}
    AR.cfg = Object.assign({}, def.cfgDefault || {}, saved);
    vai('aHome');
    arRenderHome();
    const q = new URLSearchParams(location.search);
    if (q.get('gioco') === id && q.get('stanza')) { const c = document.getElementById('arCode'); if (c) c.value = q.get('stanza').toUpperCase(); }
}
function arTema(el) { el.style.setProperty('--ac', AR.def.colore); el.style.setProperty('--ac2', AR.def.colore2 || AR.def.colore); }
function arCfgHtml(lista, cfg, fn) {
    return (lista || []).map(c => `<div class="ar-lbl" style="margin-top:12px">${c.label}</div><div class="ar-chips">${c.opts.map(([v, l]) => `<button class="ar-chip${cfg[c.k] === v ? ' on' : ''}" onclick='${fn}(${JSON.stringify(c.k)},${JSON.stringify(v)})'>${l}</button>`).join('')}</div>`).join('');
}
function arCfgSet(k, v) { AR.cfg[k] = v; localStorage.setItem('arc_cfg_' + AR.def.id, JSON.stringify(AR.cfg)); arRenderHome(); }
function arSoloSalvato() { try { const s = JSON.parse(localStorage.getItem('arc_solo_' + AR.def.id) || 'null'); return s && s.phase === 'gioco' ? s : null; } catch (e) { return null; } }
function arRenderHome() {
    const def = AR.def, el = document.getElementById('aHomeView'); if (!el) return;
    arTema(document.getElementById('aHome'));
    const ses = sessioneGioco('ar-' + def.id), solo = arSoloSalvato();
    const nome = localStorage.getItem('giochi_nome') || '';
    el.innerHTML = `
    <div class="ar-cover">${def.copertina()}<div class="ar-cover-t"><div class="ar-h">${esc(def.titolo)}</div><div class="ar-sub" style="margin-top:3px">${def.sottotitolo}</div>
        <div class="ar-meta"><span>${arI('persone')}${def.giocatori}</span><span>${arI('orologio')}${def.durata}</span><span>${arI('livello')}${def.difficolta}</span></div></div></div>
    <div class="ar-row" style="margin-bottom:12px">
        <button class="ar-btn sec sm" onclick="arTutorial(0)">${arI('regole')}Come si gioca</button>
        <button class="ar-ibtn${arSuoniOn() ? '' : ' off'}" style="flex:0 0 44px;height:44px" onclick="arToggleSuoni()" aria-label="Suoni">${arI(arSuoniOn() ? 'suono' : 'muto')}</button>
        <button class="ar-ibtn" style="flex:0 0 44px;height:44px" onclick="arToggleTema()" aria-label="Tema chiaro o scuro">${arI(arScuro() ? 'sole' : 'luna')}</button>
    </div>
    ${solo || ses ? `<div class="ar-card ac"><div class="ar-lbl">Partita in corso</div><div class="ar-stack">
        ${solo ? `<button class="ar-btn" onclick="arRiprendiSolo()">${arI('rientra')}Riprendi la partita da solo</button>` : ''}
        ${ses ? `<button class="ar-btn${solo ? ' sec' : ''}" onclick="arRientra()">${arI('rientra')}Rientra nella stanza ${esc(ses.code)}</button>` : ''}</div></div>` : ''}
    <div class="ar-card"><div class="ar-lbl">${arI('solo', 'style="width:15px;height:15px;vertical-align:-3px"')} ${def.soloTitolo || 'Gioca da solo'}</div>
        <div class="ar-sub">${def.soloTesto}</div>
        ${arCfgHtml(def.soloCfg, AR.cfg, 'arCfgSet')}${def.soloExtra ? def.soloExtra(AR.cfg) : ''}
        <div class="ar-sub" id="arSoloErr" style="color:var(--a-ko);font-weight:800;margin-top:8px"></div>
        <button class="ar-btn" style="margin-top:10px" onclick="arSolo()">${arI('via')}${def.soloBottone ? def.soloBottone(AR.cfg) : 'Inizia da solo'}</button></div>
    <div class="ar-card"><div class="ar-lbl">${arI('online', 'style="width:15px;height:15px;vertical-align:-3px"')} Gioca online</div>
        <div class="ar-sub" style="margin-bottom:10px">${def.onlineTesto}</div>
        <input class="ar-inp" id="arName" maxlength="16" placeholder="Il tuo nome" value="${esc(nome)}" autocomplete="off">
        ${arCfgHtml(def.onlineCfg, AR.cfg, 'arCfgSet')}
        <div class="ar-stack" style="margin-top:12px">
            <button class="ar-btn" onclick="arRapida()">${arI('rapida')}Partita rapida</button>
            <button class="ar-btn sec" onclick="arCrea()">${arI('crea')}Crea una stanza privata</button>
            <div class="ar-row"><input class="ar-inp ar-code-inp" id="arCode" maxlength="4" placeholder="CODICE" autocomplete="off" autocapitalize="characters" onkeydown="if(event.key==='Enter')arEntra()"><button class="ar-btn sec" style="flex:0 0 auto;width:auto;padding:0 18px" onclick="arEntra()">${arI('entra')}Entra</button></div>
        </div>
        <div class="ar-err" id="arErr">${esc(AR.msg || '')}</div></div>
    <div class="ar-card"><div class="ar-lbl">${arI('grafico', 'style="width:15px;height:15px;vertical-align:-3px"')} Le tue statistiche</div>${arHtmlStats(def.id)}</div>
    <div class="ar-card"><div class="ar-lbl">Regole</div><div class="ar-rules">${def.regole}</div></div>`;
}
function arErr(t) { AR.msg = t; const e = document.getElementById('arErr'); if (e) e.textContent = t; }
function arNome() {
    const i = document.getElementById('arName'); const n = (i ? i.value : '').trim().slice(0, 16);
    if (!n) { arErr('Scrivi il tuo nome per giocare online'); if (i) { i.focus(); i.classList.add('ar-shake'); setTimeout(() => i.classList.remove('ar-shake'), 400); } return null; }
    localStorage.setItem('giochi_nome', n); AR.name = n; return n;
}

// ─── tutorial (passi illustrati) ───
function arTutorial(i, poi) {
    const def = AR.def, passi = def.tutorial || [];
    document.querySelectorAll('.ar-modal').forEach(m => m.remove());
    if (!passi.length) return poi && poi();
    const p = passi[i], ult = i === passi.length - 1;
    const m = document.createElement('div'); m.className = 'ar-modal arc';
    if (arScuro()) m.classList.add('scuro');
    arTema(m);
    m.innerHTML = `<div class="ar-sheet">
        <div class="ar-lbl">Come si gioca · ${i + 1} di ${passi.length}</div>
        <div class="ar-tut-ill">${p.img ? p.img() : def.copertina()}</div>
        <div class="ar-h" style="font-size:20px">${p.t}</div><div class="ar-sub" style="margin-top:6px">${p.d}</div>
        <div class="ar-dots">${passi.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="ar-row">${i > 0 ? `<button class="ar-btn sec" data-a="prev">${arI('indietro')}Indietro</button>` : poi ? `<button class="ar-btn sec" data-a="end">Salta</button>` : `<button class="ar-btn sec" data-a="close">Chiudi</button>`}
        <button class="ar-btn" data-a="${ult ? 'end' : 'next'}">${ult ? (poi ? 'Gioca' : 'Ho capito') : 'Avanti'}${arI(ult ? 'check' : 'avanti')}</button></div></div>`;
    if (document.body.classList.contains('arc-scuro')) m.style.cssText += ';--a-card:#1b1e26;--a-text:#f2f3f5;--a-sub:#9aa1ad;--a-line:#2c313d;--a-soft:#232733';
    m.addEventListener('click', e => {
        const a = e.target.closest('[data-a]'); if (!a && e.target !== m) return;
        const k = a ? a.dataset.a : 'close';
        if (k === 'next') arTutorial(i + 1, poi); else if (k === 'prev') arTutorial(i - 1, poi);
        else { m.remove(); if (k === 'end') { localStorage.setItem('arc_tut_' + def.id, '1'); poi && poi(); } }
    });
    document.body.appendChild(m);
}
function arRegole() {
    const m = document.createElement('div'); m.className = 'ar-modal arc'; arTema(m);
    if (document.body.classList.contains('arc-scuro')) m.style.cssText += ';--a-card:#1b1e26;--a-text:#f2f3f5;--a-sub:#9aa1ad;--a-line:#2c313d;--a-soft:#232733';
    m.innerHTML = `<div class="ar-sheet"><div class="ar-lbl">Regole · ${esc(AR.def.titolo)}</div><div class="ar-rules">${AR.def.regole}</div><button class="ar-btn" style="margin-top:14px">Torna al gioco</button></div>`;
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('.ar-btn')) m.remove(); });
    document.body.appendChild(m);
}

// ─── stato comune ───
function arStatoNuovo(players, cfg) {
    return { phase: 'lobby', hostId: AR.me, players, ready: {}, cfg: Object.assign({}, cfg), rev: 1, g: null, fine: null, inGioco: [], tally: {}, partite: 0 };
}
function arNomeDi(s, id) { return ((s.players.find(p => p.id === id) || {}).name) || '?'; }
function arGiocatore(s, id) { return s.players.find(p => p.id === id); }
function arOnline(s) { return s.players.filter(p => p.bot || AR.present[p.id]); }
function arArbId() { if (AR.locale) return AR.me; return arbitroDi(AR.state, AR.present); }
function arSonoArb() { return !!AR.state && arArbId() === AR.me; }
function arCtx() {
    const s = AR.state;
    return {
        me: AR.me, solo: AR.locale, isArb: arSonoArb(), arbId: arArbId(), present: AR.present, ora: arOra,
        nome: id => arNomeDi(s, id), giocatore: id => arGiocatore(s, id),
        offline: id => { const p = arGiocatore(s, id); if (!p || p.bot || AR.present[id]) return 0; return Date.now() - (AR.offDa[id] || Date.now()); },
        rifiuta: (to, msg) => arRifiuta(to, msg)
    };
}

// ─── da solo ───
function arSolo() {
    const def = AR.def;
    localStorage.setItem('arc_cfg_' + def.id, JSON.stringify(AR.cfg));
    const errore = def.soloErrore && def.soloErrore(AR.cfg);
    if (errore) { const e = document.getElementById('arSoloErr'); if (e) e.textContent = errore; else alert(errore); return; }
    const parti = () => {
        arStacca();
        AR.locale = true; AR.code = ''; AR.me = mId(); AR.name = localStorage.getItem('giochi_nome') || 'Tu';
        const players = [{ id: AR.me, name: AR.name, col: AR_COL[0] }].concat((def.bots ? def.bots(AR.cfg) : []).map((b, i) => Object.assign({ bot: true, col: AR_COL[(i + 1) % AR_COL.length] }, b)));
        AR.present = {}; players.forEach(p => AR.present[p.id] = p.name);
        AR.state = arStatoNuovo(players, AR.cfg);
        arAvvia(AR.state);
        vai('aPlay'); arAvviaTick(); arInvia();
    };
    if (!localStorage.getItem('arc_tut_' + def.id) && def.tutorial) arTutorial(0, parti); else parti();
}
function arRiprendiSolo() {
    const s = arSoloSalvato(); if (!s) return;
    arStacca();
    AR.locale = true; AR.code = ''; AR.state = s; AR.me = mId();
    AR.present = {}; s.players.forEach(p => AR.present[p.id] = p.name);
    if (AR.def.riprendi) AR.def.riprendi(s);
    vai('aPlay'); arAvviaTick(); arRender();
}
function arRicomincia() {
    if (AR.locale) {
        if (AR.state && AR.state.phase === 'gioco' && !confirm('Ricominciare da capo? La partita in corso si perde.')) return;
        arAvvia(AR.state); arInvia();
    }
}

// ─── online: crea, entra, rientra ───
async function arCrea() {
    const n = arNome(); if (!n) return;
    localStorage.setItem('arc_cfg_' + AR.def.id, JSON.stringify(AR.cfg));
    arErr('Creo la stanza…');
    arStacca(); AR.locale = false; AR.me = mId();
    const state = arStatoNuovo([{ id: AR.me, name: n, col: AR_COL[0] }], AR.cfg);
    const r = await creaStanza('ar-' + AR.def.id, state);
    if (!r.ok) { arErr(r.error || 'Impossibile creare la stanza'); return null; }
    arErr('');
    AR.code = r.code; AR.state = state;
    arConnetti();
    return r.code;
}
async function arApriStanza(code) {
    arErr('Cerco la stanza…');
    const r = await stanzaGet(code, 'ar-' + AR.def.id);
    if (!r.ok) { arErr(r.error || 'Stanza non trovata'); return false; }
    if (r.closed) { arErr('Questa stanza è stata chiusa'); dimenticaSessione('ar-' + AR.def.id); return false; }
    arErr('');
    arStacca(); AR.locale = false; AR.me = mId();
    AR.code = code; AR.state = r.state;
    arConnetti();
    return true;
}
function arEntra() {
    const n = arNome(); if (!n) return;
    const c = (document.getElementById('arCode').value || '').trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) { arErr('Il codice è di 4 lettere'); return; }
    arApriStanza(c);
}
function arRientra() {
    const s = sessioneGioco('ar-' + AR.def.id); if (!s) return;
    AR.name = (document.getElementById('arName') || {}).value || localStorage.getItem('giochi_nome') || 'Giocatore';
    arApriStanza(s.code);
}

// ─── partita rapida: chi cerca lo stesso gioco nello stesso momento finisce nella stessa stanza ───
function arRapida() {
    const n = arNome(); if (!n) return;
    const sb = sbClient(); if (!sb) { arErr('Connessione non disponibile'); return; }
    arRapidaStop();
    const def = AR.def, me = mId(), t0 = Date.now();
    const R = AR.rapida = { ch: null, timer: null, attesa: null, t0, fatto: false };
    arMostraRapida('Cerco altri giocatori…', 0);
    const ch = sb.channel('arc-rapida-' + def.id, { config: { broadcast: { self: false }, presence: { key: me } } });
    R.ch = ch;
    const elenco = () => Object.entries(ch.presenceState()).map(([id, a]) => ({ id, name: a[0] && a[0].name, t: a[0] && a[0].t || 0 })).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    const valuta = () => {
        if (R.fatto) return;
        const l = elenco();
        arMostraRapida(l.length > 1 ? `Trovati ${l.length} giocatori…` : 'Cerco altri giocatori…', l.length - 1);
        if (l.length < Math.max(2, def.min) || l[0].id !== me) { clearTimeout(R.attesa); R.attesa = null; return; }
        // chi aspetta da più tempo crea la stanza; se il gioco ammette più persone si aspetta qualche secondo
        const pieno = l.length >= Math.min(def.max, def.rapidaMax || def.max);
        if (pieno) return crea(l);
        if (!R.attesa) R.attesa = setTimeout(() => crea(elenco()), 6000);
    };
    const crea = async l => {
        if (R.fatto) return; R.fatto = true;
        const gruppo = l.slice(0, Math.min(def.max, def.rapidaMax || def.max)).map(x => x.id);
        AR.locale = false; AR.me = me;
        const state = arStatoNuovo([{ id: me, name: n, col: AR_COL[0] }], AR.cfg);
        state.ready[me] = true; state.rapida = true;
        const r = await creaStanza('ar-' + def.id, state);
        if (!r.ok) { R.fatto = false; arErr(r.error || 'Riprova'); return; }
        // si avvisano gli altri prima di chiudere il canale della ricerca
        ch.send({ type: 'broadcast', event: 'match', payload: { code: r.code, ids: gruppo } });
        setTimeout(() => ch.send({ type: 'broadcast', event: 'match', payload: { code: r.code, ids: gruppo } }), 700);
        AR.rapida = null; clearInterval(R.timer); clearTimeout(R.attesa);
        setTimeout(() => { try { sbClient().removeChannel(ch); } catch (e) {} }, 2000);
        AR.code = r.code; AR.state = state; AR.nonPronto = false;
        arConnetti();
    };
    ch.on('presence', { event: 'sync' }, valuta)
      .on('broadcast', { event: 'match' }, async ({ payload }) => {
          if (R.fatto || !payload.ids.includes(me)) return;
          R.fatto = true; arRapidaStop();
          AR.nonPronto = false;
          const ok = await arApriStanza(payload.code);
          if (!ok) { vai('aHome'); arRenderHome(); }
      })
      .subscribe(async st => { if (st === 'SUBSCRIBED') await ch.track({ name: n, t: t0 }); });
    R.timer = setInterval(() => {
        const sec = Math.floor((Date.now() - t0) / 1000);
        const el = document.getElementById('arRapSec'); if (el) el.textContent = sec + ' s';
    }, 1000);
}
function arMostraRapida(testo, altri) {
    if (current !== 'aPlay') vai('aPlay');
    const el = document.getElementById('aView'); arTema(document.getElementById('aPlay'));
    el.innerHTML = `<div class="ar-card ac ar-c ar-in" style="padding:26px 18px">
        <div class="ar-esito" style="border:0;padding:0;margin:0"><div class="big">${arI('rapida')}</div></div>
        <div class="ar-h">Partita rapida</div><div class="ar-sub" style="margin:6px 0 4px">${esc(testo)}</div>
        <div class="ar-sub"><b id="arRapSec">0 s</b></div>
        <div class="ar-sub" style="margin-top:12px;font-size:13px">Appena qualcun altro cerca una partita a ${esc(AR.def.titolo)} vi metto nella stessa stanza.</div></div>
        <button class="ar-btn sec" onclick="arRapidaStop();arSolo()">${arI('bot')}Intanto gioca contro il computer</button>
        <div class="ar-c" style="margin-top:6px"><button class="ar-link" onclick="arRapidaStop();vai('aHome');arRenderHome()">Annulla la ricerca</button></div>`;
}
function arRapidaStop() {
    const R = AR.rapida; if (!R) return;
    clearInterval(R.timer); clearTimeout(R.attesa);
    if (R.ch) try { sbClient().removeChannel(R.ch); } catch (e) {}
    AR.rapida = null;
}

// ─── collegamento in tempo reale ───
function arConnetti() {
    const sb = sbClient(); if (!sb) { arErr('Connessione non disponibile'); return; }
    if (AR.ch) { try { sb.removeChannel(AR.ch); } catch (e) {} AR.ch = null; }
    AR.present = {}; AR.offDa = {};
    salvaSessioneGioco('ar-' + AR.def.id, AR.code);
    const ch = sb.channel('arc-' + AR.def.id + '-' + AR.code, { config: { broadcast: { self: false }, presence: { key: AR.me } } });
    AR.ch = ch;
    ch.on('broadcast', { event: 'state' }, ({ payload }) => {
          if (AR.state && (payload.rev || 0) < (AR.state.rev || 0)) return;
          if (payload.sentAt) AR.off = payload.sentAt - Date.now();
          const prev = AR.state; AR.state = payload;
          if (payload.closed) dimenticaSessione('ar-' + AR.def.id);
          arDopoStato(prev, payload);
          arRender();
      })
      .on('broadcast', { event: 'action' }, ({ payload }) => { if (arSonoArb()) arAzione(payload); })
      .on('broadcast', { event: 'hello' }, () => { if (arSonoArb()) arTrasmetti(); })
      .on('broadcast', { event: 'reject' }, ({ payload }) => { if (payload.to === AR.me) { arAvviso(payload.msg); } })
      .on('presence', { event: 'sync' }, () => {
          const st = ch.presenceState(), prima = AR.present; AR.present = {};
          Object.entries(st).forEach(([id, arr]) => { AR.present[id] = (arr[0] && arr[0].name) || '?'; });
          Object.keys(prima).forEach(id => { if (!AR.present[id]) AR.offDa[id] = Date.now(); });
          Object.keys(AR.present).forEach(id => delete AR.offDa[id]);
          if (arSonoArb()) arPresenze(); else arRender();
      })
      .subscribe(async status => {
          if (status === 'SUBSCRIBED') {
              await ch.track({ name: AR.name || localStorage.getItem('giochi_nome') || 'Giocatore' });
              ch.send({ type: 'broadcast', event: 'hello', payload: { from: AR.me } });
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
              arAvviso('Connessione persa, riprovo…');
              setTimeout(() => { if (AR.ch === ch && current === 'aPlay') arConnetti(); }, 3000);
          }
      });
    vai('aPlay'); arAvviaTick(); arRender();
}
function arStacca() {
    arRapidaStop();
    if (AR.ch) { try { sbClient().removeChannel(AR.ch); } catch (e) {} AR.ch = null; }
    clearInterval(AR.tick); AR.tick = null; clearInterval(AR.viz); AR.viz = null;
    clearTimeout(AR.salvaT); AR.salvaT = null;
    AR.state = null; AR._ultimo = null; AR.msg = '';
    if (AR.def && AR.def.stacca) AR.def.stacca();
}
function arEsci() { arStacca(); AR.state = null; vai('aHome'); arRenderHome(); }
async function arChiudiStanza() {
    if (!confirm('Chiudere la stanza? La partita finisce per tutti.')) return;
    const r = await stanzaPost({ op: 'close', code: AR.code, by: AR.me });
    if (!r.ok && r.status !== 410) { alert(r.error || 'Impossibile chiudere la stanza'); return; }
    AR.state.closed = true; AR.state.rev = (AR.state.rev || 0) + 1;
    arTrasmetti(); dimenticaSessione('ar-' + AR.def.id);
    setTimeout(arEsci, 400);
}
function arTrasmetti() { if (AR.ch && AR.state) { AR.state.sentAt = Date.now(); AR.ch.send({ type: 'broadcast', event: 'state', payload: AR.state }); } }
function arSalva() {
    if (AR.locale) { try { localStorage.setItem('arc_solo_' + AR.def.id, JSON.stringify(AR.state)); } catch (e) {} return; }
    // al server al massimo una volta al secondo e mezzo, con l'ultimo stato
    const fai = () => { AR.salvaUlt = Date.now(); AR.salvaT = null; stanzaPost({ op: 'save', code: AR.code, by: AR.me, state: AR.state }); };
    if (AR.salvaT) return;
    const d = 1500 - (Date.now() - AR.salvaUlt);
    if (d <= 0) fai(); else AR.salvaT = setTimeout(fai, d);
}
function arInvia() {
    const s = AR.state; if (!s) return;
    const prev = AR._ultimo || null;
    s.rev = (s.rev || 0) + 1;
    if (!AR.locale) arTrasmetti();
    arSalva();
    arDopoStato(prev, s);
    arRender();
}
function arDopoStato(prev, s) {
    // copia leggera per confrontare il prossimo stato (fase, turno, mossa)
    AR._ultimo = JSON.parse(JSON.stringify({ phase: s.phase, rev: s.rev, partite: s.partite, g: s.g, fine: s.fine }));
    if (!prev) return;
    if (s.phase === 'fine' && prev.phase !== 'fine') {
        arRegistraEsito(s);
        const v = (s.fine.vincitori || []).includes(AR.me), pari = s.fine.pari;
        if (AR.locale && s.locale_salva !== false) localStorage.removeItem('arc_solo_' + AR.def.id);
        if (v || (s.fine.tutti && !pari)) { arSuona('win'); setTimeout(arCoriandoli, 150); arVibra([60, 40, 120]); }
        else if (pari) arSuona('ok');
        else if ((s.inGioco || []).includes(AR.me)) arSuona('lose');
    }
    if (s.phase === 'gioco' && prev.phase !== 'gioco') arSuona('via');
    if (AR.def.suoni && s.phase === 'gioco' && prev.phase === 'gioco' && prev.g && s.g && prev.partite === s.partite) { try { AR.def.suoni(prev.g, s.g, arCtx(), s); } catch (e) {} }
}
function arAction(type, data) {
    const a = Object.assign({ type, from: AR.me }, data || {});
    if (arSonoArb()) arAzione(a); else if (AR.ch) AR.ch.send({ type: 'broadcast', event: 'action', payload: a });
}
function arRifiuta(to, msg) {
    if (to === AR.me) arAvviso(msg);
    else if (AR.ch) AR.ch.send({ type: 'broadcast', event: 'reject', payload: { to, msg } });
}
function arAvviso(msg) { AR.msg = msg; arVibra([80, 40, 80]); arSuona('no'); arRender(); setTimeout(() => { if (AR.msg === msg) { AR.msg = ''; arRender(); } }, 3500); }
function arPresenze() {
    const s = AR.state; if (!s || s.closed) return arRender();
    let changed = false;
    Object.entries(AR.present).forEach(([id, name]) => {
        const p = s.players.find(x => x.id === id);
        if (!p) { s.players.push({ id, name, col: AR_COL[s.players.length % AR_COL.length] }); changed = true; }
        else if (p.name !== name && name !== '?') { p.name = name; changed = true; }
    });
    if (arControllaPronti(s)) changed = true;
    if (changed) arInvia(); else arRender();
}
function arControllaPronti(s) {
    if (s.phase !== 'lobby' && s.phase !== 'fine') return false;
    const on = arOnline(s);
    const pronti = on.filter(p => p.bot || s.ready[p.id]);
    if (on.length >= AR.def.min && pronti.length === on.length && pronti.length > 0) {
        s.phaseVia = s.phase; s.phase = 'via'; s.viaAt = Date.now() + 3200;
        return true;
    }
    return false;
}
function arAvvia(s) {
    const def = AR.def;
    const on = AR.locale ? s.players : arOnline(s);
    s.inGioco = on.slice(0, def.max).map(p => p.id);
    s.ready = {}; s.fine = null; s.partite = (s.partite || 0) + 1;
    s.g = def.nuovo(s, s.cfg, arCtx());
    s.phase = 'gioco';
}
function arAzione(a) {
    const s = AR.state; if (!s || s.closed) return;
    const ctx = arCtx(), def = AR.def;
    if (a.type === 'pronto') {
        if (s.phase !== 'lobby' && s.phase !== 'fine' && s.phase !== 'via') return;
        s.ready[a.from] = !!a.v;
        if (s.phase === 'via' && !a.v) { s.phase = s.phaseVia || 'lobby'; s.viaAt = null; }
        arControllaPronti(s);
        return arInvia();
    }
    if (a.type === 'forza') { // l'arbitro avvia senza aspettare chi non è pronto
        if ((s.phase !== 'lobby' && s.phase !== 'fine') || a.from !== ctx.arbId || arOnline(s).length < def.min) return;
        s.phaseVia = s.phase; s.phase = 'via'; s.viaAt = Date.now() + 3200;
        return arInvia();
    }
    if (a.type === 'termina') { // il master chiude la partita in corso
        if (s.phase !== 'gioco' || a.from !== ctx.arbId) return;
        s.fine = { vincitori: [], pari: true, interrotta: true, titolo: 'Partita terminata dal master', testo: 'La partita è stata chiusa prima della fine.' };
        arControllaFine(s); return arInvia();
    }
    if (a.type === 'lobby') {
        if (!['fine', 'gioco'].includes(s.phase) || a.from !== ctx.arbId) return;
        s.phase = 'lobby'; s.ready = {};
        return arInvia();
    }
    if (s.phase !== 'gioco') return;
    if (!s.inGioco.includes(a.from)) return arRifiuta(a.from, 'Stai guardando: giocherai dalla prossima partita');
    if (def.azione(s, a, ctx)) { arControllaFine(s); arInvia(); }
}
function arControllaFine(s) {
    if (s.phase === 'gioco' && s.fine) {
        s.phase = 'fine';
        (s.fine.vincitori || []).forEach(id => { s.tally[id] = (s.tally[id] || 0) + 1; });
    }
}
function arAvviaTick() {
    clearInterval(AR.tick); clearInterval(AR.viz);
    AR.tick = setInterval(() => {
        const s = AR.state; if (!s || s.closed || !arSonoArb()) return;
        if (s.phase === 'via' && Date.now() >= s.viaAt) { arAvvia(s); return arInvia(); }
        if (s.phase === 'gioco' && AR.def.tick) {
            if (AR.def.tick(s, arCtx())) { arControllaFine(s); arInvia(); }
        }
    }, 250);
    // aggiorna barre del tempo e conti alla rovescia senza ridisegnare la pagina
    AR.viz = setInterval(arAggiornaTempi, 200);
}
function arAggiornaTempi() {
    document.querySelectorAll('[data-fine]').forEach(el => {
        const fine = +el.dataset.fine, dur = +el.dataset.dur || 1;
        const resta = Math.max(0, fine - arOra());
        if (el.classList.contains('ar-timer')) {
            el.style.setProperty('--p', Math.min(1, resta / dur));
            el.classList.toggle('poco', resta < Math.min(5000, dur * .25));
        } else el.textContent = el.dataset.fmt === 'mm' ? xSecondi(resta) : Math.ceil(resta / 1000);
    });
    const c = document.getElementById('arCount');
    if (c && AR.state && AR.state.phase === 'via') {
        const n = Math.max(1, Math.ceil((AR.state.viaAt - arOra()) / 1000));
        if (c.textContent !== String(n)) { c.textContent = n; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; arSuona('tic'); }
    }
    if (AR.def && AR.def.ogniTick && AR.state && AR.state.phase === 'gioco') AR.def.ogniTick(AR.state, arCtx());
}
function arTimerHtml(fine, dur) { return `<div class="ar-timer" data-fine="${fine}" data-dur="${dur}" style="--p:${Math.max(0, Math.min(1, (fine - arOra()) / dur))}"><i></i></div>`; }
function xSecondiAr(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
if (typeof xSecondi !== 'function') window.xSecondi = xSecondiAr;

// ─── disegno ───
function arRidisegna() { if (current === 'aHome') arRenderHome(); else if (current === 'aPlay') arRender(); }
function arRender() {
    if (current !== 'aPlay' || !AR.def || AR.rapida) return;
    const el = document.getElementById('aView'); arTema(document.getElementById('aPlay'));
    const keep = {}; el.querySelectorAll('[data-keep]').forEach(i => keep[i.dataset.keep] = i.value);
    const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.keep : null;
    const scrollY = window.scrollY;
    const s = AR.state, ctx = arCtx(), def = AR.def;
    let h = '';
    const barra = `<div class="ar-top">${AR.locale ? `<span class="ar-pill">${arI('solo')}${s.tel ? 'Un telefono' : 'Da solo'}</span>` : `<span class="ar-pill" title="Codice stanza">${arI(AR.ch ? 'wifi' : 'nowifi')}${esc(AR.code)}</span>`}
        <span class="sp"></span>
        <button class="ar-ibtn" onclick="arRegole()" aria-label="Regole">${arI('regole')}</button>
        <button class="ar-ibtn${arSuoniOn() ? '' : ' off'}" onclick="arToggleSuoni()" aria-label="Suoni">${arI(arSuoniOn() ? 'suono' : 'muto')}</button>
        <button class="ar-ibtn" onclick="arToggleTema()" aria-label="Tema">${arI(arScuro() ? 'sole' : 'luna')}</button></div>`;
    const avv = AR.msg ? `<div class="ar-banner ko ar-shake">${arI('croce')}${esc(AR.msg)}</div>` : '';
    if (!s) h = `<div class="ar-card ar-c">${arI('wifi', 'style="width:40px;height:40px;color:var(--ac)"')}<div class="ar-h" style="margin-top:8px">Collegamento…</div><div class="ar-sub">Stanza <b>${esc(AR.code)}</b></div></div>`;
    else if (s.closed) h = `<div class="ar-card ar-c">${arI('lucchetto', 'style="width:40px;height:40px;color:var(--ac)"')}<div class="ar-h" style="margin-top:8px">Stanza chiusa</div><div class="ar-sub">Chi l'ha creata ha chiuso la stanza.</div></div><button class="ar-btn" onclick="arEsci()">Torna al gioco</button>`;
    else if (s.phase === 'lobby') h = barra + avv + arLobby(s, ctx);
    else if (s.phase === 'via') h = barra + `<div class="ar-c"><div class="ar-sub" style="margin-top:20px">Si parte tra</div><div class="ar-count" id="arCount">${Math.max(1, Math.ceil((s.viaAt - arOra()) / 1000))}</div><div class="ar-sub">${esc(def.titolo)} · ${arOnline(s).length} giocatori</div></div>` + (AR.locale ? '' : `<button class="ar-btn sec" style="margin-top:20px" onclick="arAction('pronto',{v:false})">Aspetta, non sono pronto</button>`);
    else if (s.phase === 'fine') h = barra + avv + arFine(s, ctx);
    else {
        const dentro = s.inGioco.includes(AR.me);
        h = barra + avv + (dentro ? '' : `<div class="ar-banner">${arI('occhio')}Stai guardando la partita: giocherai dalla prossima.</div>`) + def.render(s, ctx);
    }
    if (s && !s.closed && !(AR.locale && s.phase === 'fine')) h += arPiede(s);
    el.innerHTML = `<div class="ar-in-wrap">${h}</div>`;
    el.querySelectorAll('[data-keep]').forEach(i => { if (keep[i.dataset.keep] !== undefined && !i.value) i.value = keep[i.dataset.keep]; });
    if (foc) { const f = el.querySelector(`[data-keep="${foc}"]`); if (f) { f.focus(); const l = f.value.length; f.setSelectionRange && f.setSelectionRange(l, l); } }
    if (s && s.phase === 'gioco' && def.dopoRender) def.dopoRender(s, ctx);
    if (Math.abs(window.scrollY - scrollY) > 2) window.scrollTo(0, scrollY);
    arAggiornaTempi();
}
function arPiede(s) {
    if (AR.locale) return `<div class="ar-c" style="margin-top:18px;border-top:2px solid var(--a-line);padding-top:10px">
        <button class="ar-link" onclick="arRicomincia()">${arI('rientra')}Ricomincia</button>
        <button class="ar-link" onclick="arEsci()">${arI('esci')}Esci${s.phase === 'gioco' ? ' (la ritrovi dopo)' : ''}</button></div>`;
    const creatore = s.hostId === AR.me;
    const comandi = !AR.locale && arCtx().isArb && s.phase === 'gioco' ? `<div class="ar-c" style="margin-top:12px"><button class="ar-link ko" onclick="if(confirm('Terminare la partita adesso per tutti?'))arAction('termina')">${arI('croce')}Termina la partita</button><button class="ar-link" onclick="if(confirm('Interrompere e tornare tutti in sala d\'attesa?'))arAction('lobby')">${arI('rientra')}Torna in sala d'attesa</button></div>` : '';
    return comandi + (creatore ? `<div class="ar-master-box"><span class="ar-master" style="margin:0">MASTER</span><span>Sei il master: puoi avviare senza aspettare e, in qualsiasi momento, terminare la partita, rimandare tutti in sala d'attesa o chiudere la stanza.</span></div>` : '') + `<div class="ar-c" style="margin-top:18px;border-top:2px solid var(--a-line);padding-top:10px">
        <button class="ar-link" onclick="arEsci()">${arI('esci')}${creatore ? 'Esci (la stanza resta aperta)' : 'Esci (puoi rientrare)'}</button>
        ${creatore ? `<br><button class="ar-link ko" onclick="arChiudiStanza()">${arI('lucchetto')}Chiudi la stanza</button>` : ''}</div>`;
}
function arElencoGiocatori(s, ctx, conPronto) {
    return s.players.map(p => {
        const on = p.bot || AR.present[p.id];
        const pronto = p.bot || s.ready[p.id];
        const vittorie = s.tally[p.id] || 0;
        const tag = !on ? '<span class="ar-tag">Disconnesso</span>' : conPronto ? (pronto ? `<span class="ar-tag ok">${arI('check', 'style="width:13px;height:13px;vertical-align:-2px"')} Pronto</span>` : '<span class="ar-tag">In attesa</span>') : '';
        return `<div class="ar-pl">${arAvatar(p)}<span class="ar-dot${on ? '' : ' off'}"></span><span class="nm">${esc(p.name)}${p.id === AR.me ? ' <span class="tu">(tu)</span>' : ''}${p.id === s.hostId ? ' <span class="ar-master">MASTER</span>' : ''}</span>${vittorie ? `<span class="ar-tag ac">${arI('coppa', 'style="width:13px;height:13px;vertical-align:-2px"')} ${vittorie}</span>` : ''}${tag}</div>`;
    }).join('');
}
function arLobby(s, ctx) {
    const def = AR.def, on = arOnline(s), io = s.ready[AR.me];
    // partita rapida: si è pronti da soli, finché non si dice il contrario
    if (s.rapida && !io && !AR.nonPronto && AR.ch && Date.now() - (AR.autoT || 0) > 1500) { AR.autoT = Date.now(); setTimeout(() => arAction('pronto', { v: true }), 400); }
    const pronti = on.filter(p => s.ready[p.id]).length;
    const mancano = Math.max(0, def.min - on.length);
    return `<div class="ar-card ac ar-c"><div class="ar-lbl">Codice della stanza</div>
            <div class="ar-code">${esc(AR.code)}</div>
            <div class="ar-row"><button class="ar-btn sec sm" onclick="arCopiaCodice()">${arI('copia')}Copia codice</button><button class="ar-btn sec sm" onclick="arInvita()">${arI('condividi')}Invita</button></div></div>
        ${def.riassunto ? `<div class="ar-card"><div class="ar-sub">${def.riassunto(s)}</div></div>` : ''}
        <div class="ar-card"><div class="ar-lbl">Giocatori · ${on.length} collegati · ${pronti} pronti</div>${arElencoGiocatori(s, ctx, true)}</div>
        ${on.length > def.max ? `<div class="ar-banner">${arI('occhio')}Si gioca al massimo in ${def.max}: gli altri guardano la partita.</div>` : ''}
        <button class="ar-btn${io ? ' sec' : ' ok'}" onclick="AR.nonPronto=${io};arAction('pronto',{v:${!io}})">${arI(io ? 'attesa' : 'pronto')}${io ? 'Non sono più pronto' : 'Sono pronto'}</button>
        <div class="ar-sub ar-c" style="margin-top:8px">${mancano ? `Serve ancora ${mancano === 1 ? 'un giocatore' : mancano + ' giocatori'}: condividi il codice.` : 'La partita parte da sola quando tutti sono pronti.'}</div>
        ${ctx.isArb && !mancano && pronti < on.length ? `<div class="ar-c"><button class="ar-link" onclick="arAction('forza')">${arI('via')}Inizia senza aspettare</button></div>` : ''}`;
}
function arCopiaCodice() {
    const t = AR.code;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => arFlash('Codice ' + t + ' copiato')).catch(() => prompt('Codice della stanza', t));
}
function arInvita() {
    const url = location.origin + '/giochi.html?gioco=' + AR.def.id + '&stanza=' + AR.code;
    const testo = `Giochiamo a ${AR.def.titolo} su Listando. Entra nella stanza ${AR.code}: ${url}`;
    if (navigator.share) navigator.share({ title: AR.def.titolo, text: testo }).catch(() => {});
    else window.open('https://wa.me/?text=' + encodeURIComponent(testo), '_blank');
}
function arClassifica(s) {
    const pt = (s.fine && s.fine.punti) || {};
    return s.inGioco.map(id => ({ id, n: arNomeDi(s, id), t: pt[id] || 0 })).sort((a, b) => b.t - a.t);
}
function arFine(s, ctx) {
    const def = AR.def, f = s.fine || {};
    const io = s.inGioco.includes(AR.me), vinto = (f.vincitori || []).includes(AR.me);
    const cls = f.pari ? '' : vinto || (f.tutti && io) ? 'vinto' : io ? 'perso' : '';
    const titolo = f.titolo || (f.pari ? 'Pareggio' : vinto ? 'Hai vinto!' : io ? (f.vincitori && f.vincitori.length ? 'Vince ' + f.vincitori.map(id => arNomeDi(s, id)).join(' e ') : 'Partita finita') : 'Partita finita');
    const rec = AR.esitoUltimo && AR.esitoUltimo.nuovoRecord && AR.esitoUltimo.chiave.endsWith('-' + s.partite + '-' + (s.g && s.g.seed || ''));
    const cl = arClassifica(s);
    const on = arOnline(s), pronti = on.filter(p => p.bot || s.ready[p.id]).length, io_pronto = s.ready[AR.me];
    return `<div class="ar-esito ${cls}"><div class="big">${arI(f.pari ? 'mano' : vinto || f.tutti ? 'coppa' : 'stella')}</div>
            <div class="ar-h">${esc(titolo)}</div>${f.testo ? `<div class="ar-sub" style="margin-top:6px">${f.testo}</div>` : ''}
            ${rec ? `<div class="ar-banner ok" style="margin:12px 0 0;justify-content:center">${arI('stella')}Nuovo record personale!</div>` : ''}</div>
        ${def.renderFine ? def.renderFine(s, ctx) : ''}
        ${f.punti ? `<div class="ar-card"><div class="ar-lbl">Classifica</div>${cl.map((x, i) => `<div class="ar-rank p${i + 1}"><span class="pos">${i + 1}</span>${arAvatar(arGiocatore(s, x.id))}<span class="nm">${esc(x.n)}${x.id === AR.me && !s.tel ? ' (tu)' : ''}</span><span class="pt">${x.t}</span></div>`).join('')}</div>` : ''}
        ${AR.locale ? `<button class="ar-btn" onclick="arRicomincia()">${arI('rientra')}Gioca ancora</button>`
            : `<button class="ar-btn${io_pronto ? ' sec' : ''}" onclick="arAction('pronto',{v:${!io_pronto}})">${arI(io_pronto ? 'attesa' : 'rientra')}${io_pronto ? 'Aspetto gli altri… (annulla)' : 'Rivincita'}</button>
               <div class="ar-sub ar-c" style="margin-top:8px">Pronti per la rivincita: ${pronti} di ${on.length}. Si riparte quando tutti hanno premuto Rivincita.</div>
               ${ctx.isArb ? `<div class="ar-c"><button class="ar-link" onclick="arAction('lobby')">Torna alla sala d'attesa</button>${on.length >= def.min && pronti < on.length && pronti > 0 ? `<button class="ar-link" onclick="arAction('forza')">Riparti subito</button>` : ''}</div>` : ''}
               ${Object.keys(s.tally).length ? `<div class="ar-card" style="margin-top:12px"><div class="ar-lbl">Vittorie in questa stanza</div>${s.players.filter(p => s.tally[p.id]).sort((a, b) => s.tally[b.id] - s.tally[a.id]).map((p, i) => `<div class="ar-rank p${i + 1}"><span class="pos">${i + 1}</span><span class="nm">${esc(p.name)}</span><span class="pt">${s.tally[p.id]}</span></div>`).join('')}</div>` : ''}`}
        <button class="ar-btn sec" style="margin-top:10px" onclick="arEsci()">${arI('esci')}Torna al menu del gioco</button>`;
}

// ─── copertine: cornice comune (le illustrazioni sono nei file dei giochi) ───
function arCopertinaCard(id) {
    const d = ARGIOCHI[id];
    return `<button class="game-card ar-gc" onclick="arApri('${id}')" style="border-color:${d.colore}">
        ${d.copertina('ar-gc-cov')}
        <div class="ar-gc-txt"><div style="min-width:0"><div class="gc-title">${esc(d.titolo)}</div><div class="gc-desc">${d.breve}</div>
            <div class="gc-meta" style="color:${d.coloreTesto || d.colore}"><span>${d.giocatori.toUpperCase()}</span><span>${d.durata.toUpperCase()}</span><span>${d.difficolta.toUpperCase()}</span></div></div>
            <span class="ar-gc-play" style="background:${d.colore}">Gioca</span></div></button>`;
}
function arInserisciSchede() {
    const box = document.getElementById('arSchede'); if (!box) return;
    box.innerHTML = '<div class="ar-novita">Nuovi giochi · da soli o online</div>' + ['panico', 'mimo', 'chi', 'quattro', 'giallo'].filter(id => ARGIOCHI[id]).map(arCopertinaCard).join('') + '<div class="ar-novita" style="margin-top:18px">Tutti i giochi</div>';
}
window.addEventListener('DOMContentLoaded', () => {
    arInserisciSchede();
    const q = new URLSearchParams(location.search);
    if (q.get('stanza') && ARGIOCHI[q.get('gioco')]) setTimeout(() => arApri(q.get('gioco')), 0);
});
document.addEventListener('visibilitychange', () => {
    // al ritorno sull'app ci si ricollega e si chiede lo stato aggiornato
    if (document.visibilityState === 'visible' && current === 'aPlay' && !AR.locale && AR.code && AR.def) {
        if (!AR.ch) arConnetti(); else AR.ch.send({ type: 'broadcast', event: 'hello', payload: { from: AR.me } });
    }
});
