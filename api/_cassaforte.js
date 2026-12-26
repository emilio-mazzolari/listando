// Cassaforte: gioco a codici colorati. Il server è l'unico a conoscere il codice segreto,
// calcola gli indizi e tiene il tempo; i telefoni ricevono solo quello che possono vedere.
const crypto = require('crypto');

const TABELLA = 'cassaforte_stanze';
const PUNTI = [10, 7, 5, 3, 2, 1];
const SQUADRE = ['Volpi', 'Gufi', 'Lupi', 'Orsi'];
const COUNTDOWN = 4000;
const CFG_DEF = { modo: 'tutti', len: 4, ncol: 6, rip: true, maxT: 10, tempo: 60, round: 3, squadre: 2, conferma: 'capitano', giro: true };
const AVATAR_OK = /^[\p{Extended_Pictographic}\u200d\ufe0f]{1,8}$/u;

const okCode = c => typeof c === 'string' && /^[A-Z]{4}$/.test(c);
const okId = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
const rnd = n => crypto.randomInt(n);
const token = () => crypto.randomBytes(12).toString('hex');

// ─── regole ───
function indizi(segreto, tentativo) {
    let neri = 0;
    const restoS = {}, restoT = {};
    for (let i = 0; i < segreto.length; i++) {
        if (segreto[i] === tentativo[i]) neri++;
        else { restoS[segreto[i]] = (restoS[segreto[i]] || 0) + 1; restoT[tentativo[i]] = (restoT[tentativo[i]] || 0) + 1; }
    }
    let bianchi = 0;
    for (const c in restoT) bianchi += Math.min(restoT[c], restoS[c] || 0);
    return { b: neri, w: bianchi };
}

function pulisciCfg(c, vecchia) {
    const v = Object.assign({}, CFG_DEF, vecchia || {}, c || {});
    const num = (x, a, b, d) => { x = parseInt(x, 10); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
    return {
        modo: ['tutti', 'squadre', 'uno'].includes(v.modo) ? v.modo : 'tutti',
        len: num(v.len, 3, 7, 4),
        ncol: num(v.ncol, 4, 10, 6),
        rip: !!v.rip,
        maxT: num(v.maxT, 4, 30, 10),
        tempo: num(v.tempo, 30, 3600, 60),
        round: num(v.round, 1, 12, 3),
        squadre: num(v.squadre, 2, 4, 2),
        conferma: v.conferma === 'tutti' ? 'tutti' : 'capitano',
        giro: !!v.giro
    };
}

function codiceValido(cfg, cod) {
    if (!Array.isArray(cod) || cod.length !== cfg.len) return false;
    if (!cod.every(x => Number.isInteger(x) && x >= 0 && x < cfg.ncol)) return false;
    if (!cfg.rip && new Set(cod).size !== cod.length) return false;
    return true;
}
function codiceCasuale(cfg) {
    if (cfg.rip) return Array.from({ length: cfg.len }, () => rnd(cfg.ncol));
    const pool = Array.from({ length: cfg.ncol }, (_, i) => i);
    for (let i = pool.length - 1; i > 0; i--) { const j = rnd(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, cfg.len);
}

const nome = (pub, id) => (pub.players.find(p => p.id === id) || {}).name || '?';
function squadraDi(pub, id) { return pub.teams ? pub.teams.findIndex(t => t.members.includes(id)) : -1; }
// chi gioca come "entità": un giocatore o una squadra
function entitaDi(pub, id) {
    if (pub.cfg.modo === 'squadre') { const t = squadraDi(pub, id); return t < 0 ? null : 't' + t; }
    return id;
}
function partecipa(pub, id) { const e = entitaDi(pub, id); return !!e && !!pub.prog && !!pub.prog[e]; }
// numero di manche: in "uno contro tutti" con il giro completo ognuno crea il codice una volta
function totManche(pub) { return pub.cfg.modo === 'uno' && pub.cfg.giro ? pub.order.length : pub.cfg.round; }

function bilanciaSquadre(pub) {
    const n = pub.cfg.squadre;
    const vecchie = pub.teams || [];
    pub.teams = Array.from({ length: n }, (_, i) => ({ name: SQUADRE[i], members: (vecchie[i] ? vecchie[i].members : []).filter(id => pub.players.some(p => p.id === id)), cap: vecchie[i] ? vecchie[i].cap : null }));
    // chi era in una squadra eliminata o non ne ha una va nella più piccola
    for (const p of pub.players) {
        if (pub.teams.some(t => t.members.includes(p.id))) continue;
        pub.teams.reduce((a, b) => b.members.length < a.members.length ? b : a).members.push(p.id);
    }
    for (const t of pub.teams) if (!t.members.includes(t.cap)) t.cap = t.members[0] || null;
}
function mescolaSquadre(pub) {
    const ids = pub.players.map(p => p.id);
    for (let i = ids.length - 1; i > 0; i--) { const j = rnd(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    pub.teams = pub.teams.map(t => ({ name: t.name, members: [], cap: null }));
    ids.forEach((id, i) => pub.teams[i % pub.teams.length].members.push(id));
    for (const t of pub.teams) t.cap = t.members[0] || null;
}

function nomeEntita(pub, e) { return e[0] === 't' && pub.cfg.modo === 'squadre' ? 'Squadra ' + pub.teams[+e.slice(1)].name : nome(pub, e); }

function iniziaManche(pub, priv, now) {
    const modo = pub.cfg.modo;
    pub.paused = null;
    pub.last = null;
    if (modo === 'uno') {
        pub.creatore = pub.order[(pub.round - 1) % pub.order.length];
        if (!pub.players.some(p => p.id === pub.creatore)) pub.creatore = pub.players[0].id;
        pub.phase = 'setcode';
        pub.creatoreSaltato = false;
        priv.secret = null;
        priv.tries = {};
        pub.prog = null;
        return;
    }
    priv.secret = codiceCasuale(pub.cfg);
    avviaGioco(pub, priv, now);
}
function avviaGioco(pub, priv, now) {
    const modo = pub.cfg.modo;
    const ent = modo === 'squadre'
        ? pub.teams.map((t, i) => t.members.length ? 't' + i : null).filter(Boolean)
        : pub.players.map(p => p.id).filter(id => !(modo === 'uno' && id === pub.creatore));
    pub.prog = Object.fromEntries(ent.map(e => [e, { n: 0, solved: false, out: false, t: 0 }]));
    priv.tries = Object.fromEntries(ent.map(e => [e, []]));
    pub.phase = 'play';
    pub.startsAt = now + COUNTDOWN;
    pub.endsAt = pub.startsAt + pub.cfg.tempo * 1000;
}

function forseFine(pub, priv, now) {
    if (pub.phase !== 'play' || pub.paused) return false;
    const tutti = Object.values(pub.prog).every(p => p.solved || p.out);
    if (!tutti && now < pub.endsAt) return false;
    chiudiManche(pub, priv, now);
    return true;
}

function chiudiManche(pub, priv, now) {
    const righe = Object.entries(pub.prog).map(([e, p]) => ({ e, name: nomeEntita(pub, e), n: p.n, t: p.solved ? p.t : null, solved: p.solved }));
    const risolti = righe.filter(r => r.solved).sort((a, b) => a.n - b.n || a.t - b.t);
    let posto = 0;
    risolti.forEach((r, i) => {
        if (i === 0 || r.n !== risolti[i - 1].n || r.t !== risolti[i - 1].t) posto = i;
        r.place = posto + 1;
        r.pts = PUNTI[posto] || 0;
    });
    const altri = righe.filter(r => !r.solved).map(r => Object.assign(r, { place: null, pts: 0 }));
    const cl = risolti.concat(altri);
    for (const r of cl) {
        const s = pub.scores[r.e] || (pub.scores[r.e] = { pts: 0, vinte: 0, tent: 0, tempo: 0 });
        s.pts += r.pts;
        if (r.solved) { s.vinte++; s.tent += r.n; s.tempo += r.t; }
    }
    pub.last = { secret: priv.secret, cl, creatore: pub.cfg.modo === 'uno' ? pub.creatore : null, scaduto: now >= pub.endsAt };
    // a fine manche tutti possono rivedere i tentativi di tutti
    pub.lastTries = priv.tries;
    pub.phase = pub.round >= totManche(pub) ? 'final' : 'roundEnd';
    pub.finale = classificaFinale(pub);
}

function classificaFinale(pub) {
    return Object.entries(pub.scores).map(([e, s]) => Object.assign({ e, name: nomeEntita(pub, e) }, s))
        .sort((a, b) => b.pts - a.pts || b.vinte - a.vinte || a.tent - b.tent || a.tempo - b.tempo);
}

// ─── azioni ───
function applica(pub, priv, b, now) {
    const id = b.id;
    const io = pub.players.find(p => p.id === id);
    const host = id === pub.hostId;
    const errore = (msg, status = 400) => ({ err: msg, status });
    if (!io) return errore('Non sei in questa stanza', 403);
    if (b.op !== 'resume' && b.op !== 'close' && pub.paused && !['ready', 'cfg', 'tick'].includes(b.op)) return errore('La partita è sospesa');

    switch (b.op) {
        case 'cfg': {
            if (!host) return errore('Solo l\'amministratore può cambiare le impostazioni', 403);
            if (pub.phase !== 'lobby') return errore('La partita è già iniziata');
            pub.cfg = pulisciCfg(b.cfg, pub.cfg);
            if (pub.cfg.modo === 'squadre') bilanciaSquadre(pub);
            return {};
        }
        case 'team': {
            if (!host || pub.phase !== 'lobby' || pub.cfg.modo !== 'squadre') return errore('Non consentito', 403);
            const chi = b.who, t = parseInt(b.team, 10);
            if (!pub.players.some(p => p.id === chi) || !(t >= 0 && t < pub.teams.length)) return errore('Dati non validi');
            for (const s of pub.teams) s.members = s.members.filter(x => x !== chi);
            pub.teams[t].members.push(chi);
            for (const s of pub.teams) if (!s.members.includes(s.cap)) s.cap = s.members[0] || null;
            return {};
        }
        case 'cap': {
            if (!host || pub.cfg.modo !== 'squadre') return errore('Non consentito', 403);
            const t = squadraDi(pub, b.who);
            if (t < 0) return errore('Dati non validi');
            pub.teams[t].cap = b.who;
            return {};
        }
        case 'shuffle': {
            if (!host || pub.phase !== 'lobby' || pub.cfg.modo !== 'squadre') return errore('Non consentito', 403);
            mescolaSquadre(pub);
            return {};
        }
        case 'ready': {
            io.ready = !!b.v;
            return {};
        }
        case 'kick': {
            if (!host || pub.phase !== 'lobby' || b.who === pub.hostId) return errore('Non consentito', 403);
            pub.players = pub.players.filter(p => p.id !== b.who);
            delete priv.keys[b.who];
            if (pub.teams) bilanciaSquadre(pub);
            return {};
        }
        case 'leave': {
            // in sala d'attesa chi esce libera il posto; a partita iniziata resta per poter rientrare
            if (pub.phase !== 'lobby' || host) return {};
            pub.players = pub.players.filter(p => p.id !== id);
            delete priv.keys[id];
            if (pub.teams) bilanciaSquadre(pub);
            return {};
        }
        case 'start': {
            if (!host) return errore('Solo l\'amministratore può iniziare', 403);
            if (pub.phase !== 'lobby') return errore('La partita è già iniziata');
            if (pub.players.length < 2) return errore('Servono almeno 2 giocatori');
            if (pub.cfg.modo === 'squadre') {
                bilanciaSquadre(pub);
                if (pub.teams.filter(t => t.members.length).length < 2) return errore('Servono almeno 2 squadre con giocatori');
            }
            pub.order = pub.players.map(p => p.id);
            pub.round = 1;
            pub.scores = {};
            pub.lastTries = null;
            iniziaManche(pub, priv, now);
            return {};
        }
        case 'setcode': {
            if (pub.phase !== 'setcode') return errore('Non è il momento');
            if (id !== pub.creatore) return errore('Il codice lo crea ' + nome(pub, pub.creatore), 403);
            if (!codiceValido(pub.cfg, b.secret)) return errore(pub.cfg.rip ? 'Codice non valido' : 'Codice non valido: i colori non possono ripetersi');
            priv.secret = b.secret.slice();
            avviaGioco(pub, priv, now);
            return {};
        }
        case 'skipcode': {
            // se chi deve creare il codice non c'è, l'amministratore fa generare un codice a caso
            if (pub.phase !== 'setcode' || (!host && id !== pub.creatore)) return errore('Non consentito', 403);
            priv.secret = codiceCasuale(pub.cfg);
            pub.creatoreSaltato = true;
            avviaGioco(pub, priv, now);
            return {};
        }
        case 'guess': {
            if (pub.phase !== 'play') return errore('La manche non è in corso');
            if (now < pub.startsAt) return errore('Aspetta il via!');
            if (now >= pub.endsAt) { forseFine(pub, priv, now); return { err: '⏰ Tempo scaduto', status: 409, salva: true }; }
            const e = entitaDi(pub, id);
            if (!e || !pub.prog[e]) return errore(pub.cfg.modo === 'uno' && id === pub.creatore ? 'Hai creato tu il codice!' : 'Giocherai dalla prossima manche', 403);
            if (pub.cfg.modo === 'squadre' && pub.cfg.conferma === 'capitano' && pub.teams[+e.slice(1)].cap !== id) return errore('Conferma il capitano della squadra', 403);
            const p = pub.prog[e];
            if (p.solved || p.out) return errore('Hai già finito questa manche');
            // n è il numero del tentativo atteso: un doppio tocco non conta due volte
            if (parseInt(b.n, 10) !== p.n) return { err: 'Tentativo già registrato', status: 409, doppio: true };
            if (!codiceValido(pub.cfg, b.g)) return errore(pub.cfg.rip ? 'Completa tutti i colori' : 'Completa tutti i colori, senza ripeterli');
            const r = indizi(priv.secret, b.g);
            const t = now - pub.startsAt;
            priv.tries[e].push({ g: b.g.slice(), b: r.b, w: r.w, by: id, t });
            p.n++;
            if (r.b === pub.cfg.len) { p.solved = true; p.t = t; }
            else if (p.n >= pub.cfg.maxT) p.out = true;
            forseFine(pub, priv, now);
            return { esito: r };
        }
        case 'tick': {
            forseFine(pub, priv, now);
            return {};
        }
        case 'next': {
            if (pub.phase !== 'roundEnd') return {};
            pub.round++;
            iniziaManche(pub, priv, now);
            return {};
        }
        case 'again': {
            if (!host) return errore('Solo l\'amministratore', 403);
            pub.phase = 'lobby';
            pub.scores = {};
            pub.last = null; pub.lastTries = null; pub.prog = null; pub.round = 0; pub.paused = null;
            priv.secret = null; priv.tries = {};
            pub.players.forEach(p => { p.ready = false; });
            return {};
        }
        case 'pause': {
            if (pub.paused || !['play', 'setcode'].includes(pub.phase)) return {};
            pub.paused = { by: io.name, at: now };
            return {};
        }
        case 'resume': {
            if (!pub.paused) return {};
            if (pub.phase === 'play') {
                // il tempo sospeso non conta: si spostano in avanti inizio e fine
                const fermo = now - pub.paused.at;
                const ripartenza = Math.max(0, pub.startsAt - pub.paused.at) > 0 ? 0 : COUNTDOWN;
                pub.startsAt += fermo + ripartenza;
                pub.endsAt += fermo + ripartenza;
            }
            pub.paused = null;
            return {};
        }
        case 'close': {
            if (!host) return errore('Solo chi ha creato la stanza può chiuderla', 403);
            return { chiudi: true };
        }
    }
    return errore('Operazione sconosciuta');
}

// cosa può vedere ciascuno: il codice solo al creatore (modo uno) o a manche finita
function vista(pub, priv, id) {
    const out = { pub };
    if (!id || !pub.players.some(p => p.id === id)) return out;
    const e = entitaDi(pub, id);
    out.mine = e && priv.tries && priv.tries[e] ? priv.tries[e] : [];
    if (pub.cfg.modo === 'squadre' && pub.teams) {
        const t = squadraDi(pub, id);
        if (t >= 0) out.teamKey = (priv.teamKeys || {})[t];
    }
    if (pub.cfg.modo === 'uno' && id === pub.creatore && ['setcode', 'play'].includes(pub.phase)) {
        out.secret = priv.secret;
        out.all = priv.tries;
    }
    return out;
}

// ─── HTTP ───
async function handleCassaforte(req, res, sb) {
    if (req.method !== 'POST') return res.status(405).end();
    const b = req.body || {};
    const code = String(b.code || '').toUpperCase();
    const id = String(b.id || '');
    const key = String(b.key || '');
    if (!okId(id) || key.length < 16 || key.length > 80) return res.status(400).json({ ok: false, error: 'Dati non validi' });
    const now = Date.now();

    if (b.op === 'create') {
        const name = String(b.name || '').trim().slice(0, 20);
        if (!name) return res.status(400).json({ ok: false, error: 'Scrivi il tuo nome' });
        const avatar = AVATAR_OK.test(b.avatar || '') ? b.avatar : '🙂';
        for (let i = 0; i < 5; i++) {
            const c = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[rnd(24)]).join('');
            const { data: ex } = await sb.from(TABELLA).select('closed').eq('code', c).maybeSingle();
            if (ex && !ex.closed) continue;
            const cfg = pulisciCfg(b.cfg);
            const pub = { code: c, hostId: id, phase: 'lobby', round: 0, cfg, players: [{ id, name, avatar, ready: false }], scores: {}, order: [], rev: 1 };
            if (cfg.modo === 'squadre') bilanciaSquadre(pub);
            const priv = { keys: { [id]: key }, secret: null, tries: {}, teamKeys: [0, 1, 2, 3].map(token) };
            const { error } = await sb.from(TABELLA).upsert({ code: c, pub, priv, rev: 1, closed: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
            if (error) return res.status(500).json({ ok: false, error: error.message });
            return res.json(Object.assign({ ok: true, now, rev: 1 }, vista(pub, priv, id)));
        }
        return res.status(500).json({ ok: false, error: 'Riprova' });
    }
    if (!okCode(code)) return res.status(400).json({ ok: false, error: 'Codice non valido' });

    // lettura-modifica-scrittura con controllo di versione: se due telefoni scrivono insieme, uno riprova
    for (let tent = 0; tent < 6; tent++) {
        const { data: row, error } = await sb.from(TABELLA).select('pub,priv,rev,closed').eq('code', code).maybeSingle();
        if (error) return res.status(500).json({ ok: false, error: error.message });
        if (!row) return res.status(404).json({ ok: false, error: 'Stanza non trovata' });
        const { pub, priv } = row;
        if (row.closed) return res.status(410).json({ ok: false, closed: true, error: 'Stanza chiusa', pub });
        const presente = pub.players.find(p => p.id === id);
        if (presente && priv.keys[id] !== key) return res.status(403).json({ ok: false, error: 'Questo giocatore è già nella stanza da un altro telefono' });

        let risultato = {}, cambiato = false;
        if (b.op === 'view') {
            cambiato = forseFine(pub, priv, now);
        } else if (b.op === 'join') {
            if (!presente) {
                const name = String(b.name || '').trim().slice(0, 20);
                if (!name) return res.status(400).json({ ok: false, error: 'Scrivi il tuo nome' });
                if (pub.players.length >= 12) return res.status(409).json({ ok: false, error: 'La stanza è piena (12 giocatori)' });
                if (pub.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return res.status(409).json({ ok: false, error: 'Nome già usato nella stanza' });
                pub.players.push({ id, name, avatar: AVATAR_OK.test(b.avatar || '') ? b.avatar : '🙂', ready: false });
                priv.keys[id] = key;
                if (pub.cfg.modo === 'squadre') bilanciaSquadre(pub);
                // in squadra si entra subito: la squadra condivide tentativi e tempo
                cambiato = true;
            } else cambiato = forseFine(pub, priv, now);
        } else {
            if (!presente) return res.status(403).json({ ok: false, error: 'Non sei in questa stanza' });
            risultato = applica(pub, priv, b, now);
            if (risultato.err && !risultato.salva) return res.status(risultato.status || 400).json({ ok: false, error: risultato.err, doppio: risultato.doppio, now, rev: row.rev, ...vista(pub, priv, id) });
            cambiato = true;
        }
        if (!cambiato) return res.json(Object.assign({ ok: true, now, rev: row.rev }, vista(pub, priv, id)));

        const rev = row.rev + 1;
        pub.rev = rev;
        const agg = { pub, priv, rev, updated_at: new Date().toISOString() };
        if (risultato.chiudi) agg.closed = true;
        const { data: upd, error: e2 } = await sb.from(TABELLA).update(agg).eq('code', code).eq('rev', row.rev).select('rev');
        if (e2) return res.status(500).json({ ok: false, error: e2.message });
        if (!upd || !upd.length) continue;
        if (risultato.chiudi) return res.json({ ok: true, closed: true, now, rev });
        if (risultato.err) return res.status(risultato.status || 400).json({ ok: false, error: risultato.err, now, rev, ...vista(pub, priv, id) });
        return res.json(Object.assign({ ok: true, now, rev, esito: risultato.esito }, vista(pub, priv, id)));
    }
    return res.status(503).json({ ok: false, error: 'Troppi giocatori insieme, riprova' });
}

const SQL = `CREATE TABLE IF NOT EXISTS cassaforte_stanze (
        code text primary key,
        pub jsonb,
        priv jsonb,
        rev int default 0,
        closed boolean default false,
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    ); ALTER TABLE cassaforte_stanze ENABLE ROW LEVEL SECURITY -- cassaforte_stanze`;

module.exports = { handleCassaforte, indizi, applica, vista, pulisciCfg, forseFine, classificaFinale, SQL, _interni: { codiceCasuale, avviaGioco, chiudiManche } };
