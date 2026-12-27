// Motore comune dei giochi "gestiti dal server": stanze, giocatori, squadre, pausa, chiusura.
// Ogni gioco fornisce le proprie regole (def); il server tiene i segreti in priv e manda a
// ciascun telefono solo pub più la sua vista privata.
const crypto = require('crypto');

const TABELLA = 'giochi_srv';
const SQUADRE = ['Volpi', 'Gufi', 'Lupi', 'Orsi'];
const AVATAR_OK = /^[\p{Extended_Pictographic}\u200d\ufe0f]{1,8}$/u;
const okCode = c => typeof c === 'string' && /^[A-Z]{4,6}$/.test(c);
const okId = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
const rnd = n => crypto.randomInt(n);
const token = () => crypto.randomBytes(12).toString('hex');
function mescola(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const nome = (pub, id) => (pub.players.find(p => p.id === id) || {}).name || '?';
const squadraDi = (pub, id) => pub.teams ? pub.teams.findIndex(t => t.members.includes(id)) : -1;

function bilanciaSquadre(pub, n) {
    const vecchie = pub.teams || [];
    // con cfg.hostFuori chi crea la stanza conduce e non sta in nessuna squadra
    const fuori = id => !!(pub.cfg && pub.cfg.hostFuori && id === pub.hostId);
    pub.teams = Array.from({ length: n }, (_, i) => ({ name: vecchie[i] && vecchie[i].name ? vecchie[i].name : SQUADRE[i], color: vecchie[i] ? vecchie[i].color : undefined, members: (vecchie[i] ? vecchie[i].members : []).filter(id => pub.players.some(p => p.id === id) && !fuori(id)), cap: vecchie[i] ? vecchie[i].cap : null }));
    for (const p of pub.players) {
        if (fuori(p.id) || pub.teams.some(t => t.members.includes(p.id))) continue;
        pub.teams.reduce((a, b) => b.members.length < a.members.length ? b : a).members.push(p.id);
    }
    for (const t of pub.teams) if (!t.members.includes(t.cap)) t.cap = t.members[0] || null;
}
function mescolaSquadre(pub) {
    const ids = mescola(pub.players.map(p => p.id).filter(id => !(pub.cfg && pub.cfg.hostFuori && id === pub.hostId)));
    pub.teams = pub.teams.map(t => ({ name: t.name, color: t.color, members: [], cap: null }));
    ids.forEach((id, i) => pub.teams[i % pub.teams.length].members.push(id));
    for (const t of pub.teams) t.cap = t.members[0] || null;
}
// tutti i momenti (inizio, scadenze) stanno in pub.T: in pausa si spostano in avanti insieme
function spostaTempi(pub, priv, ms) {
    for (const k in pub.T || {}) if (typeof pub.T[k] === 'number') pub.T[k] += ms;
    if (priv.T) for (const k in priv.T) if (typeof priv.T[k] === 'number') priv.T[k] += ms;
}

const PUNTI_POSTO = [10, 7, 5, 3, 2, 1];

function applicaComune(def, pub, priv, b, now) {
    const id = b.id, host = id === pub.hostId;
    const io = pub.players.find(p => p.id === id);
    const no = (msg, status = 400) => ({ err: msg, status });
    const squadre = () => def.usaSquadre && def.usaSquadre(pub.cfg);
    switch (b.op) {
        case 'cfg':
            if (!host) return no('Solo l\'amministratore può cambiare le impostazioni', 403);
            if (pub.phase !== 'lobby') return no('La partita è già iniziata');
            pub.cfg = def.pulisciCfg(b.cfg, pub.cfg);
            if (b.nomeStanza !== undefined) pub.nomeStanza = String(b.nomeStanza || '').trim().slice(0, 30);
            if (squadre()) bilanciaSquadre(pub, pub.cfg.squadre || 2); else pub.teams = null;
            return {};
        case 'team': {
            if (!host || pub.phase !== 'lobby' || !squadre()) return no('Non consentito', 403);
            const t = parseInt(b.team, 10);
            if (!pub.players.some(p => p.id === b.who) || !(t >= 0 && t < pub.teams.length)) return no('Dati non validi');
            if (pub.cfg.hostFuori && b.who === pub.hostId) return no('Chi conduce non sta in una squadra');
            for (const s of pub.teams) s.members = s.members.filter(x => x !== b.who);
            pub.teams[t].members.push(b.who);
            for (const s of pub.teams) if (!s.members.includes(s.cap)) s.cap = s.members[0] || null;
            return {};
        }
        case 'cap': {
            if (!host || !squadre()) return no('Non consentito', 403);
            const t = squadraDi(pub, b.who);
            if (t < 0) return no('Dati non validi');
            pub.teams[t].cap = b.who;
            return {};
        }
        case 'tnome': {
            // nome e colore della squadra: li sceglie il capitano o l'amministratore
            const t = parseInt(b.team, 10);
            if (pub.phase !== 'lobby' || !squadre() || !(t >= 0 && t < pub.teams.length)) return no('Non consentito', 403);
            if (!host && pub.teams[t].cap !== id) return no('Lo sceglie il capitano', 403);
            if (b.name != null) {
                const n = String(b.name).replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
                if (!n) return no('Scrivi un nome');
                if (pub.teams.some((x, i) => i !== t && x.name.toLowerCase() === n.toLowerCase())) return no('Nome già usato da un\'altra squadra');
                pub.teams[t].name = n;
            }
            if (b.color != null) {
                if (!/^#[0-9a-f]{6}$/i.test(b.color)) return no('Colore non valido');
                pub.teams[t].color = b.color;
            }
            return {};
        }
        case 'shuffle':
            if (!host || pub.phase !== 'lobby' || !squadre()) return no('Non consentito', 403);
            mescolaSquadre(pub);
            return {};
        case 'ready':
            io.ready = !!b.v;
            return {};
        case 'kick':
            if (!host || pub.phase !== 'lobby' || b.who === pub.hostId) return no('Non consentito', 403);
            pub.players = pub.players.filter(p => p.id !== b.who);
            delete priv.keys[b.who];
            if (pub.teams) bilanciaSquadre(pub, pub.teams.length);
            return {};
        case 'leave':
            if (pub.phase !== 'lobby' || host) return {};
            pub.players = pub.players.filter(p => p.id !== id);
            delete priv.keys[id];
            if (pub.teams) bilanciaSquadre(pub, pub.teams.length);
            return {};
        case 'start': {
            if (!host) return no('Solo l\'amministratore può iniziare', 403);
            if (pub.phase !== 'lobby') return no('La partita è già iniziata');
            const min = def.minGiocatori ? def.minGiocatori(pub.cfg) : 2;
            if (pub.players.length < min) return no(`Servono almeno ${min} giocatori`);
            if (squadre()) {
                bilanciaSquadre(pub, pub.cfg.squadre || 2);
                if (pub.teams.filter(t => t.members.length).length < 2) return no('Servono almeno 2 squadre con giocatori');
            }
            pub.order = pub.players.map(p => p.id);
            pub.round = 1; pub.scores = {}; pub.T = {}; priv.T = {}; pub.paused = null;
            return def.inizia(pub, priv, now) || {};
        }
        case 'again':
            if (!host) return no('Solo l\'amministratore', 403);
            pub.phase = 'lobby'; pub.round = 0; pub.scores = {}; pub.T = {}; pub.paused = null;
            priv.T = {};
            if (def.azzera) def.azzera(pub, priv);
            pub.players.forEach(p => { p.ready = false; });
            return {};
        case 'pause':
            if (pub.paused || !(def.pausabile ? def.pausabile(pub) : pub.phase !== 'lobby')) return {};
            pub.paused = { by: io.name, at: now };
            return {};
        case 'resume':
            if (!pub.paused) return {};
            // il tempo passato in pausa non conta
            spostaTempi(pub, priv, now - pub.paused.at + 1500);
            pub.paused = null;
            return {};
        case 'close':
            if (!host) return no('Solo chi ha creato la stanza può chiuderla', 403);
            return { chiudi: true };
        case 'tick':
            return { cambiato: def.tick ? def.tick(pub, priv, now) : false };
    }
    if (pub.paused) return no('La partita è sospesa');
    return null;
}

async function handle(req, res, sb, def) {
    if (req.method !== 'POST') return res.status(405).end();
    const b = req.body || {};
    const code = String(b.code || '').toUpperCase();
    const id = String(b.id || ''), key = String(b.key || '');
    if (!okId(id) || key.length < 16 || key.length > 80) return res.status(400).json({ ok: false, error: 'Dati non validi' });
    const now = Date.now();
    const vista = (pub, priv) => {
        const v = { pub: def.pubblico ? def.pubblico(pub, id) : pub };
        if (pub.players.some(p => p.id === id)) {
            Object.assign(v, def.vista ? def.vista(pub, priv, id, now) : {});
            const t = squadraDi(pub, id);
            if (t >= 0 && priv.teamKeys) v.teamKey = priv.teamKeys[t];
        }
        return v;
    };
    const nuovoGiocatore = (pub, priv) => {
        const name = String(b.name || '').trim().slice(0, 20);
        if (!name) return 'Scrivi il tuo nome';
        if (pub.players.length >= (pub.cfg.maxPl || 12)) return `La stanza è piena (${pub.cfg.maxPl || 12} giocatori)`;
        if (pub.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return 'Nome già usato nella stanza';
        const nuovo = { id, name, avatar: AVATAR_OK.test(b.avatar || '') ? b.avatar : '🙂', ready: false };
        // dati in più che un gioco vuole dai giocatori (colore, schermo condiviso…): li controlla il gioco
        if (def.extraGiocatore) Object.assign(nuovo, def.extraGiocatore(b));
        pub.players.push(nuovo);
        priv.keys[id] = key;
        if (pub.teams) bilanciaSquadre(pub, pub.teams.length);
        if (def.entra) def.entra(pub, priv, id, now);
        return null;
    };

    if (b.op === 'create') {
        for (let i = 0; i < 5; i++) {
            const c = Array.from({ length: def.codeLen || 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[rnd(24)]).join('');
            const { data: ex } = await sb.from(TABELLA).select('closed').eq('code', c).maybeSingle();
            if (ex && !ex.closed) continue;
            const pub = { code: c, gioco: def.id, hostId: id, phase: 'lobby', round: 0, cfg: def.pulisciCfg(b.cfg), players: [], scores: {}, order: [], T: {}, rev: 1, nomeStanza: String(b.nomeStanza || '').trim().slice(0, 30) };
            const priv = { keys: {}, teamKeys: [0, 1, 2, 3].map(token), T: {} };
            if (def.usaSquadre && def.usaSquadre(pub.cfg)) bilanciaSquadre(pub, pub.cfg.squadre || 2);
            const e = nuovoGiocatore(pub, priv);
            if (e) return res.status(400).json({ ok: false, error: e });
            if (def.azzera) def.azzera(pub, priv);
            const { error } = await sb.from(TABELLA).upsert({ code: c, gioco: def.id, pub, priv, rev: 1, closed: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
            if (error) return res.status(500).json({ ok: false, error: error.message });
            return res.json(Object.assign({ ok: true, now, rev: 1 }, vista(pub, priv)));
        }
        return res.status(500).json({ ok: false, error: 'Riprova' });
    }
    if (!okCode(code)) return res.status(400).json({ ok: false, error: 'Codice non valido' });

    for (let tent = 0; tent < 6; tent++) {
        const { data: row, error } = await sb.from(TABELLA).select('gioco,pub,priv,rev,closed').eq('code', code).maybeSingle();
        if (error) return res.status(500).json({ ok: false, error: error.message });
        if (!row || row.gioco !== def.id) return res.status(404).json({ ok: false, error: 'Stanza non trovata' });
        const { pub, priv } = row;
        if (row.closed) return res.status(410).json({ ok: false, closed: true, error: 'Stanza chiusa', pub: { players: pub.players, hostId: pub.hostId } });
        const presente = pub.players.find(p => p.id === id);
        if (presente && priv.keys[id] !== key) return res.status(403).json({ ok: false, error: 'Questo giocatore è già nella stanza da un altro telefono' });

        let r = {}, cambiato = false;
        // a ogni lettura il server fa avanzare le fasi scadute
        const avanza = () => (!pub.paused && def.tick ? def.tick(pub, priv, now) : false);
        if (b.op === 'view') cambiato = avanza();
        else if (b.op === 'join') {
            if (!presente) {
                const e = nuovoGiocatore(pub, priv);
                if (e) return res.status(409).json({ ok: false, error: e });
                cambiato = true;
            } else cambiato = avanza();
        } else {
            if (!presente) return res.status(403).json({ ok: false, error: 'Non sei in questa stanza' });
            if (!pub.paused) avanza();
            r = applicaComune(def, pub, priv, b, now);
            if (r === null) r = def.azione(pub, priv, b, now) || {};
            if (r.segnala) await sb.from('giochi_segnalazioni').insert(r.segnala).then(() => {}, () => {});
            if (r.err && !r.salva) return res.status(r.status || 400).json(Object.assign({ ok: false, error: r.err, doppio: r.doppio, now, rev: row.rev }, vista(pub, priv)));
            cambiato = r.cambiato !== false || r.chiudi;
            if (b.op === 'tick') cambiato = !!r.cambiato;
        }
        if (!cambiato) return res.json(Object.assign({ ok: true, now, rev: row.rev, esito: r.esito }, vista(pub, priv)));
        const rev = row.rev + 1;
        pub.rev = rev;
        const agg = { pub, priv, rev, updated_at: new Date().toISOString() };
        if (r.chiudi) agg.closed = true;
        const { data: upd, error: e2 } = await sb.from(TABELLA).update(agg).eq('code', code).eq('rev', row.rev).select('rev');
        if (e2) return res.status(500).json({ ok: false, error: e2.message });
        if (!upd || !upd.length) continue;
        if (r.chiudi) return res.json({ ok: true, closed: true, now, rev });
        if (r.err) return res.status(r.status || 400).json(Object.assign({ ok: false, error: r.err, now, rev }, vista(pub, priv)));
        return res.json(Object.assign({ ok: true, now, rev, esito: r.esito }, vista(pub, priv)));
    }
    return res.status(503).json({ ok: false, error: 'Troppi giocatori insieme, riprova' });
}

// classifica per posizione con i punti 10-7-5-3-2-1 (pari merito = stesso posto)
function puntiPosizione(righe, uguali) {
    let posto = 0;
    righe.forEach((r, i) => {
        if (i === 0 || !uguali(r, righe[i - 1])) posto = i;
        r.place = posto + 1;
        r.pts = PUNTI_POSTO[posto] || 0;
    });
    return righe;
}

const SQL = `CREATE TABLE IF NOT EXISTS giochi_srv (
        code text primary key,
        gioco text not null,
        pub jsonb,
        priv jsonb,
        rev int default 0,
        closed boolean default false,
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    ); ALTER TABLE giochi_srv ENABLE ROW LEVEL SECURITY;
    CREATE TABLE IF NOT EXISTS giochi_segnalazioni (
        id bigint generated always as identity primary key,
        gioco text, ref text, nota text, da text,
        created_at timestamptz default now()
    ); ALTER TABLE giochi_segnalazioni ENABLE ROW LEVEL SECURITY -- giochi_srv`;

module.exports = { handle, SQL, mescola, rnd, nome, squadraDi, bilanciaSquadre, puntiPosizione, PUNTI_POSTO };
