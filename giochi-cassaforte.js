// ═════════════════════ CASSAFORTE (codici colorati, multi-telefono) ═════════════════════
// Il server custodisce il codice segreto e calcola gli indizi: qui si mostra solo ciò che si può vedere.
const KCOL = [
    { n: 'Rosso', s: 'RO', c: '#ef4444' }, { n: 'Blu', s: 'BL', c: '#2563eb' }, { n: 'Verde', s: 'VE', c: '#16a34a' },
    { n: 'Giallo', s: 'GI', c: '#facc15', d: 1 }, { n: 'Viola', s: 'VI', c: '#9333ea' }, { n: 'Arancione', s: 'AR', c: '#f97316' },
    { n: 'Celeste', s: 'CE', c: '#38bdf8', d: 1 }, { n: 'Marrone', s: 'MA', c: '#92400e' }, { n: 'Rosa', s: 'RS', c: '#ec4899' },
    { n: 'Grigio', s: 'GR', c: '#6b7280' }
];
const KMODI = {
    solo: { t: 'Uno contro il codice', ico: '🧍', d: 'Da solo, contro un codice generato a caso. Niente stanza.' },
    tutti: { t: 'Tutti contro il codice', ico: '🎯', d: 'Stesso codice per tutti: ognuno lo scassina dal suo telefono.' },
    squadre: { t: 'A squadre', ico: '🤝', d: 'Ogni squadra lavora insieme sulla stessa combinazione, il capitano conferma.' },
    uno: { t: 'Uno contro tutti', ico: '🕵️', d: 'A turno un giocatore inventa il codice, gli altri lo scassinano.' }
};
const KAVATAR = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐯', '🐨', '🐵', '🐧', '🦉', '🐢', '🐝', '🦖', '🐳', '🦩'];
const KSQ_COL = ['#f97316', '#6366f1', '#64748b', '#a16207'];
const K = {
    code: '', me: '', key: '', name: '', avatar: '', pub: null, mine: [], secret: null, all: null, teamKey: null,
    rev: 0, off: 0, ch: null, chT: null, chTKey: null, present: {}, draft: [], draftKey: '', sel: 0, pending: false,
    msg: '', timer: null, poll: null, tickRound: '', cfg: null, esitoNuovo: false, festa: false, codeDraft: []
};

function kChiave() {
    let k = localStorage.getItem('cassa_key');
    if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('cassa_key', k); }
    return k;
}
function kOra() { return Date.now() + K.off; }
const kOpt = (k, d) => { const v = localStorage.getItem('cassa_' + k); return v == null ? d : v === '1'; };

// ─── suoni e vibrazione (disattivabili) ───
let _kAudio = null;
function kSuona(tipo) {
    if (!kOpt('suoni', true)) return;
    try {
        _kAudio = _kAudio || new (window.AudioContext || window.webkitAudioContext)();
        const note = { tap: [[660, .05]], ok: [[520, .08], [780, .12]], no: [[300, .12]], win: [[523, .12], [659, .12], [784, .12], [1046, .3]], via: [[880, .25]], tic: [[440, .06]] }[tipo] || [];
        let t = _kAudio.currentTime;
        for (const [f, d] of note) {
            const o = _kAudio.createOscillator(), g = _kAudio.createGain();
            o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
            o.connect(g).connect(_kAudio.destination); o.start(t); o.stop(t + d + .02); t += d * .9;
        }
    } catch (e) {}
}
function kVibra(p) { if (kOpt('vibra', true)) try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
function kOptToggle(k) { localStorage.setItem('cassa_' + k, kOpt(k, true) ? '0' : '1'); kRender(); }

// ─── schermata iniziale ───
function kApri() {
    K.me = mId(); K.key = kChiave();
    K.cfg = Object.assign({ modo: 'tutti' }, JSON.parse(localStorage.getItem('cfg_cassaforte') || '{}'));
    K.avatar = '🙂';
    document.getElementById('kName').value = localStorage.getItem('giochi_nome') || '';
    kRenderHome();
    const ses = sessioneGioco('cassaforte');
    const rb = document.getElementById('kResume');
    rb.style.display = ses ? '' : 'none';
    if (ses) rb.innerHTML = `<div class="lbl">La tua partita</div><button class="big-btn" onclick="kRientra('${ses.code}')">↩ Rientra nella stanza ${ses.code}</button>`;
    document.getElementById('kErr').textContent = '';
    vai('kHome');
}
function kRenderHome() {
    document.getElementById('kCreaBtn').textContent = K.cfg.modo === 'solo' ? '▶ Gioca da solo' : '✨ Crea stanza';
    document.getElementById('kModi').innerHTML = Object.entries(KMODI).map(([k, m]) => `<button class="k-modo${K.cfg.modo === k ? ' on' : ''}" onclick="K.cfg.modo='${k}';kRenderHome()"><span class="km-ico">${m.ico}</span><span><b>${m.t}</b><small>${m.d}</small></span></button>`).join('');
}
function kErr(t) { document.getElementById('kErr').textContent = t; }
function kNome() {
    const n = document.getElementById('kName').value.trim().slice(0, 16);
    if (!n) { kErr('Scrivi il tuo nome'); document.getElementById('kName').focus(); return null; }
    localStorage.setItem('giochi_nome', n); return n;
}
async function kPost(op, dati) {
    const t0 = Date.now();
    try {
        const r = await fetch('/api/run-sql?action=cassaforte', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ op, code: K.code, id: K.me, key: K.key }, dati || {})) });
        const j = await r.json().catch(() => ({ ok: false, error: 'Risposta non valida' }));
        if (j.now) K.off = j.now - (t0 + Date.now()) / 2;
        j.status = r.status;
        return j;
    } catch (e) { return { ok: false, error: 'Connessione non disponibile' }; }
}
function kApplica(j) {
    if (!j || !j.pub) return false;
    if (j.rev != null && j.rev < K.rev) return false;
    const prima = K.pub;
    K.rev = j.rev != null ? j.rev : K.rev;
    K.pub = j.pub; K.mine = j.mine || []; K.secret = j.secret || null; K.all = j.all || null;
    if (j.closed) K.pub.closed = true;
    if (j.teamKey !== K.teamKey) { K.teamKey = j.teamKey || null; kCanaleSquadra(); }
    // nuova manche o nuovo tentativo: la combinazione in preparazione riparte vuota
    const dk = K.pub.round + '-' + K.pub.phase + '-' + K.mine.length;
    if (dk !== K.draftKey) { K.draftKey = dk; K.draft = Array(K.pub.cfg.len).fill(null); K.sel = 0; }
    if (K.pub.phase === 'setcode' && (!prima || prima.phase !== 'setcode' || prima.round !== K.pub.round)) K.codeDraft = Array(K.pub.cfg.len).fill(null);
    if (prima && prima.phase !== K.pub.phase && ['roundEnd', 'final'].includes(K.pub.phase)) { kSuona('win'); K.festa = true; }
    return true;
}
async function kCrea() {
    if (K.cfg.modo === 'solo') { kSoloImpostazioni(); return; }
    const n = kNome(); if (!n) return;
    kErr('Creo la stanza…');
    localStorage.setItem('cfg_cassaforte', JSON.stringify(K.cfg));
    const j = await kPost('create', { name: n, avatar: K.avatar, cfg: K.cfg });
    if (!j.ok) { kErr(j.error || 'Errore'); return; }
    K.code = j.pub.code; K.rev = 0; kApplica(j);
    kErr(''); kEntraInStanza();
}
async function kEntra() {
    const n = kNome(); if (!n) return;
    const c = document.getElementById('kCode').value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) { kErr('Il codice è di 4 lettere'); return; }
    await kUnisciti(c, n);
}
async function kRientra(c) { await kUnisciti(c, localStorage.getItem('giochi_nome') || document.getElementById('kName').value.trim() || 'Giocatore'); }
async function kUnisciti(c, n) {
    kErr('Entro…');
    K.code = c; K.rev = 0;
    const j = await kPost('join', { name: n, avatar: K.avatar });
    if (!j.ok) {
        if (j.status === 404 || j.status === 410) dimenticaSessione('cassaforte');
        kErr(j.error || 'Errore'); return;
    }
    kApplica(j); kErr(''); kEntraInStanza();
}
function kEntraInStanza() {
    salvaSessioneGioco('cassaforte', K.code);
    vai('kPlay');
    kConnetti();
    kRender();
}
function kConnetti() {
    kStacca();
    const sb = sbClient();
    if (sb) {
        K.ch = sb.channel('cassaforte-' + K.code, { config: { broadcast: { self: false }, presence: { key: K.me } } });
        K.ch.on('broadcast', { event: 'agg' }, ({ payload }) => { if (!payload || payload.rev > K.rev) kAggiorna(); })
            .on('presence', { event: 'sync' }, () => { K.present = {}; Object.keys(K.ch.presenceState()).forEach(id => { K.present[id] = true; }); if (K.pub && K.pub.phase === 'lobby') kRender(); else kRenderStato(); })
            .subscribe(st => { if (st === 'SUBSCRIBED') { K.ch.track({ at: Date.now() }); kAvvisaAltri(); } });
    }
    kCanaleSquadra();
    K.poll = setInterval(() => { if (!document.hidden) kAggiorna(); }, 6000);
    K.timer = setInterval(kTick, 250);
}
function kCanaleSquadra() {
    const sb = sbClient(); if (!sb || !K.code) return;
    if (K.chTKey === K.teamKey) return;
    if (K.chT) { sb.removeChannel(K.chT); K.chT = null; }
    K.chTKey = K.teamKey;
    if (!K.teamKey) return;
    // canale privato della squadra: il nome contiene una chiave che conoscono solo i suoi componenti
    K.chT = sb.channel('cassaforte-' + K.code + '-' + K.teamKey, { config: { broadcast: { self: false } } });
    K.chT.on('broadcast', { event: 'draft' }, ({ payload }) => {
        if (!payload || payload.k !== K.draftKey) return;
        K.draft = payload.g.slice(); kRenderTavolo();
    }).subscribe();
}
function kStacca() {
    const sb = sbClient();
    if (K.ch && sb) sb.removeChannel(K.ch);
    if (K.chT && sb) sb.removeChannel(K.chT);
    K.ch = K.chT = null; K.chTKey = null;
    clearInterval(K.poll); clearInterval(K.timer);
}
async function kAggiorna() {
    if (!K.code || current !== 'kPlay') return;
    const j = await kPost('view');
    if (j.status === 410) { K.pub = j.pub || K.pub; if (K.pub) K.pub.closed = true; dimenticaSessione('cassaforte'); kRender(); return; }
    if (kApplica(j)) kRender();
}
function kAvvisaAltri() { if (K.ch) K.ch.send({ type: 'broadcast', event: 'agg', payload: { rev: K.rev } }); }
async function kOp(op, dati) {
    if (K.solo) return kSoloOp(op, dati);
    const j = await kPost(op, dati);
    if (j.status === 410) { dimenticaSessione('cassaforte'); K.pub && (K.pub.closed = true); kRender(); return j; }
    if (!j.ok && !j.doppio) { K.msg = j.error || 'Errore'; avvisa(); kSuona('no'); }
    else K.msg = '';
    if (kApplica(j)) { kAvvisaAltri(); }
    kRender();
    return j;
}
function kEsci() {
    if (K.solo) { kStacca(); K.solo = false; return; }
    if (K.pub && K.pub.phase === 'lobby' && K.pub.hostId !== K.me) { kPost('leave'); dimenticaSessione('cassaforte'); setTimeout(kAvvisaAltri, 400); }
    kStacca();
}
async function kChiudiStanza() {
    if (K.solo) { if (confirm('Abbandonare la partita?')) { kStacca(); K.solo = false; vai('kHome'); } return; }
    if (!confirm('Chiudere la stanza e terminare la partita per tutti?')) return;
    const j = await kOp('close');
    if (j.ok) { dimenticaSessione('cassaforte'); K.pub.closed = true; kAvvisaAltri(); kRender(); }
}
function kInvita() {
    const url = location.origin + location.pathname + '?gioco=cassaforte&stanza=' + K.code;
    const testo = `Vieni a scassinare la Cassaforte con me! Stanza ${K.code}`;
    if (navigator.share) navigator.share({ title: 'Cassaforte', text: testo, url }).catch(() => {});
    else { navigator.clipboard && navigator.clipboard.writeText(testo + ' ' + url); K.msg = '🔗 Link copiato!'; kRender(); setTimeout(() => { K.msg = ''; kRender(); }, 1800); }
}

// ─── tempo ───
function kSecondi(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function kDurata(ms) { return ms == null ? '—' : (ms / 1000).toFixed(1).replace('.', ',') + ' s'; }
function kTick() {
    const p = K.pub; if (!p || current !== 'kPlay' || p.closed) return;
    if (p.phase !== 'play') return;
    const ora = kOra();
    const el = document.getElementById('kTimer');
    const cd = document.getElementById('kCount');
    if (p.paused) return;
    if (ora < p.startsAt) {
        const n = Math.ceil((p.startsAt - ora) / 1000);
        if (cd) { if (cd.dataset.n !== String(n)) { cd.dataset.n = n; cd.textContent = n > 3 ? '…' : n; kSuona('tic'); } }
        else kRender();
        return;
    }
    if (cd) { kSuona('via'); kVibra(80); kRender(); return; }
    const rest = p.endsAt - ora;
    if (el && p.cfg.tempo !== 0) { el.textContent = kSecondi(rest); el.classList.toggle('urgent', rest < 10000); }
    // a tempo scaduto il server chiude la manche: basta che un telefono glielo chieda
    if (rest < -300 && K.tickRound !== p.round + '-' + p.endsAt) { K.tickRound = p.round + '-' + p.endsAt; kOp('tick'); }
}

// ─── pezzi grafici ───
function kPallino(i, extra) {
    if (i == null) return `<span class="k-peg vuoto"${extra || ''}></span>`;
    const c = KCOL[i];
    return `<span class="k-peg" style="background:${c.c};color:${c.d ? '#333' : '#fff'}"${extra || ''} aria-label="${c.n}">${c.s}</span>`;
}
function kIndizi(b, w, len) {
    const dots = [];
    for (let i = 0; i < b; i++) dots.push('<i class="nero"></i>');
    for (let i = 0; i < w; i++) dots.push('<i class="bianco"></i>');
    while (dots.length < len) dots.push('<i></i>');
    const testo = [b ? b + ' ner' + (b === 1 ? 'o' : 'i') : '', w ? w + ' bianc' + (w === 1 ? 'o' : 'hi') : ''].filter(Boolean).join(' · ') || 'nessuno';
    return `<div class="k-ind" style="grid-template-columns:repeat(${Math.ceil(len / 2)},1fr)" aria-label="Indizi: ${testo}" title="${testo}">${dots.join('')}</div>`;
}
function kRiga(t, num, nuovo) {
    return `<div class="k-riga${nuovo ? ' nuovo' : ''}${t.b === t.g.length ? ' vinta' : ''}"><span class="k-num">${num}</span><div class="k-pegs">${t.g.map(x => kPallino(x)).join('')}</div>${kIndizi(t.b, t.w, t.g.length)}</div>`;
}
function kNomeEnt(p, e) {
    if (p.cfg.modo === 'squadre' && e[0] === 't') return p.teams[+e.slice(1)].name;
    const g = p.players.find(x => x.id === e);
    return g ? g.name : '?';
}
function kMiaEnt(p) {
    if (p.cfg.modo === 'squadre') { const t = p.teams ? p.teams.findIndex(x => x.members.includes(K.me)) : -1; return t < 0 ? null : 't' + t; }
    return K.me;
}
function kTotManche(p) { return p.cfg.modo === 'uno' && p.cfg.giro ? (p.order.length || p.players.length) : p.cfg.round; }

// ─── render ───
function kRender() {
    const el = document.getElementById('kView'); if (!el) return;
    const p = K.pub;
    let h = '';
    if (!p) h = `<div class="box center"><div class="ico-big">${ICO.wifi}</div><div class="who" style="font-size:22px">Collegamento…</div></div>`;
    else if (p.closed) h = htmlChiusa(p);
    else if (p.paused) h = htmlPausa(p.paused, "kOp('resume')") + (p.solo ? '' : piedeStanza(p.hostId === K.me, 'kChiudiStanza', 'kEsci', 'sHub'));
    else {
        const msg = K.msg ? `<div class="k-msg">${esc(K.msg)}</div>` : '';
        h = ({ lobby: kHtmlLobby, setcode: kHtmlSetcode, play: kHtmlPlay, roundEnd: kHtmlFine, final: kHtmlFine }[p.phase] || (() => ''))(p, msg);
        h += p.solo ? (p.phase === 'play' ? `<div class="center" style="margin-top:18px"><button class="link-btn" onclick="kChiudiStanza()">✕ Abbandona la partita</button></div>` : '') : piedeStanza(p.hostId === K.me, 'kChiudiStanza', 'kEsci', 'sHub');
    }
    el.innerHTML = h;
    if (K.festa) { K.festa = false; kCoriandoli(); }
    aggiornaPausa();
    kTick();
}
function kRenderStato() { const el = document.getElementById('kStato'); if (el && K.pub) el.innerHTML = kHtmlStato(K.pub); }
function kRenderTavolo() { const el = document.getElementById('kTavolo'); if (el && K.pub) el.innerHTML = kHtmlTavolo(K.pub); }

function kHtmlLobby(p, msg) {
    const host = p.hostId === K.me;
    const io = p.players.find(x => x.id === K.me) || {};
    const c = p.cfg;
    const pronti = p.players.filter(x => x.ready).length;
    const riga = g => `<div class="k-pl">
            <span class="k-pl-n"><b>${esc(g.name)}</b>${g.id === p.hostId ? '<small>amministratore</small>' : ''}${c.modo === 'squadre' && p.teams && p.teams.some(t => t.cap === g.id) ? '<small class="cap">capitano</small>' : ''}</span>
            <span class="k-on${K.present[g.id] ? ' si' : ''}" title="${K.present[g.id] ? 'Connesso' : 'Non connesso'}"></span>
            <span class="k-ready${g.ready ? ' si' : ''}">${g.ready ? '✔ Pronto' : 'Non pronto'}</span>
            ${host && g.id !== K.me ? `<button class="k-x" onclick="if(confirm('Togliere ${esc(g.name).replace(/'/g, '')} dalla stanza?'))kOp('kick',{who:'${g.id}'})">✕</button>` : ''}
        </div>`;
    let giocatori;
    if (c.modo === 'squadre' && p.teams) {
        giocatori = p.teams.map((t, ti) => `<div class="k-team" style="--tc:${KSQ_COL[ti]}"><div class="k-team-h">Squadra ${t.name} <span>${t.members.length}</span></div>
            ${t.members.map(id => p.players.find(x => x.id === id)).filter(Boolean).map(g => riga(g) + (host ? `<div class="k-team-sw">${p.teams.map((u, ui) => ui === ti ? '' : `<button onclick="kOp('team',{who:'${g.id}',team:${ui}})">→ ${u.name}</button>`).join('')}${t.cap !== g.id ? `<button onclick="kOp('cap',{who:'${g.id}'})">Rendi capitano</button>` : ''}</div>` : '')).join('') || '<div class="hint" style="padding:6px 0">Nessuno</div>'}</div>`).join('') +
            (host ? `<button class="chip-cat" style="margin-top:6px" onclick="kOp('shuffle')">🎲 Squadre casuali</button>` : '');
    } else giocatori = p.players.map(riga).join('');

    const step = (lbl, k, min, max, v, fmt) => `<div class="k-set"><span>${lbl}</span><div class="stepper"><button onclick="kCfg('${k}',${Math.max(min, v - 1)})">−</button><div class="val">${fmt ? fmt(v) : v}</div><button onclick="kCfg('${k}',${Math.min(max, v + 1)})">+</button></div></div>`;
    const chips = (lbl, k, opts, v) => `<div class="k-set col"><span>${lbl}</span><div class="chips-wrap">${opts.map(([val, t]) => `<button class="chip-cat${v === val ? ' on' : ''}" onclick='kCfg("${k}",${JSON.stringify(val)})'>${t}</button>`).join('')}</div></div>`;
    const impostazioni = host ? `<div class="box"><div class="lbl">Impostazioni</div>
            <div class="k-modi-s">${Object.entries(KMODI).filter(([k]) => k !== 'solo').map(([k, m]) => `<button class="${c.modo === k ? 'on' : ''}" onclick="kCfg('modo','${k}')">${m.ico}<br>${m.t}</button>`).join('')}</div>
            ${step('Lunghezza codice', 'len', 3, 7, c.len)}
            ${step('Colori disponibili', 'ncol', 4, 10, c.ncol)}
            <div class="k-pal-mini">${KCOL.slice(0, c.ncol).map((x, i) => kPallino(i)).join('')}</div>
            ${chips('Colori ripetuti', 'rip', [[true, 'Consentiti'], [false, 'Non consentiti']], c.rip)}
            ${step('Tentativi massimi', 'maxT', 4, 30, c.maxT)}
            ${chips('Tempo per manche', 'tempo', KTEMPI, c.tempo)}
            ${c.modo === 'uno' ? chips('Manche', 'giro', [[true, 'Un giro: ognuno crea un codice'], [false, 'Numero fisso']], c.giro) : ''}
            ${c.modo !== 'uno' || !c.giro ? step('Numero di manche', 'round', 1, 12, c.round) : ''}
            ${c.modo === 'squadre' ? step('Numero di squadre', 'squadre', 2, 4, c.squadre) + chips('Chi conferma il tentativo', 'conferma', [['capitano', 'Il capitano'], ['tutti', 'Chiunque della squadra']], c.conferma) : ''}
        </div>` : `<div class="box"><div class="lbl">Impostazioni</div><div class="hint">${KMODI[c.modo].ico} <b>${KMODI[c.modo].t}</b><br>Codice di ${c.len} colori su ${c.ncol} · ripetuti ${c.rip ? 'consentiti' : 'non consentiti'}<br>${c.maxT} tentativi · ${kSecondi(c.tempo * 1000)} per manche · ${c.modo === 'uno' && c.giro ? 'un giro completo di creatori' : c.round + ' manche'}${c.modo === 'squadre' ? `<br>${c.squadre} squadre · conferma ${c.conferma === 'capitano' ? 'il capitano' : 'chiunque'}` : ''}</div></div>`;

    return `<div class="box center k-stanza">
            <div class="lbl">Stanza</div><div class="k-code">${p.code}</div>
            <button class="big-btn" style="margin-top:10px" onclick="kInvita()">📤 Invita gli amici</button>
        </div>${msg}
        <div class="box"><div class="lbl">Giocatori · ${p.players.length}/12 · pronti ${pronti}</div>${giocatori}</div>
        ${impostazioni}
        <div class="box k-opz"><button onclick="kOptToggle('suoni')">${kOpt('suoni', true) ? '🔊 Suoni attivi' : '🔇 Suoni spenti'}</button><button onclick="kOptToggle('vibra')">${kOpt('vibra', true) ? '📳 Vibrazione attiva' : '📴 Vibrazione spenta'}</button></div>
        <button class="big-btn" style="background:${io.ready ? '#64748b' : 'var(--ok)'};box-shadow:none" onclick="kOp('ready',{v:${!io.ready}})">${io.ready ? '✋ Non sono più pronto' : '✔ Sono pronto!'}</button>
        ${host ? `<button class="big-btn" style="margin-top:10px" onclick="kInizia()">▶ Inizia la partita</button>` : `<div class="hint center" style="margin-top:10px">Aspettiamo che l'amministratore inizi la partita…</div>`}`;
}
const KTEMPI = [[30, '30 s'], [60, '1 min'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [600, '10 min'], [900, '15 min'], [1800, '30 min'], [3600, '1 ora']];
function kCfg(k, v) { const c = Object.assign({}, K.pub.cfg, { [k]: v }); localStorage.setItem('cfg_cassaforte', JSON.stringify(c)); kOp('cfg', { cfg: c }); }
function kInizia() {
    const p = K.pub;
    const nonPronti = p.players.filter(x => !x.ready && x.id !== K.me).map(x => x.name);
    if (nonPronti.length && !confirm(`Non sono ancora pronti: ${nonPronti.join(', ')}. Iniziare lo stesso?`)) return;
    kOp('start');
}

function kHtmlTesta(p) {
    const m = KMODI[p.solo ? 'solo' : p.cfg.modo];
    return `<div class="k-testa"><span>${m.ico} ${m.t}</span><span>${p.solo ? (K.soloRecord ? '🏆 record ' + K.soloRecord : '') : 'Manche ' + p.round + '/' + kTotManche(p)}</span></div>`;
}
function kHtmlPicker(arr, fnSlot, fnCol) {
    const p = K.pub;
    return `<div class="k-slots${arr.length > 5 ? ' lungo' : ''}">${arr.map((x, i) => `<button class="k-slot${i === K.sel ? ' sel' : ''}" onclick="${fnSlot}(${i})">${kPallino(x)}</button>`).join('')}</div>
        <div class="k-pal${p.cfg.ncol > 8 ? ' cinque' : ''}">${KCOL.slice(0, p.cfg.ncol).map((c, i) => `<button onclick="${fnCol}(${i})" aria-label="${c.n}"><span style="background:${c.c};color:${c.d ? '#333' : '#fff'}">${c.s}</span><small>${c.n}</small></button>`).join('')}</div>`;
}
function kMettiColore(arr, i) {
    const p = K.pub;
    if (!p.cfg.rip && arr.includes(i) && arr[K.sel] !== i) { K.msg = 'In questa partita i colori non si ripetono'; kSuona('no'); kRender(); return false; }
    arr[K.sel] = i;
    const vuoto = arr.findIndex((x, j) => x == null && j > K.sel);
    const primo = arr.findIndex(x => x == null);
    K.sel = vuoto >= 0 ? vuoto : primo >= 0 ? primo : K.sel;
    K.msg = '';
    kSuona('tap'); kVibra(10);
    return true;
}
function kTocca(arr, i) {
    if (K.sel === i && arr[i] != null) arr[i] = null;
    K.sel = i;
}

// fase di creazione del codice (uno contro tutti)
function kHtmlSetcode(p, msg) {
    const cr = p.players.find(x => x.id === p.creatore) || { name: '?', avatar: '' };
    if (p.creatore === K.me) {
        return kHtmlTesta(p) + `<div class="k-card"><div class="wl">Tocca a te!</div><div class="w">Crea il codice segreto</div><div class="wl" style="margin-top:6px">Nessuno lo vedrà: dopo la conferma non si cambia più</div></div>${msg}
            <div class="box">${kHtmlPicker(K.codeDraft, 'kSlotCodice', 'kColCodice')}</div>
            <button class="big-btn" ${K.codeDraft.includes(null) || K.pending ? 'disabled style="opacity:.5"' : ''} onclick="kConfermaCodice()">🔒 Conferma il codice segreto</button>
            <div class="center"><button class="link-btn" onclick="kCodiceCasuale()">🎲 Riempi a caso</button></div>`;
    }
    return kHtmlTesta(p) + `<div class="box center"><div class="emoji-big k-attesa">🔐</div><div class="who" style="font-size:22px">${esc(cr.name)} sta creando il codice segreto…</div><div class="hint">Preparatevi: appena lo conferma parte il conto alla rovescia.</div></div>${msg}
        ${p.hostId === K.me ? `<div class="center"><button class="link-btn" onclick="if(confirm('${esc(cr.name).replace(/'/g, '')} non risponde? Il codice verrà generato a caso.'))kOp('skipcode')">${esc(cr.name)} non c'è? Genera un codice a caso</button></div>` : ''}`;
}
function kSlotCodice(i) { kTocca(K.codeDraft, i); kRender(); }
function kColCodice(i) { if (kMettiColore(K.codeDraft, i)) kRender(); }
function kCodiceCasuale() {
    const c = K.pub.cfg;
    const pool = Array.from({ length: c.ncol }, (_, i) => i).sort(() => Math.random() - .5);
    K.codeDraft = Array.from({ length: c.len }, (_, i) => c.rip ? Math.floor(Math.random() * c.ncol) : pool[i]);
    kRender();
}
async function kConfermaCodice() {
    if (K.pending || K.codeDraft.includes(null)) return;
    if (!confirm('Confermi il codice? Dopo non potrai più cambiarlo.')) return;
    K.pending = true; kRender();
    await kOp('setcode', { secret: K.codeDraft });
    K.pending = false; kRender();
}

// fase di gioco
function kHtmlPlay(p, msg) {
    const ora = kOra();
    if (ora < p.startsAt) {
        const n = Math.ceil((p.startsAt - ora) / 1000);
        return kHtmlTesta(p) + `<div class="k-countdown"><div class="hint">Si parte tra</div><div id="kCount" data-n="${n}">${n > 3 ? '…' : n}</div><div class="hint">${p.cfg.len} colori · ${p.cfg.maxT} tentativi · ${kSecondi(p.cfg.tempo * 1000)}</div></div>`;
    }
    return kHtmlTesta(p) + `<div class="k-timer-box"><span>⏱</span><b id="kTimer">${p.cfg.tempo === 0 ? '∞' : kSecondi(p.endsAt - ora)}</b></div>${msg}
        <div id="kTavolo">${kHtmlTavolo(p)}</div>
        ${p.solo ? '' : `<div class="box"><div class="lbl">${p.cfg.modo === 'squadre' ? 'Avanzamento delle squadre' : 'Avanzamento dei giocatori'}</div><div id="kStato">${kHtmlStato(p)}</div></div>`}`;
}
function kHtmlTavolo(p) {
    // chi ha creato il codice guarda la partita
    if (p.cfg.modo === 'uno' && p.creatore === K.me) {
        return `<div class="box center"><div class="lbl">Il tuo codice segreto</div><div class="k-pegs big" style="justify-content:center">${(K.secret || []).map(x => kPallino(x)).join('')}</div><div class="hint" style="margin-top:6px">Guarda come se la cavano gli altri, senza aiutarli!</div></div>` +
            Object.entries(K.all || {}).map(([id, tr]) => `<div class="box"><div class="lbl">${kNomeEnt(p, id)} · ${tr.length}/${p.cfg.maxT}</div>${tr.map((t, i) => kRiga(t, i + 1)).join('') || '<div class="hint">Nessun tentativo</div>'}</div>`).join('');
    }
    const e = kMiaEnt(p);
    const pr = e && p.prog ? p.prog[e] : null;
    if (!pr) return `<div class="box center"><div class="emoji-big">👀</div><div class="who" style="font-size:20px">Sei entrato a manche in corso</div><div class="hint">Giocherai dalla prossima manche. Intanto guarda la sfida!</div></div>`;
    const storia = K.mine.map((t, i) => kRiga(t, i + 1, i === K.mine.length - 1 && K.esitoNuovo)).join('');
    K.esitoNuovo = false;
    let sotto;
    if (pr.solved) sotto = `<div class="result-banner k-win"><div class="rt">🎉 Cassaforte aperta!</div><div class="rw">${pr.n} tentativ${pr.n === 1 ? 'o' : 'i'} · ${kDurata(pr.t)}</div></div>${p.solo ? '' : '<div class="hint center">Aspettiamo che finiscano gli altri…</div>'}`;
    else if (pr.out) sotto = `<div class="result-banner" style="background:var(--ko)"><div class="rt">🔒 Tentativi finiti</div><div class="rw">Il codice verrà svelato a fine manche</div></div>`;
    else {
        const sq = p.cfg.modo === 'squadre' ? p.teams[+e.slice(1)] : null;
        const puo = !sq || p.cfg.conferma === 'tutti' || sq.cap === K.me;
        const capNome = sq ? (p.players.find(x => x.id === sq.cap) || {}).name : '';
        const pieno = !K.draft.includes(null);
        sotto = `<div class="box k-ora">
                <div class="k-rest">Tentativo <b>${pr.n + 1}</b> di ${p.cfg.maxT} · ne restano <b>${p.cfg.maxT - pr.n}</b></div>
                ${kHtmlPicker(K.draft, 'kSlot', 'kColore')}
                ${sq ? `<div class="hint center" style="margin-top:8px">🤝 La combinazione la vede in diretta tutta la squadra ${esc(sq.name)}</div>` : ''}
            </div>
            ${puo ? `<button class="big-btn" ${!pieno || K.pending ? 'disabled style="opacity:.5"' : ''} onclick="kConferma()">🔓 Conferma tentativo</button>`
                : `<div class="k-cap">Conferma il capitano <b>${esc(capNome || '')}</b>: proponete i colori, lui li vede subito.</div>`}`;
    }
    return (storia ? `<div class="box k-storia">${storia}</div>` : `<div class="hint center" style="margin:4px 0 10px">Scegli i colori e prova ad aprire la cassaforte!<br>⚫ colore giusto al posto giusto · ⚪ colore giusto al posto sbagliato</div>`) + sotto;
}
function kHtmlStato(p) {
    if (!p.prog) return '';
    return Object.entries(p.prog).map(([e, pr]) => {
        const nome = kNomeEnt(p, e);
        const mio = e === kMiaEnt(p);
        const online = p.cfg.modo === 'squadre' ? true : K.present[e];
        return `<div class="k-st${mio ? ' mio' : ''}"><span class="k-st-n">${esc(nome)}${online === false ? ' <small>(offline)</small>' : ''}</span>
            <span class="k-bar"><i style="width:${Math.min(100, pr.n / p.cfg.maxT * 100)}%;background:${pr.solved ? 'var(--ok)' : pr.out ? 'var(--ko)' : 'var(--g1)'}"></i></span>
            <span class="k-st-v">${pr.solved ? '✅ ' + pr.n : pr.out ? '❌' : pr.n + '/' + p.cfg.maxT}</span></div>`;
    }).join('');
}
function kSlot(i) { kTocca(K.draft, i); kCondividiBozza(); kRenderTavolo(); }
function kColore(i) { if (kMettiColore(K.draft, i)) { kCondividiBozza(); kRenderTavolo(); } }
function kCondividiBozza() { if (K.chT) K.chT.send({ type: 'broadcast', event: 'draft', payload: { k: K.draftKey, g: K.draft } }); }
async function kConferma() {
    if (K.pending || K.draft.includes(null)) return;
    K.pending = true; kRenderTavolo();
    const j = await kOp('guess', { g: K.draft, n: K.mine.length });
    K.pending = false;
    if (j.ok && j.esito) {
        K.esitoNuovo = true;
        if (j.esito.b === K.pub.cfg.len) { kSuona('win'); kVibra([80, 50, 80, 50, 200]); kCoriandoli(); }
        else { kSuona(j.esito.b || j.esito.w ? 'ok' : 'no'); kVibra(40); }
    }
    kRender();
}

// fine manche e fine partita
function kHtmlFineSolo(p) {
    const L = p.last, r = L.cl[0];
    return kHtmlTesta(p) + (r.solved
        ? `<div class="result-banner k-win"><div class="rt">🎉 Cassaforte aperta!</div><div class="rw">${r.n} tentativ${r.n === 1 ? 'o' : 'i'} · ${kDurata(r.t)}${L.nuovoRecord ? '<br>🏆 Nuovo record!' : ''}</div></div>`
        : `<div class="result-banner" style="background:var(--ko)"><div class="rt">🔒 Niente da fare</div><div class="rw">${L.scaduto ? 'Tempo scaduto' : 'Tentativi finiti'}</div></div>`) +
        `<div class="box center"><div class="lbl">Il codice segreto era</div><div class="k-pegs big" style="justify-content:center;flex-wrap:wrap">${L.secret.map(x => kPallino(x)).join('')}</div></div>
        <div class="box k-storia">${K.mine.map((t, i) => kRiga(t, i + 1)).join('')}</div>
        <button class="big-btn" onclick="kSoloOp('again')">🔁 Gioca ancora</button>
        <div class="center"><button class="link-btn" onclick="kSoloImpostazioni()">⚙️ Cambia impostazioni</button></div>`;
}
function kHtmlFine(p, msg) {
    if (p.solo) return kHtmlFineSolo(p);
    const L = p.last || { cl: [] };
    const fin = p.phase === 'final';
    const vin = L.cl.find(r => r.place === 1);
    const medal = ['🥇', '🥈', '🥉'];
    const tabella = `<div class="k-tab"><div class="k-tr k-th"><span>#</span><span>${p.cfg.modo === 'squadre' ? 'Squadra' : 'Giocatore'}</span><span>Tent.</span><span>Tempo</span><span>Punti</span></div>
        ${L.cl.map(r => `<div class="k-tr${r.e === kMiaEnt(p) ? ' mio' : ''}"><span>${r.place ? medal[r.place - 1] || r.place : '–'}</span><span>${esc(kNomeEnt(p, r.e))}</span><span>${r.solved ? r.n : '✗'}</span><span>${r.solved ? kDurata(r.t) : '—'}</span><span><b>+${r.pts}</b></span></div>`).join('')}</div>`;
    const tot = (p.finale || []).map((f, i) => `<div class="k-tr${f.e === kMiaEnt(p) ? ' mio' : ''}"><span>${medal[i] || i + 1}</span><span>${esc(kNomeEnt(p, f.e))}</span><span>${f.vinte}</span><span>${f.tent}</span><span><b>${f.pts}</b></span></div>`).join('');
    const banner = vin ? `<div class="result-banner k-win"><div class="rt">🏆 ${esc(kNomeEnt(p, vin.e))}</div><div class="rw">ha aperto la cassaforte in ${vin.n} tentativ${vin.n === 1 ? 'o' : 'i'} · ${kDurata(vin.t)}</div></div>`
        : `<div class="result-banner" style="background:var(--ko)"><div class="rt">🔒 Nessuno ce l'ha fatta</div><div class="rw">${L.scaduto ? 'Tempo scaduto!' : 'Tentativi esauriti'}</div></div>`;
    const cr = L.creatore ? p.players.find(x => x.id === L.creatore) : null;
    let h = kHtmlTesta(p) + (fin ? '' : banner) + `<div class="box center"><div class="lbl">Il codice segreto era${cr ? ' (di ' + esc(cr.name) + ')' : ''}</div><div class="k-pegs big" style="justify-content:center">${(L.secret || []).map(x => kPallino(x)).join('')}</div></div>${msg}`;
    if (fin) {
        const top = p.finale && p.finale[0];
        h += `<div class="result-banner k-win"><div class="rt">👑 Vince ${top ? esc(kNomeEnt(p, top.e)) : ''}</div><div class="rw">con ${top ? top.pts : 0} punti</div></div>
            <div class="box"><div class="lbl">Ultima manche</div>${tabella}</div>
            <div class="box"><div class="lbl">Classifica finale</div><div class="k-tab"><div class="k-tr k-th"><span>#</span><span>Nome</span><span>Risolte</span><span>Tent.</span><span>Punti</span></div>${tot}</div>
            <div class="hint" style="margin-top:8px;font-size:12px">A pari punti: più manche risolte, poi meno tentativi, poi meno tempo.</div></div>
            ${p.hostId === K.me ? `<button class="big-btn" onclick="kOp('again')">🔁 Rigioca con lo stesso gruppo</button>` : `<div class="hint center">L'amministratore può far ripartire la partita.</div>`}`;
    } else {
        const prossimo = p.cfg.modo === 'uno' ? p.players.find(x => x.id === p.order[p.round % p.order.length]) : null;
        h += `<div class="box"><div class="lbl">Classifica della manche</div>${tabella}</div>
            <div class="box"><div class="lbl">Punteggio complessivo</div><div class="k-tab"><div class="k-tr k-th"><span>#</span><span>Nome</span><span>Risolte</span><span>Tent.</span><span>Punti</span></div>${tot}</div></div>
            ${prossimo ? `<div class="hint center" style="margin-bottom:8px">Prossimo codice: lo crea <b>${esc(prossimo.name)}</b></div>` : ''}
            <button class="big-btn" onclick="kOp('next')">▶ Prossima manche (${p.round + 1}/${kTotManche(p)})</button>`;
    }
    return h;
}

function kCoriandoli() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'k-confetti';
    const col = ['#ef4444', '#2563eb', '#16a34a', '#facc15', '#9333ea', '#f97316'];
    box.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;background:${col[Math.floor(Math.random() * col.length)]};animation-delay:${Math.random() * .6}s;animation-duration:${1.6 + Math.random() * 1.2}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3500);
}

// apertura da link di invito
(function () {
    const q = new URLSearchParams(location.search);
    if (q.get('gioco') !== 'cassaforte' || !q.get('stanza')) return;
    window.addEventListener('DOMContentLoaded', () => {
        kApri();
        document.getElementById('kCode').value = q.get('stanza').toUpperCase();
        if (localStorage.getItem('giochi_nome')) kEntra();
    });
})();

// ─── Uno contro il codice: partita da soli, tutta sul telefono ───
function kSoloImpostazioni() {
    const c = Object.assign({ len: 4, ncol: 6, rip: true, maxT: 10, tempo: 300 }, JSON.parse(localStorage.getItem('cassa_solo') || '{}'));
    kStacca(); K.solo = false; K.pub = null;
    K.soloCfg = c;
    kSoloRenderCfg();
    vai('kPlay');
}
function kSoloRenderCfg() {
    const c = K.soloCfg;
    const step = (lbl, k, min, max) => `<div class="k-set"><span>${lbl}</span><div class="stepper"><button onclick="kSoloSet('${k}',${Math.max(min, c[k] - 1)})">−</button><div class="val">${c[k]}</div><button onclick="kSoloSet('${k}',${Math.min(max, c[k] + 1)})">+</button></div></div>`;
    const chips = (lbl, k, opts) => `<div class="k-set col"><span>${lbl}</span><div class="chips-wrap">${opts.map(([v, t]) => `<button class="chip-cat${c[k] === v ? ' on' : ''}" onclick='kSoloSet("${k}",${JSON.stringify(v)})'>${t}</button>`).join('')}</div></div>`;
    const rec = kSoloRecord(c);
    document.getElementById('kView').innerHTML = `<div class="k-card"><div class="wl">🧍 Uno contro il codice</div><div class="w">Scassina la cassaforte da solo</div><div class="wl" style="margin-top:6px">${rec ? '🏆 Il tuo record con queste regole: ' + rec : 'Nessun record ancora con queste regole'}</div></div>
        <div class="box"><div class="lbl">Impostazioni</div>
        ${step('Lunghezza codice', 'len', 3, 7)}
        ${step('Colori disponibili', 'ncol', 4, 10)}
        <div class="k-pal-mini">${KCOL.slice(0, c.ncol).map((x, i) => kPallino(i)).join('')}</div>
        ${chips('Colori ripetuti', 'rip', [[true, 'Consentiti'], [false, 'Non consentiti']])}
        ${step('Tentativi massimi', 'maxT', 4, 30)}
        ${chips('Tempo', 'tempo', KTEMPI.concat([[0, 'Senza limite']]))}
        </div>
        <button class="big-btn" onclick="kSoloInizia()">▶ Inizia</button>
        <div class="center"><button class="link-btn" onclick="vai('kHome')">↩ Indietro</button></div>`;
}
function kSoloSet(k, v) {
    if (k === 'rip' && !v && K.soloCfg.ncol < K.soloCfg.len) K.soloCfg.ncol = K.soloCfg.len;
    K.soloCfg[k] = v;
    if (!K.soloCfg.rip && K.soloCfg.ncol < K.soloCfg.len) K.soloCfg.ncol = K.soloCfg.len;
    localStorage.setItem('cassa_solo', JSON.stringify(K.soloCfg)); kSoloRenderCfg();
}
function kSoloChiave(c) { return [c.len, c.ncol, c.rip ? 1 : 0, c.maxT, c.tempo].join('-'); }
function kSoloRecord(c) {
    const r = JSON.parse(localStorage.getItem('cassa_record') || '{}')[kSoloChiave(c)];
    return r ? `${r.n} tentativ${r.n === 1 ? 'o' : 'i'} · ${kDurata(r.t)}` : '';
}
function kSoloInizia() {
    const c = Object.assign({ modo: 'tutti', round: 1, squadre: 2, conferma: 'tutti', giro: false }, K.soloCfg);
    const pool = Array.from({ length: c.ncol }, (_, i) => i);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const arr = new Uint32Array(c.len); crypto.getRandomValues(arr);
    K.soloSegreto = c.rip ? Array.from(arr, x => x % c.ncol) : pool.slice(0, c.len);
    K.solo = true; K.me = mId(); K.off = 0; K.rev = 0; K.msg = ''; K.draftKey = '';
    K.soloRecord = kSoloRecord(c);
    const ora = Date.now();
    const p = { solo: true, code: 'SOLO', hostId: K.me, phase: 'play', round: 1, cfg: c, players: [{ id: K.me, name: localStorage.getItem('giochi_nome') || 'Tu' }], order: [K.me],
        startsAt: ora + 3200, endsAt: c.tempo ? ora + 3200 + c.tempo * 1000 : ora + 3200 + 864e5, prog: { [K.me]: { n: 0, solved: false, out: false, t: 0 } }, scores: {} };
    K.mine = [];
    kApplica({ pub: p, mine: [], rev: 0 });
    clearInterval(K.timer); K.timer = setInterval(kTick, 250);
    vai('kPlay'); kRender();
}
function kSoloIndizi(seg, g) {
    let b = 0; const rs = {}, rg = {};
    seg.forEach((x, i) => { if (x === g[i]) b++; else { rs[x] = (rs[x] || 0) + 1; rg[g[i]] = (rg[g[i]] || 0) + 1; } });
    let w = 0; for (const k in rg) w += Math.min(rg[k], rs[k] || 0);
    return { b, w };
}
function kSoloOp(op, dati) {
    const p = K.pub, ora = Date.now(), pr = p.prog[K.me];
    const fine = solved => {
        p.phase = 'final';
        p.last = { secret: K.soloSegreto, cl: [{ e: K.me, n: pr.n, t: pr.solved ? pr.t : null, solved, place: solved ? 1 : null, pts: 0 }], scaduto: ora >= p.endsAt };
        if (solved) {
            const rec = JSON.parse(localStorage.getItem('cassa_record') || '{}'), k = kSoloChiave(p.cfg), r = rec[k];
            if (!r || pr.n < r.n || (pr.n === r.n && pr.t < r.t)) { rec[k] = { n: pr.n, t: pr.t }; localStorage.setItem('cassa_record', JSON.stringify(rec)); p.last.nuovoRecord = true; }
        }
        K.festa = solved;
    };
    if (op === 'guess') {
        if (p.phase !== 'play' || ora < p.startsAt) return { ok: false };
        if (ora >= p.endsAt) { fine(false); kRender(); return { ok: false }; }
        const g = dati.g.slice();
        const r = kSoloIndizi(K.soloSegreto, g);
        K.mine = K.mine.concat([{ g, b: r.b, w: r.w, t: ora - p.startsAt }]);
        pr.n++;
        if (r.b === p.cfg.len) { pr.solved = true; pr.t = ora - p.startsAt; }
        else if (pr.n >= p.cfg.maxT) pr.out = true;
        K.draftKey = ''; kApplica({ pub: p, mine: K.mine, rev: ++K.rev });
        if (pr.solved || pr.out) setTimeout(() => { fine(pr.solved); kRender(); }, pr.solved ? 1400 : 600);
        return { ok: true, esito: r };
    }
    if (op === 'tick') { if (p.phase === 'play' && ora >= p.endsAt) { fine(false); kRender(); } return { ok: true }; }
    if (op === 'pause') { if (!p.paused && p.phase === 'play') { p.paused = { by: 'te', at: ora }; kRender(); } return { ok: true }; }
    if (op === 'resume') { if (p.paused) { const d = ora - p.paused.at; p.startsAt += d; p.endsAt += d; p.paused = null; kRender(); } return { ok: true }; }
    if (op === 'again') { kSoloInizia(); return { ok: true }; }
    return { ok: true };
}
