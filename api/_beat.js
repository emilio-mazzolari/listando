// Beat Battle: party game musicale in quattro manche (quiz, ascolto dal vivo, tararea o mima, canta con la parola).
// Il server sceglie domande e canzoni, tiene le soluzioni in priv, decide l'ordine del buzzer e calcola i punti.
// La musica non passa dall'app: nell'ascolto dal vivo il DJ di turno la fa partire dal suo telefono o dalla sua cassa.
const { mescola, nome, squadraDi } = require('./_srvgiochi');
const DATI = require('./_beat-dati');
const { DOMANDE, CANZONI, PAROLE, GENERI, DECENNI, simile, contieneParola } = DATI;

const T_INTRO = 5000, T_RIVELA = 7000, T_CLASS = 9000, T_PREP = 15000, T_BUZZ = 15000, T_SCEGLI = 90000, T_LIVE_RIVELA = 12000;
const MANCHE = { 1: 'Quiz musicale', 2: 'Ascolto dal vivo', 3: 'Tararea o mima', 4: 'Canta con la parola', 5: 'Spareggio' };

function pulisciCfg(c, vecchia) {
    const v = Object.assign({ modo: 'squadre', squadre: 2, maxPl: 12, manche: [1, 2, 3, 4], nQuiz: 10, tQuiz: 15, nAudio: 8, tAscolto: 30, chiedi: 'titolo', nMima: 4, tMima: 30, stile: 'libera', nParole: 8, tBuzz: 10, diff: 'misto', generi: [], dec: 'tutti' }, vecchia || {}, c || {});
    const num = (x, a, b, d) => { x = parseInt(x, 10); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
    const tra = (x, l, d) => l.includes(x) ? x : d;
    const modo = tra(v.modo, ['solo', 'tutti', 'squadre', 'festa'], 'squadre');
    let manche = (Array.isArray(v.manche) ? v.manche : []).map(Number).filter(n => [1, 2, 3, 4].includes(n));
    manche = [...new Set(manche)].sort();
    // da soli l'ascolto dal vivo non si può fare: la canzone la sceglierebbe chi deve indovinarla
    if (modo === 'solo') manche = manche.filter(n => n !== 2);
    if (!manche.length) manche = modo === 'solo' ? [1, 3, 4] : [1, 2, 3, 4];
    const generi = (Array.isArray(v.generi) ? v.generi : []).filter(g => GENERI.some(x => x[0] === g));
    return {
        modo,
        squadre: num(v.squadre, 2, 4, 2),
        maxPl: modo === 'solo' ? 1 : num(v.maxPl, 2, 12, 12),
        manche,
        nQuiz: num(v.nQuiz, 3, 20, 10),
        tQuiz: tra(+v.tQuiz, [10, 15, 20, 30], 15),
        nAudio: num(v.nAudio, 3, 12, 8),
        tAscolto: tra(+v.tAscolto, [20, 30, 45, 60, 90], 30),
        chiedi: tra(v.chiedi, ['titolo', 'artista', 'entrambi'], 'titolo'),
        nMima: num(v.nMima, 1, 6, 4),
        tMima: tra(+v.tMima, [20, 30, 45, 60], 30),
        stile: tra(v.stile, ['tararea', 'mima', 'libera'], 'libera'),
        nParole: num(v.nParole, 3, 12, 8),
        tBuzz: tra(+v.tBuzz, [5, 10, 15], 10),
        diff: tra(v.diff, ['facile', 'medio', 'difficile', 'misto'], 'misto'),
        generi: generi.length === GENERI.length ? [] : generi,
        dec: v.dec === 'tutti' || DECENNI.includes(v.dec) ? v.dec : 'tutti',
        hostFuori: modo === 'festa',
        // domande già viste di recente dall'organizzatore, da evitare se possibile
        evita: (Array.isArray(v.evita) ? v.evita : (vecchia && vecchia.evita) || []).filter(x => typeof x === 'string' && /^q\d{1,4}$/.test(x)).slice(-500)
    };
}

const aSquadre = pub => pub.cfg.modo === 'squadre' || pub.cfg.modo === 'festa';
const festa = pub => pub.cfg.modo === 'festa';
function entita(pub, id) {
    if (festa(pub) && id === pub.hostId) return null;
    if (aSquadre(pub)) { const t = squadraDi(pub, id); return t >= 0 ? 't' + t : null; }
    return pub.players.some(p => p.id === id) ? id : null;
}
function entitaTutte(pub) {
    if (aSquadre(pub)) return pub.teams.map((t, i) => t.members.length ? 't' + i : null).filter(Boolean);
    return pub.players.map(p => p.id);
}
const nomeEnt = (pub, e) => e && e[0] === 't' && aSquadre(pub) && /^t\d$/.test(e) ? pub.teams[+e.slice(1)].name : nome(pub, e);
const capitano = (pub, id) => !aSquadre(pub) || pub.teams.some(t => t.cap === id);
const livelloDiff = d => ({ facile: [1], medio: [2], difficile: [3] }[d] || [1, 2, 3]);

// scelta di domande e brani secondo genere, decennio e difficoltà; se non bastano si allarga il filtro
function scegli(lista, cfg, n, usate, campoDec, evita) {
    const g = cfg.generi.length ? cfg.generi : null;
    const liv = livelloDiff(cfg.diff);
    const viste = evita || [];
    const nonUsate = lista.filter(x => !usate.includes(x.id));
    let libere = nonUsate.filter(x => !viste.includes(x.id));
    // se le domande mai viste non bastano, si riprendono quelle viste meno di recente
    if (libere.length < n * 2 && viste.length) libere = libere.concat(mescola(nonUsate.filter(x => viste.includes(x.id)).sort((a, b) => viste.indexOf(a.id) - viste.indexOf(b.id)).slice(0, n * 2)));
    const filtri = [
        x => (!g || g.includes(x.g || x.genere)) && (cfg.dec === 'tutti' || x[campoDec] === cfg.dec) && liv.includes(x.d),
        x => (!g || g.includes(x.g || x.genere)) && liv.includes(x.d),
        x => (!g || g.includes(x.g || x.genere)),
        x => liv.includes(x.d),
        () => true
    ];
    const scelti = [];
    for (const f of filtri) {
        for (const x of mescola(libere.filter(f))) { if (scelti.length >= n) break; if (!scelti.includes(x)) scelti.push(x); }
        if (scelti.length >= n) break;
    }
    // se il catalogo è finito si riusano anche quelli già visti
    if (scelti.length < n) for (const x of mescola(lista)) { if (scelti.length >= n) break; if (!scelti.includes(x)) scelti.push(x); }
    scelti.forEach(x => usate.push(x.id));
    return scelti;
}

function punti(pub, e, pts, manche) {
    if (!e || !pts) return;
    pub.scores[e] = (pub.scores[e] || 0) + pts;
    const s = statDi(pub, e);
    if (manche >= 1 && manche <= 4) s.m[manche - 1] += pts;
    if (manche === 1) s.quiz += pts;
    if (manche === 2) s.audio += pts;
}
function statDi(pub, e) { return pub.stat[e] || (pub.stat[e] = { m: [0, 0, 0, 0], ok: 0, ko: 0, quiz: 0, audio: 0 }); }
const segna = (pub, e, ok) => { if (e) statDi(pub, e)[ok ? 'ok' : 'ko']++; };

// ─── preparazione delle manche ───
function preparaManche(pub, priv, mn) {
    const c = pub.cfg;
    priv.items = [];
    if (mn === 1) priv.items = scegli(DOMANDE, c, c.nQuiz, priv.usateQ, 'dec', c.evita).map(q => ({ q: q.id }));
    else if (mn === 2) {
        // il DJ cambia a ogni prova; nella festa è sempre il conduttore
        let giro;
        if (festa(pub)) giro = [pub.hostId];
        else if (aSquadre(pub)) { const sq = pub.teams.filter(t => t.members.length); giro = []; const max = Math.max(...sq.map(t => t.members.length)); for (let k = 0; k < max; k++) for (const t of sq) giro.push(t.members[k % t.members.length]); }
        else giro = mescola(pub.players.map(p => p.id));
        priv.items = Array.from({ length: c.nAudio }, (_, i) => ({ dj: giro[i % giro.length] }));
    }
    else if (mn === 3) {
        const prove = [];
        if (c.modo === 'solo') prove.push({ pe: pub.players[0].id, pr: pub.players[0].id }, { pe: pub.players[0].id, pr: pub.players[0].id });
        else if (aSquadre(pub)) {
            const sq = pub.teams.map((t, i) => ({ t, i })).filter(x => x.t.members.length);
            for (let k = 0; k < c.nMima; k++) for (const { t, i } of sq) prove.push({ pe: 't' + i, pr: t.members[k % t.members.length] });
        } else {
            const n = Math.min(12, Math.max(c.nMima, pub.players.length));
            const ord = mescola(pub.players.map(p => p.id));
            for (let k = 0; k < n; k++) prove.push({ pe: ord[k % ord.length], pr: ord[k % ord.length] });
        }
        const canz = scegliCanzoni(prove.length, priv.usateB);
        priv.items = prove.map((p, i) => Object.assign(p, { b: canz[i].id }));
    } else if (mn === 4) priv.items = mescola(PAROLE).slice(0, c.nParole).map(p => ({ parola: p }));
    else if (mn === 5) priv.items = scegli(DOMANDE, Object.assign({}, c, { diff: 'misto' }), 3, priv.usateQ, 'dec', c.evita).map(q => ({ q: q.id }));
    pub.ni = priv.items.length;
}
function iniziaManche(pub, priv, t) {
    pub.mn = pub.manche[pub.mi];
    preparaManche(pub, priv, pub.mn);
    pub.stato = 'intro'; pub.ii = -1; pub.item = null; pub.esito = null;
    pub.T = { end: t + T_INTRO };
}

function scegliCanzoni(n, usate) {
    let libere = mescola(CANZONI.filter(c => !usate.includes(c.id)));
    if (libere.length < n) libere = libere.concat(mescola(CANZONI.filter(c => !libere.includes(c))));
    const scelte = libere.slice(0, n);
    scelte.forEach(c => usate.push(c.id));
    return scelte;
}
// opzioni: la giusta più altre canzoni a caso
function opzioniTitoli(br, n = 4) {
    return mescola([br].concat(mescola(CANZONI.filter(x => x.id !== br.id)).slice(0, n - 1)));
}
const canzone = id => CANZONI.find(x => x.id === id);
// chi può rispondere: nell'ascolto dal vivo il DJ no (e da solo nella sua squadra conferma un compagno)
function entitaRispondono(pub) {
    const ents = pub.mn === 5 ? pub.spar.ents : entitaTutte(pub);
    if (pub.item && pub.item.tipo === 'live' && !aSquadre(pub)) return ents.filter(e => e !== pub.item.dj);
    if (pub.item && pub.item.tipo === 'live' && aSquadre(pub)) return ents.filter(e => { const t = pub.teams[+e.slice(1)]; return t.members.some(m => m !== pub.item.dj); });
    return ents;
}
function confermaPer(pub, id) {
    if (!aSquadre(pub)) return true;
    const t = pub.teams.find(x => x.members.includes(id)); if (!t) return false;
    const dj = pub.item && pub.item.tipo === 'live' ? pub.item.dj : null;
    const cap = t.cap !== dj ? t.cap : t.members.find(m => m !== dj);
    return cap === id;
}

function iniziaItem(pub, priv, t) {
    const c = pub.cfg, it = priv.items[pub.ii];
    pub.stato = 'q'; pub.risposto = []; pub.esito = null;
    priv.risp = {}; priv.prop = {}; priv.liv = {}; priv.opz = {};
    if (pub.mn === 1 || pub.mn === 5) {
        const q = DOMANDE.find(x => x.id === it.q);
        const ord = mescola([0, 1, 2, 3]);
        pub.item = { tipo: 'quiz', id: q.id, q: q.q, opts: ord.map(i => q.opts[i]), cat: q.cat };
        priv.cur = { giusta: ord.indexOf(0), spieg: q.spieg };
        pub.T = { q0: t, end: t + c.tQuiz * 1000 };
    } else if (pub.mn === 2) {
        pub.item = { tipo: 'live', dj: it.dj, chiedi: c.chiedi, fase: 'scegli' };
        priv.cur = {};
        pub.T = { end: t + T_SCEGLI };
    } else if (pub.mn === 3) {
        const br = canzone(it.b);
        const opz = opzioniTitoli(br, c.stile === 'mima' ? 6 : 4);
        pub.item = { tipo: 'mima', pe: it.pe, pr: it.pr, stile: c.stile, fase: 'prep', tent: {}, allena: c.modo === 'solo' };
        if (!festa(pub) && c.modo !== 'solo') pub.item.opts = opz.map(x => x.titolo);
        priv.cur = { b: br.id, opz: opz.map(x => x.id) };
        pub.T = { end: t + T_PREP };
    } else if (pub.mn === 4) {
        pub.item = { tipo: 'parola', parola: it.parola, fase: 'buzz', coda: [], chi: null, falliti: [] };
        priv.cur = { validi: CANZONI.filter(b => b.parole.includes(it.parola)).map(b => b.id) };
        pub.T = { end: t + T_BUZZ };
        if (c.modo === 'solo') daiTurno(pub, priv, pub.players[0].id, t, 5000);
    }
}
// parola: chi ha il turno riceve quattro titoli, uno solo legato alla parola (diversi a ogni turno)
function daiTurno(pub, priv, e, t, extra) {
    const it = pub.item;
    it.fase = 'risp'; it.chi = e;
    if (!it.coda.includes(e)) it.coda.push(e);
    pub.T.end = t + pub.cfg.tBuzz * 1000 + (extra || 0);
    if (!festa(pub)) {
        const giusto = mescola(priv.cur.validi)[0];
        const gia = Object.values(priv.opz).flat();
        // le sbagliate non devono contenere la parola nemmeno nel titolo
        const no = b => !priv.cur.validi.includes(b.id) && !contieneParola(b.titolo, it.parola);
        let altri = mescola(CANZONI.filter(b => no(b) && !gia.includes(b.id)));
        if (altri.length < 3) altri = mescola(CANZONI.filter(no));
        priv.opz[e] = mescola([giusto].concat(altri.slice(0, 3).map(b => b.id)));
    }
}
function prossimoTurno(pub, priv, t) {
    const it = pub.item;
    const prossimo = it.coda.find(e => !it.falliti.includes(e));
    if (prossimo) { daiTurno(pub, priv, prossimo, t); return; }
    const restano = pub.cfg.modo !== 'solo' && entitaTutte(pub).some(e => !it.falliti.includes(e));
    if (!restano) { chiudiItem(pub, priv, t); return; }
    it.fase = 'buzz'; it.chi = null;
    pub.T.end = t + 8000;
}

// ─── chiusura di una prova e punteggi ───
function maggioranza(prop) {
    const conta = {};
    for (const v of Object.values(prop || {})) { const k = JSON.stringify(v); conta[k] = (conta[k] || 0) + 1; }
    const best = Object.entries(conta).sort((a, b) => b[1] - a[1])[0];
    return best ? JSON.parse(best[0]) : null;
}
function rispostaDi(pub, priv, e) {
    if (priv.risp[e]) return priv.risp[e];
    // vale solo la risposta confermata: nessuna risposta data in automatico al posto dei giocatori
    return null;
}
// titolo 100, artista 50, +50 se tutto ciò che è chiesto è giusto nei primi 10 secondi
function puntiLive(chiedi, tOk, aOk, presto) {
    let pts = (tOk ? 100 : 0) + (aOk ? 50 : 0);
    if (pts && tOk !== false && aOk !== false && presto) pts += 50;
    return pts;
}
function valutaLive(pub, priv, r) {
    const c = pub.cfg;
    const tOk = c.chiedi === 'artista' ? null : simile(r.t, [priv.cur.titolo]);
    // per l'artista basta anche solo il nome o il cognome (es. "Vasco" per Vasco Rossi)
    const na = DATI.norma(r.a), nb = DATI.norma(priv.cur.artista);
    const aOk = c.chiedi === 'titolo' ? null : !!priv.cur.artista && (simile(r.a, [priv.cur.artista]) || (na.length >= 4 && nb.includes(na)));
    const presto = r.at - pub.T.q0 <= 10000;
    return { tOk, aOk, presto, pts: puntiLive(c.chiedi, tOk, aOk, presto) };
}
function chiudiItem(pub, priv, t) {
    const it = pub.item, mn = pub.mn;
    const res = {};
    if (it.tipo === 'quiz') {
        const ents = mn === 5 ? pub.spar.ents : entitaTutte(pub);
        let primo = null;
        for (const e of ents) {
            const r = rispostaDi(pub, priv, e);
            if (!r) { res[e] = { ok: false, pts: 0, nr: true }; segna(pub, e, false); continue; }
            const ok = +r.s === priv.cur.giusta;
            const bonus = ok ? Math.round(50 * Math.max(0, pub.T.end - r.at) / (pub.T.end - pub.T.q0)) : 0;
            const pts = mn === 5 ? 0 : ok ? 100 + bonus : 0;
            res[e] = { s: +r.s, ok, pts, ms: r.at - pub.T.q0 };
            if (mn !== 5) { punti(pub, e, pts, mn); segna(pub, e, ok); }
            if (ok && (!primo || r.at < primo.at)) primo = { e, at: r.at };
        }
        pub.esito = { giusta: priv.cur.giusta, spieg: priv.cur.spieg, res };
        if (mn === 5 && primo) pub.spar.vincitore = primo.e;
    } else if (it.tipo === 'live') {
        if (!priv.cur.titolo) pub.esito = { saltato: true, dj: it.dj, res: {} };
        else {
            for (const e of entitaRispondono(pub)) {
                const r = rispostaDi(pub, priv, e);
                if (!r) { res[e] = { pts: 0, nr: true }; segna(pub, e, false); continue; }
                const v = valutaLive(pub, priv, r);
                res[e] = Object.assign({ t: r.t, a: r.a }, v);
                punti(pub, e, v.pts, 2); segna(pub, e, v.pts > 0);
            }
            pub.esito = { titolo: priv.cur.titolo, artista: priv.cur.artista, dj: it.dj, res };
        }
    } else if (it.tipo === 'mima') {
        const br = canzone(priv.cur.b);
        pub.esito = { titolo: br.titolo, artista: br.artista, anno: br.anno, ok: !!it.vinto, chi: it.vinto || null, pe: it.pe, pr: it.pr, giusta: (it.opts || []).indexOf(br.titolo) };
        if (!it.vinto && !it.allena) segna(pub, it.pe, false);
    } else if (it.tipo === 'parola') {
        pub.esito = { parola: it.parola, ok: !!it.vinto, chi: it.vinto || null, scelto: it.scelto || null, validi: priv.cur.validi.map(id => canzone(id)).map(b => b.titolo + ' · ' + b.artista) };
        if (pub.cfg.modo === 'solo' && !it.vinto) segna(pub, pub.players[0].id, false);
    }
    pub.stato = 'rivela';
    pub.T = { end: t + (it.tipo === 'live' ? T_LIVE_RIVELA : T_RIVELA) };
}

// ─── avanzamento a tempo ───
function avanza(pub, priv, t) {
    if (pub.stato === 'intro') { pub.ii = 0; iniziaItem(pub, priv, t); return; }
    if (pub.stato === 'q') {
        const it = pub.item;
        if (it.tipo === 'mima' && it.fase === 'prep') { it.fase = 'mima'; pub.T = { q0: t, end: t + pub.cfg.tMima * 1000 }; return; }
        if (it.tipo === 'parola' && it.fase === 'risp') { it.falliti.push(it.chi); segna(pub, it.chi, false); prossimoTurno(pub, priv, t); return; }
        chiudiItem(pub, priv, t); return;
    }
    if (pub.stato === 'rivela') {
        if (pub.mn === 5) {
            if (pub.spar.vincitore || pub.ii + 1 >= pub.ni) { fine(pub, t); return; }
        }
        if (pub.ii + 1 < pub.ni) { pub.ii++; iniziaItem(pub, priv, t); return; }
        if (pub.mn === 5) { fine(pub, t); return; }
        pub.stato = 'classifica'; pub.item = null;
        pub.T = { end: t + T_CLASS };
        return;
    }
    if (pub.stato === 'classifica') {
        if (pub.mi + 1 < pub.manche.length) { pub.mi++; iniziaManche(pub, priv, t); return; }
        // parità in testa: quiz di spareggio a risposta simultanea
        const ents = entitaTutte(pub);
        const top = Math.max(0, ...ents.map(e => pub.scores[e] || 0));
        const pari = ents.filter(e => (pub.scores[e] || 0) === top);
        if (top > 0 && pari.length > 1 && !pub.spar) {
            pub.spar = { ents: pari, vincitore: null };
            pub.mi = pub.manche.length; pub.mn = 5;
            preparaManche(pub, priv, 5);
            pub.stato = 'intro'; pub.ii = -1; pub.item = null; pub.esito = null;
            pub.T = { end: t + T_INTRO };
            return;
        }
        fine(pub, t);
    }
}
function fine(pub, t) {
    pub.phase = 'final'; pub.stato = null; pub.item = null; pub.T = {};
    const righe = entitaTutte(pub).map(e => { const s = statDi(pub, e); return { e, name: nomeEnt(pub, e), pts: pub.scores[e] || 0, m: s.m, ok: s.ok, ko: s.ko, quiz: s.quiz, audio: s.audio }; });
    righe.sort((a, b) => b.pts - a.pts || (pub.spar && b.e === pub.spar.vincitore) - (pub.spar && a.e === pub.spar.vincitore));
    pub.finale = righe;
    const best = k => { const m = Math.max(...righe.map(r => r[k])); return m > 0 ? { nomi: righe.filter(r => r[k] === m).map(r => r.name), pts: m } : null; };
    pub.migliori = { quiz: best('quiz'), audio: best('audio') };
    pub.vincitore = pub.spar && pub.spar.vincitore ? pub.spar.vincitore : (righe.length && (righe.length === 1 || righe[0].pts > righe[1].pts) ? righe[0].e : null);
}

// tutti hanno risposto: si chiude subito
function forseChiudi(pub, priv, t) {
    if (entitaRispondono(pub).every(e => priv.risp[e])) chiudiItem(pub, priv, t);
}

const def = {
    id: 'beat',
    pulisciCfg,
    usaSquadre: c => c.modo === 'squadre' || c.modo === 'festa',
    minGiocatori: c => ({ solo: 1, tutti: 2, squadre: 4, festa: 3 }[c.modo] || 2),
    fasiSenzaPausa: [],
    pausabile: pub => pub.phase === 'play',
    azzera(pub, priv) {
        pub.item = null; pub.esito = null; pub.finale = null; pub.spar = null; pub.stat = {}; pub.stato = null; pub.vincitore = null; pub.migliori = null;
        priv.usateQ = (priv.usateQ || []).slice(-150); priv.usateB = (priv.usateB || []).slice(-60); priv.items = [];
    },
    inizia(pub, priv, now) {
        if (festa(pub) && pub.teams.filter(t => t.members.length).length < 2) return { err: 'Servono almeno 2 squadre oltre al conduttore' };
        this.azzera(pub, priv);
        pub.manche = pub.cfg.manche.slice();
        pub.phase = 'play';
        for (const e of entitaTutte(pub)) { pub.scores[e] = 0; statDi(pub, e); }
        pub.mi = 0;
        const t0 = now + 4000;
        iniziaManche(pub, priv, t0);
        pub.T.start = t0;
    },
    tick(pub, priv, now) {
        if (pub.phase !== 'play') return false;
        let k = 0, cambiato = false;
        while (pub.phase === 'play' && pub.T.end && now >= pub.T.end && k < 25) {
            avanza(pub, priv, Math.max(pub.T.end, now - 1000)); k++; cambiato = true;
        }
        return cambiato;
    },
    azione(pub, priv, b, now) {
        const id = b.id, host = id === pub.hostId, e = entita(pub, id);
        const no = (msg, status = 400) => ({ err: msg, status });
        const it = pub.item;
        if (pub.phase !== 'play') return no('La partita non è in corso');
        if (pub.T.start && now < pub.T.start) return no('Si parte tra un attimo');
        const chiave = `${pub.mn}-${pub.ii}`;
        if (b.k && b.k !== chiave) return { err: 'Questa prova è già finita', status: 409, doppio: true };
        switch (b.op) {
            case 'avanti':
                if (!host) return no('Solo chi conduce', 403);
                if (pub.stato === 'q' && it.tipo === 'mima' && it.fase === 'prep') { it.fase = 'mima'; pub.T = { q0: now, end: now + pub.cfg.tMima * 1000 }; return {}; }
                if (pub.stato === 'q') { chiudiItem(pub, priv, now); return {}; }
                avanza(pub, priv, now);
                return {};
            case 'brano': {
                // il DJ scrive la canzone che fa ascoltare: la vede solo il server fino alla rivelazione
                if (pub.stato !== 'q' || it.tipo !== 'live' || it.fase !== 'scegli') return no('Non ora');
                if (id !== it.dj && !host) return no('La canzone la sceglie il DJ', 403);
                const titolo = String(b.titolo || '').replace(/\s+/g, ' ').trim().slice(0, 80);
                const artista = String(b.artista || '').replace(/\s+/g, ' ').trim().slice(0, 60);
                if (!titolo) return no('Scrivi il titolo della canzone');
                if (pub.cfg.chiedi !== 'titolo' && !artista) return no('Scrivi anche l\'artista');
                priv.cur = { titolo, artista };
                it.fase = 'ascolta';
                pub.T = { q0: now, end: now + pub.cfg.tAscolto * 1000 };
                return {};
            }
            case 'ripeti':
                if (pub.stato !== 'q' || it.tipo !== 'live' || it.fase !== 'ascolta') return no('Non c\'è un ascolto da ripetere');
                if (id !== it.dj && !host) return no('Solo il DJ o chi conduce', 403);
                priv.risp = {}; priv.prop = {}; pub.risposto = [];
                pub.T = { q0: now, end: now + pub.cfg.tAscolto * 1000 };
                return {};
            case 'correggi': {
                // in rivelazione il DJ o chi conduce può accettare una risposta scritta in modo diverso, o annullarla
                if (pub.stato !== 'rivela' || !pub.esito) return no('Non ora');
                if (it.tipo === 'live') {
                    if (id !== it.dj && !host) return no('Solo il DJ o chi conduce', 403);
                    const r = pub.esito.res[b.e];
                    if (!r || r.nr || !['t', 'a'].includes(b.campo)) return no('Dati non validi');
                    const k = b.campo === 't' ? 'tOk' : 'aOk';
                    if (r[k] === null) return no('Dati non validi');
                    const prima = r.pts;
                    r[k] = !r[k];
                    r.pts = puntiLive(pub.cfg.chiedi, r.tOk, r.aOk, r.presto);
                    punti(pub, b.e, r.pts - prima, 2);
                    if (!prima && r.pts) { statDi(pub, b.e).ok++; statDi(pub, b.e).ko--; } else if (prima && !r.pts) { statDi(pub, b.e).ok--; statDi(pub, b.e).ko++; }
                    pub.T.end = Math.max(pub.T.end, now + 6000);
                    return {};
                }
                if (it.tipo === 'parola') {
                    if (!host) return no('Solo chi conduce', 403);
                    if (!pub.esito.ok || pub.esito.annullato) return no('Niente da annullare');
                    punti(pub, pub.esito.chi, -150, 4); statDi(pub, pub.esito.chi).ok--; statDi(pub, pub.esito.chi).ko++;
                    pub.esito.ok = false; pub.esito.annullato = true;
                    pub.T.end = Math.max(pub.T.end, now + 5000);
                    return {};
                }
                return no('Non ora');
            }
            case 'proponi': case 'rispondi': {
                if (pub.stato !== 'q') return no('Tempo scaduto');
                if (now > pub.T.end) return no('Tempo scaduto');
                if (it.tipo === 'quiz' || it.tipo === 'live') {
                    if (!e) return no('Non giochi in questa partita', 403);
                    if (pub.mn === 5 && !pub.spar.ents.includes(e)) return no('Lo spareggio è tra i primi in classifica');
                    if (it.tipo === 'live') {
                        if (it.fase !== 'ascolta') return no('Aspetta che parta la canzone');
                        if (id === it.dj) return no('Sei il DJ: la canzone la conosci già!');
                        if (!entitaRispondono(pub).includes(e)) return no('Non puoi rispondere a questa prova');
                    }
                    if (priv.risp[e]) return { err: 'Risposta già inviata', status: 409, doppio: true };
                    const r = it.tipo === 'quiz' ? { s: parseInt(b.s, 10) } : { t: String(b.t || '').trim().slice(0, 80), a: String(b.a || '').trim().slice(0, 60) };
                    if (it.tipo === 'quiz' && !(r.s >= 0 && r.s < 4)) return no('Scelta non valida');
                    if (it.tipo === 'live') {
                        if (pub.cfg.chiedi !== 'artista' && !r.t) return no('Scrivi il titolo');
                        if (pub.cfg.chiedi !== 'titolo' && !r.a) return no('Scrivi l\'artista');
                    }
                    // a squadre propongono tutti, conferma il capitano
                    if (b.op === 'proponi' || !confermaPer(pub, id)) {
                        if (!aSquadre(pub)) return no('Operazione non valida');
                        (priv.prop[e] = priv.prop[e] || {})[id] = it.tipo === 'quiz' ? { s: r.s } : { t: r.t, a: r.a };
                        return { esito: { proposta: true } };
                    }
                    priv.risp[e] = Object.assign(r, { at: now, da: id });
                    if (!pub.risposto.includes(e)) pub.risposto.push(e);
                    forseChiudi(pub, priv, now);
                    return { esito: { inviata: true } };
                }
                if (it.tipo === 'mima') {
                    if (it.fase !== 'mima') return no('Aspetta che inizi l\'interpretazione');
                    if (festa(pub)) return no('Conferma il conduttore');
                    if (id === it.pr) return no('Tu stai interpretando: non puoi rispondere');
                    if (it.allena) return no('Allenamento');
                    const squadraPe = it.pe[0] === 't' ? pub.teams[+it.pe.slice(1)] : null;
                    const compagni = squadraPe && squadraPe.members.length > 1;
                    if (compagni && e !== it.pe) return no('Indovinano i compagni di squadra');
                    const chi = e;
                    const tent = it.tent[chi] || 0;
                    if (tent >= 2) return no('Hai già usato i tuoi 2 tentativi');
                    const br = canzone(priv.cur.b);
                    const ok = b.testo != null ? simile(String(b.testo).slice(0, 80), [br.titolo]) : (it.opts || [])[parseInt(b.s, 10)] === br.titolo;
                    it.tent[chi] = tent + 1;
                    if (!ok) { segna(pub, chi, false); return { esito: { ok: false, rimasti: 1 - tent } }; }
                    it.vinto = chi; it.chiId = id;
                    punti(pub, chi, 100, 3); segna(pub, chi, true);
                    if (chi !== it.pe) punti(pub, it.pe, aSquadre(pub) ? 50 : 50, 3);
                    chiudiItem(pub, priv, now);
                    return { esito: { ok: true } };
                }
                if (it.tipo === 'parola') {
                    if (it.fase !== 'risp' || it.chi !== e) return no('Non è il tuo turno');
                    if (festa(pub)) return no('Conferma il conduttore');
                    let ok = false, scelto = null;
                    if (b.testo != null) {
                        // scritta: vale una canzone legata alla parola o un titolo che la contiene (chi conduce può annullare)
                        const tx = String(b.testo).replace(/\s+/g, ' ').trim().slice(0, 80);
                        if (tx.length < 2) return no('Scrivi un titolo');
                        const v = CANZONI.filter(x => priv.cur.validi.includes(x.id)).find(x => simile(tx, [x.titolo]));
                        ok = !!v || contieneParola(tx, it.parola); scelto = v ? v.titolo : tx;
                    } else { const idb = (priv.opz[e] || [])[parseInt(b.s, 10)]; if (!idb) return no('Scelta non valida'); ok = priv.cur.validi.includes(idb); scelto = canzone(idb).titolo; }
                    if (ok) { it.vinto = e; it.scelto = scelto; punti(pub, e, 150, 4); segna(pub, e, true); chiudiItem(pub, priv, now); return { esito: { ok: true } }; }
                    it.falliti.push(e); it.ultimoErrore = { e, scelto }; segna(pub, e, false);
                    prossimoTurno(pub, priv, now);
                    return { esito: { ok: false } };
                }
                return no('Operazione non valida');
            }
            case 'buzz': {
                if (pub.stato !== 'q' || it.tipo !== 'parola') return no('Il buzzer non è attivo');
                if (!e) return no('Non giochi in questa partita', 403);
                if (it.coda.includes(e)) return { err: 'Hai già premuto', status: 409, doppio: true };
                if (it.falliti.includes(e)) return no('Hai già provato per questa parola');
                it.coda.push(e);
                if (it.fase === 'buzz') daiTurno(pub, priv, e, now);
                return { esito: { pos: it.coda.length } };
            }
            case 'via':
                if (pub.stato !== 'q' || it.tipo !== 'mima' || it.fase !== 'prep') return no('Non ora');
                if (id !== it.pr && !host) return no('Parte chi interpreta', 403);
                it.fase = 'mima';
                pub.T = { q0: now, end: now + pub.cfg.tMima * 1000 };
                return {};
            case 'passa': {
                if (pub.stato !== 'q' || it.tipo !== 'mima') return no('Non ora');
                const cap = it.pe[0] === 't' && pub.teams[+it.pe.slice(1)].cap === id;
                if (id !== it.pr && !cap && !host) return no('Può passare chi interpreta o il capitano', 403);
                chiudiItem(pub, priv, now);
                return {};
            }
            case 'giudica': {
                if (!host || !festa(pub)) return no('Giudica il conduttore', 403);
                if (pub.stato !== 'q') return no('Non ora');
                const ok = !!b.ok;
                if (it.tipo === 'mima') {
                    if (it.fase !== 'mima') return no('Aspetta che inizi l\'interpretazione');
                    if (!ok) return {};
                    it.vinto = it.pe; punti(pub, it.pe, 100, 3); segna(pub, it.pe, true);
                    chiudiItem(pub, priv, now); return {};
                }
                if (it.tipo === 'parola') {
                    if (it.fase !== 'risp') return no('Nessuno ha ancora premuto il buzzer');
                    if (ok) { it.vinto = it.chi; punti(pub, it.chi, 150, 4); segna(pub, it.chi, true); chiudiItem(pub, priv, now); return {}; }
                    it.falliti.push(it.chi); segna(pub, it.chi, false); prossimoTurno(pub, priv, now); return {};
                }
                return no('Non ora');
            }
            case 'fatto':
                if (pub.stato !== 'q' || it.tipo !== 'mima' || !it.allena) return no('Non ora');
                it.vinto = null; chiudiItem(pub, priv, now); return {};
            case 'saltaManche':
                if (!host || pub.cfg.modo !== 'solo' || pub.mn !== 3 || pub.stato === 'classifica') return no('Non ora');
                pub.stato = 'classifica'; pub.item = null; pub.T = { end: now + 1500 }; return {};
        }
        return no('Operazione sconosciuta');
    },
    vista(pub, priv, id, now) {
        const v = {}, it = pub.item, e = entita(pub, id);
        if (pub.phase !== 'play' || !it) return v;
        v.k = `${pub.mn}-${pub.ii}`;
        if (pub.stato === 'q') {
            if (e && priv.risp[e]) v.mia = priv.risp[e];
            if (e && aSquadre(pub) && priv.prop[e]) v.proposte = Object.entries(priv.prop[e]).map(([pid, x]) => Object.assign({ chi: nome(pub, pid) }, x));
            if (it.tipo === 'live') {
                if (id === it.dj && priv.cur.titolo) v.mioBrano = priv.cur;
                v.confermo = confermaPer(pub, id) && id !== it.dj;
            }
            if (it.tipo === 'mima') {
                if (id === it.pr || (festa(pub) && id === pub.hostId)) {
                    const br = canzone(priv.cur.b);
                    v.segreto = { titolo: br.titolo, artista: br.artista, anno: br.anno };
                }
            }
            if (it.tipo === 'parola') {
                if (e && it.chi === e && priv.opz[e]) v.opz = priv.opz[e].map(x => canzone(x).titolo);
                if (festa(pub) && id === pub.hostId) v.esempi = priv.cur.validi.map(x => canzone(x)).map(b => b.titolo + ' · ' + b.artista);
            }
            if (it.tipo === 'quiz') v.confermo = confermaPer(pub, id);
        }
        return v;
    },
    entra(pub, priv, id) {
        if (pub.phase !== 'play') return;
        const e = entita(pub, id);
        if (e && pub.scores[e] == null) { pub.scores[e] = 0; statDi(pub, e); }
    }
};

module.exports = { def, pulisciCfg, entita, MANCHE };
