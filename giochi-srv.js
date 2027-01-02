// ═════════════════════ Motore client dei giochi gestiti dal server ═════════════════════
// Stanza, sala d'attesa, giocatori, squadre, sincronizzazione e tempo: ogni gioco aggiunge solo
// le sue schermate. Il telefono non decide nulla: manda richieste e mostra ciò che il server gli dà.
const XGIOCHI = {};
const XAVATAR = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐯', '🐨', '🐵', '🐧', '🦉', '🐢', '🐝', '🦖', '🐳', '🦩'];
const XSQ_COL = ['#f97316', '#6366f1', '#64748b', '#a16207'];
const XSQ_SCELTE = ['#f97316', '#6366f1', '#e11d48', '#0d9488', '#eab308', '#7c3aed', '#16a34a', '#0ea5e9'];
function xNomeSquadra(ti) {
    const t = X.pub.teams[ti]; if (!t) return;
    const n = prompt('Nome della squadra', t.name);
    if (n && n.trim() && n.trim() !== t.name) xOp('tnome', { team: ti, name: n.trim() });
}
const X = {
    def: null, code: '', me: '', key: '', avatar: '', pub: null, v: {}, rev: 0, off: 0, ch: null, chT: null, chTKey: null,
    present: {}, poll: null, timer: null, msg: '', pending: false, cfg: null, stato: {}
};
function xRegistra(def) { XGIOCHI[def.id] = def; }
function xOra() { return Date.now() + X.off; }
const xOpt = (k, d) => { const v = localStorage.getItem('xg_' + k); return v == null ? d : v === '1'; };
function xOptToggle(k) { localStorage.setItem('xg_' + k, xOpt(k, true) ? '0' : '1'); xRender(); }
let _xAudio = null;
function xSuona(tipo) {
    if (!xOpt('suoni', true)) return;
    try {
        _xAudio = _xAudio || new (window.AudioContext || window.webkitAudioContext)();
        const note = { tap: [[660, .05]], ok: [[523, .09], [784, .14]], no: [[260, .16]], win: [[523, .12], [659, .12], [784, .12], [1046, .3]], via: [[880, .25]], tic: [[440, .06]], pop: [[900, .05], [1200, .06]], bell: [[1318, .2], [988, .3]] }[tipo] || [];
        let t = _xAudio.currentTime;
        for (const [f, d] of note) {
            const o = _xAudio.createOscillator(), g = _xAudio.createGain();
            o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
            o.connect(g).connect(_xAudio.destination); o.start(t); o.stop(t + d + .02); t += d * .9;
        }
    } catch (e) {}
}
function xVibra(p) { if (xOpt('vibra', true)) try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
function xParla(testo) {
    if (!xOpt('voce', false) || !window.speechSynthesis) return;
    try { const u = new SpeechSynthesisUtterance(testo); u.lang = 'it-IT'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}
function xCoriandoli() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'k-confetti';
    const col = ['#ef4444', '#2563eb', '#16a34a', '#facc15', '#9333ea', '#f97316'];
    box.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;background:${col[Math.floor(Math.random() * col.length)]};animation-delay:${Math.random() * .6}s;animation-duration:${1.6 + Math.random() * 1.2}s"></i>`).join('');
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3500);
}
function xSecondi(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function xDurata(ms) { return ms == null ? '—' : (ms / 1000).toFixed(1).replace('.', ',') + ' s'; }

// ─── schermata iniziale ───
function xApri(id) {
    const def = XGIOCHI[id]; if (!def) return;
    if (X.def && X.def.id !== id) xStacca();
    X.def = def; X.me = mId(); X.key = kChiave();
    X.cfg = Object.assign({}, def.cfgDefault, JSON.parse(localStorage.getItem('cfg_' + id) || '{}'));
    X.avatar = localStorage.getItem('giochi_avatar') || XAVATAR[Math.floor(Math.random() * XAVATAR.length)];
    document.querySelectorAll('.xtheme').forEach(el => { el.style.setProperty('--g1', def.colori[0]); el.style.setProperty('--g2', def.colori[1]); el.dataset.gioco = def.id; });
    document.getElementById('xIntro').innerHTML = `<div class="ico-big" style="background:linear-gradient(135deg,${def.colori[0]},${def.colori[1]})">${ICO[def.icona]}</div><div class="who" style="font-size:24px">${def.titolo}</div><div class="hint">${def.intro}</div>`;
    document.getElementById('xRules').innerHTML = def.regole;
    document.getElementById('xName').value = localStorage.getItem('giochi_nome') || '';
    document.getElementById('xSolo').innerHTML = def.solo ? def.solo() : '';
    document.getElementById('xSolo').style.display = def.solo ? '' : 'none';
    document.getElementById('xCode').maxLength = def.codeLen || 4;
    xRenderHome();
    const ses = sessioneGioco(id);
    const rb = document.getElementById('xResume');
    rb.style.display = ses ? '' : 'none';
    if (ses) rb.innerHTML = `<div class="lbl">La tua partita</div><button class="big-btn" onclick="xRientra('${ses.code}')">↩ Rientra nella stanza ${ses.code}</button>`;
    xErr('');
    vai('xHome');
}
function xRenderHome() {
    if (document.getElementById('xAvatars')) document.getElementById('xAvatars').innerHTML = XAVATAR.map(a => `<button class="k-av${a === X.avatar ? ' on' : ''}" aria-label="Avatar ${a}" onclick="X.avatar='${a}';localStorage.setItem('giochi_avatar','${a}');xRenderHome()">${a}</button>`).join('');
    document.getElementById('xModi').innerHTML = Object.entries(X.def.modi).map(([k, m]) => `<button class="k-modo${X.cfg.modo === k ? ' on' : ''}" onclick="X.cfg.modo='${k}';xRenderHome()"><span class="km-ico">${m.ico}</span><span><b>${m.t}</b><small>${m.d}</small></span></button>`).join('') + (X.def.homeCfg ? `<div class="x-homecfg">${X.def.homeCfg(X.cfg)}</div>` : '');
}
function xErr(t) { document.getElementById('xErr').textContent = t; }
function xNome() {
    const n = document.getElementById('xName').value.trim().slice(0, 16);
    if (!n) { xErr('Scrivi il tuo nome'); document.getElementById('xName').focus(); return null; }
    localStorage.setItem('giochi_nome', n); return n;
}
async function xPost(op, dati) {
    const t0 = Date.now();
    try {
        const r = await fetch('/api/run-sql?action=gioco&g=' + X.def.id, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ op, code: X.code, id: X.me, key: X.key }, dati || {})) });
        const j = await r.json().catch(() => ({ ok: false, error: 'Risposta non valida' }));
        if (j.now) X.off = j.now - (t0 + Date.now()) / 2;
        j.status = r.status;
        return j;
    } catch (e) { return { ok: false, error: 'Connessione non disponibile' }; }
}
function xApplica(j) {
    if (!j || !j.pub) return false;
    if (j.rev != null && j.rev < X.rev) return false;
    const prima = X.pub;
    X.rev = j.rev != null ? j.rev : X.rev;
    X.pub = j.pub;
    X.v = Object.assign({}, j); delete X.v.pub;
    if (j.closed) X.pub.closed = true;
    if (j.teamKey !== X.chTKey) xCanaleSquadra(j.teamKey || null);
    if (X.def.onApplica) X.def.onApplica(prima, X.pub, X.v);
    if (prima && prima.phase !== X.pub.phase && ['final'].includes(X.pub.phase)) { xSuona('win'); setTimeout(xCoriandoli, 200); }
    return true;
}
async function xCrea() {
    const n = xNome(); if (!n) return;
    xErr('Creo la stanza…');
    localStorage.setItem('cfg_' + X.def.id, JSON.stringify(X.cfg));
    X.code = ''; X.rev = 0;
    const j = await xPost('create', { ...(X.def.extraJoin ? X.def.extraJoin() : {}), name: n, avatar: X.avatar, cfg: X.def.cfgCrea ? X.def.cfgCrea(Object.assign({}, X.cfg)) : X.cfg, nomeStanza: (document.getElementById('xRoomName') || {}).value || '' });
    if (!j.ok) { xErr(j.error || 'Errore'); return; }
    X.code = j.pub.code; xApplica(j);
    xErr('');
    if (X.def.dopoCreazione) await X.def.dopoCreazione();
    xEntraInStanza();
}
async function xEntra() {
    const n = xNome(); if (!n) return;
    const c = document.getElementById('xCode').value.trim().toUpperCase();
    const lc = X.def.codeLen || 4;
    if (!new RegExp('^[A-Z]{' + lc + '}$').test(c)) { xErr('Il codice è di ' + lc + ' lettere'); return; }
    await xUnisciti(c, n);
}
async function xRientra(c) { await xUnisciti(c, localStorage.getItem('giochi_nome') || document.getElementById('xName').value.trim() || 'Giocatore'); }
async function xUnisciti(c, n) {
    xErr('Entro…');
    X.code = c; X.rev = 0;
    const j = await xPost('join', { ...(X.def.extraJoin ? X.def.extraJoin() : {}), name: n, avatar: X.avatar });
    if (!j.ok) {
        if (j.status === 404 || j.status === 410) dimenticaSessione(X.def.id);
        xErr(j.error || 'Errore'); return;
    }
    xApplica(j); xErr(''); xEntraInStanza();
}
function xEntraInStanza() {
    salvaSessioneGioco(X.def.id, X.code);
    vai('xPlay');
    xConnetti();
    xRender();
}
function xConnetti() {
    xStacca();
    const sb = sbClient();
    if (sb) {
        X.ch = sb.channel('xg-' + X.def.id + '-' + X.code, { config: { broadcast: { self: false }, presence: { key: X.me } } });
        X.ch.on('broadcast', { event: 'agg' }, ({ payload }) => { if (!payload || payload.rev > X.rev) xAggiorna(); })
            .on('broadcast', { event: 'evento' }, ({ payload }) => { if (X.def.onEvento) X.def.onEvento(payload); })
            .on('presence', { event: 'sync' }, () => { X.present = {}; Object.keys(X.ch.presenceState()).forEach(id => { X.present[id] = true; }); if (X.pub && X.pub.phase === 'lobby') xRender(); else if (X.def.onPresenze) X.def.onPresenze(); })
            .subscribe(st => { if (st === 'SUBSCRIBED') { X.ch.track({ at: Date.now() }); xAvvisaAltri(); } });
    }
    X.poll = setInterval(() => { if (!document.hidden) xAggiorna(); }, X.def.pollMs || 5000);
    X.timer = setInterval(xTick, 250);
}
function xCanaleSquadra(k) {
    const sb = sbClient(); if (!sb) return;
    if (X.chT) { sb.removeChannel(X.chT); X.chT = null; }
    X.chTKey = k;
    if (!k || !X.code) return;
    // canale privato della squadra: il nome contiene una chiave che conoscono solo i suoi componenti
    X.chT = sb.channel('xg-' + X.code + '-' + k, { config: { broadcast: { self: false } } });
    X.chT.on('broadcast', { event: 'squadra' }, ({ payload }) => { if (X.def.onSquadra) X.def.onSquadra(payload); }).subscribe();
}
function xSquadraInvia(payload) { if (X.chT) X.chT.send({ type: 'broadcast', event: 'squadra', payload }); }
function xStacca() {
    const sb = sbClient();
    if (X.ch && sb) sb.removeChannel(X.ch);
    if (X.chT && sb) sb.removeChannel(X.chT);
    X.ch = X.chT = null; X.chTKey = null;
    clearInterval(X.poll); clearInterval(X.timer);
}
async function xAggiorna() {
    if (!X.code || current !== 'xPlay') return;
    const j = await xPost('view');
    if (j.status === 410) { X.pub = Object.assign(X.pub || {}, j.pub || {}, { closed: true }); dimenticaSessione(X.def.id); xRender(); return; }
    if (xApplica(j)) xRender();
}
function xAvvisaAltri() { if (X.ch) X.ch.send({ type: 'broadcast', event: 'agg', payload: { rev: X.rev } }); }
function xEvento(payload) { if (X.ch) X.ch.send({ type: 'broadcast', event: 'evento', payload }); }
async function xOp(op, dati, opz) {
    const j = await xPost(op, dati);
    if (j.status === 410) { dimenticaSessione(X.def.id); if (X.pub) X.pub.closed = true; xRender(); return j; }
    if (!j.ok && !j.doppio) { X.msg = j.error || 'Errore'; avvisa(); xSuona('no'); }
    else if (!(opz && opz.tieniMsg)) X.msg = '';
    if (xApplica(j)) xAvvisaAltri();
    xRender();
    return j;
}
function xEsci() {
    if (X.pub && X.pub.phase === 'lobby' && X.pub.hostId !== X.me) { xPost('leave'); dimenticaSessione(X.def.id); setTimeout(xAvvisaAltri, 400); }
    xStacca();
}
async function xChiudiStanza() {
    if (!confirm('Chiudere la stanza e terminare la partita per tutti?')) return;
    const j = await xOp('close');
    if (j.ok) { dimenticaSessione(X.def.id); if (X.pub) X.pub.closed = true; xAvvisaAltri(); xRender(); }
}
function xInvita() {
    const url = location.origin + location.pathname + '?gioco=' + X.def.id + '&stanza=' + X.code;
    const testo = `Giochiamo a ${X.def.titolo}! Stanza ${X.code}`;
    if (navigator.share) navigator.share({ title: X.def.titolo, text: testo, url }).catch(() => {});
    else { navigator.clipboard && navigator.clipboard.writeText(testo + ' ' + url); X.msg = '🔗 Link copiato!'; xRender(); setTimeout(() => { X.msg = ''; xRender(); }, 1800); }
}
function xTick() {
    const p = X.pub; if (!p || current !== 'xPlay' || p.closed || p.paused) return;
    const ora = xOra();
    // conto alla rovescia comune: si ridisegna a ogni secondo
    const cd = document.getElementById('xCount');
    if (p.T && p.T.start && ora < p.T.start) {
        const n = Math.ceil((p.T.start - ora) / 1000);
        if (cd) { if (cd.dataset.n !== String(n)) { cd.dataset.n = n; cd.textContent = n > 3 ? '…' : n; xSuona('tic'); } }
        else xRender();
        return;
    }
    if (cd) { xSuona('via'); xVibra(80); xAggiorna(); xRender(); return; }
    const el = document.getElementById('xTimer');
    const fine = p.T && (p.T.end || p.T.next);
    if (el && fine) { const rest = fine - ora; el.textContent = xSecondi(rest); el.classList.toggle('urgent', rest < 6000 && !!p.T.end); }
    // a scadenza il server fa avanzare la partita: basta che un telefono glielo chieda
    if (fine && ora > fine + 300 && X.stato.tickPer !== fine) { X.stato.tickPer = fine; xOp('tick'); }
    if (X.def.tick) X.def.tick(p, X.v, ora);
}

// ─── render ───
function xRender() {
    const el = document.getElementById('xView'); if (!el || !X.def) return;
    const p = X.pub;
    // conserva quello che si sta scrivendo
    const att = document.activeElement;
    const keep = {};
    el.querySelectorAll('[data-keep]').forEach(i => { keep[i.dataset.keep] = { v: i.value, f: i === att, s: i.selectionStart }; });
    let h = '';
    if (!p) h = `<div class="box center"><div class="ico-big">${ICO.wifi}</div><div class="who" style="font-size:22px">Collegamento…</div></div>`;
    else if (p.closed) h = htmlChiusa(p);
    else if (p.paused) h = htmlPausa(p.paused, "xOp('resume')") + piedeStanza(p.hostId === X.me, 'xChiudiStanza', 'xEsci', 'sHub');
    else {
        const msg = X.msg ? `<div class="k-msg">${esc(X.msg)}</div>` : '';
        h = p.phase === 'lobby' ? xHtmlLobby(p, msg) : X.def.render(p, X.v, msg);
        h += piedeStanza(p.hostId === X.me, 'xChiudiStanza', 'xEsci', 'sHub');
    }
    el.innerHTML = h;
    el.querySelectorAll('[data-keep]').forEach(i => {
        const k = keep[i.dataset.keep]; if (!k) return;
        i.value = k.v;
        if (k.f) { i.focus(); try { i.setSelectionRange(k.s, k.s); } catch (e) {} }
    });
    if (X.def.dopoRender && p && !p.closed && !p.paused) X.def.dopoRender(p, X.v);
    aggiornaPausa();
}
function xNomeEnt(p, e) {
    if (e === 'app') return "🤖 L'App";
    if (e && e[0] === 't' && p.teams && /^t\d$/.test(e)) return 'Squadra ' + p.teams[+e.slice(1)].name;
    const g = p.players.find(x => x.id === e);
    return g ? g.name : '?';
}
function xMiaEnt(p) {
    if (p.teams && X.def.usaSquadre && X.def.usaSquadre(p.cfg)) { const t = p.teams.findIndex(x => x.members.includes(X.me)); return t < 0 ? null : 't' + t; }
    return X.me;
}
function xTesta(p, extra) {
    const m = X.def.modi[p.cfg.modo] || { ico: '', t: '' };
    return `<div class="k-testa"><span>${m.ico} ${m.t}</span><span>${extra || ''}</span></div>`;
}
function xHtmlCountdown(p, sotto) {
    const n = Math.ceil((p.T.start - xOra()) / 1000);
    return `<div class="k-countdown"><div class="hint">Si parte tra</div><div id="xCount" class="x-count" data-n="${n}">${n > 3 ? '…' : n}</div><div class="hint">${sotto || ''}</div></div>`;
}
function xHtmlTimer(ms, etichetta) {
    return `<div class="k-timer-box"><span>${etichetta || '⏱'}</span><b id="xTimer">${xSecondi(ms)}</b></div>`;
}
const XMEDAL = ['🥇', '🥈', '🥉'];
function xTabella(cols, righe) {
    // cols: [[titolo, larghezza]], righe: [{cells:[], mio}]
    const g = cols.map(c => c[1]).join(' ');
    return `<div class="k-tab"><div class="k-tr k-th" style="grid-template-columns:${g}">${cols.map(c => `<span>${c[0]}</span>`).join('')}</div>${righe.map(r => `<div class="k-tr${r.mio ? ' mio' : ''}" style="grid-template-columns:${g}">${r.cells.map(c => `<span>${c}</span>`).join('')}</div>`).join('')}</div>`;
}
function xPodio(righe) {
    const top = righe.slice(0, 3);
    if (!top.length) return '';
    const ord = [top[1], top[0], top[2]];
    return `<div class="x-podio">${ord.map((r, i) => r ? `<div class="x-pod x-pod${[2, 1, 3][i]}"><div class="x-pod-n">${esc(r.nome)}</div><div class="x-pod-b"><span>${XMEDAL[[1, 0, 2][i]]}</span><b>${r.pts}</b></div></div>` : '<div></div>').join('')}</div>`;
}

function xHtmlLobby(p, msg) {
    const host = p.hostId === X.me;
    const io = p.players.find(x => x.id === X.me) || {};
    const pronti = p.players.filter(x => x.ready).length;
    const squadre = X.def.usaSquadre && X.def.usaSquadre(p.cfg) && p.teams;
    const riga = g => `<div class="k-pl">
            ${X.def.avatarHtml ? X.def.avatarHtml(g) : ''}<span class="k-pl-n"><b>${esc(g.name)}</b>${g.id === p.hostId ? '<small class="master">master</small>' : ''}${squadre && p.teams.some(t => t.cap === g.id) ? '<small class="cap">capitano</small>' : ''}</span>
            <span class="k-on${X.present[g.id] ? ' si' : ''}" title="${X.present[g.id] ? 'Connesso' : 'Non connesso'}" aria-label="${X.present[g.id] ? 'Connesso' : 'Non connesso'}"></span>
            <span class="k-ready${g.ready ? ' si' : ''}">${g.ready ? '✔ Pronto' : 'Non pronto'}</span>
            ${host && g.id !== X.me ? `<button class="k-x" aria-label="Togli ${esc(g.name)}" onclick="if(confirm('Togliere ${esc(g.name).replace(/'/g, '')} dalla stanza?'))xOp('kick',{who:'${g.id}'})">✕</button>` : ''}
        </div>`;
    let giocatori;
    if (squadre) {
        const conduttore = p.cfg.hostFuori ? p.players.find(x => x.id === p.hostId) : null;
        giocatori = (conduttore ? `<div class="k-team" style="--tc:#64748b"><div class="k-team-h">🎤 Conduttore</div>${riga(conduttore)}</div>` : '') +
            p.teams.map((t, ti) => `<div class="k-team" style="--tc:${t.color || XSQ_COL[ti]}"><div class="k-team-h">Squadra ${esc(t.name)} <span>${t.members.length}</span>${host || t.cap === X.me ? `<button class="k-tn" aria-label="Cambia nome e colore della squadra" onclick="xNomeSquadra(${ti})">✏️</button>` : ''}</div>
            ${host || t.cap === X.me ? `<div class="k-tcol">${XSQ_SCELTE.map(c => `<button aria-label="Colore ${c}" class="${(t.color || XSQ_COL[ti]) === c ? 'on' : ''}" style="background:${c}" onclick="xOp('tnome',{team:${ti},color:'${c}'})"></button>`).join('')}</div>` : ''}
            ${t.members.map(id => p.players.find(x => x.id === id)).filter(Boolean).map(g => riga(g) + (host ? `<div class="k-team-sw">${p.teams.map((u, ui) => ui === ti ? '' : `<button onclick="xOp('team',{who:'${g.id}',team:${ui}})">→ ${esc(u.name)}</button>`).join('')}${t.cap !== g.id ? `<button onclick="xOp('cap',{who:'${g.id}'})">Rendi capitano</button>` : ''}</div>` : '')).join('') || '<div class="hint" style="padding:6px 0">Nessuno</div>'}</div>`).join('') +
            (host ? `<button class="chip-cat" style="margin-top:6px" onclick="xOp('shuffle')">🎲 Squadre casuali</button>` : '');
    } else giocatori = p.players.map(riga).join('');
    const m = X.def.modi[p.cfg.modo];
    const impost = host
        ? `<div class="box"><div class="lbl">Impostazioni</div>
            <div class="k-modi-s" style="grid-template-columns:repeat(${Math.min(3, Object.keys(X.def.modi).length)},1fr)">${Object.entries(X.def.modi).map(([k, mm]) => `<button class="${p.cfg.modo === k ? 'on' : ''}" onclick="xCfg('modo','${k}')">${mm.ico}<br>${mm.t}</button>`).join('')}</div>
            ${X.def.cfgHtml(p.cfg, p, X.v)}</div>`
        : `<div class="box"><div class="lbl">Impostazioni</div><div class="hint">${m.ico} <b>${m.t}</b><br>${X.def.riassunto(p.cfg, p)}</div></div>`;
    return `<div class="box center k-stanza">
            ${p.nomeStanza ? `<div class="who" style="font-size:20px;margin:0 0 4px">${esc(p.nomeStanza)}</div>` : ''}
            <div class="lbl">Codice stanza</div><div class="k-code">${p.code}</div>
            <button class="big-btn" style="margin-top:10px" onclick="xInvita()">📤 Invita gli amici</button>
        </div>${msg}
        <div class="box"><div class="lbl">Giocatori · ${p.players.length}/${p.cfg.maxPl || 12} · pronti ${pronti}</div>${giocatori}</div>
        ${impost}
        <div class="box k-opz">
            <button onclick="xOptToggle('suoni')" aria-pressed="${xOpt('suoni', true)}">${xOpt('suoni', true) ? '🔊 Suoni' : '🔇 Muto'}</button>
            <button onclick="xOptToggle('vibra')" aria-pressed="${xOpt('vibra', true)}">${xOpt('vibra', true) ? '📳 Vibrazione' : '📴 No vibra'}</button>
            ${X.def.conVoce ? (X.def.voceBtn ? X.def.voceBtn() : `<button onclick="localStorage.setItem('xg_voce',xOpt('voce',false)?'0':'1');xRender()" aria-pressed="${xOpt('voce', false)}">${xOpt('voce', false) ? '🗣 Voce' : '🤐 No voce'}</button>`) : ''}
        </div>
        <button class="big-btn" style="background:${io.ready ? '#64748b' : 'var(--ok)'};box-shadow:none" onclick="xOp('ready',{v:${!io.ready}})">${io.ready ? '✋ Non sono più pronto' : '✔ Sono pronto!'}</button>
        ${host ? `<button class="big-btn" style="margin-top:10px" onclick="xInizia()">▶ Inizia la partita</button>` : `<div class="hint center" style="margin-top:10px">Aspettiamo che l'host inizi la partita…</div>`}`;
}
function xCfg(k, v) {
    const c = Object.assign({}, X.pub.cfg, { [k]: v });
    localStorage.setItem('cfg_' + X.def.id, JSON.stringify(c));
    xOp('cfg', { cfg: c });
}
function xInizia() {
    const p = X.pub;
    const nonPronti = p.players.filter(x => !x.ready && x.id !== X.me).map(x => x.name);
    if (nonPronti.length && !confirm(`Non sono ancora pronti: ${nonPronti.join(', ')}. Iniziare lo stesso?`)) return;
    xOp('start');
}
// pezzi di impostazioni riutilizzabili
function xStep(lbl, k, min, max, v, fmt) {
    return `<div class="k-set"><span>${lbl}</span><div class="stepper"><button aria-label="Meno" onclick="xCfg('${k}',${Math.max(min, v - 1)})">−</button><div class="val">${fmt ? fmt(v) : v}</div><button aria-label="Più" onclick="xCfg('${k}',${Math.min(max, v + 1)})">+</button></div></div>`;
}
// impostazioni scelte già nella schermata iniziale, prima di creare la stanza
function xHomeChips(lbl, k, opts, v) {
    return `<div class="k-set col"><span>${lbl}</span><div class="chips-wrap">${opts.map(([val, t]) => `<button class="chip-cat${v === val ? ' on' : ''}" onclick='X.cfg[${JSON.stringify(k)}]=${JSON.stringify(val)};localStorage.setItem("cfg_"+X.def.id,JSON.stringify(X.cfg));xRenderHome()'>${t}</button>`).join('')}</div></div>`;
}
// da soli: si riparte subito con le nuove impostazioni, senza passare dalla sala d'attesa
async function xRigioca(modifiche) {
    await xOp('again');
    if (modifiche) { const c = Object.assign({}, X.pub.cfg, modifiche); localStorage.setItem('cfg_' + X.def.id, JSON.stringify(c)); await xOp('cfg', { cfg: c }); }
    await xOp('ready', { v: true });
    await xOp('start');
}
function xChips(lbl, k, opts, v) {
    return `<div class="k-set col"><span>${lbl}</span><div class="chips-wrap">${opts.map(([val, t]) => `<button class="chip-cat${v === val ? ' on' : ''}" onclick='xCfg("${k}",${JSON.stringify(val)})'>${t}</button>`).join('')}</div></div>`;
}

// apertura da link di invito
(function () {
    const q = new URLSearchParams(location.search);
    const g = q.get('gioco');
    if (!g || !q.get('stanza')) return;
    window.addEventListener('DOMContentLoaded', () => {
        if (!XGIOCHI[g]) return;
        xApri(g);
        document.getElementById('xCode').value = q.get('stanza').toUpperCase();
        if (localStorage.getItem('giochi_nome')) xEntra();
    });
})();
