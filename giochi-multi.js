// Motore comune per i giochi multi-telefono di Listando (Sintonia, L'Infiltrato, Il Gregge).
// Usa le funzioni globali di giochi.html: esc, norm, radice, vai, mId, sbClient, stanzaGet, stanzaPost,
// creaStanza, arbitroDi, sessioneGioco, salvaSessioneGioco, dimenticaSessione, piedeStanza, htmlChiusa, avvisa.

const GIOCHI = {};
const G = { def: null, ch: null, code: '', me: '', name: '', state: null, present: {}, cfg: {}, msg: '' };

function registraGioco(def) { GIOCHI[def.id] = def; }
function gShuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function gPick(a) { return a[Math.floor(Math.random() * a.length)]; }
function gNome(s, id) { return ((s.players.find(p => p.id === id) || {}).name) || '?'; }
function gOnline(s) { return s.players.filter(p => G.present[p.id]); }
function gTema(def) {
    document.body.style.setProperty('--g1', def.colori[0]);
    document.body.style.setProperty('--g2', def.colori[1]);
}

// ── Schermata iniziale ──
function gApri(id) {
    const def = GIOCHI[id]; if (!def) return;
    G.def = def; G.me = mId(); G.msg = '';
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('cfg_' + id) || '{}'); } catch (e) {}
    G.cfg = Object.assign({}, def.cfgDefault, saved);
    gTema(def);
    document.getElementById('gName').value = localStorage.getItem('giochi_nome') || '';
    gErr('');
    const q = new URLSearchParams(location.search);
    document.getElementById('gCode').value = (q.get('gioco') === id && q.get('stanza')) ? q.get('stanza').toUpperCase() : '';
    const ses = sessioneGioco(id), box = document.getElementById('gResumeBox');
    if (ses) { box.style.display = ''; box.innerHTML = `<div class="lbl">La tua stanza</div><button class="big-btn" onclick="gRientra()">↩ Rientra nella stanza ${esc(ses.code)}</button>`; }
    else box.style.display = 'none';
    gRenderCfg();
    document.getElementById('gRules').innerHTML = def.regole;
    document.getElementById('gIntro').innerHTML = `<div class="ico-big">${ICO[def.icona]}</div><div class="who" style="font-size:24px">${esc(def.titolo)}</div><div class="hint">${def.sottotitolo}</div>`;
    vai('gHome');
}
function gRenderCfg() { document.getElementById('gCfg').innerHTML = G.def.cfgHtml(G.cfg); }
function gCfgSet(k, v) { G.cfg[k] = v; gRenderCfg(); }
function gCfgStep(k, d, min, max) { G.cfg[k] = Math.min(max, Math.max(min, (G.cfg[k] || 0) + d)); gRenderCfg(); }
function gErr(t) { document.getElementById('gErr').textContent = t; }
function gNomeInput() {
    const n = document.getElementById('gName').value.trim();
    if (!n) { gErr('Scrivi il tuo nome'); return ''; }
    localStorage.setItem('giochi_nome', n); return n;
}

async function gCrea() {
    const n = gNomeInput(); if (!n) return;
    localStorage.setItem('cfg_' + G.def.id, JSON.stringify(G.cfg));
    gErr('Creo la stanza…');
    const state = Object.assign({ phase: 'lobby', hostId: G.me, players: [{ id: G.me, name: n }], scores: {}, rev: 1 }, G.def.init(G.cfg));
    const r = await creaStanza(G.def.id, state);
    if (!r.ok) { gErr(r.error || 'Impossibile creare la stanza'); return; }
    gErr('');
    G.code = r.code; G.name = n; G.state = state;
    gConnetti();
}
async function gApriStanza(code) {
    gErr('Cerco la stanza…');
    const r = await stanzaGet(code, G.def.id);
    if (!r.ok) { gErr(r.error || 'Stanza non trovata'); return; }
    if (r.closed) { gErr('Questa stanza è stata chiusa'); dimenticaSessione(G.def.id); return; }
    gErr('');
    G.code = code; G.state = r.state;
    gConnetti();
}
function gEntra() {
    const n = gNomeInput(); if (!n) return;
    const c = document.getElementById('gCode').value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) { gErr('Il codice è di 4 lettere'); return; }
    G.name = n; gApriStanza(c);
}
function gRientra() {
    const s = sessioneGioco(G.def.id); if (!s) return;
    G.name = document.getElementById('gName').value.trim() || localStorage.getItem('giochi_nome') || 'Giocatore';
    gApriStanza(s.code);
}

// ── Collegamento ──
function gArbId() { return arbitroDi(G.state, G.present); }
function gSonoArb() { return !!G.state && gArbId() === G.me; }
function gConnetti() {
    const sb = sbClient();
    if (!sb) { gErr('Connessione non disponibile'); return; }
    gEsci();
    G.present = {};
    salvaSessioneGioco(G.def.id, G.code);
    const ch = sb.channel('gioco-' + G.def.id + '-' + G.code, { config: { broadcast: { self: false }, presence: { key: G.me } } });
    G.ch = ch;
    ch.on('broadcast', { event: 'state' }, ({ payload }) => {
          if (G.state && (payload.rev || 0) < (G.state.rev || 0)) return;
          const prev = G.state;
          G.state = payload;
          if (payload.closed) dimenticaSessione(G.def.id);
          if (G.def.onState) G.def.onState(prev, payload);
          gRender();
      })
      .on('broadcast', { event: 'action' }, ({ payload }) => { if (gSonoArb()) gAzione(payload); })
      .on('broadcast', { event: 'hello' }, () => { if (gSonoArb()) gTrasmetti(); })
      .on('broadcast', { event: 'reject' }, ({ payload }) => { if (payload.to === G.me) { G.msg = payload.msg; avvisa(); gRender(); } })
      .on('presence', { event: 'sync' }, () => {
          const st = ch.presenceState(); G.present = {};
          Object.entries(st).forEach(([id, arr]) => { G.present[id] = (arr[0] && arr[0].name) || '?'; });
          if (gSonoArb()) gPresenze(); else gRender();
      })
      .subscribe(async status => {
          if (status === 'SUBSCRIBED') {
              await ch.track({ name: G.name });
              ch.send({ type: 'broadcast', event: 'hello', payload: { from: G.me } });
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
              G.msg = 'Connessione persa, riprovo…'; gRender();
          }
      });
    vai('gPlay'); gRender();
}
// Orologio dei giochi a tempo: l'arbitro fa avanzare le fasi scadute (s.scad), tutti aggiornano i conti alla rovescia
let gPausaDa = 0;
setInterval(() => {
    const s = G.state; if (!s || current !== 'gPlay' || !G.def) return;
    document.querySelectorAll('#gView [data-scad]').forEach(el => {
        const r = Math.max(0, +el.dataset.scad - Date.now()), tot = +el.dataset.tot || 1;
        const t = el.querySelector('.gt-n'), b = el.querySelector('.gt-b i');
        if (t) t.textContent = Math.ceil(r / 1000);
        if (b) b.style.width = Math.min(100, r / tot * 100) + '%';
        el.classList.toggle('poco', r < 5000);
    });
    if (G.def.ogniTick) G.def.ogniTick(s, gCtx());
    if (!G.def.tick || !gSonoArb() || s.closed) return;
    if (s.paused) { gPausaDa = gPausaDa || Date.now(); return; }
    if (gPausaDa) { if (s.scad) s.scad += Date.now() - gPausaDa; gPausaDa = 0; gInvia(); return; }
    if (G.def.tick(s, gCtx())) gInvia();
}, 400);
function gTimerHtml(scad, tot) {
    return `<div class="g-timer" data-scad="${scad}" data-tot="${tot}"><span class="gt-n">${Math.max(0, Math.ceil((scad - Date.now()) / 1000))}</span><span class="gt-b"><i style="width:${Math.max(0, Math.min(100, (scad - Date.now()) / tot * 100))}%"></i></span></div>`;
}
function gEsci() { if (G.ch) { try { sbClient().removeChannel(G.ch); } catch (e) {} G.ch = null; } }
async function gChiudiStanza() {
    if (!confirm('Chiudere la stanza? La partita finisce per tutti.')) return;
    const r = await stanzaPost({ op: 'close', code: G.code, by: G.me });
    if (!r.ok && r.status !== 410) { alert(r.error || 'Impossibile chiudere la stanza'); return; }
    G.state.closed = true; G.state.rev = (G.state.rev || 0) + 1;
    gTrasmetti();
    dimenticaSessione(G.def.id);
    setTimeout(gEsci, 500);
    gRender();
}
function gTrasmetti() { if (G.ch && G.state) G.ch.send({ type: 'broadcast', event: 'state', payload: G.state }); }
function gInvia() {
    if (!G.ch || !G.state) return;
    G.state.rev = (G.state.rev || 0) + 1;
    gTrasmetti();
    stanzaPost({ op: 'save', code: G.code, by: G.me, state: G.state });
    gRender();
}
function gAction(type, data) {
    if (G.state && G.state.phase === 'lobby') G.msg = '';
    const a = Object.assign({ type, from: G.me }, data || {});
    if (gSonoArb()) gAzione(a); else if (G.ch) G.ch.send({ type: 'broadcast', event: 'action', payload: a });
}
function gRifiuta(to, msg) {
    if (to === G.me) { G.msg = msg; avvisa(); gRender(); }
    else if (G.ch) G.ch.send({ type: 'broadcast', event: 'reject', payload: { to, msg } });
}
function gCtx() { return { me: G.me, present: G.present, arbId: gArbId(), isArb: gSonoArb(), code: G.code, rifiuta: gRifiuta }; }
function gPresenze() {
    const s = G.state; if (!s || s.closed) return gRender();
    let changed = false;
    Object.entries(G.present).forEach(([id, name]) => {
        const p = s.players.find(x => x.id === id);
        if (!p) { s.players.push({ id, name }); changed = true; }
        else if (p.name !== name) { p.name = name; changed = true; }
    });
    if (G.def.presenze && G.def.presenze(s, gCtx())) changed = true;
    if (changed) gInvia(); else gRender();
}
function gAzione(a) {
    const s = G.state; if (!s || s.closed) return;
    const ctx = gCtx();
    const pz = gestisciPausa(s, a, id => gNome(s, id), ['lobby', 'end', 'final']);
    if (pz === 'cambiato') return gInvia();
    if (pz === 'ignora') return;
    if (a.type === 'start') {
        if (s.phase !== 'lobby' || a.from !== ctx.arbId || gOnline(s).length < G.def.min) return;
        const nonPronto = G.def.prontoPerIniziare && G.def.prontoPerIniziare(s);
        if (nonPronto) return gRifiuta(a.from, nonPronto);
        s.scores = {}; s.players.forEach(p => s.scores[p.id] = 0);
        G.def.start(s, ctx);
        return gInvia();
    }
    // comandi del master (o di chi ne fa le veci): tempi e fine anticipata, in qualsiasi momento
    if (['mTempo', 'mAvanti', 'mFine', 'mRitmo'].includes(a.type)) {
        if (a.from !== ctx.arbId || ['lobby', 'end', 'final'].includes(s.phase)) return;
        if (a.type === 'mTempo' && s.scad) { s.scad = a.d > 0 ? Math.max(s.scad, Date.now()) + a.d : Date.now(); return gInvia(); }
        if (a.type === 'mRitmo' && s.ritmo && SIN_RITMI[a.r]) { s.ritmo = a.r; return gInvia(); }
        if (a.type === 'mAvanti' && G.def.avanti) { if (G.def.avanti(s, ctx)) gInvia(); return; }
        if (a.type === 'mFine') { if (G.def.fine) G.def.fine(s); else s.phase = 'end'; return gInvia(); }
        return;
    }
    if (a.type === 'again') {
        if (s.phase !== 'end' || a.from !== ctx.arbId) return;
        Object.assign(s, G.def.init(s.cfg || {}), { phase: 'lobby', scores: {} });
        return gInvia();
    }
    if (G.def.azione(s, a, ctx)) gInvia();
}

// ── Disegno ──
function gClassifica(s) { return s.players.map(p => ({ n: p.name, t: s.scores[p.id] || 0, id: p.id })).sort((a, b) => b.t - a.t); }
function gRender() {
    if (current !== 'gPlay' || !G.def) return;
    const el = document.getElementById('gView');
    // conserva testo e focus degli input tra un aggiornamento e l'altro
    const keep = {};
    el.querySelectorAll('input[data-keep]').forEach(i => keep[i.dataset.keep] = i.value);
    const focusKeep = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.keep : null;
    const s = G.state;
    let h = '';
    if (!s) {
        h = `<div class="box center"><div class="ico-big">${ICO.wifi}</div><div class="who" style="font-size:22px">Collegamento…</div><div class="hint">Stanza <b>${esc(G.code)}</b></div></div>`;
    } else if (s.closed) {
        h = htmlChiusa(s);
    } else if (s.paused) {
        h = htmlPausa(s.paused, "gAction('resume')") + piedeStanza(s.hostId === G.me, 'gChiudiStanza', 'gEsci', 'sHub');
    } else {
        const ctx = gCtx();
        const err = G.msg ? `<div class="err" style="font-size:15px;background:#fff1f1;border-radius:12px;padding:10px 12px;margin-bottom:12px">${esc(G.msg)}</div>` : '';
        if (s.phase === 'lobby') {
            const online = gOnline(s);
            const arbName = gNome(s, ctx.arbId);
            h = `<div class="box center"><div class="lbl">Codice stanza</div>
                    <div style="font-size:46px;font-weight:900;letter-spacing:10px;margin:4px 0 8px">${esc(G.code)}</div>
                    <button class="ghost-btn" style="margin-top:0" onclick="gCondividi()">📤 Invita gli amici</button></div>
                 ${G.def.riassunto ? `<div class="box"><div class="hint">${G.def.riassunto(s)}</div></div>` : ''}
                 ${err}${G.def.lobbyHtml ? G.def.lobbyHtml(s, ctx, online) : `<div class="box"><div class="lbl">Giocatori (${online.length})</div><div class="clues">${online.map(p => `<div class="clue" style="cursor:default"><span class="cw" style="font-size:16px">${esc(p.name)}${masterTag(p.id, s)}${p.id === G.me ? ' <span style="color:#bbb">(tu)</span>' : ''}</span></div>`).join('')}</div></div>`}
                 ${ctx.isArb
                    ? `<button class="big-btn" ${online.length < G.def.min ? 'disabled' : ''} onclick="gAction('start')">▶ Inizia</button>${online.length < G.def.min ? `<div class="hint center" style="margin-top:8px">Servono almeno ${G.def.min} giocatori</div>` : ''}`
                    : `<div class="hint center">In attesa che ${esc(arbName)} avvii la partita…</div>`}`;
        } else if (s.phase === 'end') {
            const cl = gClassifica(s);
            const top = cl.length ? cl[0].t : 0;
            const vinc = s.vincitori && s.vincitori.length ? s.vincitori.map(id => gNome(s, id)) : cl.filter(x => x.t === top).map(x => x.n);
            h = `<div class="box center"><div class="emoji-big">🏆</div><div class="hint">${vinc.length > 1 ? 'Pareggio!' : 'Vince'}</div><div class="who">${vinc.map(esc).join(' e ')}</div><div class="hint">${top} punti</div></div>
                 <div class="box"><div class="lbl">Classifica</div><div class="history">${htmlClassifica(cl)}</div></div>
                 ${ctx.isArb ? `<button class="big-btn" onclick="gAction('again')">🔁 Gioca ancora</button>` : '<div class="hint center">Il master può avviare un\'altra partita.</div>'}`;
        } else {
            const iAmIn = s.players.some(p => p.id === G.me);
            h = (G.def.progresso ? `<div class="progress"><span>${G.def.progresso(s)} · stanza ${esc(G.code)}</span><span class="score-pill">⭐ ${s.scores[G.me] || 0}</span></div>` : '') +
                err + (iAmIn ? '' : `<div class="hint center" style="margin-bottom:10px">Sei entrato a partita in corso: giocherai dal prossimo turno.</div>`) +
                G.def.render(s, ctx) + (ctx.isArb ? gPannelloMaster(s) : '');
        }
        h += piedeStanza(s.hostId === G.me, 'gChiudiStanza', 'gEsci', 'sHub');
    }
    el.innerHTML = h;
    el.querySelectorAll('input[data-keep]').forEach(i => {
        if (keep[i.dataset.keep] !== undefined && (!i.value || i.dataset.keep === focusKeep)) i.value = keep[i.dataset.keep];
        i.addEventListener('input', () => { if (G.msg) { G.msg = ''; const e = el.querySelector('.err'); if (e) e.remove(); } });
    });
    if (focusKeep) { const f = el.querySelector(`input[data-keep="${focusKeep}"]`); if (f) { f.focus(); const l = f.value.length; f.setSelectionRange && f.setSelectionRange(l, l); } }
    if (G.def.dopoRender && s && !s.paused) G.def.dopoRender(s, gCtx());
    aggiornaPausa();
}
function gPannelloMaster(s) {
    if (['end', 'final'].includes(s.phase)) return '';
    const b = (f, t, extra) => `<button class="m-btn${extra || ''}" onclick="${f}">${t}</button>`;
    return `<div class="m-panel"><div class="m-tit"><span class="master-tag">MASTER</span> Comandi della partita</div><div class="m-row">
        ${s.scad ? b("gAction('mTempo',{d:15000})", '+15 secondi') + b("gAction('mTempo',{d:0})", 'Chiudi ora questa fase') : ''}
        ${G.def.avanti && !s.scad ? b("gAction('mAvanti')", 'Vai avanti') : ''}
        ${b("if(confirm('Terminare la partita adesso? Vale la classifica attuale.'))gAction('mFine')", 'Termina la partita', ' ko')}</div>
        ${s.ritmo ? `<div class="m-row" style="margin-top:6px"><span class="m-lab">Ritmo</span>${Object.keys(SIN_RITMI).map(k => b(`gAction('mRitmo',{r:'${k}'})`, k[0].toUpperCase() + k.slice(1), s.ritmo === k ? ' on' : '')).join('')}</div>` : ''}</div>`;
}
function gCondividi() {
    const url = location.origin + '/giochi.html?gioco=' + G.def.id + '&stanza=' + G.code;
    const testo = `Giochiamo a ${G.def.titolo} su Listando ${G.def.emoji} Entra nella stanza ${G.code}: ${url}`;
    if (navigator.share) navigator.share({ title: G.def.titolo, text: testo }).catch(() => {});
    else window.open('https://wa.me/?text=' + encodeURIComponent(testo), '_blank');
}
function gInputVal(id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; }
function gStepperHtml(label, k, min, max, val) {
    return `<div class="hint" style="margin:12px 0 8px">${label}</div><div class="stepper"><button onclick="gCfgStep('${k}',-1,${min},${max})">−</button><div class="val">${val}</div><button onclick="gCfgStep('${k}',1,${min},${max})">+</button></div>`;
}
function gChipsHtml(label, k, opts, val) {
    return `<div class="hint" style="margin:12px 0 8px">${label}</div><div class="chips-wrap">${opts.map(o => `<button class="chip-cat${val === o ? ' on' : ''}" onclick='gCfgSet("${k}", ${JSON.stringify(o)})'>${esc(o)}</button>`).join('')}</div>`;
}


// ═════════════════════════════════════════════════════════════════════════════
// SINTONIA — un indizio per centrare un punto nascosto tra due estremi
// ═════════════════════════════════════════════════════════════════════════════
const SPETTRI = [
    ['Freddo', 'Caldo'], ['Inutile', 'Utilissimo'], ['Noioso', 'Divertente'], ['Economico', 'Costoso'], ['Facile', 'Difficile'],
    ['Triste', 'Allegro'], ['Morbido', 'Duro'], ['Lento', 'Veloce'], ['Minuscolo', 'Enorme'], ['Antico', 'Moderno'],
    ['Sicuro', 'Pericoloso'], ['Silenzioso', 'Rumoroso'], ['Sano', 'Poco sano'], ['Sopravvalutato', 'Sottovalutato'], ['Leggero', 'Pesante'],
    ['Profumato', 'Puzzolente'], ['Raro', 'Comune'], ['Romantico', 'Per niente romantico'], ['Da bambini', 'Da adulti'], ['Brutto', 'Bello'],
    ['Odiato', 'Amato'], ['Normale', 'Strano'], ['Elegante', 'Casual'], ['Calmo', 'Agitato'], ['Dolce', 'Salato'],
    ['Fuori moda', 'Di moda'], ['Inverno', 'Estate'], ['Mattina', 'Notte'], ['Ordinato', 'Disordinato'], ['Pigro', 'Sportivo'],
    ['Cattivo', 'Buono'], ['Finto', 'Vero'], ['Semplice', 'Complicato'], ['Piatto', 'Spigoloso'], ['Rilassante', 'Stressante'],
    ['Città', 'Campagna'], ['Insipido', 'Saporito'], ['Breve', 'Lunghissimo'], ['Vicino', 'Lontano'], ['Timido', 'Esibizionista'],
    ['Robusto', 'Fragile'], ['Ricco', 'Povero'], ['Scienza', 'Magia'], ['Gatto', 'Cane'], ['Mare', 'Montagna'],
    ['Imbarazzante', 'Figo'], ['Prevedibile', 'Sorprendente'], ['Superfluo', 'Indispensabile'], ['Asciutto', 'Bagnato'], ['Sottile', 'Spesso'],
    ['Tranquillo', 'Avventuroso'], ['Per tutti', 'Di nicchia'], ['Spaventoso', 'Rassicurante'], ['Basso', 'Alto'], ['Vecchio', 'Giovane'],
    ['Lavoro', 'Svago'], ['Liscio', 'Ruvido'], ['Opaco', 'Brillante'], ['Rotondo', 'Appuntito'], ['Fiction', 'Realtà'],
    ['Odore buono', 'Odore cattivo'], ['Scomodo', 'Comodo'], ['Pessimo regalo', 'Regalo perfetto'], ['Talento', 'Fortuna'], ['Colazione', 'Cena'],
    ['Eroe', 'Cattivo'], ['Snob', 'Alla mano'], ['Pulito', 'Sporco'], ['Musica triste', 'Musica allegra'], ['Animale tenero', 'Animale inquietante'],
    ['Lavoro noioso', 'Lavoro da sogno'], ['Vacanza rilassante', 'Vacanza faticosa'], ['Piatto semplice', 'Piatto raffinato'], ['Cosa da fare da soli', 'Cosa da fare in gruppo'], ['Sopportabile', 'Insopportabile'],
    ['Bugia innocente', 'Bugia grave'], ['Sottovoce', 'Urlato'], ['Abitudine sana', 'Vizio'], ['Film da ridere', 'Film da piangere'], ['Infantile', 'Maturo']
];
const SIN = { val: 50, sentTurn: -1, turn: -1, mosso: false, inviato: -1 };
// secondi per scrivere l'indizio, per scegliere, per guardare il risultato
const SIN_RITMI = { veloce: [20, 12, 5], normale: [30, 20, 7], calmo: [45, 30, 10] };
const sinTempi = s => SIN_RITMI[s.ritmo] || SIN_RITMI.normale;
const SIN_COL = ['#f43f5e', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#14b8a6', '#6366f1', '#84cc16', '#f97316', '#06b6d4', '#a855f7'];
function sinPunti(d) { d = Math.abs(d); return d <= 4 ? 4 : d <= 11 ? 3 : d <= 18 ? 2 : 0; }
function sinXY(v, r) { const a = Math.PI * (1 - v / 100); return [100 + r * Math.cos(a), 104 - r * Math.sin(a)]; }
function sinSpicchio(v1, v2, r, col) {
    v1 = Math.max(0, v1); v2 = Math.min(100, v2);
    const [x1, y1] = sinXY(v1, r), [x2, y2] = sinXY(v2, r);
    return `<path d="M100 104 L${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${col}"/>`;
}
function sinQuadrante(opts) {
    // opts: {target (o null), needles:[{v,col,label}], interattivo}
    const t = opts.target;
    let bands = '';
    if (t != null) {
        bands = sinSpicchio(t - 18, t + 18, 92, '#fde68a') + sinSpicchio(t - 11, t + 11, 92, '#fb923c') + sinSpicchio(t - 4, t + 4, 92, '#e11d48');
        [[-14.5, '2'], [-7.5, '3'], [0, '4'], [7.5, '3'], [14.5, '2']].forEach(([o, n]) => {
            if (t + o < 1 || t + o > 99) return;
            const [x, y] = sinXY(t + o, 80);
            bands += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">${n}</text>`;
        });
    }
    const ticks = Array.from({ length: 11 }, (_, i) => { const [x1, y1] = sinXY(i * 10, 92), [x2, y2] = sinXY(i * 10, 97); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#cbd5e1" stroke-width="1.4"/>`; }).join('');
    const needles = (opts.needles || []).map(n => {
        const [x, y] = sinXY(n.v, 86);
        const [lx, ly] = sinXY(n.v, 100);
        return `<g class="sin-needle" ${n.id ? `id="${n.id}"` : ''}><line x1="100" y1="104" x2="${x.toFixed(2)}" y2="${y.toFixed(2)}" stroke="${n.col}" stroke-width="${n.big ? 4 : 2.5}" stroke-linecap="round"/>` +
            (n.label ? `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="6.5" fill="${n.col}"/><text x="${lx.toFixed(1)}" y="${(ly + 2.6).toFixed(1)}" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff">${esc(n.label)}</text>` : '') + `</g>`;
    }).join('');
    return `<svg class="sin-dial${opts.interattivo ? ' live' : ''}" id="${opts.interattivo ? 'sinDial' : ''}" viewBox="-8 -4 216 116">
        <defs><linearGradient id="sinBg" x1="0" x2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#ede9fe"/></linearGradient></defs>
        <path d="M8 104 A92 92 0 0 1 192 104 Z" fill="url(#sinBg)" stroke="#c7d2fe" stroke-width="2"/>
        ${bands}${ticks}${needles}
        <circle cx="100" cy="104" r="8" fill="#1e293b"/><circle cx="100" cy="104" r="3" fill="#fff"/>
    </svg>`;
}
function sinCarta(card) {
    return `<div class="sin-card"><span class="sin-l">◀ ${esc(card[0])}</span><span class="sin-r">${esc(card[1])} ▶</span></div>`;
}
function sinDialHandlers() {
    const svg = document.getElementById('sinDial'); if (!svg) return;
    const setFrom = e => {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        let a = Math.atan2(104 - p.y, p.x - 100);
        if (a < 0) a = p.x < 100 ? Math.PI : 0;
        SIN.val = Math.round(Math.max(0, Math.min(100, (1 - a / Math.PI) * 100)) * 10) / 10; SIN.mosso = true;
        sinAggiornaAgo();
    };
    let drag = false;
    svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); setFrom(e); });
    svg.addEventListener('pointermove', e => { if (drag) setFrom(e); });
    svg.addEventListener('pointerup', () => { drag = false; });
}
function sinAggiornaAgo() {
    const g = document.getElementById('sinMyNeedle'); if (!g) return;
    const [x, y] = sinXY(SIN.val, 86);
    const l = g.querySelector('line'); l.setAttribute('x2', x.toFixed(2)); l.setAttribute('y2', y.toFixed(2));
}
function sinNudge(d) { SIN.val = Math.max(0, Math.min(100, SIN.val + d)); SIN.mosso = true; sinAggiornaAgo(); }

registraGioco({
    id: 'sintonia', titolo: 'Sintonia', emoji: '📡', icona: 'sintonia', colori: ['#06b6d4', '#6366f1'], min: 2,
    sottotitolo: 'Leggi nella mente degli altri: un indizio per centrare un punto nascosto tra due estremi.',
    regole: `<ul class="rules">
        <li>A turno un giocatore fa da <b>guida</b>: solo lui vede dove si trova il <b>bersaglio</b> sulla scala tra due estremi (es. Freddo ◀▶ Caldo).</li>
        <li>Ha pochi secondi per scrivere un <b>indizio</b> che secondo lui sta proprio lì: per "Freddo ◀▶ Caldo" con il bersaglio a metà potrebbe dire "tè tiepido". Se il tempo scade, perde il turno.</li>
        <li>Gli altri, ognuno dal proprio telefono, ruotano la <b>manopola</b> prima che scada il tempo: vale la posizione in cui la lasciano.</li>
        <li>Punti a chi indovina: <b>4</b> al centro, <b>3</b> vicino, <b>2</b> ai bordi. La guida prende la <b>media</b> dei punti degli altri: conviene dare indizi chiari!</li>
        <li>Il <b>ritmo</b> decide quanto tempo c'è: Veloce, Normale o Calmo.</li>
    </ul>`,
    cfgDefault: { giri: 1, ritmo: 'normale' },
    cfgHtml: c => gStepperHtml('Quante volte ognuno fa da guida', 'giri', 1, 3, c.giri) +
        `<div class="hint" style="margin:12px 0 8px">Ritmo</div><div class="chips-wrap">${[['veloce', 'Veloce · 20 s'], ['normale', 'Normale · 30 s'], ['calmo', 'Calmo · 45 s']].map(([k, t]) => `<button class="chip-cat${(c.ritmo || 'normale') === k ? ' on' : ''}" onclick="gCfgSet('ritmo','${k}')">${t}</button>`).join('')}</div>`,
    init: c => ({ cfg: c, giri: c.giri || 1, ritmo: c.ritmo || 'normale', scad: 0, saltato: false, turn: 0, tot: 0, order: [], psy: '', card: null, target: 50, clue: '', guesses: {}, used: [], cambi: 0, last: {} }),
    riassunto: s => `Ognuno fa da guida <b>${s.giri}</b> ${s.giri > 1 ? 'volte' : 'volta'} · ritmo <b>${(s.ritmo || 'normale')}</b>: ${sinTempi(s)[0]} s per l'indizio, ${sinTempi(s)[1]} s per scegliere`,
    progresso: s => `Turno ${s.turn}/${s.tot}`,
    start(s) {
        s.order = gShuffle(gOnline(s).map(p => p.id));
        s.tot = s.order.length * s.giri; s.turn = 0; s.used = [];
        this.prossimo(s);
    },
    nuovaCarta(s) {
        let libere = SPETTRI.map((_, i) => i).filter(i => !s.used.includes(i));
        if (!libere.length) { s.used = []; libere = SPETTRI.map((_, i) => i); }
        const i = gPick(libere); s.used.push(i);
        s.card = SPETTRI[i];
        s.target = Math.round((4 + Math.random() * 92) * 10) / 10;
    },
    prossimo(s) {
        if (s.turn >= s.tot) { s.phase = 'end'; return; }
        // salta le guide non collegate
        let id = s.order[s.turn % s.order.length], tries = 0;
        while (!G.present[id] && tries++ < s.order.length) { s.turn++; if (s.turn >= s.tot) { s.phase = 'end'; return; } id = s.order[s.turn % s.order.length]; }
        s.turn++;
        s.psy = id; s.clue = ''; s.guesses = {}; s.cambi = 0; s.last = {}; s.saltato = false;
        this.nuovaCarta(s);
        s.phase = 'clue'; s.scad = Date.now() + sinTempi(s)[0] * 1000;
    },
    // fasi a tempo: indizio non arrivato = turno perso; scelte chiuse alla scadenza; risultato che passa da solo
    tick(s) {
        const now = Date.now();
        if (!s.scad || now < s.scad) return false;
        if (s.phase === 'clue') { s.saltato = true; s.last = {}; s.phase = 'reveal'; s.scad = now + 4000; return true; }
        if (s.phase === 'guess' && now > s.scad + 1200) { this.rivela(s); return true; } // un attimo in più per le lancette inviate all'ultimo
        if (s.phase === 'reveal') { this.prossimo(s); return true; }
        return false;
    },
    avanti(s) { if (s.phase === 'reveal') { this.prossimo(s); return true; } s.scad = Date.now() - 2000; return this.tick(s); },
    // allo scadere, chi ha mosso la lancetta senza confermare la invia così com'è
    ogniTick(s, ctx) {
        if (s.phase !== 'guess' || s.psy === ctx.me || s.guesses[ctx.me] != null || !SIN.mosso || SIN.inviato === s.turn) return;
        if (s.scad - Date.now() < 700) { SIN.inviato = s.turn; gAction('guess', { v: SIN.val }); }
    },
    indovini(s) { return s.players.filter(p => p.id !== s.psy && (G.present[p.id] || s.guesses[p.id] != null)); },
    forse(s) {
        const ind = this.indovini(s);
        if (s.phase === 'guess' && ind.length && ind.every(p => s.guesses[p.id] != null)) { this.rivela(s); return true; }
        return false;
    },
    rivela(s) {
        const pts = {}; let somma = 0, n = 0;
        Object.entries(s.guesses).forEach(([id, v]) => { const p = sinPunti(v - s.target); pts[id] = p; somma += p; n++; s.scores[id] = (s.scores[id] || 0) + p; });
        const pp = n ? Math.round(somma / n) : 0;
        pts[s.psy] = pp; s.scores[s.psy] = (s.scores[s.psy] || 0) + pp;
        s.last = pts; s.phase = 'reveal'; s.scad = Date.now() + sinTempi(s)[2] * 1000;
    },
    presenze(s) { return this.forse(s); },
    azione(s, a, ctx) {
        switch (a.type) {
            case 'card':
                if (s.phase !== 'clue' || a.from !== s.psy || s.cambi >= 2) return false;
                s.cambi++; this.nuovaCarta(s); s.scad += 5000; return true;
            case 'clue': {
                if (s.phase !== 'clue' || a.from !== s.psy) return false;
                const v = String(a.text || '').trim().slice(0, 60);
                if (!v) return false;
                s.clue = v; s.phase = 'guess'; s.scad = Date.now() + sinTempi(s)[1] * 1000; return true;
            }
            case 'guess': {
                if (s.phase !== 'guess' || a.from === s.psy) return false;
                const v = Math.max(0, Math.min(100, Number(a.v)));
                if (isNaN(v)) return false;
                s.guesses[a.from] = v; this.forse(s); return true;
            }
            case 'force':
                if (s.phase !== 'guess' || a.from !== ctx.arbId || !Object.keys(s.guesses).length) return false;
                this.rivela(s); return true;
            case 'next':
                if (s.phase !== 'reveal' || !(a.from === ctx.arbId || a.from === s.psy)) return false;
                this.prossimo(s); return true;
        }
        return false;
    },
    onState(prev, s) {},
    render(s, ctx) {
        const io = ctx.me, psyName = gNome(s, s.psy), sonoPsy = s.psy === io;
        if (SIN.turn !== s.turn) { SIN.turn = s.turn; SIN.val = 50; SIN.mosso = false; }
        const T = sinTempi(s), timer = tot => s.scad ? gTimerHtml(s.scad, tot * 1000) : '';
        const col = id => SIN_COL[Math.max(0, s.players.findIndex(p => p.id === id)) % SIN_COL.length];
        if (s.phase === 'clue') {
            if (sonoPsy) return `${timer(T[0])}<div class="hint center">Tocca a te fare da <b>guida</b>: solo tu vedi il bersaglio. Scrivi l'indizio prima che scada il tempo!</div>
                ${sinCarta(s.card)}${sinQuadrante({ target: s.target })}
                ${s.cambi < 2 ? `<div class="center"><button class="link-btn" onclick="gAction('card')">🔄 Cambia carta (${2 - s.cambi} rimaste, +5 s)</button></div>` : ''}
                <div class="box"><div class="lbl">Il tuo indizio</div>
                <input class="inp" id="sinClue" data-keep="sinclue${s.turn}" maxlength="60" placeholder="Una parola o una frase breve" autocomplete="off" onkeydown="if(event.key==='Enter')gAction('clue',{text:gInputVal('sinClue')})">
                <button class="big-btn" style="margin-top:10px" onclick="gAction('clue',{text:gInputVal('sinClue')})">Invia indizio</button></div>`;
            return `${timer(T[0])}<div class="box center"><div class="ico-big">${ICO.sintonia}</div><div class="hint">Fa da guida</div><div class="who">${esc(psyName)}</div><div class="hint">sta cercando l'indizio giusto… tenetevi pronti!</div></div>${sinCarta(s.card)}${sinQuadrante({})}`;
        }
        if (s.phase === 'guess') {
            const ind = this.indovini(s), fatti = ind.filter(p => s.guesses[p.id] != null).length;
            const clue = timer(T[1]) + `<div class="sin-clue"><div class="wl">Indizio di ${esc(psyName)}</div><div class="w">“${esc(s.clue)}”</div></div>`;
            if (sonoPsy) return clue + sinCarta(s.card) + sinQuadrante({ target: s.target }) + `<div class="hint center">Gli altri stanno ruotando la manopola: <b>${fatti}/${ind.length}</b></div>`;
            const mio = s.guesses[io];
            if (mio != null) return clue + sinCarta(s.card) + sinQuadrante({ needles: [{ v: mio, col: col(io), big: true }] }) +
                `<div class="box center"><div class="hint">Risposta inviata ✓ In attesa degli altri: <b>${fatti}/${ind.length}</b></div></div>` +
                (ctx.isArb && fatti < ind.length ? `<button class="ghost-btn" onclick="gAction('force')">Rivela senza aspettare</button>` : '');
            return clue + sinCarta(s.card) + sinQuadrante({ interattivo: true, needles: [{ v: SIN.val, col: col(io), big: true, id: 'sinMyNeedle' }] }) +
                `<div class="hint center" style="margin:-4px 0 10px">Trascina la lancetta sul punto giusto</div>
                 <div style="display:flex;gap:8px;margin-bottom:10px"><button class="ghost-btn" style="margin:0" onclick="sinNudge(-1)">◀ un po'</button><button class="ghost-btn" style="margin:0" onclick="sinNudge(1)">un po' ▶</button></div>
                 <button class="big-btn" onclick="gAction('guess',{v:SIN.val})">🎯 Conferma</button>
                 <div class="hint center" style="margin-top:8px">Hanno risposto: ${fatti}/${ind.length}</div>`;
        }
        if (s.phase === 'reveal' && s.saltato) {
            return `<div class="box center"><div class="ico-big">${ICO.sintonia}</div><div class="who" style="font-size:22px">Tempo scaduto!</div><div class="hint">${esc(psyName)} non ha dato l'indizio in tempo: turno perso.</div></div>` +
                (s.turn >= s.tot ? '' : `<div class="hint center">Si passa al prossimo turno…</div>`) + timer(4);
        }
        if (s.phase === 'reveal') {
            const needles = Object.entries(s.guesses).map(([id, v]) => ({ v, col: col(id), label: gNome(s, id).slice(0, 1).toUpperCase() }));
            const righe = Object.entries(s.last).sort((a, b) => b[1] - a[1]).map(([id, p]) =>
                `<div><span style="width:14px;height:14px;border-radius:50%;background:${id === s.psy ? '#1e293b' : col(id)};display:inline-block;margin-top:3px"></span><b>${esc(gNome(s, id))}${id === s.psy ? ' (guida)' : ''}</b><span style="font-weight:900;color:${p ? 'var(--ok)' : '#999'}">+${p}</span></div>`).join('');
            return `<div class="sin-clue"><div class="wl">Indizio di ${esc(psyName)}</div><div class="w">“${esc(s.clue)}”</div></div>` +
                sinCarta(s.card) + sinQuadrante({ target: s.target, needles }) +
                `<div class="box"><div class="lbl">Punti del turno</div><div class="history">${righe}</div></div>` +
                timer(T[2]) + (ctx.isArb || sonoPsy ? `<button class="big-btn" onclick="gAction('next')">${s.turn >= s.tot ? 'Classifica finale 🏁' : 'Prossimo turno subito →'}</button>` : `<div class="hint center">${s.turn >= s.tot ? 'Tra poco la classifica finale…' : 'Tra poco il prossimo turno…'}</div>`);
        }
        return '';
    },
    dopoRender(s) { if (s.phase === 'guess') sinDialHandlers(); }
});


// ═════════════════════════════════════════════════════════════════════════════
// L'INFILTRATO — tutti conoscono la parola segreta tranne uno
// ═════════════════════════════════════════════════════════════════════════════
const INF_CAT = {
    'Cibo': 'pizza lasagna tiramisù gelato sushi hamburger risotto polenta carbonara panettone cornetto cannolo focaccia arancino minestrone frittata bistecca insalata spiedino crêpe kebab tortellini piadina bruschetta mozzarella parmigiano nutella popcorn ciambella patatine'.split(' '),
    'Animali': 'giraffa pinguino delfino canguro elefante gufo pappagallo serpente tartaruga koala leone zebra scoiattolo riccio polpo squalo fenicottero cammello lupo volpe orso panda ape farfalla coccodrillo cavallo gatto cane coniglio balena'.split(' '),
    'Luoghi': 'spiaggia ospedale aeroporto biblioteca museo palestra cinema scuola supermercato stazione castello chiesa discoteca ristorante zoo piscina stadio deserto giungla montagna farmacia prigione campeggio banca circo luna-park parrucchiere cantina ufficio sottomarino'.split(' ').map(w => w.replace('-', ' ')),
    'Oggetti': 'ombrello forbici chitarra occhiali orologio valigia candela specchio telecomando cuscino martello zaino portafoglio lampada bicicletta forchetta pettine sveglia ventilatore frigorifero chiave telescopio palloncino aquilone tostapane spazzolino scopa microfono macchina-fotografica bussola'.split(' ').map(w => w.replace('-', ' ')),
    'Mestieri': 'dentista pompiere astronauta cuoco pilota maestro idraulico parrucchiere giardiniere veterinario poliziotto postino barista fotografo meccanico pescatore pittore sarto chirurgo avvocato giornalista contadino muratore elettricista commesso cameriere bagnino detective mago clown'.split(' '),
    'Casa': 'divano lavatrice frigorifero tostapane cuscino tappeto lampadario armadio scrivania doccia vasca forno microonde aspirapolvere scopa ferro-da-stiro tenda balcone cantina soffitta camino mensola comodino materasso termosifone rubinetto citofono campanello zerbino lavandino'.split(' ').map(w => w.replace(/-/g, ' ')),
    'Vacanze': 'valigia passaporto aereo spiaggia ombrellone crema-solare hotel campeggio crociera montagna souvenir cartolina mappa zaino tenda piscina sdraio costume occhiali-da-sole infradito gelato tramonto escursione museo treno biglietto guida noleggio fotografia selfie'.split(' ').map(w => w.replace(/-/g, ' ')),
    'Natura': 'vulcano cascata foresta deserto ghiacciaio arcobaleno temporale fulmine nebbia oceano scogliera grotta fiume lago palude prateria quercia girasole fungo muschio conchiglia sabbia neve valanga tramonto aurora luna stella cometa terremoto'.split(' '),
    'Musica': 'chitarra pianoforte batteria violino tromba sassofono microfono concerto orchestra direttore cantante karaoke festival vinile cuffie playlist ritornello coro opera rock jazz rap discoteca dj amplificatore palco applauso ballerino flauto arpa'.split(' '),
    'Scuola e ufficio': 'lavagna gesso zaino astuccio quaderno matita gomma righello compasso calcolatrice pagella interrogazione verifica ricreazione campanella bidello preside stampante fotocopiatrice riunione scrivania computer caffè badge agenda graffetta evidenziatore post-it calendario stipendio'.split(' ').map(w => w.replace(/-/g, ' ')),
    'Feste': 'natale capodanno carnevale pasqua halloween compleanno matrimonio battesimo laurea anniversario ferragosto san-valentino torta candeline regalo coriandoli maschera fuochi-d\'artificio brindisi spumante panettone colomba presepe albero befana zucca costume festa invitati'.split(' ').map(w => w.replace(/-/g, ' ')),
    'Sport e hobby': 'calcio tennis nuoto sci yoga scacchi pesca golf boxe surf pattinaggio ciclismo pallavolo basket arrampicata equitazione danza karate bowling biliardo scherma maratona giardinaggio fotografia cucina uncinetto puzzle karaoke campeggio immersioni'.split(' ')
};
// Parola simile da dare all'infiltrato (parola dei civili = parola dell'infiltrato)
const INF_SIMILI = Object.fromEntries([
    'pizza=focaccia,lasagna=cannelloni,tiramisù=zuppa inglese,gelato=granita,sushi=sashimi,hamburger=hot dog,risotto=paella,polenta=purè,carbonara=amatriciana,panettone=pandoro,cornetto=brioche,cannolo=cassata,focaccia=pizza,arancino=supplì,minestrone=zuppa di legumi,frittata=omelette,bistecca=cotoletta,insalata=verdure grigliate,spiedino=arrosticino,crêpe=pancake,kebab=gyros,tortellini=ravioli,piadina=crescione,bruschetta=crostino,mozzarella=burrata,parmigiano=pecorino,nutella=marmellata,popcorn=patatine,ciambella=krapfen,patatine=crocchette',
    'giraffa=zebra,pinguino=foca,delfino=balena,canguro=wallaby,elefante=rinoceronte,gufo=civetta,pappagallo=canarino,serpente=lucertola,tartaruga=lumaca,koala=bradipo,leone=tigre,zebra=asino,scoiattolo=criceto,riccio=porcospino,polpo=calamaro,squalo=orca,fenicottero=cicogna,cammello=dromedario,lupo=cane,volpe=faina,orso=cinghiale,panda=procione,ape=vespa,farfalla=falena,coccodrillo=alligatore,cavallo=asino,gatto=criceto,cane=lupo,coniglio=lepre,balena=delfino',
    'spiaggia=piscina,ospedale=clinica,aeroporto=stazione,biblioteca=libreria,museo=galleria d\'arte,palestra=piscina,cinema=teatro,scuola=università,supermercato=mercato,stazione=porto,castello=palazzo,chiesa=cattedrale,discoteca=pub,ristorante=pizzeria,zoo=acquario,piscina=terme,stadio=palazzetto,deserto=savana,giungla=foresta,montagna=collina,farmacia=erboristeria,prigione=caserma,campeggio=ostello,banca=ufficio postale,circo=luna park,luna park=sagra,parrucchiere=barbiere,cantina=soffitta,ufficio=coworking,sottomarino=nave',
    'ombrello=impermeabile,forbici=taglierino,chitarra=ukulele,occhiali=lenti a contatto,orologio=sveglia,valigia=zaino,candela=lampada,specchio=finestra,telecomando=joystick,cuscino=materasso,martello=cacciavite,zaino=borsa,portafoglio=borsellino,lampada=torcia,bicicletta=monopattino,forchetta=cucchiaio,pettine=spazzola,sveglia=orologio,ventilatore=condizionatore,frigorifero=congelatore,chiave=lucchetto,telescopio=binocolo,palloncino=bolla di sapone,aquilone=drone,tostapane=forno,spazzolino=filo interdentale,scopa=aspirapolvere,microfono=altoparlante,macchina fotografica=videocamera,bussola=mappa',
    'dentista=medico,pompiere=poliziotto,astronauta=pilota,cuoco=pasticcere,pilota=hostess,maestro=professore,idraulico=elettricista,parrucchiere=estetista,giardiniere=contadino,veterinario=medico,poliziotto=carabiniere,postino=corriere,barista=cameriere,fotografo=videomaker,meccanico=carrozziere,pescatore=marinaio,pittore=scultore,sarto=stilista,chirurgo=infermiere,avvocato=giudice,giornalista=scrittore,contadino=allevatore,muratore=geometra,elettricista=idraulico,commesso=cassiere,cameriere=barista,bagnino=istruttore di nuoto,detective=spia,mago=prestigiatore,clown=giocoliere',
    'divano=poltrona,lavatrice=lavastoviglie,frigorifero=freezer,tostapane=microonde,cuscino=coperta,tappeto=zerbino,lampadario=lampada,armadio=cassettiera,scrivania=tavolo,doccia=vasca,vasca=doccia,forno=fornello,microonde=forno,aspirapolvere=scopa,scopa=mocio,ferro da stiro=asse da stiro,tenda=tapparella,balcone=terrazzo,cantina=garage,soffitta=mansarda,camino=stufa,mensola=libreria,comodino=cassettiera,materasso=cuscino,termosifone=stufa,rubinetto=lavandino,citofono=campanello,campanello=citofono,zerbino=tappeto,lavandino=bidet',
    'valigia=zaino,passaporto=carta d\'identità,aereo=treno,spiaggia=piscina,ombrellone=sdraio,crema solare=doposole,hotel=ostello,campeggio=camper,crociera=traghetto,montagna=collina,souvenir=cartolina,cartolina=souvenir,mappa=bussola,zaino=valigia,tenda=sacco a pelo,piscina=spiaggia,sdraio=ombrellone,costume=accappatoio,occhiali da sole=cappello,infradito=sandali,gelato=granita,tramonto=alba,escursione=passeggiata,museo=monumento,treno=autobus,biglietto=prenotazione,guida=mappa,noleggio=taxi,fotografia=video,selfie=fotografia',
    'vulcano=geyser,cascata=fiume,foresta=bosco,deserto=savana,ghiacciaio=iceberg,arcobaleno=aurora,temporale=uragano,fulmine=tuono,nebbia=foschia,oceano=mare,scogliera=spiaggia,grotta=miniera,fiume=torrente,lago=stagno,palude=stagno,prateria=pascolo,quercia=castagno,girasole=margherita,fungo=tartufo,muschio=felce,conchiglia=sasso,sabbia=ghiaia,neve=grandine,valanga=frana,tramonto=alba,aurora=arcobaleno,luna=sole,stella=pianeta,cometa=meteorite,terremoto=tsunami',
    'chitarra=basso,pianoforte=tastiera,batteria=tamburo,violino=viola,tromba=trombone,sassofono=clarinetto,microfono=megafono,concerto=festival,orchestra=banda,direttore=maestro,cantante=rapper,karaoke=concerto,festival=concerto,vinile=cd,cuffie=auricolari,playlist=album,ritornello=strofa,coro=orchestra,opera=musical,rock=metal,jazz=blues,rap=trap,discoteca=pub,dj=vocalist,amplificatore=cassa,palco=teatro,applauso=ovazione,ballerino=coreografo,flauto=clarinetto,arpa=lira',
    'lavagna=lavagna interattiva,gesso=pennarello,zaino=cartella,astuccio=portapenne,quaderno=diario,matita=penna,gomma=bianchetto,righello=squadra,compasso=goniometro,calcolatrice=computer,pagella=diploma,interrogazione=esame,verifica=compito,ricreazione=merenda,campanella=sveglia,bidello=portiere,preside=direttore,stampante=scanner,fotocopiatrice=stampante,riunione=conferenza,scrivania=banco,computer=tablet,caffè=cappuccino,badge=tessera,agenda=calendario,graffetta=puntina,evidenziatore=pennarello,post it=bloc notes,calendario=agenda,stipendio=pensione',
    'natale=capodanno,capodanno=natale,carnevale=halloween,pasqua=natale,halloween=carnevale,compleanno=onomastico,matrimonio=fidanzamento,battesimo=comunione,laurea=diploma,anniversario=compleanno,ferragosto=pasquetta,san valentino=festa della donna,torta=crostata,candeline=fuochi d\'artificio,regalo=sorpresa,coriandoli=stelle filanti,maschera=costume,fuochi d\'artificio=petardi,brindisi=cin cin,spumante=champagne,panettone=pandoro,colomba=panettone,presepe=albero di natale,albero=presepe,befana=babbo natale,zucca=fantasma,costume=maschera,festa=party,invitati=ospiti',
    'calcio=calcetto,tennis=padel,nuoto=pallanuoto,sci=snowboard,yoga=pilates,scacchi=dama,pesca=caccia,golf=minigolf,boxe=karate,surf=windsurf,pattinaggio=hockey,ciclismo=mountain bike,pallavolo=beach volley,basket=pallamano,arrampicata=alpinismo,equitazione=rodeo,danza=ginnastica,karate=judo,bowling=biliardo,biliardo=bowling,scherma=tiro con l\'arco,maratona=corsa,giardinaggio=orto,fotografia=pittura,cucina=pasticceria,uncinetto=maglia,puzzle=cruciverba,karaoke=canto,campeggio=trekking,immersioni=snorkeling'
].map((riga, i) => [Object.keys(INF_CAT)[i], Object.fromEntries(riga.split(',').map(c => c.split('=')))]));
// parola simile: dalla tabella della categoria, altrimenti un'altra parola della stessa categoria
function infSimile(cat, parola, pool) {
    const m = INF_SIMILI[cat] && INF_SIMILI[cat][parola];
    if (m) return m;
    const altre = pool.filter(w => w !== parola && radice(w) !== radice(parola));
    return altre.length ? gPick(altre) : parola;
}
const INF = {};

registraGioco({
    id: 'infiltrato', titolo: "L'Infiltrato", emoji: '🕵️', icona: 'infiltrato', colori: ['#e11d48', '#7c3aed'], min: 3,
    sottotitolo: 'Tutti conoscono la parola segreta… tranne uno. Smascheratelo prima che capisca di cosa parlate!',
    regole: `<ul class="rules">
        <li>Ognuno riceve sul proprio telefono la <b>parola segreta</b>. Uno di voi è l'<b>infiltrato</b>: a seconda della modalità ha una <b>parola simile</b> (es. <i>pizza</i> → <i>focaccia</i>) per depistarvi, oppure conosce solo la categoria. In una modalità non sa nemmeno di essere l'infiltrato!</li>
        <li>A turno ognuno scrive <b>una parola</b> collegata alla parola segreta: abbastanza chiara da farsi riconoscere, ma non troppo da farla capire all'infiltrato.</li>
        <li>Dopo i giri di indizi si <b>vota</b> chi è l'infiltrato. Se nessuno ha più voti degli altri, l'infiltrato la fa franca.</li>
        <li>Se viene scoperto, l'infiltrato ha <b>un'ultima possibilità</b>: se indovina la parola degli altri vince lui!</li>
        <li>Punti: vincono i civili → <b>+1</b> a ognuno (<b>+2</b> a chi ha votato l'infiltrato). Vince l'infiltrato → <b>+3</b>.</li>
    </ul>`,
    cfgDefault: { cat: 'Misto', giri: 2, round: 5, custom: {}, modo: 'simile' },
    cfgHtml: c => {
        const custom = c.custom || {};
        const tutte = ['Misto'].concat(Object.keys(INF_CAT), Object.keys(custom));
        const modi = [['simile', '🎭 Parola simile', "l'infiltrato ha una parola simile e sa di essere l'infiltrato"], ['segreto', '🤫 Parola simile segreta', "l'infiltrato ha una parola simile ma NON sa di esserlo"], ['nessuna', '❓ Senza parola', "l'infiltrato conosce solo la categoria"]];
        return `<div class="hint" style="margin:4px 0 8px">Modalità</div><div class="inf-modi">${modi.map(([k, t, d]) => `<button class="${(c.modo || 'simile') === k ? 'on' : ''}" onclick="gCfgSet('modo','${k}')"><b>${t}</b><span>${d}</span></button>`).join('')}</div>
            <div class="hint" style="margin:12px 0 8px">Categoria delle parole</div><div class="chips-wrap">${tutte.map(o => `<button class="chip-cat${c.cat === o ? ' on' : ''}" onclick='gCfgSet("cat", ${JSON.stringify(o)})'>${esc(o)}${custom[o] ? ` <span onclick='event.stopPropagation();infDelCat(${JSON.stringify(o)})' style="margin-left:4px;opacity:.6">✕</span>` : ''}</button>`).join('')}</div>
            <details class="inf-new"><summary>➕ Crea una nuova categoria</summary>
                <input class="inp" id="infCatName" maxlength="24" placeholder="Nome (es. Calciatori, Film Disney…)" autocomplete="off" style="font-size:14px;padding:10px 12px;margin-top:8px">
                <textarea class="inp" id="infCatWords" rows="3" placeholder="Parole separate da virgola (almeno 5): Totti, Baggio, Maldini…" style="font-size:14px;padding:10px 12px;margin-top:8px;resize:vertical;font-family:inherit"></textarea>
                <button class="big-btn" style="margin-top:8px;padding:12px;font-size:15px" onclick="infAddCat()">Aggiungi categoria</button>
            </details>` +
            gStepperHtml('Giri di indizi per ogni parola', 'giri', 1, 3, c.giri) +
            gStepperHtml('Numero di manche', 'round', 1, 15, c.round);
    },
    init: c => ({ cfg: c, cat: c.cat || 'Misto', custom: c.custom || {}, modo: c.modo || 'simile', word2: '', giri: c.giri || 2, rounds: c.round || 5, round: 0, word: '', categoria: '', inf: '', order: [], ready: {}, clues: [], turnIdx: 0, votes: {}, accused: '', guess: '', outcome: '', usedWords: [] }),
    riassunto: s => `${{ simile: '🎭 Parola simile', segreto: '🤫 Parola simile segreta', nessuna: '❓ Senza parola' }[s.modo || 'nessuna']} · categoria <b>${esc(s.cat)}</b> · ${s.giri} giri di indizi · ${s.rounds} manche`,
    progresso: s => `Manche ${s.round}/${s.rounds}`,
    start(s) { s.round = 0; s.usedWords = []; this.nuovaManche(s); },
    nuovaManche(s) {
        if (s.round >= s.rounds) { s.phase = 'end'; return; }
        s.round++;
        const tutte = Object.assign({}, INF_CAT, s.custom || {});
        const cat = s.cat === 'Misto' || !tutte[s.cat] ? gPick(Object.keys(tutte)) : s.cat;
        let pool = tutte[cat].filter(w => !s.usedWords.includes(w));
        if (!pool.length) pool = tutte[cat];
        s.word = gPick(pool); s.usedWords.push(s.word); s.categoria = cat;
        s.word2 = (s.modo === 'simile' || s.modo === 'segreto') ? infSimile(cat, s.word, tutte[cat]) : '';
        const on = gOnline(s).map(p => p.id);
        s.inf = gPick(on);
        s.order = gShuffle(on);
        if (s.order[0] === s.inf) s.order.push(s.order.shift());
        s.ready = {}; s.clues = []; s.turnIdx = 0; s.votes = {}; s.accused = ''; s.guess = ''; s.outcome = ''; s.last = {};
        s.phase = 'roles';
    },
    attivi(s) { return s.order.filter(id => G.present[id]); },
    turnoDi(s) { return s.order[s.turnIdx % s.order.length]; },
    totTurni(s) { return s.order.length * s.giri; },
    avanza(s) {
        s.turnIdx++;
        // chi è offline viene saltato
        let guard = 0;
        while (s.turnIdx < this.totTurni(s) && !G.present[this.turnoDi(s)] && guard++ < 50) s.turnIdx++;
        if (s.turnIdx >= this.totTurni(s)) s.phase = 'vote';
    },
    forse(s) {
        let ch = false;
        if (s.phase === 'roles' && this.attivi(s).every(id => s.ready[id])) {
            s.phase = 'clues'; s.turnIdx = -1; this.avanza(s); ch = true;
        }
        if (s.phase === 'clues' && !G.present[this.turnoDi(s)]) { this.avanza(s); ch = true; }
        if (s.phase === 'vote') {
            const votanti = this.attivi(s);
            if (votanti.length && votanti.every(id => s.votes[id])) { this.conta(s); ch = true; }
        }
        return ch;
    },
    conta(s) {
        const n = {};
        Object.values(s.votes).forEach(t => n[t] = (n[t] || 0) + 1);
        const max = Math.max(0, ...Object.values(n));
        const top = Object.keys(n).filter(k => n[k] === max);
        s.tally = n;
        if (top.length !== 1) { s.accused = ''; this.chiudi(s, 'pari'); return; }
        s.accused = top[0];
        if (s.accused === s.inf) s.phase = 'last';
        else this.chiudi(s, 'sbagliato');
    },
    chiudi(s, esito) {
        s.outcome = esito; s.phase = 'result'; s.last = {};
        const infVince = esito !== 'civili';
        s.players.forEach(p => {
            if (!s.order.includes(p.id)) return;
            let pt = 0;
            if (p.id === s.inf) pt = infVince ? 3 : 0;
            else if (!infVince) pt = s.votes[p.id] === s.inf ? 2 : 1;
            s.last[p.id] = pt; s.scores[p.id] = (s.scores[p.id] || 0) + pt;
        });
    },
    presenze(s) { return this.forse(s); },
    azione(s, a, ctx) {
        switch (a.type) {
            case 'ready':
                if (s.phase !== 'roles') return false;
                s.ready[a.from] = true; this.forse(s); return true;
            case 'clue': {
                if (s.phase !== 'clues' || a.from !== this.turnoDi(s)) return false;
                const v = String(a.text || '').trim().replace(/\s+/g, ' ');
                const sua = a.from === s.inf && s.word2 ? s.word2 : s.word;
                const err = !v ? 'Scrivi un indizio' : /\s/.test(v) ? 'Una sola parola!' :
                    (radice(v) === radice(sua) || norm(v).includes(norm(sua))) ? '🚫 Non puoi dire la tua parola segreta!' :
                    s.clues.some(c => radice(c.text) === radice(v)) ? '⚠️ Questo indizio è già stato detto, scegline un altro' : '';
                if (err) { ctx.rifiuta(a.from, err); return false; }
                s.clues.push({ id: a.from, text: v.slice(0, 30).toLocaleUpperCase('it-IT'), giro: Math.floor(s.turnIdx / s.order.length) + 1 });
                this.avanza(s); return true;
            }
            case 'skip':
                if (s.phase !== 'clues' || a.from !== ctx.arbId) return false;
                this.avanza(s); return true;
            case 'vote':
                if (s.phase !== 'vote' || a.target === a.from || !s.order.includes(a.target)) return false;
                s.votes[a.from] = a.target; this.forse(s); return true;
            case 'forcevote':
                if (s.phase !== 'vote' || a.from !== ctx.arbId || !Object.keys(s.votes).length) return false;
                this.conta(s); return true;
            case 'lastguess': {
                if (s.phase !== 'last' || a.from !== s.inf) return false;
                const v = String(a.text || '').trim(); if (!v) return false;
                s.guess = v.slice(0, 40).toLocaleUpperCase('it-IT');
                this.chiudi(s, (norm(v) === norm(s.word) || radice(v) === radice(s.word)) ? 'indovina' : 'civili');
                return true;
            }
            case 'judge':
                if (s.phase !== 'result' || s.outcome !== 'civili' || !s.guess || a.from !== ctx.arbId) return false;
                // la parola dell'infiltrato era giusta (sinonimo, errore di battitura): si ricalcola
                Object.entries(s.last).forEach(([id, pt]) => s.scores[id] -= pt);
                this.chiudi(s, 'indovina'); return true;
            case 'next':
                if (s.phase !== 'result' || a.from !== ctx.arbId) return false;
                this.nuovaManche(s); return true;
            case 'fine':
                if (s.phase !== 'result' || a.from !== ctx.arbId) return false;
                s.phase = 'end'; return true;
        }
        return false;
    },
    render(s, ctx) {
        const io = ctx.me, sonoInf = s.inf === io, inGioco = s.order.includes(io);
        const sottoCivile = s.word2 ? 'Uno di voi ha una parola simile, ma diversa…' : 'Uno di voi non la conosce…';
        const carta = () => {
            if (sonoInf && s.modo === 'simile') return `<div class="inf-card inf-bad"><div class="ic-ico">${ICO.infiltrato}</div><div class="wl">Sei l'infiltrato! La tua parola è</div><div class="w">${esc(s.word2.toUpperCase())}</div><div class="wl" style="margin-top:6px">Categoria: ${esc(s.categoria)}</div><div class="inf-sub">Gli altri hanno una parola simile: depistali!</div></div>`;
            if (sonoInf && s.modo === 'segreto') return `<div class="inf-card"><div class="wl">La parola segreta è</div><div class="w">${esc(s.word2.toUpperCase())}</div><div class="wl" style="margin-top:6px">Categoria: ${esc(s.categoria)}</div><div class="inf-sub">${sottoCivile}</div></div>`;
            if (sonoInf) return `<div class="inf-card inf-bad"><div class="ic-ico">${ICO.infiltrato}</div><div class="wl">Sei l'infiltrato!</div><div class="w">???</div><div class="wl" style="margin-top:6px">Categoria: ${esc(s.categoria)}</div><div class="inf-sub">Ascolta gli indizi e mimetizzati</div></div>`;
            return `<div class="inf-card"><div class="wl">La parola segreta è</div><div class="w">${esc(s.word.toUpperCase())}</div><div class="wl" style="margin-top:6px">Categoria: ${esc(s.categoria)}</div><div class="inf-sub">${sottoCivile}</div></div>`;
        };
        const sapendo = sonoInf && s.modo !== 'segreto';
        const tieni = `onpointerdown="this.classList.add('show')" onpointerup="this.classList.remove('show')" onpointerleave="this.classList.remove('show')" onpointercancel="this.classList.remove('show')" oncontextmenu="return false"`;
        const coperta = `<div class="inf-hold" ${tieni}><div class="inf-card inf-cover"><div class="ic-ico">${ICO.eye2}</div><div class="w" style="font-size:20px">Tieni premuto per vedere</div><div class="inf-sub">Copri lo schermo agli altri!</div></div><div class="inf-real">${carta()}</div></div>`;
        const listaIndizi = () => s.clues.length ? `<div class="box"><div class="lbl">Indizi</div><div class="inf-clues">${s.clues.map(c => `<div class="inf-clue"><b>${esc(c.text)}</b><span>${esc(gNome(s, c.id))}</span></div>`).join('')}</div></div>` : '';
        if (!inGioco && s.phase !== 'result') return `<div class="box center"><div class="hint">Manche in corso: entrerai nella prossima.</div></div>` + listaIndizi();
        if (s.phase === 'roles') {
            const pronti = this.attivi(s).filter(id => s.ready[id]).length;
            return coperta +
                (s.ready[io] ? `<div class="box center"><div class="hint">Pronto ✓ Aspettiamo gli altri: <b>${pronti}/${this.attivi(s).length}</b></div></div>`
                             : `<button class="big-btn" onclick="gAction('ready')">Ho visto, sono pronto</button><div class="hint center" style="margin-top:8px">Pronti: ${pronti}/${this.attivi(s).length}</div>`);
        }
        if (s.phase === 'clues') {
            const chi = this.turnoDi(s), giro = Math.floor(s.turnIdx / s.order.length) + 1;
            const mini = `<div class="inf-hold inf-mini" ${tieni}><div class="inf-cover-mini">👁 Tieni premuto per rivedere ${sapendo ? 'il tuo ruolo' : 'la parola'}</div><div class="inf-real">${carta()}</div></div>`;
            const ordine = `<div class="inf-order">${s.order.map((id, i) => `<span class="${id === chi ? 'on' : ''}${G.present[id] ? '' : ' off'}">${esc(gNome(s, id))}</span>`).join('<i>›</i>')}</div>`;
            const top = `<div class="hint center" style="margin-bottom:8px">Giro ${giro}/${s.giri}</div>` + ordine;
            if (chi === io) return top + `<div class="box"><div class="lbl">Tocca a te! Scrivi una parola</div>
                <input class="inp upper" autocapitalize="characters" id="infClue" data-keep="infclue${s.turnIdx}" maxlength="30" placeholder="Una sola parola" autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown="if(event.key==='Enter')gAction('clue',{text:gInputVal('infClue')})">
                <button class="big-btn" style="margin-top:10px" onclick="gAction('clue',{text:gInputVal('infClue')})">Invia</button></div>` + mini + listaIndizi();
            return top + `<div class="box center"><div class="hint">Sta scrivendo</div><div class="who" style="font-size:26px">${esc(gNome(s, chi))}</div>
                ${ctx.isArb && !G.present[chi] ? `<button class="ghost-btn" onclick="gAction('skip')">Salta (non è collegato)</button>` : ''}</div>` + listaIndizi() + mini;
        }
        if (s.phase === 'vote') {
            const votanti = this.attivi(s), fatti = votanti.filter(id => s.votes[id]).length;
            return `<div class="box center"><div class="emoji-big">🗳️</div><div class="who" style="font-size:24px">Chi è l'infiltrato?</div><div class="hint">Hanno votato: <b>${fatti}/${votanti.length}</b></div></div>
                <div class="inf-vote">${s.order.filter(id => id !== io).map(id => `<button class="${s.votes[io] === id ? 'on' : ''}" onclick="gAction('vote',{target:'${id}'})">${esc(gNome(s, id))}</button>`).join('')}</div>
                ${s.votes[io] ? `<div class="hint center" style="margin-top:8px">Puoi cambiare voto finché non hanno votato tutti</div>` : ''}
                ${ctx.isArb && fatti && fatti < votanti.length ? `<button class="ghost-btn" onclick="gAction('forcevote')">Conta i voti senza aspettare</button>` : ''}` + listaIndizi();
        }
        if (s.phase === 'last') {
            if (sonoInf) return `<div class="result-banner" style="background:var(--g1)"><div class="rt">${s.modo === 'segreto' ? 'Eri tu l\'infiltrato! 😱' : 'Ti hanno scoperto! 😱'}</div><div class="rw">${s.word2 ? `La tua parola era <b>${esc(s.word2.toUpperCase())}</b>, quella degli altri è diversa. ` : ''}Ultima possibilità: indovina la parola degli altri (categoria ${esc(s.categoria)})</div></div>
                <div class="box"><input class="inp upper" autocapitalize="characters" id="infGuess" data-keep="infguess" maxlength="40" placeholder="La parola segreta è…" autocomplete="off" onkeydown="if(event.key==='Enter')gAction('lastguess',{text:gInputVal('infGuess')})">
                <button class="big-btn" style="margin-top:10px" onclick="gAction('lastguess',{text:gInputVal('infGuess')})">Prova!</button></div>` + listaIndizi();
            return `<div class="result-banner" style="background:var(--ok)"><div class="rt">Scoperto! È ${esc(gNome(s, s.inf))} 🎯</div><div class="rw">Ora ha un'ultima possibilità di indovinare la parola…</div></div>` + listaIndizi();
        }
        if (s.phase === 'result') {
            const infName = esc(gNome(s, s.inf));
            const testi = {
                civili: ['🎉 Vincono i civili!', `${infName} era l'infiltrato${s.guess ? ` e ha provato con “${esc(s.guess)}”` : ''}`, 'var(--ok)'],
                indovina: ["🕵️ Vince l'infiltrato!", `${infName} è stato scoperto ma ha indovinato la parola`, 'var(--g1)'],
                sbagliato: ["🕵️ Vince l'infiltrato!", `Avete accusato ${esc(gNome(s, s.accused))}, ma l'infiltrato era ${infName}`, 'var(--g1)'],
                pari: ["🕵️ Vince l'infiltrato!", `Voti in parità: ${infName} l'ha fatta franca`, 'var(--g1)']
            }[s.outcome] || ['', '', '#999'];
            const voti = Object.entries(s.votes).map(([da, a]) => `<div><span>🗳️</span><b>${esc(gNome(s, da))}</b><span style="color:${a === s.inf ? 'var(--ok)' : '#999'}">→ ${esc(gNome(s, a))}</span></div>`).join('');
            const punti = Object.entries(s.last || {}).filter(([, p]) => p).map(([id, p]) => `<div><span>⭐</span><b>${esc(gNome(s, id))}</b><span style="color:var(--ok);font-weight:900">+${p}</span></div>`).join('');
            return `<div class="result-banner" style="background:${testi[2]}"><div class="rt">${testi[0]}</div><div class="rw">${testi[1]}</div></div>
                <div class="inf-card" style="padding:18px"><div class="wl">La parola dei civili era</div><div class="w" style="font-size:30px">${esc(s.word.toUpperCase())}</div>${s.word2 ? `<div class="wl" style="margin-top:10px">quella dell'infiltrato</div><div class="w" style="font-size:22px">${esc(s.word2.toUpperCase())}</div>` : ''}</div>
                ${s.outcome === 'civili' && s.guess && ctx.isArb ? `<div class="center"><button class="link-btn" onclick="gAction('judge')">La risposta di ${infName} era giusta? Dagliela buona</button></div>` : ''}
                <div class="box"><div class="lbl">Voti</div><div class="history">${voti || '<div>Nessun voto</div>'}</div></div>
                ${punti ? `<div class="box"><div class="lbl">Punti della manche</div><div class="history">${punti}</div></div>` : ''}` + listaIndizi() +
                (ctx.isArb ? `<button class="big-btn" onclick="gAction('next')">${s.round >= s.rounds ? 'Classifica finale 🏁' : 'Prossima manche →'}</button>
                    ${s.round < s.rounds ? `<button class="ghost-btn" onclick="gAction('fine')">Termina la partita</button>` : ''}` : `<div class="hint center">In attesa di ${esc(gNome(s, ctx.arbId))}…</div>`);
        }
        return '';
    }
});


// ═════════════════════════════════════════════════════════════════════════════
// IL GREGGE — pensa come la maggioranza, non restare la pecora nera
// ═════════════════════════════════════════════════════════════════════════════
const GREGGE_DOMANDE = [
    'Un frutto rosso', 'Il giorno più bello della settimana', 'Un animale da fattoria', 'Un colore che sta bene a tutti', 'Una città italiana da visitare almeno una volta',
    'Un gusto di gelato', 'Un supereroe', 'Una cosa che si porta in spiaggia', 'Il pasto più importante della giornata', 'Uno sport che si guarda in TV',
    'Un piatto tipico di Natale', 'Un animale che fa paura', 'Una parola che inizia con Z', 'Un numero da 1 a 10', 'Una stagione',
    'Un regalo perfetto per la mamma', 'Una cosa che si trova in cucina', 'Un mezzo di trasporto', 'Un ingrediente della pizza', 'Una bevanda calda',
    'Un personaggio delle fiabe', 'Un fiore', 'Una cosa che si fa la domenica', 'Un cartone animato', 'Uno strumento musicale',
    'Una nazione dove andare in vacanza', 'Un dolce italiano', 'Una cosa che non può mancare in valigia', 'Un mestiere pericoloso', 'Un insetto',
    'Un formaggio', 'Una cosa che si trova in bagno', 'Un pianeta', 'Un oggetto che si perde sempre', 'Una cosa verde',
    'Un tipo di pasta', 'Il miglior condimento per le patatine', 'Un animale domestico', 'Una cosa che si fa prima di dormire', 'Un gioco da tavolo',
    'Un frutto esotico', 'Una cosa che si compra in farmacia', 'Un capo di abbigliamento invernale', 'Il mese più bello', 'Una cosa fredda',
    'Un personaggio storico', 'Una cosa che fa ridere', 'Un social network', 'Un animale marino', 'Una verdura che i bambini odiano',
    'Un mobile della casa', 'Una cosa che si fa in vacanza', 'Un ortaggio arancione', 'Un luogo romantico', 'Una cosa che fa rumore',
    'Una festa dell\'anno', 'Un cibo da fast food', 'Un colore della bandiera italiana', 'Una cosa che si trova in un ufficio', 'Un uccello',
    'Un nome maschile comune', 'Un nome femminile comune', 'Una lingua straniera', 'Una cosa che si fa al mare', 'Un attrezzo da giardino',
    'Il miglior gusto di pizza', 'Una cosa che si trova nel portafoglio', 'Una parola che fa rima con "cuore"', 'Un dinosauro', 'Una cosa che si mette sul pane',
    'Un liquore', 'Una cosa tonda', 'Una montagna famosa', 'Una cosa che si fa in palestra', 'Un mare italiano',
    'Un tipo di scarpa', 'Un elettrodomestico', 'Un\'emozione', 'Un dolce di compleanno', 'Una cosa che si trova in cielo',
    'Un frutto con il nocciolo', 'Una cosa che si regala a San Valentino', 'Un animale lento', 'Un animale veloce', 'Una parola difficile da pronunciare',
    'Un videogioco famoso', 'Una cosa che si trova in classe', 'Un tipo di pane', 'Un condimento per l\'insalata', 'Un genere musicale',
    'Una cosa che si fa con gli amici', 'Una cosa che si fa la mattina appena svegli', 'Un oggetto che ha le ruote', 'Una cosa che si trova in montagna', 'Un fiume italiano',
    'Un frutto giallo', 'Un piatto a base di riso', 'Un animale con le strisce', 'Una cosa morbida', 'Un mestiere che si fa di notte',
    'Una cosa che si fa quando piove', 'Un accessorio', 'Un cibo piccante', 'Una cosa che si trova in un frigorifero vuoto', 'Una canzone che tutti conoscono',
    'Un luogo dove si aspetta tanto', 'Una cosa che si compra al supermercato ogni settimana', 'Un personaggio di un film d\'animazione', 'Un animale notturno', 'Una cosa che si fa con le mani'
];
const GRE = { sel: -1 };
function sheepSvg(fill, size) {
    return `<svg viewBox="0 0 24 24" width="${size || 22}" height="${size || 22}" style="vertical-align:-5px"><path d="M6.6 17.2a3 3 0 0 1-1.7-5.4 3 3 0 0 1 3.3-4.3 3.2 3.2 0 0 1 5.6-.4 3 3 0 0 1 4 3.2 2.9 2.9 0 0 1-1 5.3 3 3 0 0 1-3.6 1.6 3 3 0 0 1-3.6.1 3 3 0 0 1-3 .1z" fill="${fill}" stroke="${fill === '#fff' ? '#94a3b8' : fill}" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="19.2" cy="11.5" rx="2.6" ry="2.1" fill="${fill === '#fff' ? '#475569' : '#0f172a'}"/><circle cx="19.9" cy="11" r=".55" fill="#fff"/><path d="M8.5 17.6v2.6M14 17.6v2.6" stroke="${fill === '#fff' ? '#475569' : '#0f172a'}" stroke-width="1.6" stroke-linecap="round"/></svg>`;
}

registraGioco({
    id: 'gregge', titolo: 'Il Gregge', emoji: '🐑', icona: 'gregge', colori: ['#22c55e', '#65a30d'], min: 3,
    sottotitolo: 'Pensa come la maggioranza… e non restare la pecora nera!',
    regole: `<ul class="rules">
        <li>Esce una <b>domanda</b> (es. "Un frutto rosso") e ognuno scrive la sua risposta dal proprio telefono.</li>
        <li>Lo scopo è rispondere <b>come la maggioranza</b>: chi sta nel gruppo più numeroso prende <b>1 punto</b>. Se due gruppi sono pari, nessuno prende punti.</li>
        <li>Se <b>una sola persona</b> resta da sola con la sua risposta, riceve la <b>pecora nera</b> ${sheepSvg('#1e293b', 18)} e la tiene finché non tocca a un altro.</li>
        <li>Le risposte uguali vengono raggruppate in automatico; i sinonimi si possono <b>unire</b> a mano.</li>
        <li>Vince chi arriva per primo ai punti stabiliti… ma <b>non con la pecora nera</b>!</li>
    </ul>`,
    cfgDefault: { target: 8 },
    cfgHtml: c => gStepperHtml('Punti per vincere', 'target', 3, 15, c.target),
    init: c => ({ cfg: c, target: c.target || 8, round: 0, q: '', answers: {}, groups: [], sheep: '', usedQ: [], esito: null, vincitori: [] }),
    riassunto: s => `Vince chi arriva a <b>${s.target}</b> punti senza la pecora nera`,
    progresso: s => `Domanda ${s.round} · obiettivo ${s.target}`,
    start(s) { s.round = 0; s.usedQ = []; s.sheep = ''; this.domanda(s); },
    domanda(s) {
        let libere = GREGGE_DOMANDE.map((_, i) => i).filter(i => !s.usedQ.includes(i));
        if (!libere.length) { s.usedQ = []; libere = GREGGE_DOMANDE.map((_, i) => i); }
        const i = gPick(libere); s.usedQ.push(i);
        s.q = GREGGE_DOMANDE[i]; s.round++;
        s.answers = {}; s.groups = []; s.esito = null; s.phase = 'answer';
        GRE.sel = -1;
    },
    rispondenti(s) { return s.players.filter(p => G.present[p.id] || s.answers[p.id] != null); },
    raggruppa(s) {
        const m = {};
        Object.entries(s.answers).forEach(([id, t]) => {
            const k = t ? radice(t) : '∅' + id;
            (m[k] = m[k] || []).push(id);
        });
        s.groups = Object.values(m).sort((a, b) => b.length - a.length);
        s.phase = 'group'; GRE.sel = -1;
    },
    forse(s) {
        if (s.phase !== 'answer') return false;
        const r = this.rispondenti(s);
        if (r.length && r.every(p => s.answers[p.id] != null)) { this.raggruppa(s); return true; }
        return false;
    },
    presenze(s) { return this.forse(s); },
    conferma(s) {
        const vuoti = id => !s.answers[id];
        const validi = s.groups.filter(g => !g.every(vuoti));
        const sizes = validi.map(g => g.length);
        const max = Math.max(0, ...sizes);
        const grandi = validi.filter(g => g.length === max);
        const vincenti = (grandi.length === 1 && max > 1) ? grandi[0] : [];
        vincenti.forEach(id => s.scores[id] = (s.scores[id] || 0) + 1);
        // pecora nera: una sola persona isolata (risposta unica o vuota)
        const soli = s.groups.filter(g => g.length === 1).map(g => g[0]);
        let nuova = '';
        if (soli.length === 1 && s.groups.length > 1) nuova = soli[0];
        const prima = s.sheep;
        if (nuova) s.sheep = nuova;
        s.esito = { vincenti, max, pari: grandi.length > 1 && max > 1, nuova, prima };
        // vittoria: chi ha raggiunto l'obiettivo senza pecora nera
        const ok = s.players.filter(p => (s.scores[p.id] || 0) >= s.target && p.id !== s.sheep);
        if (ok.length) {
            const top = Math.max(...ok.map(p => s.scores[p.id]));
            s.vincitori = ok.filter(p => s.scores[p.id] === top).map(p => p.id);
        }
        s.phase = 'result';
    },
    azione(s, a, ctx) {
        switch (a.type) {
            case 'answer': {
                if (s.phase !== 'answer') return false;
                const v = String(a.text || '').trim().replace(/\s+/g, ' ').slice(0, 40);
                if (!v) { ctx.rifiuta(a.from, 'Scrivi una risposta'); return false; }
                s.answers[a.from] = v.toLocaleUpperCase('it-IT'); this.forse(s); return true;
            }
            case 'unanswer':
                if (s.phase !== 'answer') return false;
                delete s.answers[a.from]; return true;
            case 'close':
                if (s.phase !== 'answer' || a.from !== ctx.arbId || !Object.keys(s.answers).length) return false;
                this.rispondenti(s).forEach(p => { if (s.answers[p.id] == null) s.answers[p.id] = ''; });
                this.raggruppa(s); return true;
            case 'merge': {
                if (s.phase !== 'group') return false;
                const ga = s.groups[a.a], gb = s.groups[a.b];
                if (!ga || !gb || a.a === a.b) return false;
                s.groups[a.b] = gb.concat(ga); s.groups.splice(a.a, 1);
                s.groups.sort((x, y) => y.length - x.length); return true;
            }
            case 'split': {
                if (s.phase !== 'group') return false;
                const g = s.groups.find(x => x.includes(a.pid));
                if (!g || g.length < 2) return false;
                g.splice(g.indexOf(a.pid), 1); s.groups.push([a.pid]);
                s.groups.sort((x, y) => y.length - x.length); return true;
            }
            case 'regroup':
                if (s.phase !== 'group') return false;
                this.raggruppa(s); return true;
            case 'confirm':
                if (s.phase !== 'group' || a.from !== ctx.arbId) return false;
                this.conferma(s); return true;
            case 'next':
                if (s.phase !== 'result' || a.from !== ctx.arbId) return false;
                if (s.vincitori && s.vincitori.length) { s.phase = 'end'; return true; }
                this.domanda(s); return true;
        }
        return false;
    },
    onState(prev, s) { if (!prev || prev.phase !== s.phase || prev.round !== s.round) GRE.sel = -1; },
    tabellone(s) {
        const cl = gClassifica(s);
        return `<div class="box"><div class="lbl">Classifica · obiettivo ${s.target}</div><div class="gre-board">${cl.map(x => {
            const pct = Math.min(100, x.t / s.target * 100);
            return `<div class="gre-row"><span class="gn">${esc(x.n)} ${x.id === s.sheep ? sheepSvg('#1e293b', 18) : ''}</span><span class="gbar"><i style="width:${pct}%"></i></span><b>${x.t}</b></div>`;
        }).join('')}</div></div>`;
    },
    render(s, ctx) {
        const io = ctx.me;
        const domanda = `<div class="gre-q"><div class="wl">Domanda ${s.round}</div><div class="w">${esc(s.q)}</div></div>`;
        if (s.phase === 'answer') {
            const r = this.rispondenti(s), fatti = r.filter(p => s.answers[p.id] != null).length;
            const mia = s.answers[io];
            return domanda + (mia != null
                ? `<div class="box center"><div class="hint">La tua risposta</div><div class="who" style="font-size:26px">${esc(mia)}</div><div class="hint">In attesa degli altri: <b>${fatti}/${r.length}</b></div><button class="link-btn" onclick="gAction('unanswer')">✏️ Cambia risposta</button></div>`
                : `<div class="box"><div class="lbl">Cosa risponderà la maggioranza?</div>
                    <input class="inp upper" autocapitalize="characters" id="greAns" data-keep="greans${s.round}" maxlength="40" placeholder="La tua risposta" autocomplete="off" onkeydown="if(event.key==='Enter')gAction('answer',{text:gInputVal('greAns')})">
                    <button class="big-btn" style="margin-top:10px" onclick="gAction('answer',{text:gInputVal('greAns')})">Invia</button>
                    <div class="hint center" style="margin-top:8px">Hanno risposto: ${fatti}/${r.length}</div></div>`) +
                (ctx.isArb && fatti && fatti < r.length ? `<button class="ghost-btn" onclick="gAction('close')">Chiudi le risposte senza aspettare</button>` : '') +
                this.tabellone(s);
        }
        if (s.phase === 'group') {
            const card = (g, i) => {
                const testo = s.answers[g[0]] || '— nessuna risposta —';
                return `<div class="gre-group${GRE.sel === i ? ' sel' : ''}" onclick="greTocca(${i})">
                    <div class="gg-head"><b>${esc(testo)}</b><span class="gg-n">${g.length}</span></div>
                    <div class="gg-who">${g.map(id => `<span>${esc(gNome(s, id))}${s.answers[id] && norm(s.answers[id]) !== norm(testo) ? ` <i>(${esc(s.answers[id])})</i>` : ''}${g.length > 1 ? ` <button onclick="event.stopPropagation();gAction('split',{pid:'${id}'})" title="Separa">✂</button>` : ''}</span>`).join('')}</div></div>`;
            };
            return domanda + `<div class="hint center" style="margin-bottom:10px">${GRE.sel >= 0 ? '👉 Ora tocca il gruppo con cui unirlo (o di nuovo lo stesso per annullare)' : 'Risposte con lo stesso significato? Tocca un gruppo e poi un altro per <b>unirli</b>. ✂ per separare.'}</div>
                <div class="gre-groups">${s.groups.map(card).join('')}</div>
                <div class="center"><button class="link-btn" onclick="gAction('regroup')">↺ Ripristina i gruppi automatici</button></div>` +
                (ctx.isArb ? `<button class="big-btn" onclick="gAction('confirm')">✓ Conferma e assegna i punti</button>` : `<div class="hint center">${esc(gNome(s, ctx.arbId))} confermerà i gruppi</div>`);
        }
        if (s.phase === 'result') {
            const e = s.esito || {};
            const testo = e.vincenti && e.vincenti.length
                ? `<div class="rt">${sheepSvg('#fff', 24)} Il gregge ha scelto “${esc(s.answers[e.vincenti[0]] || '')}”</div><div class="rw">+1 a ${e.vincenti.map(id => esc(gNome(s, id))).join(', ')}</div>`
                : `<div class="rt">${e.pari ? '⚖️ Gregge diviso a metà!' : '🌀 Nessuna maggioranza'}</div><div class="rw">Nessuno prende punti</div>`;
            const pecora = e.nuova
                ? `<div class="box center gre-black">${sheepSvg('#1e293b', 54)}<div class="who" style="font-size:20px">${esc(gNome(s, e.nuova))} è la pecora nera!</div><div class="hint">${e.prima && e.prima !== e.nuova ? `${esc(gNome(s, e.prima))} se n'è liberato` : e.prima === e.nuova ? 'e se la tiene ancora' : 'Non potrà vincere finché non la passa a qualcun altro'}</div></div>`
                : (s.sheep ? `<div class="hint center" style="margin-bottom:12px">${sheepSvg('#1e293b', 18)} La pecora nera resta a <b>${esc(gNome(s, s.sheep))}</b></div>` : '');
            const vinto = s.vincitori && s.vincitori.length;
            return `<div class="result-banner" style="background:linear-gradient(var(--g1), var(--g1))">${testo}</div>` + pecora + this.tabellone(s) +
                (ctx.isArb ? `<button class="big-btn" onclick="gAction('next')">${vinto ? '🏆 Vedi il vincitore' : 'Prossima domanda →'}</button>` : `<div class="hint center">In attesa di ${esc(gNome(s, ctx.arbId))}…</div>`);
        }
        return '';
    }
});
function greTocca(i) {
    if (GRE.sel < 0) { GRE.sel = i; gRender(); return; }
    if (GRE.sel === i) { GRE.sel = -1; gRender(); return; }
    const a = GRE.sel; GRE.sel = -1;
    gAction('merge', { a, b: i });
}


// ═════════════════════════════════════════════════════════════════════════════
// ALL'UNISONO — tutta la squadra deve dare la stessa risposta, nello stesso momento
// ═════════════════════════════════════════════════════════════════════════════
const UNI_DOMANDE = [
    // Nomina…
    'Nomina un frutto rosso', 'Nomina un animale domestico', 'Nomina una città italiana', 'Nomina un colore caldo', 'Nomina un gusto di gelato',
    'Nomina un supereroe', 'Nomina uno sport con la palla', 'Nomina un mezzo di trasporto', 'Nomina un dolce di Natale', 'Nomina un animale della savana',
    'Nomina un formaggio', 'Nomina un pianeta', 'Nomina uno strumento musicale', 'Nomina un tipo di pasta', 'Nomina un fiore',
    'Nomina una stagione', 'Nomina un giorno della settimana', 'Nomina un insetto', 'Nomina un elettrodomestico', 'Nomina una bevanda calda',
    'Nomina un personaggio delle fiabe', 'Nomina un ingrediente della pizza', 'Nomina un capo d\'abbigliamento', 'Nomina una nazione europea', 'Nomina un mare',
    'Nomina un uccello', 'Nomina un cartone animato', 'Nomina un mobile', 'Nomina una verdura verde', 'Nomina un animale marino',
    'Nomina un cibo da colazione', 'Nomina una cosa che si mette in valigia', 'Nomina un gioco da tavolo', 'Nomina un mestiere', 'Nomina una parte del viso',
    'Nomina un social network', 'Nomina un dinosauro', 'Nomina una festa', 'Nomina un attrezzo da cucina', 'Nomina una montagna',
    'Nomina un frutto giallo', 'Nomina un animale lento', 'Nomina un condimento', 'Nomina un genere musicale', 'Nomina una cosa che vola',
    'Nomina un cocktail', 'Nomina una cosa rotonda', 'Nomina un accessorio', 'Nomina un oggetto della scrivania', 'Nomina una cosa che si trova in spiaggia',
    'Nomina un numero da 1 a 10', 'Nomina una lettera dell\'alfabeto', 'Nomina un mese dell\'anno', 'Nomina un segno zodiacale', 'Nomina un pesce che si mangia',
    'Nomina un piatto della cucina giapponese', 'Nomina una marca di auto', 'Nomina un videogioco', 'Nomina un personaggio dei fumetti', 'Nomina un animale con le corna',
    // Se dico… voi dite…
    'Se dico "sale", voi dite…', 'Se dico "Natale", voi dite…', 'Se dico "mare", voi dite…', 'Se dico "notte", voi dite…', 'Se dico "Italia", voi dite…',
    'Se dico "scuola", voi dite…', 'Se dico "inverno", voi dite…', 'Se dico "caffè", voi dite…', 'Se dico "amore", voi dite…', 'Se dico "cane", voi dite…',
    'Se dico "pioggia", voi dite…', 'Se dico "festa", voi dite…', 'Se dico "rosso", voi dite…', 'Se dico "Parigi", voi dite…', 'Se dico "compleanno", voi dite…',
    'Se dico "spaghetti", voi dite…', 'Se dico "luna", voi dite…', 'Se dico "ospedale", voi dite…', 'Se dico "calcio", voi dite…', 'Se dico "vacanza", voi dite…',
    'Se dico "gatto", voi dite…', 'Se dico "fuoco", voi dite…', 'Se dico "montagna", voi dite…', 'Se dico "musica", voi dite…', 'Se dico "pane", voi dite…',
    'Se dico "estate", voi dite…', 'Se dico "cioccolato", voi dite…', 'Se dico "Halloween", voi dite…', 'Se dico "treno", voi dite…', 'Se dico "lunedì", voi dite…',
    // Completa…
    'Completa: "Acqua e…"', 'Completa: "Sale e…"', 'Completa: "Pane e…"', 'Completa: "Cane e…"', 'Completa: "Bianco e…"',
    'Completa: "Romeo e…"', 'Completa: "Sole e…"', 'Completa: "Pasta e…"', 'Completa: "Carta, forbice e…"', 'Completa: "Olio, sale e…"',
    'Completa: "Tom e…"', 'Completa: "Notte e…"', 'Completa: "Caffè e…"', 'Completa: "Rock and…"', 'Completa: "Gianni e…"',
    'Completa: "Fragole e…"', 'Completa: "Prosciutto e…"', 'Completa: "Su e…"', 'Completa: "Cappuccino e…"', 'Completa: "Pizza e…"',
    // Il più… / La cosa che…
    'L\'animale più fedele', 'La cosa più bella del weekend', 'Il regalo che tutti vorrebbero', 'Il superpotere più utile', 'La cosa che si dimentica sempre a casa',
    'Il posto migliore per un primo appuntamento', 'Il cibo più buono del mondo', 'La cosa più fastidiosa al mattino', 'Il colore del cielo al tramonto', 'Il frutto dell\'estate',
    'La prima cosa che fai appena sveglio', 'La cosa che non può mancare a una festa', 'Il dolce della domenica', 'L\'animale più elegante', 'Il lavoro più bello del mondo',
    'La città più romantica', 'La materia scolastica più odiata', 'Il miglior condimento per le patatine', 'Il rumore più fastidioso', 'L\'oggetto più utile in casa',
    'La cosa che si mangia al cinema', 'Il primo cartone animato che ti viene in mente', 'L\'emoji più usata', 'La stanza più importante della casa', 'Il simbolo dell\'Italia'
];
const UNI_PUNTI = [1, 3, 6, 10, 15, 21];
const UNI_SQUADRE = [['Corallo', '#f43f5e'], ['Menta', '#10b981'], ['Lavanda', '#8b5cf6']];
const UNI = { revId: -1, t: 0 };
const uniNomeSq = (s, i) => ((s.nomiSq || [])[i] || UNI_SQUADRE[i][0]);

registraGioco({
    id: 'unisono', titolo: 'Allunisono', emoji: '🎶', icona: 'unisono', colori: ['#f59e0b', '#ec4899'], min: 2,
    sottotitolo: 'Tutta la squadra deve dare la stessa risposta, nello stesso momento. Rischiate o incassate?',
    regole: `<ul class="rules">
        <li>Ci si divide in <b>squadre</b> (o si gioca tutti insieme in una sola). Tocca a una squadra alla volta.</li>
        <li>Esce una carta (es. "Nomina un frutto rosso", "Se dico <i>mare</i>, voi dite…"). Ogni componente scrive la sua risposta sul proprio telefono, <b>senza mettersi d'accordo</b>.</li>
        <li>Quando tutti hanno risposto, le risposte compaiono <b>tutte insieme</b>: se sono uguali la serie continua!</li>
        <li>Ogni risposta in sintonia fa salire il premio: <b>1 → 3 → 6 → 10 → 15 → 21</b> punti.</li>
        <li>Dopo ogni successo la squadra sceglie: <b>incassare</b> i punti o <b>rischiare</b> con un'altra carta. Basta una risposta diversa per perdere tutto il premio della serie!</li>
        <li>Vince la prima squadra che raggiunge l'obiettivo. Con una sola squadra: fate il massimo dei punti nelle serie a disposizione.</li>
    </ul>`,
    cfgDefault: { squadre: 2, target: 30, serie: 6 },
    cfgHtml: c => `<div class="hint" style="margin:12px 0 8px">Squadre</div><div class="chips-wrap">${[1, 2, 3].map(n => `<button class="chip-cat${c.squadre === n ? ' on' : ''}" onclick="gCfgSet('squadre',${n})">${n === 1 ? 'Tutti insieme' : n + ' squadre'}</button>`).join('')}</div>` +
        (c.squadre === 1 ? gStepperHtml('Numero di serie', 'serie', 3, 15, c.serie) : gChipsHtml('Punti per vincere', 'target', [20, 30, 40, 50], c.target)),
    init: c => ({ cfg: c, nSq: c.squadre || 2, target: c.target || 30, maxSerie: c.serie || 6, teams: [], turnTeam: 0, serie: 0, streak: 0, pending: 0, card: '', answers: {}, usedQ: [], esito: '', revId: 0, storia: [] }),
    riassunto: s => s.nSq === 1 ? `Tutti in una squadra · <b>${s.maxSerie}</b> serie` : `<b>${s.nSq}</b> squadre${s.simul ? ' <b>tutte insieme</b>' : ' a turno'} · vince chi arriva a <b>${s.target}</b> punti`,
    progresso: s => s.nSq === 1 ? `Serie ${s.serie}/${s.maxSerie}` : `${s.simul ? 'Carta ' + s.serie + ' · ' : ''}Obiettivo ${s.target} punti`,
    // squadre decise a mano: chi non ha scelto va nella squadra più piccola
    squadreScelte(s) {
        const on = gOnline(s).map(p => p.id), sc = s.scelte || {};
        const teams = UNI_SQUADRE.slice(0, s.nSq).map(() => []);
        on.filter(id => sc[id] != null && sc[id] < s.nSq).forEach(id => teams[sc[id]].push(id));
        gShuffle(on.filter(id => !(sc[id] != null && sc[id] < s.nSq))).forEach(id => teams.slice().sort((a, b) => a.length - b.length)[0].push(id));
        return teams;
    },
    prontoPerIniziare(s) {
        if (s.nSq === 1 || s.modoSq !== 'scelte') return '';
        const t = this.squadreScelte(s), corta = t.findIndex(m => m.length < 2);
        return corta >= 0 ? `La squadra ${uniNomeSq(s, corta)} ha bisogno di almeno 2 giocatori` : '';
    },
    lobbyHtml(s, ctx, online) {
        const nome = p => esc(p.name) + masterTag(p.id, s) + (p.id === G.me ? ' <span style="color:#bbb">(tu)</span>' : '');
        const sqChip = ctx.isArb ? `<div class="chips-wrap" style="margin-bottom:10px">${[1, 2, 3].map(n => `<button class="chip-cat${s.nSq === n ? ' on' : ''}" onclick="gAction('uniSq',{n:${n}})">${n === 1 ? 'Tutti insieme' : n + ' squadre'}</button>`).join('')}</div>` : '';
        if (s.nSq === 1) return `<div class="box"><div class="lbl">Squadre</div>${sqChip}<div class="lbl" style="margin-top:6px">Giocatori (${online.length})</div><div class="clues">${online.map(p => `<div class="clue" style="cursor:default"><span class="cw" style="font-size:16px">${nome(p)}</span></div>`).join('')}</div></div>`;
        const scelte = s.modoSq === 'scelte';
        let h = `<div class="box"><div class="lbl">Squadre</div>${sqChip}
            <div class="seg-uni">${[['caso', 'A caso'], ['scelte', 'Le decidiamo noi']].map(([k, t]) => `<button class="${(s.modoSq || 'caso') === k ? 'on' : ''}" ${ctx.isArb ? `onclick="gAction('uniModo',{m:'${k}'})"` : 'disabled'}>${t}</button>`).join('')}</div>`;
        h += `<div class="lbl" style="margin-top:14px">Come si gioca</div><div class="seg-uni">${[[0, 'A turno'], [1, 'Tutte insieme']].map(([k, t]) => `<button class="${!!s.simul === !!k ? 'on' : ''}" ${ctx.isArb ? `onclick="gAction('uniSimul',{v:${k}})"` : 'disabled'}>${t}</button>`).join('')}</div>
            <div class="hint" style="margin:8px 0 14px">${s.simul ? 'Stessa carta per tutte le squadre nello stesso momento: ogni squadra affiatata prende punti, e più carte di fila azzecca più valgono.' : 'Una squadra alla volta: dopo ogni successo decide se incassare o rischiare.'}</div>
            <div class="lbl">Nomi delle squadre</div>
            <div class="uni-nomi">${UNI_SQUADRE.slice(0, s.nSq).map(([n, c], i) => ctx.isArb
                ? `<input class="inp" style="--tc:${c}" data-keep="uniNome${i}" maxlength="18" value="${esc(uniNomeSq(s, i))}" placeholder="${n}" onchange="gAction('uniNome',{i:${i},n:this.value})" onkeydown="if(event.key==='Enter')this.blur()">`
                : `<div class="uni-nome" style="--tc:${c}">${esc(uniNomeSq(s, i))}</div>`).join('')}</div>
            <div class="lbl" style="margin-top:14px">Chi sta con chi</div>`;
        if (!scelte) return h + `<div class="hint" style="margin-top:10px">L'app divide i ${online.length} giocatori in ${s.nSq} squadre al momento di iniziare.</div><div class="clues" style="margin-top:10px">${online.map(p => `<div class="clue" style="cursor:default"><span class="cw" style="font-size:16px">${nome(p)}</span></div>`).join('')}</div></div>`;
        const sc = s.scelte || {};
        h += `<div class="hint" style="margin:10px 0">${ctx.isArb ? 'Tocca il colore per mettere ognuno nella sua squadra.' : 'Scegli la tua squadra: chi avvia la partita può spostare tutti.'} Chi resta senza squadra va in quella più piccola.</div>`;
        h += `<div class="uni-sq-liste">${UNI_SQUADRE.slice(0, s.nSq).map(([n, c], i) => { const m = online.filter(p => sc[p.id] === i); return `<div class="uni-sq-col" style="--tc:${c}"><b>${esc(uniNomeSq(s, i))}</b> <span>${m.length}</span></div>`; }).join('')}</div>`;
        h += online.map(p => {
            const puo = ctx.isArb || p.id === G.me;
            return `<div class="uni-sq-riga"><span>${nome(p)}</span><div>${UNI_SQUADRE.slice(0, s.nSq).map(([n, c], i) => `<button class="uni-sq-b${sc[p.id] === i ? ' on' : ''}" style="--tc:${c}" ${puo ? `onclick="gAction('uniSquadra',{id:'${p.id}',t:${i}})"` : 'disabled'}>${esc(uniNomeSq(s, i))}</button>`).join('')}</div></div>`;
        }).join('');
        return h + '</div>';
    },
    start(s) {
        let n;
        if (s.modoSq === 'scelte' && s.nSq > 1) {
            const m = this.squadreScelte(s); n = m.length;
            s.teams = UNI_SQUADRE.slice(0, n).map(([name, col], i) => ({ name: uniNomeSq(s, i), col, members: m[i], score: 0 }));
        } else {
            const on = gShuffle(gOnline(s).map(p => p.id));
            n = Math.max(1, Math.min(s.nSq, Math.floor(on.length / 2)));
            s.teams = UNI_SQUADRE.slice(0, n).map(([name, col], i) => ({ name: uniNomeSq(s, i), col, members: [], score: 0 }));
            on.forEach((id, i) => s.teams[i % n].members.push(id));
        }
        s.turnTeam = Math.floor(Math.random() * n) - 1; s.serie = 0; s.usedQ = []; s.storia = [];
        if (s.simul && n > 1) { s.turnTeam = 0; s.teams.forEach(t => { t.streak = 0; t.gain = 0; t.ok = null; }); s.serie = 1; return this.carta(s); }
        s.simul = false;
        this.nuovaSerie(s);
    },
    team(s) { return s.teams[s.turnTeam]; },
    teamDi(s, id) { return s.teams.find(t => t.members.includes(id)); },
    carta(s) {
        let libere = UNI_DOMANDE.map((_, i) => i).filter(i => !s.usedQ.includes(i));
        if (!libere.length) { s.usedQ = []; libere = UNI_DOMANDE.map((_, i) => i); }
        const i = gPick(libere); s.usedQ.push(i);
        s.card = UNI_DOMANDE[i]; s.answers = {}; s.esito = ''; s.phase = 'answer';
    },
    nuovaSerie(s) {
        if (s.nSq === 1 && s.serie >= s.maxSerie) return this.fine(s);
        s.turnTeam = (s.turnTeam + 1) % s.teams.length;
        s.serie++; s.streak = 0; s.pending = 0;
        this.carta(s);
    },
    fine(s) {
        const best = Math.max(...s.teams.map(t => t.score));
        s.vincenti = s.teams.map((t, i) => t.score === best ? i : -1).filter(i => i >= 0);
        s.phase = 'final';
    },
    sync(s) { s.teams.forEach(t => t.members.forEach(id => s.scores[id] = t.score)); },
    rispondenti(s) { return this.team(s).members.filter(id => G.present[id] || s.answers[id] != null); },
    rispDi(s, t) { return t.members.filter(id => G.present[id] || s.answers[id] != null); },
    // modalità "tutte insieme": ogni squadra confronta le proprie risposte sulla stessa carta
    simRivela(s) {
        s.revId++; s.phase = 'reveal';
        s.teams.forEach(t => {
            const vals = t.members.map(id => s.answers[id]).filter(Boolean);
            t.ok = vals.length >= 2 && vals.every(v => radice(v) === radice(vals[0]));
            t.gain = 0;
            if (t.ok) this.simPunti(t); else t.streak = 0;
        });
        this.sync(s);
    },
    simPunti(t) { t.streak = (t.streak || 0) + 1; t.gain = UNI_PUNTI[Math.min(t.streak, UNI_PUNTI.length) - 1]; t.score += t.gain; t.ok = true; },
    simAzione(s, a, ctx) {
        const t = this.teamDi(s, a.from);
        switch (a.type) {
            case 'answer': {
                if (s.phase !== 'answer' || !t) return false;
                const v = String(a.text || '').trim().replace(/\s+/g, ' ').slice(0, 40);
                if (!v) { ctx.rifiuta(a.from, 'Scrivi una risposta'); return false; }
                s.answers[a.from] = v.toLocaleUpperCase('it-IT'); this.forse(s); return true;
            }
            case 'unanswer':
                if (s.phase !== 'answer' || !t) return false;
                delete s.answers[a.from]; return true;
            case 'reveal':
                if (s.phase !== 'answer' || a.from !== ctx.arbId || !Object.keys(s.answers).length) return false;
                this.simRivela(s); return true;
            case 'accept': {
                const q = s.teams[a.t];
                if (s.phase !== 'reveal' || !q || q.ok || !(q.members.includes(a.from) || a.from === ctx.arbId)) return false;
                this.simPunti(q); this.sync(s); return true;
            }
            case 'next':
                if (s.phase !== 'reveal' || !(t || a.from === ctx.arbId)) return false;
                if (s.teams.some(q => q.score >= s.target)) { this.fine(s); return true; }
                s.serie++; s.teams.forEach(q => { q.ok = null; q.gain = 0; }); this.carta(s); return true;
        }
        return false;
    },
    simRender(s, ctx) {
        const io = ctx.me, mt = this.teamDi(s, io);
        const carta = `<div class="uni-card"><div class="wl">Carta ${s.serie} · tutte le squadre insieme</div><div class="w">${esc(s.card)}</div></div>`;
        const stato = `<div class="uni-sim">${s.teams.map((t, i) => {
            const r = this.rispDi(s, t), f = r.filter(id => s.answers[id] != null).length;
            return `<div class="uni-sim-t${t === mt ? ' mia' : ''}" style="--tc:${t.col}"><b>${esc(t.name)}</b><span>${s.phase === 'answer' ? `${f}/${r.length} risposte` : t.ok ? `+${t.gain} · serie di ${t.streak}` : 'stonati'}</span>${t.streak > 0 && s.phase === 'answer' ? `<small>serie di ${t.streak}: la prossima vale ${UNI_PUNTI[Math.min(t.streak, UNI_PUNTI.length - 1)]}</small>` : ''}</div>`;
        }).join('')}</div>`;
        if (s.phase === 'answer') {
            let body;
            if (!mt) body = `<div class="box center"><div class="hint">Le squadre stanno scrivendo…</div></div>`;
            else if (s.answers[io] != null) body = `<div class="box center"><div class="hint">La tua risposta</div><div class="who" style="font-size:26px">${esc(s.answers[io])}</div><div class="hint">Aspettiamo tutti: le risposte escono insieme</div><button class="link-btn" onclick="gAction('unanswer')">✏️ Cambia risposta</button></div>`;
            else body = `<div class="box"><div class="lbl">Pensa come la squadra ${esc(mt.name)}!</div>
                <input class="inp upper" autocapitalize="characters" id="uniAns" data-keep="uni${s.revId}" maxlength="40" placeholder="La tua risposta" autocomplete="off" onkeydown="if(event.key==='Enter')gAction('answer',{text:gInputVal('uniAns')})">
                <button class="big-btn" style="margin-top:10px" onclick="gAction('answer',{text:gInputVal('uniAns')})">Invia</button>
                <div class="hint center" style="margin-top:8px">Niente suggerimenti, anche l'altra squadra ascolta! 🤫</div></div>`;
            const tot = s.teams.reduce((n, t) => n + this.rispDi(s, t).length, 0), fatti = Object.keys(s.answers).length;
            return carta + stato + body + (ctx.isArb && fatti && fatti < tot ? `<button class="ghost-btn" onclick="gAction('reveal')">Rivela senza aspettare</button>` : '') + this.tabellone(s);
        }
        if (s.phase === 'reveal') {
            if (UNI.revId !== s.revId) { UNI.revId = s.revId; UNI.t = Date.now(); }
            const el = Date.now() - UNI.t;
            if (el < 2400) {
                setTimeout(() => { if (current === 'gPlay') gRender(); }, 800 - (el % 800) + 10);
                return carta + `<div class="uni-count">${3 - Math.floor(el / 800)}</div><div class="hint center">Tutti insieme…</div>`;
            }
            const blocchi = s.teams.map((t, i) => `<div class="uni-sim-esito" style="--tc:${t.col}">
                <div class="uni-sim-h"><b>${esc(t.name)}</b><span class="${t.ok ? 'ok' : 'ko'}">${t.ok ? `All'unisono! +${t.gain}` : 'Stonati'}</span></div>
                <div class="uni-answers">${t.members.map(id => `<div class="${t.ok ? 'ok' : 'ko'}"><b>${esc(s.answers[id] || '—')}</b><span>${esc(gNome(s, id))}</span></div>`).join('')}</div>
                ${!t.ok && (t === mt || ctx.isArb) ? `<button class="uni-uguali" onclick="gAction('accept',{t:${i}})"><span class="uu-ico">🤝</span><span><b>Ma erano uguali!</b><small>Sinonimi, plurali, stessa cosa: punti alla squadra ${esc(t.name)}</small></span></button>` : ''}</div>`).join('');
            const vince = s.teams.some(q => q.score >= s.target);
            return carta + blocchi + this.tabellone(s) + (mt || ctx.isArb ? `<button class="big-btn" onclick="gAction('next')">${vince ? '🏆 Vittoria!' : 'Prossima carta →'}</button>` : '');
        }
        return '';
    },
    forse(s) {
        if (s.phase !== 'answer') return false;
        if (s.simul) {
            const tutti = s.teams.every(t => { const r = this.rispDi(s, t); return r.every(id => s.answers[id] != null); });
            if (tutti && Object.keys(s.answers).length) { this.simRivela(s); return true; }
            return false;
        }
        const r = this.rispondenti(s);
        if (r.length && r.every(id => s.answers[id] != null)) { this.rivela(s); return true; }
        return false;
    },
    rivela(s) {
        const vals = Object.values(s.answers).filter(Boolean);
        const uguali = vals.length >= 2 && vals.every(v => radice(v) === radice(vals[0]));
        s.revId++; s.phase = 'reveal';
        if (uguali) this.successo(s); else s.esito = 'ko';
    },
    successo(s) {
        s.streak++; s.pending = UNI_PUNTI[Math.min(s.streak, UNI_PUNTI.length) - 1]; s.esito = 'ok';
        if (s.streak >= UNI_PUNTI.length) this.incassa(s, true);
    },
    incassa(s, max) {
        const t = this.team(s);
        t.score += s.pending; this.sync(s);
        s.storia.push({ team: s.turnTeam, punti: s.pending, serie: s.streak });
        s.esito = max ? 'max' : 'bank';
        s.phase = 'reveal';
        s.banked = true;
    },
    presenze(s) {
        let ch = false;
        if (s.teams && s.teams.length) {
            s.players.forEach(p => {
                if (G.present[p.id] && !this.teamDi(s, p.id)) {
                    const t = s.teams.slice().sort((a, b) => a.members.length - b.members.length)[0];
                    t.members.push(p.id); s.scores[p.id] = t.score; ch = true;
                }
            });
        }
        return this.forse(s) || ch;
    },
    azione(s, a, ctx) {
        if (s.phase === 'lobby') {
            if (a.type === 'uniSq' && a.from === ctx.arbId && [1, 2, 3].includes(a.n)) { s.nSq = a.n; s.cfg = Object.assign({}, s.cfg, { squadre: a.n }); return true; }
            if (a.type === 'uniNome' && a.from === ctx.arbId && a.i >= 0 && a.i < 3) { s.nomiSq = (s.nomiSq || []).slice(); s.nomiSq[a.i] = String(a.n || '').trim().replace(/\s+/g, ' ').slice(0, 18); return true; }
            if (a.type === 'uniSimul' && a.from === ctx.arbId) { s.simul = !!a.v; return true; }
            if (a.type === 'uniModo' && a.from === ctx.arbId && ['caso', 'scelte'].includes(a.m)) { s.modoSq = a.m; return true; }
            if (a.type === 'uniSquadra' && (a.from === ctx.arbId || a.from === a.id) && a.t >= 0 && a.t < s.nSq) {
                s.scelte = Object.assign({}, s.scelte); if (s.scelte[a.id] === a.t) delete s.scelte[a.id]; else s.scelte[a.id] = a.t; return true;
            }
            return false;
        }
        if (s.simul && a.type !== 'again') return this.simAzione(s, a, ctx);
        const mioTeam = this.team(s) && this.team(s).members.includes(a.from);
        switch (a.type) {
            case 'answer': {
                if (s.phase !== 'answer' || !mioTeam) return false;
                const v = String(a.text || '').trim().replace(/\s+/g, ' ').slice(0, 40);
                if (!v) { ctx.rifiuta(a.from, 'Scrivi una risposta'); return false; }
                s.answers[a.from] = v.toLocaleUpperCase('it-IT'); this.forse(s); return true;
            }
            case 'unanswer':
                if (s.phase !== 'answer' || !mioTeam) return false;
                delete s.answers[a.from]; return true;
            case 'reveal':
                if (s.phase !== 'answer' || a.from !== ctx.arbId || Object.keys(s.answers).length < 2) return false;
                this.rivela(s); return true;
            case 'accept':
                // risposte diverse ma con lo stesso senso: la squadra le dà buone
                if (s.phase !== 'reveal' || s.esito !== 'ko' || !(mioTeam || a.from === ctx.arbId)) return false;
                this.successo(s); return true;
            case 'go':
                if (s.phase !== 'reveal' || s.esito !== 'ok' || !mioTeam) return false;
                this.carta(s); return true;
            case 'bank':
                if (s.phase !== 'reveal' || s.esito !== 'ok' || !mioTeam) return false;
                this.incassa(s); return true;
            case 'next': {
                if (s.phase !== 'reveal' || !['ko', 'bank', 'max'].includes(s.esito) || !(mioTeam || a.from === ctx.arbId)) return false;
                if (s.esito === 'ko') s.storia.push({ team: s.turnTeam, punti: 0, serie: s.streak, persi: s.pending });
                s.banked = false;
                const t = this.team(s);
                if (s.nSq > 1 && t.score >= s.target) { this.fine(s); return true; }
                this.nuovaSerie(s); return true;
            }
            case 'again':
                if (s.phase !== 'final' || a.from !== ctx.arbId) return false;
                Object.assign(s, this.init(s.cfg || {}), { phase: 'lobby', scores: {} });
                return true;
        }
        return false;
    },
    scala(s) {
        return `<div class="uni-ladder">${UNI_PUNTI.map((p, i) => `<div class="${i < s.streak ? 'done' : ''}${i === s.streak && s.phase === 'answer' ? ' next' : ''}">${p}</div>`).join('')}</div>`;
    },
    tabellone(s) {
        if (s.nSq === 1) return `<div class="box center"><div class="lbl">Punti della squadra</div><div class="final-score" style="font-size:48px">${s.teams[0].score}</div></div>`;
        return `<div class="uni-teams">${s.teams.map((t, i) => `<div class="uni-team${i === s.turnTeam && !s.simul ? ' on' : ''}" style="--tc:${t.col}">
            <div class="ut-name">${esc(t.name)}</div><div class="ut-score">${t.score}<small>/${s.target}</small></div>
            <div class="ut-bar"><i style="width:${Math.min(100, t.score / s.target * 100)}%"></i></div>
            <div class="ut-mem">${t.members.map(id => esc(gNome(s, id))).join(', ')}</div></div>`).join('')}</div>`;
    },
    render(s, ctx) {
        const io = ctx.me, t = this.team(s), mio = t && t.members.includes(io);
        if (s.phase === 'final') {
            const v = s.vincenti || [];
            const titolo = s.nSq === 1 ? `${s.teams[0].score} punti!` : v.length > 1 ? 'Pareggio!' : `Vince la squadra ${esc(s.teams[v[0]].name)}!`;
            const rec = s.nSq === 1 ? (() => { const k = 'unisono_record', r = +localStorage.getItem(k) || 0; if (s.teams[0].score > r) localStorage.setItem(k, s.teams[0].score); return s.teams[0].score > r ? '🎉 Nuovo record!' : `Record: ${r} punti`; })() : '';
            return `<div class="box center"><div class="emoji-big">🏆</div><div class="who" style="font-size:24px">${titolo}</div><div class="hint">${rec}</div></div>` + this.tabellone(s) +
                (ctx.isArb ? `<button class="big-btn" onclick="gAction('again')">🔁 Gioca ancora</button>` : '');
        }
        if (s.simul) return this.simRender(s, ctx);
        const head = `<div class="uni-turn" style="--tc:${t.col}">Tocca alla squadra <b>${esc(t.name)}</b></div>`;
        const carta = `<div class="uni-card"><div class="wl">Carta ${s.phase === 'answer' || s.esito === 'ko' ? s.streak + 1 : s.streak} della serie</div><div class="w">${esc(s.card)}</div></div>`;
        if (s.phase === 'answer') {
            const r = this.rispondenti(s), fatti = r.filter(id => s.answers[id] != null).length;
            let body;
            if (!mio) body = `<div class="box center"><div class="hint">La squadra ${esc(t.name)} sta scrivendo…</div><div class="who" style="font-size:22px">${fatti}/${r.length}</div><div class="hint">Le risposte appariranno tutte insieme</div></div>`;
            else if (s.answers[io] != null) body = `<div class="box center"><div class="hint">La tua risposta</div><div class="who" style="font-size:26px">${esc(s.answers[io])}</div><div class="hint">Aspettiamo i compagni: <b>${fatti}/${r.length}</b></div><button class="link-btn" onclick="gAction('unanswer')">✏️ Cambia risposta</button></div>`;
            else body = `<div class="box"><div class="lbl">Pensa come i tuoi compagni!</div>
                <input class="inp upper" autocapitalize="characters" id="uniAns" data-keep="uni${s.revId}" maxlength="40" placeholder="La tua risposta" autocomplete="off" onkeydown="if(event.key==='Enter')gAction('answer',{text:gInputVal('uniAns')})">
                <button class="big-btn" style="margin-top:10px" onclick="gAction('answer',{text:gInputVal('uniAns')})">Invia</button>
                <div class="hint center" style="margin-top:8px">Hanno risposto: ${fatti}/${r.length} · niente suggerimenti! 🤫</div></div>`;
            return head + this.scala(s) + carta + body +
                (ctx.isArb && fatti >= 2 && fatti < r.length ? `<button class="ghost-btn" onclick="gAction('reveal')">Rivela senza aspettare</button>` : '') + this.tabellone(s);
        }
        if (s.phase === 'reveal') {
            if (UNI.revId !== s.revId) { UNI.revId = s.revId; UNI.t = Date.now(); }
            const el = Date.now() - UNI.t;
            if (el < 2400 && !s.banked) {
                setTimeout(() => { if (current === 'gPlay') gRender(); }, 800 - (el % 800) + 10);
                return head + carta + `<div class="uni-count">${3 - Math.floor(el / 800)}</div><div class="hint center">Tutti insieme…</div>`;
            }
            const risposte = `<div class="uni-answers">${Object.entries(s.answers).map(([id, v]) => `<div class="${s.esito === 'ko' ? 'ko' : 'ok'}"><b>${esc(v || '—')}</b><span>${esc(gNome(s, id))}</span></div>`).join('')}</div>`;
            let esito = '', azioni = '';
            if (s.esito === 'ok') {
                esito = `<div class="result-banner" style="background:var(--ok)"><div class="rt">🎶 All'unisono!</div><div class="rw">Premio della serie: <b>${s.pending}</b> punti</div></div>`;
                azioni = mio
                    ? `<div class="uni-choice"><button class="res-btn res-ok" onclick="gAction('bank')">💰 Incassa ${s.pending}</button><button class="res-btn" style="background:linear-gradient(var(--g1), var(--g1))" onclick="gAction('go')">🎲 Rischia per ${UNI_PUNTI[s.streak]}</button></div>`
                    : `<div class="hint center">La squadra ${esc(t.name)} decide se incassare o rischiare…</div>`;
            } else if (s.esito === 'ko') {
                esito = `<div class="result-banner" style="background:var(--ko)"><div class="rt">💥 Stonati!</div><div class="rw">${s.pending ? `Persi ${s.pending} punti della serie` : 'Nessun punto questa volta'}</div></div>`;
                azioni = (mio || ctx.isArb) ? `<button class="uni-uguali" onclick="gAction('accept')"><span class="uu-ico">🤝</span><span><b>Ma erano uguali!</b><small>Sinonimi, plurali, stessa cosa: la serie continua</small></span></button><button class="big-btn" style="background:#64748b;box-shadow:none" onclick="gAction('next')">Passa il turno →</button>` : `<div class="hint center">In attesa della squadra ${esc(t.name)}…</div>`;
            } else {
                esito = `<div class="result-banner" style="background:linear-gradient(var(--g1), var(--g1))"><div class="rt">💰 ${s.esito === 'max' ? 'Serie perfetta!' : 'Punti incassati!'}</div><div class="rw">+${s.pending} alla squadra ${esc(t.name)}</div></div>`;
                azioni = (mio || ctx.isArb) ? `<button class="big-btn" onclick="gAction('next')">${s.nSq > 1 && t.score >= s.target ? '🏆 Vittoria!' : 'Passa il turno →'}</button>` : `<div class="hint center">In attesa della squadra ${esc(t.name)}…</div>`;
            }
            return head + this.scala(s) + carta + risposte + esito + azioni + this.tabellone(s);
        }
        return '';
    }
});

function infAddCat() {
    const nome = gInputVal('infCatName').replace(/\s+/g, ' ').slice(0, 24);
    const parole = [...new Set(gInputVal('infCatWords').split(/[,;\n]+/).map(w => w.trim().replace(/\s+/g, ' ').slice(0, 30)).filter(Boolean))];
    if (!nome) { gErr('Scrivi il nome della categoria'); return; }
    if (parole.length < 5) { gErr('Servono almeno 5 parole, separate da virgola'); return; }
    if (nome === 'Misto' || INF_CAT[nome]) { gErr('Questa categoria esiste già'); return; }
    G.cfg.custom = Object.assign({}, G.cfg.custom, { [nome]: parole.slice(0, 200) });
    G.cfg.cat = nome;
    localStorage.setItem('cfg_infiltrato', JSON.stringify(G.cfg));
    gErr(''); gRenderCfg();
}
function infDelCat(nome) {
    if (!confirm('Eliminare la categoria "' + nome + '"?')) return;
    const c = Object.assign({}, G.cfg.custom); delete c[nome];
    G.cfg.custom = c;
    if (G.cfg.cat === nome) G.cfg.cat = 'Misto';
    localStorage.setItem('cfg_infiltrato', JSON.stringify(G.cfg));
    gRenderCfg();
}
