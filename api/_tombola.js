// Tombola Party: il server genera le cartelle, estrae i numeri e assegna i premi. Solo punti, niente soldi.
const { mescola, nome, squadraDi } = require('./_srvgiochi');

const PREMI = [['ambo', 2, 10], ['terno', 3, 20], ['quaterna', 4, 30], ['cinquina', 5, 50], ['tombola', 15, 100]];
const BOT_NOMI = ['🤖 Nonna Pina', '🤖 Zio Ugo', '🤖 Cugina Lalla', '🤖 Nonno Gino', '🤖 Zia Tecla'];
const TEMI = ['classico', 'natale', 'tropicale', 'neon', 'elegante', 'cartoon'];

function pulisciCfg(c, vecchia) {
    const v = Object.assign({ modo: 'online', cartelle: 2, ritmo: 5, premi: 'auto', bots: 3, tema: 'classico', smorfia: true, squadre: 2, maxPl: 20 }, vecchia || {}, c || {});
    const num = (x, a, b, d) => { x = parseInt(x, 10); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
    const modo = ['solo', 'online', 'conduttore', 'sprint', 'squadre'].includes(v.modo) ? v.modo : 'online';
    return {
        modo,
        cartelle: modo === 'sprint' ? 1 : num(v.cartelle, 1, 6, 2),
        ritmo: modo === 'sprint' ? 2 : (v.ritmo === 'manuale' && modo !== 'solo' ? 'manuale' : ([3, 5, 8, 12].includes(+v.ritmo) ? +v.ritmo : 5)),
        premi: modo === 'sprint' ? 'auto' : (v.premi === 'dichiara' ? 'dichiara' : 'auto'),
        bots: num(v.bots, 1, 5, 3),
        tema: TEMI.includes(v.tema) ? v.tema : 'classico',
        smorfia: v.smorfia !== false,
        squadre: num(v.squadre, 2, 4, 2),
        maxPl: modo === 'solo' ? 1 : num(v.maxPl, 2, 20, 20)
    };
}

// ─── cartella tradizionale: 3 righe × 9 colonne, 15 numeri, 5 per riga, colonne per decine ───
const COLONNA = c => c === 0 ? [1, 9] : c === 8 ? [80, 90] : [c * 10, c * 10 + 9];
function cartella() {
    for (;;) {
        const n = Array(9).fill(1);
        for (let k = 0; k < 6;) { const c = Math.floor(Math.random() * 9); if (n[c] < 3) { n[c]++; k++; } }
        for (let prova = 0; prova < 200; prova++) {
            const righe = [0, 0, 0];
            const posti = n.map(q => mescola([0, 1, 2]).slice(0, q));
            posti.forEach(r => r.forEach(x => righe[x]++));
            if (righe.every(x => x === 5)) {
                const g = [[], [], []].map(() => Array(9).fill(null));
                posti.forEach((rr, c) => {
                    const [a, b] = COLONNA(c);
                    const nums = mescola(Array.from({ length: b - a + 1 }, (_, i) => a + i)).slice(0, rr.length).sort((x, y) => x - y);
                    rr.slice().sort().forEach((r, i) => { g[r][c] = nums[i]; });
                });
                return g;
            }
        }
    }
}
const chiaveCartella = g => g.flat().filter(Boolean).join(',');

const entitaDi = (pub, id) => pub.cfg.modo === 'squadre' ? (squadraDi(pub, id) >= 0 ? 't' + squadraDi(pub, id) : null) : id;
const nomeEnt = (pub, e) => e[0] === 't' && pub.cfg.modo === 'squadre' ? 'Squadra ' + pub.teams[+e.slice(1)].name : e[0] === 'b' && pub.bots ? (pub.bots.find(b => b.id === e) || {}).name || '?' : nome(pub, e);
const gioca = (pub, id) => !(pub.cfg.modo === 'conduttore' && id === pub.hostId);

function dai(pub, priv, id) {
    const usate = new Set(Object.values(priv.cartelle).flat().map(chiaveCartella));
    const mie = [];
    while (mie.length < pub.cfg.cartelle) { const g = cartella(); const k = chiaveCartella(g); if (!usate.has(k)) { usate.add(k); mie.push(g); } }
    priv.cartelle[id] = mie;
}
// miglior risultato di un giocatore: quanti numeri usciti nella riga migliore, e se ha fatto tombola su una cartella
function migliore(cartelle, usciti) {
    let riga = 0, tombola = false, dove = null;
    cartelle.forEach((g, ci) => {
        let tot = 0;
        g.forEach((r, ri) => { const n = r.filter(x => x && usciti.has(x)).length; tot += n; if (n > riga) { riga = n; dove = { c: ci, r: ri }; } });
        if (tot === 15) { tombola = true; dove = { c: ci, r: null }; }
    });
    return { riga, tombola, dove };
}
const haPremio = (m, p) => p[0] === 'tombola' ? m.tombola : m.riga >= p[1];

function assegna(pub, premio, chi, now) {
    const p = PREMI.find(x => x[0] === premio);
    const vinto = { premio, pts: p[2], n: pub.estratti.length, num: pub.estratti[pub.estratti.length - 1], chi, at: now };
    pub.premi.push(vinto);
    for (const c of chi) pub.scores[c.e] = (pub.scores[c.e] || 0) + p[2];
    pub.ultimoPremio = vinto;
    if (premio === 'tombola') fine(pub, now);
}
function fine(pub, now) {
    pub.phase = 'final';
    pub.T = {};
    pub.finale = Object.entries(pub.scores).map(([e, pts]) => ({ e, name: nomeEnt(pub, e), pts, premi: pub.premi.filter(x => x.chi.some(c => c.e === e)).map(x => x.premio) })).sort((a, b) => b.pts - a.pts);
}
const prossimo = pub => PREMI.filter(p => !pub.premi.some(x => x.premio === p[0]));

// controlli automatici dopo ogni numero: i giocatori virtuali, e tutti quando i premi sono automatici
function controlla(pub, priv, now) {
    const usciti = new Set(pub.estratti);
    for (const p of prossimo(pub)) {
        const chi = [];
        for (const [id, cs] of Object.entries(priv.cartelle)) {
            const bot = id[0] === 'b' && pub.bots && pub.bots.some(b => b.id === id);
            if (pub.cfg.premi !== 'auto' && !bot) continue;
            const m = migliore(cs, usciti);
            if (haPremio(m, p)) chi.push({ e: entitaDi(pub, id) || id, id, name: bot ? nomeEnt(pub, id) : nome(pub, id), dove: m.dove });
        }
        if (chi.length) { assegna(pub, p[0], chi, now); if (pub.phase === 'final') return; }
    }
}
function estrai(pub, priv, now) {
    if (pub.phase !== 'play' || !priv.seq.length) return false;
    const n = priv.seq.pop();
    pub.estratti.push(n);
    pub.ultimo = n;
    pub.ultimoPremio = null;
    controlla(pub, priv, now);
    if (pub.phase === 'play' && !priv.seq.length) fine(pub, now);
    return true;
}

const def = {
    id: 'tombola',
    pulisciCfg,
    usaSquadre: c => c.modo === 'squadre',
    minGiocatori: c => c.modo === 'solo' ? 1 : 2,
    pausabile: pub => pub.phase === 'play',
    azzera(pub, priv) { pub.estratti = []; pub.premi = []; pub.ultimo = null; pub.finale = null; pub.bots = null; priv.cartelle = {}; },
    inizia(pub, priv, now) {
        priv.seq = mescola(Array.from({ length: 90 }, (_, i) => i + 1));
        priv.cartelle = {};
        pub.estratti = []; pub.premi = []; pub.ultimo = null; pub.finale = null;
        pub.bots = pub.cfg.modo === 'solo' ? mescola(BOT_NOMI).slice(0, pub.cfg.bots).map((n, i) => ({ id: 'b' + (i + 1), name: n })) : null;
        for (const p of pub.players) if (gioca(pub, p.id)) dai(pub, priv, p.id);
        for (const b of pub.bots || []) dai(pub, priv, b.id);
        for (const p of pub.players) { const e = entitaDi(pub, p.id); if (e && gioca(pub, p.id)) pub.scores[e] = 0; }
        for (const b of pub.bots || []) pub.scores[b.id] = 0;
        pub.phase = 'play';
        pub.T = { start: now + 4000 };
        if (pub.cfg.ritmo !== 'manuale') pub.T.next = pub.T.start + 1500;
    },
    tick(pub, priv, now) {
        if (pub.phase !== 'play' || !pub.T.next || now < pub.T.next) return false;
        // si estraggono i numeri arretrati (al massimo 5 per volta, se nessuno ha chiesto aggiornamenti)
        let k = 0;
        while (pub.phase === 'play' && pub.T.next && now >= pub.T.next && k < 5) {
            estrai(pub, priv, pub.T.next);
            if (pub.phase === 'play') pub.T.next += pub.cfg.ritmo * 1000;
            k++;
        }
        if (pub.phase === 'play' && now >= pub.T.next) pub.T.next = now + pub.cfg.ritmo * 1000;
        return true;
    },
    azione(pub, priv, b, now) {
        const id = b.id, host = id === pub.hostId;
        const no = (msg, status = 400) => ({ err: msg, status });
        switch (b.op) {
            case 'estrai':
                if (!host) return no('Estrae chi conduce', 403);
                if (pub.phase !== 'play' || now < pub.T.start) return no('Non ora');
                if (pub.cfg.ritmo !== 'manuale') return no('L\'estrazione è automatica');
                if (b.n != null && +b.n !== pub.estratti.length) return { err: 'Numero già estratto', status: 409, doppio: true };
                estrai(pub, priv, now);
                return { esito: { n: pub.ultimo } };
            case 'dichiara': {
                if (pub.phase !== 'play') return no('La partita non è in corso');
                if (pub.cfg.premi !== 'dichiara') return no('I premi sono automatici');
                const p = PREMI.find(x => x[0] === b.premio);
                if (!p) return no('Premio sconosciuto');
                const gia = pub.premi.find(x => x.premio === p[0]);
                if (gia) return no(`${p[0][0].toUpperCase() + p[0].slice(1)} già vinto da ${gia.chi.map(c => c.name).join(', ')}`);
                if (!priv.cartelle[id]) return no('Non hai cartelle', 403);
                const m = migliore(priv.cartelle[id], new Set(pub.estratti));
                if (!haPremio(m, p)) return { err: `Non ancora: controlla bene la cartella!`, status: 400, esito: { falso: true } };
                assegna(pub, p[0], [{ e: entitaDi(pub, id), id, name: nome(pub, id), dove: m.dove }], now);
                return { esito: { premio: p[0], pts: p[2] } };
            }
        }
        return no('Operazione sconosciuta');
    },
    vista(pub, priv, id) {
        return priv.cartelle && priv.cartelle[id] ? { cartelle: priv.cartelle[id] } : {};
    },
    entra(pub, priv, id) {
        if (pub.phase === 'play' && priv.cartelle && !priv.cartelle[id]) { dai(pub, priv, id); const e = entitaDi(pub, id); if (e && pub.scores[e] == null) pub.scores[e] = 0; }
    }
};

module.exports = { def, cartella, migliore, PREMI };
