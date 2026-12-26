// Il Collegamento Segreto: tre parole, un legame nascosto. Soluzioni e indizi restano sul server.
const { ENIGMI } = require('./_collegamento-enigmi');
const { mescola, nome, squadraDi, puntiPosizione } = require('./_srvgiochi');

const BASE = [100, 75, 50, 25];
const DIFF = { facile: 'f', medio: 'm', difficile: 'd', esperto: 'e' };
const RIVELA_MS = 12000;
const PAUSA_ERRORE = 1500;
const PENALITA_LAMPO = 3000;

// ─── confronto delle risposte ───
const RIEMPITIVI = new Set(['il', 'lo', 'la', 'i', 'gli', 'le', 'l', 'un', 'uno', 'una', 'e', 'ed', 'di', 'del', 'della', 'dei', 'degli', 'delle', 'd', 'sono', 'tutti', 'tutte', 'colore', 'numero', 'a', 'al', 'alla']);
function parole(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w && !RIEMPITIVI.has(w));
}
const radice = w => w.length > 3 ? w.replace(/[aeiou]+$/, '') : w;
function chiave(s) { return parole(s).map(radice).join(' '); }
function corretta(enigma, risposta) {
    const r = chiave(risposta);
    if (!r) return false;
    return [enigma.sol].concat(enigma.alt || []).some(x => chiave(x) === r);
}

function pulisciCfg(c, vecchia) {
    const v = Object.assign({ modo: 'tutti', diff: 'misti', cats: [], round: 8, tempo: 30, indizi: 'auto', bonus: 50, squadre: 2, lampo: 60, maxPl: 12, giro: true, forza: 'normale' }, vecchia || {}, c || {});
    const num = (x, a, b, d) => { x = parseInt(x, 10); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
    return {
        modo: ['solo', 'tutti', 'squadre', 'maestro', 'lampo'].includes(v.modo) ? v.modo : 'tutti',
        diff: ['facile', 'medio', 'difficile', 'esperto', 'misti'].includes(v.diff) ? v.diff : 'misti',
        cats: Array.isArray(v.cats) ? v.cats.filter(x => typeof x === 'string').slice(0, 14) : [],
        round: num(v.round, 1, 20, 8),
        tempo: [30, 45, 60, 90].includes(+v.tempo) ? +v.tempo : 30,
        indizi: v.indizi === 'richiesta' ? 'richiesta' : 'auto',
        bonus: [0, 25, 50, 100].includes(+v.bonus) ? +v.bonus : 50,
        squadre: num(v.squadre, 2, 4, 2),
        lampo: [30, 60, 90, 120].includes(+v.lampo) ? +v.lampo : 60,
        maxPl: num(v.maxPl, 2, 12, 12),
        giro: !!v.giro,
        forza: ['facile', 'normale', 'forte'].includes(v.forza) ? v.forza : 'normale'
    };
}

const entitaDi = (pub, id) => pub.cfg.modo === 'squadre' ? (squadraDi(pub, id) >= 0 ? 't' + squadraDi(pub, id) : null) : id;
const nomeEnt = (pub, e) => e === 'app' ? "🤖 L'App" : e[0] === 't' && pub.cfg.modo === 'squadre' ? 'Squadra ' + pub.teams[+e.slice(1)].name : nome(pub, e);
// gli indizi automatici compaiono a 8, 16 e 24 secondi su 30 (in proporzione se la manche è più lunga)
function indiziAuto(pub, now) {
    if (pub.cfg.indizi !== 'auto' || !pub.T.start) return 0;
    const f = (now - pub.T.start) / (pub.cfg.tempo * 1000);
    return [8 / 30, 16 / 30, 24 / 30].filter(x => f >= x).length;
}
function totManche(pub) { return pub.cfg.modo === 'maestro' && pub.cfg.giro ? pub.order.length : pub.cfg.round; }

function scegliEnigma(pub, priv) {
    const c = pub.cfg;
    const usati = new Set(priv.usati);
    let pool = ENIGMI.filter(e => !usati.has(e.id));
    if (c.diff !== 'misti') pool = pool.filter(e => e.diff === DIFF[c.diff]);
    if (c.cats.length) pool = pool.filter(e => c.cats.includes(e.cat));
    const extra = (priv.extra || []).filter(e => !usati.has(e.id));
    // gli enigmi aggiunti dall'amministratore escono per primi
    if (extra.length) return extra[0];
    if (!pool.length) pool = ENIGMI.filter(e => !usati.has(e.id));
    if (!pool.length) { priv.usati = []; pool = ENIGMI; }
    return mescola(pool)[0];
}

function partecipanti(pub) {
    if (pub.cfg.modo === 'squadre') return pub.teams.map((t, i) => t.members.length ? 't' + i : null).filter(Boolean);
    const ids = pub.players.map(p => p.id).filter(id => !(pub.cfg.modo === 'maestro' && id === pub.creatore));
    return pub.cfg.modo === 'solo' ? ids.concat(['app']) : ids;
}

function iniziaManche(pub, priv, now) {
    pub.last = null;
    if (pub.cfg.modo === 'maestro') {
        pub.creatore = pub.order[(pub.round - 1) % pub.order.length];
        if (!pub.players.some(p => p.id === pub.creatore)) pub.creatore = pub.players[0].id;
        pub.phase = 'crea';
        pub.T = {};
        priv.enigma = null;
        return;
    }
    if (pub.cfg.modo === 'lampo') {
        // stessa sequenza per tutti, così la sfida è alla pari
        priv.seq = [];
        for (let i = 0; i < 40; i++) { const e = scegliEnigma(pub, priv); priv.seq.push(e); priv.usati.push(e.id); }
        priv.lp = Object.fromEntries(partecipanti(pub).map(e => [e, { idx: 0, ok: 0, wrong: 0, lock: 0, tent: [] }]));
        pub.prog = Object.fromEntries(Object.keys(priv.lp).map(e => [e, { ok: 0 }]));
        pub.phase = 'lampo';
        pub.T = { start: now + 4000, end: now + 4000 + pub.cfg.lampo * 1000 };
        return;
    }
    avviaEnigma(pub, priv, scegliEnigma(pub, priv), now);
}
function avviaEnigma(pub, priv, enigma, now) {
    priv.enigma = enigma;
    priv.usati.push(enigma.id);
    pub.enigma = { words: enigma.words, cat: enigma.cat, diff: enigma.diff, nh: enigma.hints.length, id: enigma.id };
    priv.stato = {};
    pub.prog = {};
    for (const e of partecipanti(pub)) { priv.stato[e] = { req: 0, wrong: 0, last: 0, tent: [], sugg: [] }; pub.prog[e] = { solved: false }; }
    pub.phase = 'play';
    pub.T = { start: now + 3000, end: now + 3000 + pub.cfg.tempo * 1000 };
    if (pub.cfg.modo === 'solo') pianificaApp(pub, priv, enigma);
}

// l'avversario virtuale: indovina più spesso gli enigmi facili, e più in fretta se è forte
const APP_PROB = { f: .85, m: .7, d: .5, e: .35 };
const APP_FORZA = { facile: { k: .7, da: .55, a: .95 }, normale: { k: 1, da: .35, a: .85 }, forte: { k: 1.25, da: .2, a: .65 } };
function pianificaApp(pub, priv, enigma) {
    const f = APP_FORZA[pub.cfg.forza] || APP_FORZA.normale;
    const ok = Math.random() < Math.min(.95, (APP_PROB[enigma.diff] || .6) * f.k);
    priv.T = priv.T || {};
    priv.T.app = ok ? pub.T.start + Math.round((f.da + Math.random() * (f.a - f.da)) * pub.cfg.tempo * 1000) : null;
    priv.appWrong = Math.random() < .3 ? 1 : 0;
}
function mossaApp(pub, priv, now) {
    const s = priv.stato && priv.stato.app;
    if (!s || s.ok || !priv.T || !priv.T.app || now < priv.T.app) return false;
    const h = Math.min(priv.enigma.hints.length, indiziAuto(pub, priv.T.app));
    const vel = Math.round(20 * Math.max(0, pub.T.end - priv.T.app) / (pub.cfg.tempo * 1000));
    s.ok = true; s.t = priv.T.app - pub.T.start; s.hints = h; s.wrong = priv.appWrong || 0;
    s.pts = Math.max(0, (BASE[h] ?? 25) + vel - 5 * s.wrong);
    pub.prog.app.solved = true;
    priv.T.app = null;
    return true;
}

function chiudiManche(pub, priv, now) {
    let righe;
    if (pub.phase === 'lampo') {
        righe = Object.entries(priv.lp).map(([e, s]) => ({ e, name: nomeEnt(pub, e), ok: s.ok, wrong: s.wrong, pts: s.ok * 100, solved: s.ok > 0 }));
        righe.sort((a, b) => b.ok - a.ok || a.wrong - b.wrong);
        puntiPosizione(righe, (a, b) => a.ok === b.ok && a.wrong === b.wrong).forEach(r => { r.place = r.ok ? r.place : null; r.pts = r.ok * 100; });
        pub.last = { lampo: true, cl: righe, seq: priv.seq.slice(0, Math.max(...righe.map(r => r.ok + 1), 1) + 2).map(x => ({ words: x.words, sol: x.sol, spieg: x.spieg })) };
    } else {
        const en = priv.enigma;
        righe = Object.entries(priv.stato).map(([e, s]) => ({ e, name: nomeEnt(pub, e), solved: !!s.ok, pts: s.pts || 0, t: s.ok ? s.t : null, hints: s.ok ? s.hints : null, wrong: s.wrong }));
        righe.sort((a, b) => b.pts - a.pts || (a.t ?? 1e9) - (b.t ?? 1e9));
        let posto = 0;
        righe.forEach((r, i) => { if (i === 0 || r.pts !== righe[i - 1].pts) posto = i; r.place = r.solved ? posto + 1 : null; });
        let bonus = 0;
        if (pub.cfg.modo === 'maestro') {
            const n = righe.filter(r => r.solved).length;
            // premiato solo se l'enigma era risolvibile ma non banale
            if (n > 0 && n < righe.length) bonus = pub.cfg.bonus;
            if (pub.creatoreSaltato) bonus = 0;
        }
        pub.last = { words: en.words, sol: en.sol, alt: en.alt, hints: en.hints, spieg: en.spieg, id: en.id, cl: righe, creatore: pub.cfg.modo === 'maestro' && !pub.creatoreSaltato ? pub.creatore : null, bonus, cat: en.cat };
        if (bonus) righe.push({ e: pub.creatore, name: nome(pub, pub.creatore), solved: false, pts: bonus, creatore: true });
    }
    for (const r of righe) {
        const s = pub.scores[r.e] || (pub.scores[r.e] = { pts: 0, ok: 0, tempo: 0 });
        s.pts += r.pts;
        if (r.solved) { s.ok += pub.phase === 'lampo' ? r.ok : 1; s.tempo += r.t || 0; }
    }
    pub.finale = Object.entries(pub.scores).map(([e, s]) => Object.assign({ e, name: nomeEnt(pub, e) }, s)).sort((a, b) => b.pts - a.pts || b.ok - a.ok || a.tempo - b.tempo);
    pub.phase = pub.round >= totManche(pub) ? 'final' : 'reveal';
    pub.T = pub.phase === 'reveal' ? { next: now + RIVELA_MS } : {};
    priv.enigma = null;
}

const def = {
    id: 'collegamento',
    pulisciCfg,
    usaSquadre: c => c.modo === 'squadre',
    minGiocatori: c => c.modo === 'solo' ? 1 : 2,
    pausabile: pub => ['play', 'lampo', 'crea'].includes(pub.phase),
    azzera(pub, priv) { priv.usati = []; priv.extra = priv.extra || []; pub.last = null; pub.prog = null; pub.enigma = null; pub.finale = null; },
    inizia(pub, priv, now) {
        priv.usati = priv.usati || [];
        iniziaManche(pub, priv, now);
    },
    tick(pub, priv, now) {
        if (pub.phase === 'play' || pub.phase === 'lampo') {
            const mossa = pub.phase === 'play' && mossaApp(pub, priv, Math.min(now, pub.T.end));
            const finiti = pub.phase === 'play' && Object.values(pub.prog).every(p => p.solved);
            if (now >= pub.T.end || finiti) { chiudiManche(pub, priv, now); return true; }
            if (mossa) return true;
        }
        if (pub.phase === 'reveal' && now >= pub.T.next) { pub.round++; iniziaManche(pub, priv, now); return true; }
        return false;
    },
    azione(pub, priv, b, now) {
        const id = b.id, host = id === pub.hostId;
        const no = (msg, status = 400) => ({ err: msg, status });
        const e = entitaDi(pub, id);
        switch (b.op) {
            case 'addEnigma': {
                if (!host) return no('Solo l\'amministratore', 403);
                const en = validaEnigma(b.enigma);
                if (en.err) return no(en.err);
                priv.extra = (priv.extra || []).concat([Object.assign(en, { id: 'x' + now.toString(36) + (priv.extra || []).length, cat: 'stanza', diff: 'm' })]).slice(-50);
                pub.nExtra = priv.extra.length;
                return {};
            }
            case 'crea': {
                if (pub.phase !== 'crea' || id !== pub.creatore) return no('Non è il tuo turno di creare', 403);
                const en = validaEnigma(b.enigma);
                if (en.err) return no(en.err);
                pub.creatoreSaltato = false;
                avviaEnigma(pub, priv, Object.assign(en, { id: 'm' + now.toString(36), cat: 'giocatori', diff: 'm' }), now);
                return {};
            }
            case 'salta': {
                if (pub.phase !== 'crea' || (!host && id !== pub.creatore)) return no('Non consentito', 403);
                pub.creatoreSaltato = true;
                avviaEnigma(pub, priv, scegliEnigma(pub, priv), now);
                return {};
            }
            case 'indizio': {
                if (pub.phase !== 'play' || !priv.stato[e]) return no('Non ora');
                const s = priv.stato[e];
                if (s.ok) return no('Hai già indovinato');
                if (s.req >= priv.enigma.hints.length) return no('Non ci sono altri indizi');
                s.req = Math.max(s.req, indiziAuto(pub, now)) + 1;
                return {};
            }
            case 'suggerisci': {
                if (pub.phase !== 'play' || pub.cfg.modo !== 'squadre' || !priv.stato[e]) return no('Non ora');
                const t = String(b.text || '').trim().slice(0, 40);
                if (!t) return no('Scrivi un suggerimento');
                priv.stato[e].sugg = priv.stato[e].sugg.concat([{ by: nome(pub, id), text: t }]).slice(-12);
                return {};
            }
            case 'risposta': {
                const testo = String(b.text || '').trim().slice(0, 60);
                if (!testo) return no('Scrivi una risposta');
                if (pub.phase === 'lampo') return rispostaLampo(pub, priv, e, testo, now, b.skip);
                if (pub.phase !== 'play') return no('La manche non è in corso');
                if (now < pub.T.start) return no('Aspetta il via!');
                if (now >= pub.T.end) return no('⏰ Tempo scaduto');
                if (!e || !priv.stato[e]) return no(pub.cfg.modo === 'maestro' && id === pub.creatore ? 'Hai creato tu l\'enigma!' : 'Giocherai dalla prossima manche', 403);
                if (pub.cfg.modo === 'squadre' && pub.teams[+e.slice(1)].cap !== id) return no('La risposta la conferma il capitano: tu puoi suggerirla', 403);
                const s = priv.stato[e];
                if (s.ok) return no('Hai già indovinato!');
                if (now - s.last < PAUSA_ERRORE) return { err: 'Un attimo…', status: 429, doppio: true };
                if (s.tent.some(x => chiave(x) === chiave(testo))) return { err: 'Hai già provato questa risposta', status: 409, doppio: true };
                if (corretta(priv.enigma, testo)) {
                    const totale = pub.cfg.tempo * 1000;
                    const h = Math.min(priv.enigma.hints.length, Math.max(indiziAuto(pub, now), s.req));
                    const vel = Math.round(20 * Math.max(0, pub.T.end - now) / totale);
                    s.ok = true; s.t = now - pub.T.start; s.hints = h;
                    s.pts = Math.max(0, (BASE[h] ?? 25) + vel - 5 * s.wrong);
                    s.tent.push(testo);
                    pub.prog[e].solved = true;
                    // da soli non si aspetta: l'app completa subito la mossa che aveva in programma
                    if (pub.cfg.modo === 'solo' && priv.T && priv.T.app && Object.entries(pub.prog).every(([k, p]) => k === 'app' || p.solved)) mossaApp(pub, priv, priv.T.app);
                    if (Object.values(pub.prog).every(p => p.solved)) chiudiManche(pub, priv, now);
                    return { esito: { ok: true, pts: s.pts, hints: h, vel } };
                }
                s.wrong++; s.last = now; s.tent.push(testo);
                return { esito: { ok: false } };
            }
            case 'avanti':
                if (pub.phase !== 'reveal') return { cambiato: false };
                pub.round++; iniziaManche(pub, priv, now);
                return {};
            case 'segnala': {
                const en = pub.last && pub.last.id ? pub.last.id : pub.enigma && pub.enigma.id;
                if (!en) return no('Nessun enigma da segnalare');
                return { segnala: { gioco: 'collegamento', ref: en, nota: String(b.nota || '').slice(0, 200), da: nome(pub, id) }, cambiato: false };
            }
        }
        return no('Operazione sconosciuta');
    },
    vista(pub, priv, id, now) {
        const e = entitaDi(pub, id);
        const v = {};
        if (pub.phase === 'play' && priv.enigma) {
            if (pub.cfg.modo === 'maestro' && id === pub.creatore) {
                v.mioEnigma = priv.enigma;
                v.tutti = Object.fromEntries(Object.entries(priv.stato).map(([k, s]) => [k, { tent: s.tent, ok: !!s.ok, pts: s.pts || 0 }]));
            }
            const s = e && priv.stato[e];
            const visti = Math.min(priv.enigma.hints.length, Math.max(indiziAuto(pub, now), s ? s.req : 0));
            v.hints = now >= pub.T.start ? priv.enigma.hints.slice(0, s && s.ok ? priv.enigma.hints.length : visti) : [];
            if (s) v.mio = { tent: s.tent, wrong: s.wrong, ok: !!s.ok, pts: s.pts || 0, req: s.req, hintsUsati: s.ok ? s.hints : null, sugg: s.sugg };
        }
        if (pub.phase === 'lampo' && priv.lp && e && priv.lp[e]) {
            const s = priv.lp[e];
            const en = priv.seq[s.idx];
            v.lampo = { idx: s.idx, ok: s.ok, wrong: s.wrong, lock: s.lock, words: now >= pub.T.start && en ? en.words : null, cat: en && en.cat, prima: s.prima || null };
        }
        return v;
    },
    entra(pub, priv, id) {
        // chi arriva a partita in corso a squadre entra subito nella sua squadra
    }
};

function rispostaLampo(pub, priv, e, testo, now, salta) {
    const s = priv.lp && priv.lp[e];
    if (!s) return { err: 'Giocherai dalla prossima manche', status: 403 };
    if (now < pub.T.start) return { err: 'Aspetta il via!' };
    if (now >= pub.T.end) return { err: '⏰ Tempo scaduto' };
    if (now < s.lock) return { err: 'Penalità: aspetta qualche secondo', status: 429, doppio: true };
    const en = priv.seq[s.idx];
    if (!en) return { err: 'Hai finito gli enigmi!' };
    if (salta) { s.prima = { words: en.words, sol: en.sol, saltato: true }; s.idx++; s.lock = now + PENALITA_LAMPO; return { esito: { saltato: true, sol: en.sol } }; }
    if (corretta(en, testo)) {
        s.ok++; s.prima = { words: en.words, sol: en.sol }; s.idx++;
        pub.prog[e].ok = s.ok;
        return { esito: { ok: true, sol: en.sol } };
    }
    s.wrong++; s.lock = now + PENALITA_LAMPO;
    return { esito: { ok: false } };
}

function validaEnigma(x) {
    x = x || {};
    const words = (Array.isArray(x.words) ? x.words : []).map(w => String(w || '').trim().slice(0, 40));
    if (words.length !== 3 || words.some(w => !w)) return { err: 'Servono tre parole' };
    if (new Set(words.map(w => w.toLowerCase())).size !== 3) return { err: 'Le tre parole devono essere diverse' };
    const sol = String(x.sol || '').trim().slice(0, 40);
    if (!sol) return { err: 'Scrivi la soluzione' };
    if (words.some(w => chiave(w) === chiave(sol))) return { err: 'La soluzione non può essere una delle tre parole' };
    const alt = (Array.isArray(x.alt) ? x.alt : String(x.alt || '').split(',')).map(a => String(a).trim().slice(0, 40)).filter(Boolean).slice(0, 8);
    const hints = (Array.isArray(x.hints) ? x.hints : []).map(h => String(h || '').trim().slice(0, 100)).filter(Boolean).slice(0, 3);
    const spieg = String(x.spieg || '').trim().slice(0, 300);
    return { words, sol, alt, hints, spieg };
}

module.exports = { def, corretta, chiave, validaEnigma };
