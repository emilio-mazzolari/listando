// Beat Battle: party game musicale in quattro manche (quiz, ascolto, tararea o mima, canta con la parola).
// Il server sceglie domande e brani, tiene le soluzioni in priv, decide l'ordine del buzzer e calcola i punti.
const { mescola, nome, squadraDi } = require('./_srvgiochi');
const DATI = require('./_beat-dati');
const { DOMANDE, BRANI, ARTISTI, PAROLE, GENERI, DECENNI, musica, simile } = DATI;

const T_INTRO = 5000, T_RIVELA = 7000, T_CLASS = 9000, T_PREP = 15000, T_BUZZ = 15000, T_AUDIO_PRIMA = 2500;
const MANCHE = { 1: 'Quiz musicale', 2: 'Ascolta e indovina', 3: 'Tararea o mima', 4: 'Canta con la parola', 5: 'Spareggio' };
const ESTRATTI = [3, 6, 10];

function pulisciCfg(c, vecchia) {
    const v = Object.assign({ modo: 'squadre', squadre: 2, maxPl: 12, manche: [1, 2, 3, 4], nQuiz: 10, tQuiz: 15, nAudio: 8, variante: 'scelta', chiedi: 'titolo', nMima: 4, tMima: 30, stile: 'libera', nParole: 8, tBuzz: 10, diff: 'misto', generi: [], dec: 'tutti' }, vecchia || {}, c || {});
    const num = (x, a, b, d) => { x = parseInt(x, 10); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
    const tra = (x, l, d) => l.includes(x) ? x : d;
    const modo = tra(v.modo, ['solo', 'tutti', 'squadre', 'festa'], 'squadre');
    let manche = (Array.isArray(v.manche) ? v.manche : []).map(Number).filter(n => [1, 2, 3, 4].includes(n));
    manche = [...new Set(manche)].sort();
    if (!manche.length) manche = [1, 2, 3, 4];
    const generi = (Array.isArray(v.generi) ? v.generi : []).filter(g => GENERI.some(x => x[0] === g));
    return {
        modo,
        squadre: num(v.squadre, 2, 4, 2),
        maxPl: modo === 'solo' ? 1 : num(v.maxPl, 2, 12, 12),
        manche,
        nQuiz: num(v.nQuiz, 3, 20, 10),
        tQuiz: tra(+v.tQuiz, [10, 15, 20, 30], 15),
        nAudio: num(v.nAudio, 3, 12, 8),
        variante: tra(v.variante, ['scelta', 'scritta', 'indizio'], 'scelta'),
        chiedi: tra(v.chiedi, ['titolo', 'artista', 'entrambi'], 'titolo'),
        nMima: num(v.nMima, 1, 6, 4),
        tMima: tra(+v.tMima, [20, 30, 45, 60], 30),
        stile: tra(v.stile, ['tararea', 'mima', 'libera'], 'libera'),
        nParole: num(v.nParole, 3, 12, 8),
        tBuzz: tra(+v.tBuzz, [5, 10, 15], 10),
        diff: tra(v.diff, ['facile', 'medio', 'difficile', 'misto'], 'misto'),
        generi: generi.length === GENERI.length ? [] : generi,
        dec: v.dec === 'tutti' || DECENNI.includes(v.dec) ? v.dec : 'tutti',
        hostFuori: modo === 'festa'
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
function scegli(lista, cfg, n, usate, campoDec) {
    const g = cfg.generi.length ? cfg.generi : null;
    const liv = livelloDiff(cfg.diff);
    const libere = lista.filter(x => !usate.includes(x.id));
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
    if (mn === 1) priv.items = scegli(DOMANDE, c, c.nQuiz, priv.usateQ, 'dec').map(q => ({ q: q.id }));
    else if (mn === 2) priv.items = scegli(BRANI, c, c.nAudio, priv.usateB, 'dec').map(b => ({ b: b.id }));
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
        const brani = scegli(BRANI, c, prove.length, priv.usateB, 'dec');
        priv.items = prove.map((p, i) => Object.assign(p, { b: brani[i].id }));
    } else if (mn === 4) priv.items = mescola(PAROLE).slice(0, c.nParole).map(p => ({ parola: p }));
    else if (mn === 5) priv.items = scegli(DOMANDE, Object.assign({}, c, { diff: 'misto' }), 3, priv.usateQ, 'dec').map(q => ({ q: q.id }));
    pub.ni = priv.items.length;
}
function iniziaManche(pub, priv, t) {
    pub.mn = pub.manche[pub.mi];
    preparaManche(pub, priv, pub.mn);
    pub.stato = 'intro'; pub.ii = -1; pub.item = null; pub.esito = null;
    pub.T = { end: t + T_INTRO };
}

// opzioni di risposta: la giusta più tre diverse; in facile da generi diversi, in difficile dello stesso genere
function opzioniTitoli(br, cfg, n = 4) {
    const altri = BRANI.filter(x => x.id !== br.id);
    let pool = cfg.diff === 'difficile' ? altri.filter(x => x.genere === br.genere) : cfg.diff === 'facile' ? altri.filter(x => x.genere !== br.genere) : altri;
    if (pool.length < n - 1) pool = altri;
    const scelte = [];
    for (const x of mescola(pool)) { if (scelte.length >= n - 1) break; if (cfg.diff === 'facile' && scelte.some(s => s.genere === x.genere)) continue; scelte.push(x); }
    for (const x of mescola(altri)) { if (scelte.length >= n - 1) break; if (!scelte.includes(x)) scelte.push(x); }
    return mescola([br].concat(scelte));
}
function opzioniArtisti(br) { return mescola([br.artista].concat(mescola(ARTISTI.filter(a => a !== br.artista)).slice(0, 3))); }

function iniziaItem(pub, priv, t) {
    const c = pub.cfg, it = priv.items[pub.ii];
    pub.stato = 'q'; pub.risposto = []; pub.esito = null;
    priv.risp = {}; priv.prop = {}; priv.liv = {}; priv.opz = {};
    if (pub.mn === 1 || pub.mn === 5) {
        const q = DOMANDE.find(x => x.id === it.q);
        const ord = mescola([0, 1, 2, 3]);
        pub.item = { tipo: 'quiz', q: q.q, opts: ord.map(i => q.opts[i]), cat: q.cat };
        priv.cur = { giusta: ord.indexOf(0), spieg: q.spieg };
        pub.T = { q0: t, end: t + c.tQuiz * 1000 };
    } else if (pub.mn === 2) {
        const br = BRANI.find(x => x.id === it.b);
        const item = { tipo: 'audio', var: c.variante, chiedi: c.chiedi };
        priv.cur = { b: br.id };
        if (c.variante !== 'scritta') {
            if (c.chiedi !== 'artista') { const o = opzioniTitoli(br, c); item.optsT = o.map(x => x.titolo); priv.cur.t = o.indexOf(br); }
            if (c.chiedi !== 'titolo') { const o = opzioniArtisti(br); item.optsA = o; priv.cur.a = o.indexOf(br.artista); }
        }
        if (c.diff === 'facile') item.genere = (GENERI.find(g => g[0] === br.genere) || [])[1];
        pub.item = item;
        const risposta = c.variante === 'scritta' ? 30 : c.variante === 'indizio' ? 22 : 20;
        pub.T = { play: t + T_AUDIO_PRIMA, q0: t + T_AUDIO_PRIMA, end: t + T_AUDIO_PRIMA + (c.variante === 'indizio' ? 3 : 10) * 1000 + risposta * 1000 };
    } else if (pub.mn === 3) {
        const br = BRANI.find(x => x.id === it.b);
        const opz = opzioniTitoli(br, Object.assign({}, c, { diff: 'medio' }), c.stile === 'mima' ? 6 : 4);
        pub.item = { tipo: 'mima', pe: it.pe, pr: it.pr, stile: c.stile, fase: 'prep', tent: {}, allena: c.modo === 'solo' };
        if (!festa(pub) && c.modo !== 'solo') pub.item.opts = opz.map(x => x.titolo);
        priv.cur = { b: br.id, opz: opz.map(x => x.id) };
        pub.T = { end: t + T_PREP };
    } else if (pub.mn === 4) {
        pub.item = { tipo: 'parola', parola: it.parola, fase: 'buzz', coda: [], chi: null, falliti: [] };
        priv.cur = { validi: BRANI.filter(b => b.parole.includes(it.parola)).map(b => b.id) };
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
        let altri = mescola(BRANI.filter(b => !priv.cur.validi.includes(b.id) && !gia.includes(b.id)));
        if (altri.length < 3) altri = mescola(BRANI.filter(b => !priv.cur.validi.includes(b.id)));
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
    // squadra senza conferma del capitano: vale la proposta più votata dai compagni
    if (e[0] === 't' && aSquadre(pub) && priv.prop[e]) { const m = maggioranza(priv.prop[e]); if (m) return Object.assign({ at: pub.T.end, auto: true }, m); }
    return null;
}
function valutaAudio(pub, priv, r) {
    const br = BRANI.find(x => x.id === priv.cur.b), c = pub.cfg;
    const tOk = c.chiedi === 'artista' ? null : c.variante === 'scritta' ? simile(r.t, [br.titolo].concat(br.varianti)) : +r.t === priv.cur.t;
    const aOk = c.chiedi === 'titolo' ? null : c.variante === 'scritta' ? simile(r.a, [br.artista]) : +r.a === priv.cur.a;
    let pts = (tOk ? 100 : 0) + (aOk ? 50 : 0);
    const tutto = tOk !== false && aOk !== false && pts > 0;
    const liv = r.liv || 1;
    if (tutto && liv === 1 && (c.variante === 'indizio' || c.chiedi === 'entrambi')) pts += 50;
    if (liv === 3) pts = Math.round(pts / 2);
    return { tOk, aOk, pts, liv };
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
    } else if (it.tipo === 'audio') {
        const br = BRANI.find(x => x.id === priv.cur.b);
        for (const e of entitaTutte(pub)) {
            const r = rispostaDi(pub, priv, e);
            if (!r) { res[e] = { pts: 0, nr: true }; segna(pub, e, false); continue; }
            const v = valutaAudio(pub, priv, r);
            res[e] = Object.assign({ t: r.t, a: r.a }, v);
            punti(pub, e, v.pts, 2); segna(pub, e, v.pts > 0);
        }
        pub.esito = { titolo: br.titolo, artista: br.artista, genere: (GENERI.find(g => g[0] === br.genere) || [])[1], dec: br.dec, giustaT: priv.cur.t, giustaA: priv.cur.a, res };
    } else if (it.tipo === 'mima') {
        const br = BRANI.find(x => x.id === priv.cur.b);
        pub.esito = { titolo: br.titolo, artista: br.artista, ok: !!it.vinto, chi: it.vinto || null, pe: it.pe, pr: it.pr, giusta: (it.opts || []).indexOf(br.titolo) };
        if (!it.vinto && !it.allena) segna(pub, it.pe, false);
    } else if (it.tipo === 'parola') {
        pub.esito = { parola: it.parola, ok: !!it.vinto, chi: it.vinto || null, scelto: it.scelto || null, validi: priv.cur.validi.map(id => BRANI.find(b => b.id === id).titolo) };
        if (pub.cfg.modo === 'solo' && !it.vinto) segna(pub, pub.players[0].id, false);
    }
    pub.stato = 'rivela';
    pub.T = { end: t + (it.tipo === 'audio' ? T_RIVELA + 3000 : T_RIVELA) };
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
    const ents = pub.mn === 5 ? pub.spar.ents : entitaTutte(pub);
    if (ents.every(e => priv.risp[e])) chiudiItem(pub, priv, t);
}

const def = {
    id: 'beat',
    pulisciCfg,
    usaSquadre: c => c.modo === 'squadre' || c.modo === 'festa',
    minGiocatori: c => ({ solo: 1, tutti: 2, squadre: 4, festa: 3 }[c.modo] || 2),
    pausabile: pub => pub.phase === 'play',
    azzera(pub, priv) {
        pub.item = null; pub.esito = null; pub.finale = null; pub.spar = null; pub.stat = {}; pub.stato = null; pub.vincitore = null; pub.migliori = null;
        priv.usateQ = []; priv.usateB = []; priv.items = [];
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
            case 'ripeti':
                if (!host) return no('Solo chi conduce', 403);
                if (pub.stato !== 'q' || it.tipo !== 'audio') return no('Non c\'è un ascolto da ripetere');
                priv.risp = {}; priv.prop = {}; priv.liv = {}; pub.risposto = [];
                { const durata = pub.T.end - pub.T.play; pub.T.play = now + T_AUDIO_PRIMA; pub.T.q0 = pub.T.play; pub.T.end = pub.T.play + durata; }
                pub.ripetuto = (pub.ripetuto || 0) + 1;
                return {};
            case 'proponi': case 'rispondi': {
                if (pub.stato !== 'q') return no('Tempo scaduto');
                if (now > pub.T.end) return no('Tempo scaduto');
                if (it.tipo === 'quiz' || it.tipo === 'audio') {
                    if (!e) return no('Non giochi in questa partita', 403);
                    if (pub.mn === 5 && !pub.spar.ents.includes(e)) return no('Lo spareggio è tra i primi in classifica');
                    if (it.tipo === 'audio' && now < pub.T.play) return no('Aspetta l\'ascolto');
                    if (priv.risp[e]) return { err: 'Risposta già inviata', status: 409, doppio: true };
                    const r = it.tipo === 'quiz' ? { s: parseInt(b.s, 10) } : { t: b.t, a: b.a, liv: priv.liv[e] || 1 };
                    if (it.tipo === 'quiz' && !(r.s >= 0 && r.s < 4)) return no('Scelta non valida');
                    if (it.tipo === 'audio') {
                        if (pub.cfg.variante === 'scritta') { r.t = String(r.t || '').slice(0, 80); r.a = String(r.a || '').slice(0, 80); }
                        else { r.t = r.t == null ? null : parseInt(r.t, 10); r.a = r.a == null ? null : parseInt(r.a, 10); }
                        if (pub.cfg.chiedi !== 'artista' && (r.t === null || r.t === '')) return no('Scegli il titolo');
                        if (pub.cfg.chiedi !== 'titolo' && (r.a === null || r.a === '')) return no('Scegli l\'artista');
                    }
                    // a squadre propongono tutti, conferma il capitano
                    if (b.op === 'proponi' || !capitano(pub, id)) {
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
                    const br = BRANI.find(x => x.id === priv.cur.b);
                    const ok = b.testo != null ? simile(String(b.testo).slice(0, 80), [br.titolo].concat(br.varianti)) : (it.opts || [])[parseInt(b.s, 10)] === br.titolo;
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
                    if (b.testo != null) { const tx = String(b.testo).slice(0, 80); const v = BRANI.filter(x => priv.cur.validi.includes(x.id)).find(x => simile(tx, [x.titolo].concat(x.varianti))); ok = !!v; scelto = v ? v.titolo : tx; }
                    else { const idb = (priv.opz[e] || [])[parseInt(b.s, 10)]; if (!idb) return no('Scelta non valida'); ok = priv.cur.validi.includes(idb); scelto = BRANI.find(x => x.id === idb).titolo; }
                    if (ok) { it.vinto = e; it.scelto = scelto; punti(pub, e, 150, 4); segna(pub, e, true); chiudiItem(pub, priv, now); return { esito: { ok: true } }; }
                    it.falliti.push(e); it.ultimoErrore = { e, scelto }; segna(pub, e, false);
                    prossimoTurno(pub, priv, now);
                    return { esito: { ok: false } };
                }
                return no('Operazione non valida');
            }
            case 'estendi': {
                if (pub.stato !== 'q' || it.tipo !== 'audio' || pub.cfg.variante !== 'indizio') return no('Non disponibile');
                if (!e) return no('Non giochi in questa partita', 403);
                if (priv.risp[e]) return no('Hai già risposto');
                const l = priv.liv[e] || 1;
                if (l >= 3) return no('Hai già ascoltato tutto l\'estratto');
                priv.liv[e] = l + 1;
                return { esito: { liv: l + 1 } };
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
            if (it.tipo === 'audio') {
                const liv = (e && priv.liv[e]) || 1;
                v.liv = liv;
                v.brano = musica(priv.cur.b, pub.cfg.variante === 'indizio' ? ESTRATTI[liv - 1] : 10);
            }
            if (it.tipo === 'mima') {
                if (id === it.pr || (festa(pub) && id === pub.hostId)) {
                    const br = BRANI.find(x => x.id === priv.cur.b);
                    v.segreto = { titolo: br.titolo, artista: br.artista, genere: (GENERI.find(g => g[0] === br.genere) || [])[1] };
                    v.brano = musica(br.id, 12);
                } else if (it.opts && it.stile !== 'mima' && it.fase === 'mima') v.opzBrani = priv.cur.opz.map(x => musica(x, 8));
            }
            if (it.tipo === 'parola') {
                if (e && it.chi === e && priv.opz[e]) v.opz = priv.opz[e].map(x => BRANI.find(b => b.id === x).titolo);
                if (festa(pub) && id === pub.hostId) v.esempi = priv.cur.validi.map(x => BRANI.find(b => b.id === x).titolo);
            }
        } else if (pub.stato === 'rivela' && (it.tipo === 'audio' || it.tipo === 'mima')) v.brano = musica(priv.cur.b);
        return v;
    },
    entra(pub, priv, id) {
        if (pub.phase !== 'play') return;
        const e = entita(pub, id);
        if (e && pub.scores[e] == null) { pub.scores[e] = 0; statDi(pub, e); }
    }
};

module.exports = { def, pulisciCfg, entita, MANCHE };
