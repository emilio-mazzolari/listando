// Memory Match: il server decide la disposizione delle carte e manda a ogni telefono solo quelle scoperte.
const { mescola, nome, squadraDi, puntiPosizione } = require('./_srvgiochi');

const CATEGORIE = ['animali', 'mostri', 'frutti', 'vintage', 'spazio', 'cibi', 'mare', 'fantasy', 'veicoli', 'surreali'];
const PER_CAT = 18;
const GRIGLIE = { '3x4': 6, '4x4': 8, '4x6': 12, '6x6': 18 };
const ERRORE_MS = 1000;      // quanto restano visibili due carte sbagliate
const TURNO_MS = 20000;      // tempo massimo per un turno nelle modalità a turni
const RIVELA_MS = 10000;
const PARALLELE = ['solo', 'tutti', 'punti'];

function pulisciCfg(c, vecchia) {
    const v = Object.assign({ modo: 'tutti', coppie: 8, prev: 3, cats: [], tempo: 0, round: 1, squadre: 2, maxPl: 12, soloTipo: 'pratica' }, vecchia || {}, c || {});
    const num = (x, a, b, d) => { x = parseInt(x, 10); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
    const modo = ['solo', 'tutti', 'punti', 'turni', 'squadre'].includes(v.modo) ? v.modo : 'tutti';
    return {
        modo,
        coppie: num(v.coppie != null ? v.coppie : GRIGLIE[v.griglia], 2, 50, 8),
        prev: [0, 3, 5, 10, 15, 20, 30].includes(+v.prev) ? +v.prev : 3,
        cats: Array.isArray(v.cats) ? v.cats.filter(x => CATEGORIE.includes(x)) : [],
        tempo: [0, 60, 90, 120, 180, 300].includes(+v.tempo) ? +v.tempo : 0,
        round: num(v.round, 1, 5, 1),
        squadre: num(v.squadre, 2, 4, 2),
        maxPl: modo === 'solo' ? 1 : num(v.maxPl, 2, 12, 12),
        soloTipo: v.soloTipo === 'tempo' ? 'tempo' : 'pratica'
    };
}
const parallela = pub => PARALLELE.includes(pub.cfg.modo);
const tempoPartita = pub => pub.cfg.modo === 'solo' ? (pub.cfg.soloTipo === 'tempo' ? (pub.cfg.tempo || 120) : 0) : (parallela(pub) ? pub.cfg.tempo : 0);
const entitaDi = (pub, id) => pub.cfg.modo === 'squadre' ? (squadraDi(pub, id) >= 0 ? 't' + squadraDi(pub, id) : null) : id;
const nomeEnt = (pub, e) => e[0] === 't' && pub.cfg.modo === 'squadre' ? 'Squadra ' + pub.teams[+e.slice(1)].name : nome(pub, e);

function disposizione(cfg) {
    const coppie = cfg.coppie;
    const ids = cats => { const o = []; for (const c of cats) for (let i = 1; i <= PER_CAT; i++) o.push(c + '-' + String(i).padStart(2, '0')); return o; };
    let scelte = mescola(ids(cfg.cats.length ? cfg.cats : CATEGORIE)).slice(0, coppie);
    // se le categorie scelte non bastano si completano con le altre illustrazioni
    if (scelte.length < coppie) scelte = scelte.concat(mescola(ids(CATEGORIE).filter(x => !scelte.includes(x))).slice(0, coppie - scelte.length));
    return mescola(scelte.concat(scelte));
}
const nuovoTavolo = lay => ({ lay, found: lay.map(() => false), open: [], miss: null, mosse: 0, err: 0, combo: 0, maxCombo: 0, pts: 0, coppie: 0, done: null });

function entita(pub) {
    if (pub.cfg.modo === 'squadre') return pub.teams.map((t, i) => t.members.length ? 't' + i : null).filter(Boolean);
    return pub.players.map(p => p.id);
}

function iniziaManche(pub, priv, now) {
    const lay = disposizione(pub.cfg);
    priv.tavoli = {};
    pub.prog = {};
    const ents = entita(pub);
    if (parallela(pub)) for (const e of ents) { priv.tavoli[e] = nuovoTavolo(lay); pub.prog[e] = { coppie: 0, mosse: 0, pts: 0, done: null }; }
    else {
        priv.tavoli.b = nuovoTavolo(lay);
        pub.giro = mescola(ents);
        pub.turno = 0;
        for (const e of ents) pub.prog[e] = { coppie: 0, mosse: 0, pts: 0 };
    }
    pub.ncarte = lay.length;
    pub.coppieTot = lay.length / 2;
    pub.phase = 'play';
    pub.last = null;
    const start = now + 3000, prev = start + pub.cfg.prev * 1000;
    pub.T = { start, prev };
    const t = tempoPartita(pub);
    if (t) pub.T.end = prev + t * 1000;
    if (!parallela(pub)) pub.T.end = prev + TURNO_MS;
}

function chiudiManche(pub, priv, now) {
    const m = pub.cfg.modo;
    let righe;
    if (parallela(pub)) {
        righe = Object.entries(priv.tavoli).map(([e, t]) => ({ e, name: nomeEnt(pub, e), coppie: t.coppie, mosse: t.mosse, err: t.err, maxCombo: t.maxCombo, t: t.done != null ? t.done - pub.T.prev : null, finito: t.done != null, punti: t.pts }));
        if (m === 'punti') {
            righe.sort((a, b) => b.punti - a.punti || a.mosse - b.mosse);
            righe.forEach((r, i) => { r.place = i && r.punti === righe[i - 1].punti ? righe[i - 1].place : i + 1; r.pts = r.punti; });
        } else {
            righe.sort((a, b) => (b.finito - a.finito) || (a.finito ? a.t - b.t : b.coppie - a.coppie) || a.mosse - b.mosse);
            puntiPosizione(righe, (a, b) => a.finito === b.finito && a.t === b.t && a.coppie === b.coppie && a.mosse === b.mosse);
            if (m === 'solo') righe.forEach(r => { r.pts = r.coppie * 10; });
        }
    } else {
        const t = priv.tavoli.b;
        righe = Object.entries(pub.prog).map(([e, p]) => ({ e, name: nomeEnt(pub, e), coppie: p.coppie, mosse: p.mosse, punti: p.coppie * 10 }));
        righe.sort((a, b) => b.coppie - a.coppie || a.mosse - b.mosse);
        righe.forEach((r, i) => { r.place = i && r.coppie === righe[i - 1].coppie ? righe[i - 1].place : i + 1; r.pts = r.punti; });
        pub.last = { lay: t.lay };
    }
    for (const r of righe) {
        const s = pub.scores[r.e] || (pub.scores[r.e] = { pts: 0, coppie: 0, mosse: 0 });
        s.pts += r.pts; s.coppie += r.coppie; s.mosse += r.mosse;
    }
    pub.last = Object.assign(pub.last || {}, { cl: righe, tempoFine: now - pub.T.prev });
    pub.finale = Object.entries(pub.scores).map(([e, s]) => Object.assign({ e, name: nomeEnt(pub, e) }, s)).sort((a, b) => b.pts - a.pts || b.coppie - a.coppie || a.mosse - b.mosse);
    pub.phase = pub.round >= pub.cfg.round ? 'final' : 'reveal';
    pub.T = pub.phase === 'reveal' ? { next: now + RIVELA_MS } : {};
    priv.tavoli = null;
}

function passaTurno(pub, now) {
    pub.turno = (pub.turno + 1) % pub.giro.length;
    pub.T.end = Math.max(now, pub.T.prev) + TURNO_MS;
}

function gira(pub, priv, e, i, now) {
    const no = (msg, status = 400) => ({ err: msg, status });
    const condiviso = !parallela(pub);
    const t = condiviso ? priv.tavoli.b : priv.tavoli[e];
    if (!t) return no('Giocherai dalla prossima manche', 403);
    if (now < pub.T.start) return no('Aspetta il via!');
    if (now < pub.T.prev) return no('Memorizza! Le carte si possono girare tra poco');
    if (t.done != null) return no('Hai già finito!');
    if (condiviso && pub.giro[pub.turno] !== e) return no('Non è il tuo turno', 403);
    if (!(i >= 0 && i < t.lay.length)) return no('Carta non valida');
    if (t.miss && now < t.miss.until) return { err: 'Un attimo…', status: 429, doppio: true };
    t.miss = null;
    if (t.found[i] || t.open.includes(i)) return { err: 'Carta già scoperta', status: 409, doppio: true };
    t.open.push(i);
    if (t.open.length === 1) return { esito: { primo: true, i, id: t.lay[i] } };
    const [a, b] = t.open;
    t.open = [];
    t.mosse++;
    const p = pub.prog[e];
    p.mosse++;
    if (t.lay[a] === t.lay[b]) {
        t.found[a] = t.found[b] = true;
        t.coppie++; t.combo++; t.maxCombo = Math.max(t.maxCombo, t.combo);
        // a punti le coppie trovate di fila valgono di più
        const guadagno = pub.cfg.modo === 'punti' ? 10 + 5 * (t.combo - 1) : 10;
        t.pts += guadagno;
        p.coppie++; p.pts += guadagno;
        const finito = t.found.every(Boolean);
        if (finito && !condiviso) { t.done = now; p.done = now - pub.T.prev; }
        if (condiviso) pub.T.end = now + TURNO_MS;   // chi indovina gioca ancora
        if ((condiviso && finito) || (!condiviso && Object.values(priv.tavoli).every(x => x.done != null))) chiudiManche(pub, priv, now);
        return { esito: { ok: true, i, id: t.lay[i], a, b, combo: t.combo, guadagno, finito } };
    }
    t.err++; t.combo = 0;
    t.miss = { c: [a, b], until: now + ERRORE_MS };
    if (condiviso) passaTurno(pub, now + ERRORE_MS);
    return { esito: { ok: false, i, id: t.lay[i], a, b } };
}

function vistaTavolo(pub, t, now) {
    const anteprima = now >= pub.T.start && now < pub.T.prev;
    const miss = t.miss && now < t.miss.until ? t.miss.c : [];
    return {
        carte: t.lay.map((id, i) => anteprima || t.found[i] || t.open.includes(i) || miss.includes(i) ? id : null),
        trovate: t.found.map(f => f ? 1 : 0).join(''),
        aperte: t.open, sbagliate: miss, missFine: miss.length ? t.miss.until : null,
        mosse: t.mosse, err: t.err, combo: t.combo, pts: t.pts, coppie: t.coppie, done: t.done
    };
}

const def = {
    id: 'memory',
    pulisciCfg,
    usaSquadre: c => c.modo === 'squadre',
    minGiocatori: c => c.modo === 'solo' ? 1 : 2,
    pausabile: pub => pub.phase === 'play',
    azzera(pub, priv) { pub.last = null; pub.prog = null; pub.finale = null; priv.tavoli = null; },
    inizia(pub, priv, now) { iniziaManche(pub, priv, now); },
    tick(pub, priv, now) {
        if (pub.phase === 'play') {
            if (parallela(pub)) { if (pub.T.end && now >= pub.T.end) { chiudiManche(pub, priv, now); return true; } return false; }
            // a turni: chi non gioca entro il tempo passa la mano
            if (now >= pub.T.end) { const t = priv.tavoli.b; t.open = []; t.miss = null; t.combo = 0; passaTurno(pub, now); return true; }
            return false;
        }
        if (pub.phase === 'reveal' && now >= pub.T.next) { pub.round++; iniziaManche(pub, priv, now); return true; }
        return false;
    },
    azione(pub, priv, b, now) {
        const e = entitaDi(pub, b.id);
        switch (b.op) {
            case 'gira':
                if (pub.phase !== 'play') return { err: 'La manche non è in corso', status: 400 };
                return gira(pub, priv, e, parseInt(b.i, 10), now);
            case 'avanti':
                if (pub.phase !== 'reveal') return { cambiato: false };
                pub.round++; iniziaManche(pub, priv, now);
                return {};
        }
        return { err: 'Operazione sconosciuta', status: 400 };
    },
    vista(pub, priv, id, now) {
        if (pub.phase !== 'play' || !priv.tavoli) return {};
        const e = entitaDi(pub, id);
        const t = parallela(pub) ? priv.tavoli[e] : priv.tavoli.b;
        return t ? { tavolo: vistaTavolo(pub, t, now), mia: e } : {};
    }
};

module.exports = { def, pulisciCfg, disposizione, GRIGLIE, CATEGORIE };
