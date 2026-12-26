// Mondi Immaginari: un narratore descrive una carta, gli altri provano a confonderlo con le loro.
// Le mani, la carta del narratore e i voti restano sul server fino alla rivelazione.
const { CARTE } = require('../giochi-mondi-carte.js');
const { mescola, nome, squadraDi } = require('./_srvgiochi');

const MANO = 6;
const ESITO_MS = 14000;
const SOLO_ESITO_MS = 6000;
const TEMPI = { nessuno: null, normale: [120, 60, 60], lampo: [40, 25, 25], tempo: [30, 20, 20] };
const TAG_CARTE = Object.fromEntries(CARTE.map(c => [c.id, c.tag]));

function pulisciCfg(c, vecchia) {
    const v = Object.assign({ modo: 'classico', fine: 'punti', obiettivo: 30, giri: 2, tempi: 'normale', squadre: 3, maxPl: 8, round: 8 }, vecchia || {}, c || {});
    const num = (x, a, b, d) => { x = parseInt(x, 10); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
    const modo = ['classico', 'lampo', 'parola', 'squadre', 'tempo', 'solo'].includes(v.modo) ? v.modo : 'classico';
    return {
        modo,
        fine: v.fine === 'giri' ? 'giri' : 'punti',
        obiettivo: [15, 20, 30].includes(+v.obiettivo) ? +v.obiettivo : 30,
        giri: num(v.giri, 1, 3, 2),
        tempi: modo === 'lampo' ? 'lampo' : modo === 'tempo' ? 'tempo' : (v.tempi === 'nessuno' ? 'nessuno' : 'normale'),
        squadre: num(v.squadre, 3, 4, 3),
        maxPl: modo === 'solo' ? 1 : num(v.maxPl, 3, 8, 8),
        round: num(v.round, 3, 20, 8)
    };
}
const entitaDi = (pub, id) => pub.cfg.modo === 'squadre' ? (squadraDi(pub, id) >= 0 ? 't' + squadraDi(pub, id) : null) : id;
const nomeEnt = (pub, e) => e[0] === 't' && pub.cfg.modo === 'squadre' ? 'Squadra ' + pub.teams[+e.slice(1)].name : nome(pub, e);
const capitano = (pub, id) => pub.cfg.modo !== 'squadre' || pub.teams.some(t => t.cap === id);
const tempoFase = (pub, i) => { const t = TEMPI[pub.cfg.tempi]; return t ? t[i] * 1000 : null; };
const maiuscola = s => s.charAt(0).toUpperCase() + s.slice(1);

function pesca(priv, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
        if (!priv.mazzo.length) { priv.mazzo = mescola(priv.scarti); priv.scarti = []; }
        if (!priv.mazzo.length) break;
        out.push(priv.mazzo.pop());
    }
    return out;
}
function entita(pub) {
    if (pub.cfg.modo === 'squadre') return pub.teams.map((t, i) => t.members.length ? 't' + i : null).filter(Boolean);
    return pub.players.map(p => p.id);
}

// ─── partita a più giocatori ───
function nuovoRacconto(pub, priv, now) {
    pub.narr = pub.giro[pub.turno % pub.giro.length];
    pub.phase = 'racconto';
    pub.indizio = null; pub.tavolo = null; pub.fatto = {}; pub.esito = null;
    priv.storia = null; priv.scelte = {}; priv.voti = {}; priv.tempiVoto = {}; priv.prop = {};
    const t = tempoFase(pub, 0);
    pub.T = t ? { end: now + t } : {};
}
function chiudiScelta(pub, priv, now) {
    // chi non ha scelto in tempo gioca una carta a caso
    for (const e of pub.giro) {
        if (e === pub.narr || priv.scelte[e] || !priv.mani[e] || !priv.mani[e].length) continue;
        priv.scelte[e] = priv.mani[e][Math.floor(Math.random() * priv.mani[e].length)];
        pub.fatto[e] = 'auto';
    }
    priv.owner = { [priv.storia]: pub.narr };
    for (const [e, c] of Object.entries(priv.scelte)) priv.owner[c] = e;
    pub.tavolo = mescola(Object.keys(priv.owner));
    pub.phase = 'voto';
    pub.fatto = {};
    const t = tempoFase(pub, 2);
    pub.T = t ? { end: now + t } : {};
}
function chiudiVoto(pub, priv, now) {
    const narr = pub.narr;
    const votanti = pub.giro.filter(e => e !== narr && priv.scelte[e]);
    const trovato = votanti.filter(e => priv.voti[e] === priv.storia);
    const delta = Object.fromEntries(pub.giro.map(e => [e, 0]));
    const tutti = trovato.length === votanti.length, nessuno = trovato.length === 0;
    let caso;
    if (tutti || nessuno) { caso = tutti ? 'tutti' : 'nessuno'; for (const e of votanti) delta[e] += 2; }
    else { caso = 'alcuni'; delta[narr] += 3; for (const e of trovato) delta[e] += 3; }
    // un punto per ogni voto ricevuto dalla propria carta, al massimo 3
    const ricevuti = {};
    for (const e of votanti) { const v = priv.voti[e]; if (v && v !== priv.storia) { const o = priv.owner[v]; ricevuti[o] = (ricevuti[o] || 0) + 1; } }
    for (const [o, n] of Object.entries(ricevuti)) if (o !== narr) delta[o] += Math.min(3, n);
    let lampo = null;
    if (pub.cfg.modo === 'tempo' && caso === 'alcuni') {
        lampo = trovato.slice().sort((a, b) => priv.tempiVoto[a] - priv.tempiVoto[b])[0];
        if (lampo) delta[lampo] += 1;
    }
    for (const [e, d] of Object.entries(delta)) pub.scores[e] = (pub.scores[e] || 0) + d;
    pub.esito = {
        narr, carta: priv.storia, indizio: pub.indizio, caso, delta, lampo,
        tavolo: pub.tavolo.map(c => ({ c, di: priv.owner[c], voti: votanti.filter(e => priv.voti[e] === c) }))
    };
    // si scartano le carte giocate e si ripesca
    for (const [c, e] of Object.entries(priv.owner)) {
        priv.scarti.push(c);
        if (priv.mani[e]) priv.mani[e] = priv.mani[e].filter(x => x !== c).concat(pesca(priv, 1));
    }
    pub.turno++;
    pub.classifica = Object.entries(pub.scores).map(([e, pts]) => ({ e, name: nomeEnt(pub, e), pts })).sort((a, b) => b.pts - a.pts);
    const finita = pub.cfg.fine === 'punti' ? pub.classifica.some(r => r.pts >= pub.cfg.obiettivo) : pub.turno >= pub.cfg.giri * pub.giro.length;
    pub.phase = finita ? 'final' : 'esito';
    pub.T = finita ? {} : { next: now + ESITO_MS };
}

// ─── allenamento da soli: un indizio, sei carte, trova quella giusta ───
function nuovoAllenamento(pub, priv, now) {
    for (let k = 0; k < 50; k++) {
        const target = CARTE[Math.floor(Math.random() * CARTE.length)];
        if ((priv.usate || []).includes(target.id)) continue;
        const tag = mescola(target.tag)[0];
        const esche = mescola(CARTE.filter(c => c.id !== target.id && !c.tag.includes(tag))).slice(0, 5);
        if (esche.length < 5) continue;
        priv.usate = (priv.usate || []).concat([target.id]);
        priv.target = target.id;
        pub.tavolo = mescola(esche.map(c => c.id).concat([target.id]));
        pub.indizio = maiuscola(tag);
        pub.phase = 'allena';
        pub.tentativi = [];
        pub.esito = null;
        pub.T = {};
        return;
    }
}
function chiudiAllenamento(pub, priv, now, punti) {
    pub.scores[pub.players[0].id] = (pub.scores[pub.players[0].id] || 0) + punti;
    pub.esito = { carta: priv.target, punti, tentativi: pub.tentativi, temi: TAG_CARTE[priv.target] };
    pub.phase = pub.round >= pub.cfg.round ? 'final' : 'esito';
    pub.T = pub.phase === 'esito' ? { next: now + SOLO_ESITO_MS } : {};
    pub.classifica = [{ e: pub.players[0].id, name: pub.players[0].name, pts: pub.scores[pub.players[0].id] }];
}

const def = {
    id: 'mondi',
    pulisciCfg,
    usaSquadre: c => c.modo === 'squadre',
    minGiocatori: c => c.modo === 'solo' ? 1 : 3,
    pausabile: pub => ['racconto', 'scelta', 'voto', 'allena'].includes(pub.phase),
    azzera(pub, priv) { pub.esito = null; pub.tavolo = null; pub.indizio = null; pub.classifica = null; priv.mani = {}; priv.usate = []; },
    inizia(pub, priv, now) {
        if (pub.cfg.modo === 'solo') { priv.usate = []; nuovoAllenamento(pub, priv, now); return; }
        const ents = entita(pub);
        if (ents.length < 3) return { err: pub.cfg.modo === 'squadre' ? 'Servono almeno 3 squadre con giocatori' : 'Servono almeno 3 giocatori' };
        priv.mazzo = mescola(CARTE.map(c => c.id)); priv.scarti = []; priv.mani = {};
        for (const e of ents) { priv.mani[e] = pesca(priv, MANO); pub.scores[e] = 0; }
        pub.giro = mescola(ents);
        pub.turno = 0;
        nuovoRacconto(pub, priv, now);
    },
    tick(pub, priv, now) {
        const scaduto = pub.T && pub.T.end && now >= pub.T.end;
        if (pub.phase === 'racconto' && scaduto) {
            // il narratore non ha scelto: il turno passa al prossimo
            pub.saltato = pub.narr; pub.turno++;
            nuovoRacconto(pub, priv, now); return true;
        }
        if (pub.phase === 'scelta' && scaduto) { chiudiScelta(pub, priv, now); return true; }
        if (pub.phase === 'voto' && scaduto) { chiudiVoto(pub, priv, now); return true; }
        if (pub.phase === 'esito' && now >= pub.T.next) {
            if (pub.cfg.modo === 'solo') { pub.round++; nuovoAllenamento(pub, priv, now); }
            else { pub.saltato = null; nuovoRacconto(pub, priv, now); }
            return true;
        }
        return false;
    },
    azione(pub, priv, b, now) {
        const id = b.id, e = entitaDi(pub, id);
        const no = (msg, status = 400) => ({ err: msg, status });
        const mano = e && priv.mani ? priv.mani[e] : null;
        switch (b.op) {
            case 'racconta': {
                if (pub.phase !== 'racconto' || e !== pub.narr) return no('Non sei il narratore', 403);
                if (!capitano(pub, id)) return no('La carta e l\'indizio li conferma il capitano', 403);
                const c = String(b.card || ''), ind = String(b.clue || '').trim().replace(/\s+/g, ' ').slice(0, 60);
                if (!mano.includes(c)) return no('Carta non valida');
                if (!ind) return no('Scrivi l\'indizio');
                if (pub.cfg.modo === 'parola' && /\s/.test(ind)) return no('In questa modalità l\'indizio è una sola parola');
                priv.storia = c;
                pub.indizio = ind;
                pub.phase = 'scelta';
                pub.fatto = {};
                const t = tempoFase(pub, 1);
                pub.T = t ? { end: now + t } : {};
                return {};
            }
            case 'proponi': {
                if (pub.cfg.modo !== 'squadre' || !e || !['racconto', 'scelta', 'voto'].includes(pub.phase)) return no('Non ora');
                const c = String(b.card || '');
                const ok = pub.phase === 'voto' ? pub.tavolo.includes(c) : mano.includes(c);
                if (!ok) return no('Carta non valida');
                priv.prop[e] = (priv.prop[e] || []).filter(x => x.by !== nome(pub, id)).concat([{ by: nome(pub, id), card: c, testo: String(b.testo || '').trim().slice(0, 40), fase: pub.phase }]).slice(-10);
                return {};
            }
            case 'scegli': {
                if (pub.phase !== 'scelta') return no('Non è il momento di scegliere');
                if (!e || e === pub.narr) return no('Il narratore aspetta', 403);
                if (!mano) return no('Giocherai dal prossimo turno', 403);
                if (!capitano(pub, id)) return no('La carta la conferma il capitano', 403);
                const c = String(b.card || '');
                if (!mano.includes(c)) return no('Carta non valida');
                priv.scelte[e] = c;
                pub.fatto[e] = true;
                if (pub.giro.every(x => x === pub.narr || priv.scelte[x] || !priv.mani[x])) chiudiScelta(pub, priv, now);
                return {};
            }
            case 'vota': {
                if (pub.phase !== 'voto') return no('Non è il momento di votare');
                if (!e || e === pub.narr) return no('Il narratore non vota', 403);
                if (!priv.scelte[e]) return no('Voterai dal prossimo turno', 403);
                if (!capitano(pub, id)) return no('Il voto lo conferma il capitano', 403);
                const c = String(b.card || '');
                if (!pub.tavolo.includes(c)) return no('Carta non valida');
                if (priv.owner[c] === e) return no('Non puoi votare la tua carta');
                priv.voti[e] = c;
                priv.tempiVoto[e] = now;
                pub.fatto[e] = true;
                if (pub.giro.every(x => x === pub.narr || !priv.scelte[x] || priv.voti[x])) chiudiVoto(pub, priv, now);
                return {};
            }
            case 'indovina': {
                if (pub.phase !== 'allena') return no('Non ora');
                const c = String(b.card || '');
                if (!pub.tavolo.includes(c) || pub.tentativi.includes(c)) return { err: 'Carta già provata', status: 409, doppio: true };
                pub.tentativi.push(c);
                if (c === priv.target) { chiudiAllenamento(pub, priv, now, pub.tentativi.length === 1 ? 3 : 1); return { esito: { ok: true } }; }
                if (pub.tentativi.length >= 2) { chiudiAllenamento(pub, priv, now, 0); return { esito: { ok: false, fine: true } }; }
                return { esito: { ok: false } };
            }
            case 'avanti':
                if (pub.phase !== 'esito') return { cambiato: false };
                if (pub.cfg.modo === 'solo') { pub.round++; nuovoAllenamento(pub, priv, now); }
                else { pub.saltato = null; nuovoRacconto(pub, priv, now); }
                return {};
        }
        return no('Operazione sconosciuta');
    },
    vista(pub, priv, id, now) {
        const e = entitaDi(pub, id);
        const v = { mia: e };
        if (priv.mani && e && priv.mani[e]) v.mano = priv.mani[e];
        if (e && e === pub.narr && priv.storia) v.storia = priv.storia;
        if (priv.scelte && priv.scelte[e]) v.scelta = priv.scelte[e];
        if (priv.voti && priv.voti[e]) v.voto = priv.voti[e];
        if (pub.cfg.modo === 'squadre' && priv.prop && priv.prop[e]) v.prop = priv.prop[e];
        // nel voto ognuno vede quale carta del tavolo è la sua, per non votarla
        if (pub.phase === 'voto' && priv.scelte && priv.scelte[e]) v.mia_carta = priv.scelte[e];
        return v;
    },
    entra(pub, priv, id) {
        if (pub.cfg.modo === 'squadre' || pub.phase === 'lobby' || pub.cfg.modo === 'solo' || !priv.mani) return;
        if (!priv.mani[id]) { priv.mani[id] = pesca(priv, MANO); pub.giro.push(id); pub.scores[id] = 0; }
    }
};

module.exports = { def, pulisciCfg };
