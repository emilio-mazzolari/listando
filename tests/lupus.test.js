// Test di Lupus in Fabula: node --test tests/
// Usano il vero motore delle stanze (api/_srvgiochi.js) con un database finto in memoria:
// ogni "telefono" è un id+chiave diverso che parla col server come farebbe l'app.
const test = require('node:test');
const assert = require('node:assert/strict');
const SRV = require('../api/_srvgiochi');
const L = require('../api/_lupus');
const def = L.def;

function fakeDb() {
    const rows = {};
    const q = () => {
        const st = { filtri: [], op: 'select' };
        const api = {
            select() { return api; },
            eq(k, v) { st.filtri.push([k, v]); return api; },
            maybeSingle() { const r = Object.values(rows).find(r => st.filtri.every(([k, v]) => r[k] === v)); return Promise.resolve({ data: r ? JSON.parse(JSON.stringify(r)) : null, error: null }); },
            upsert(r) { rows[r.code] = JSON.parse(JSON.stringify(r)); return Promise.resolve({ error: null }); },
            insert() { return Promise.resolve({ error: null }); },
            update(agg) { st.op = 'update'; st.agg = agg; return api; },
            then(res, rej) {
                if (st.op === 'update') {
                    const r = Object.values(rows).find(r => st.filtri.every(([k, v]) => r[k] === v));
                    if (r) Object.assign(r, JSON.parse(JSON.stringify(st.agg)));
                    return Promise.resolve({ data: r ? [{ rev: r.rev }] : [], error: null }).then(res, rej);
                }
                return Promise.resolve({ data: null, error: null }).then(res, rej);
            }
        };
        return api;
    };
    return { from: () => q(), rows };
}

let orologio = 1_000_000;
const realNow = Date.now;
Date.now = () => orologio;
const avanti = ms => { orologio += ms; };

async function chiama(db, body) {
    let out = null, code = 200;
    const res = { status(c) { code = c; return res; }, json(j) { out = j; return res; }, end() { return res; } };
    await SRV.handle({ method: 'POST', body }, res, db, def);
    return Object.assign({ http: code }, out);
}
function telefono(db, n) {
    const t = { id: 'p' + n, key: 'chiave-segreta-' + n + '-xxxxxxxx', code: '' };
    t.op = (op, dati) => chiama(db, Object.assign({ op, id: t.id, key: t.key, code: t.code }, dati || {}));
    return t;
}
async function stanza(n, cfg) {
    const db = fakeDb();
    const tel = Array.from({ length: n }, (_, i) => telefono(db, i));
    const c = await tel[0].op('create', { name: 'Giocatore0', avatar: '🧔', color: '#aa3355', cfg: Object.assign({ modo: 'classica' }, cfg || {}) });
    assert.equal(c.ok, true, c.error);
    for (const t of tel) t.code = c.pub.code;
    for (const t of tel.slice(1)) { const j = await t.op('join', { name: 'Giocatore' + t.id.slice(1), avatar: '👵' }); assert.equal(j.ok, true, j.error); }
    return { db, tel, code: c.pub.code };
}
const riga = db => Object.values(db.rows)[0];
const priv = db => riga(db).priv;
const pub = db => riga(db).pub;
// imposta i ruoli a mano per scenari precisi (dopo l'avvio)
function forzaRuoli(db, mappa) {
    const r = riga(db);
    Object.assign(r.priv.ruoli, mappa);
    const cnt = {};
    for (const x of Object.values(r.priv.ruoli)) cnt[x] = (cnt[x] || 0) + 1;
    r.pub.composizione = Object.keys(L.NOMI).filter(k => cnt[k]).map(k => ({ ruolo: k, n: cnt[k] }));
}
async function finoA(tel, fase) {
    for (let i = 0; i < 40 && pub(tel.db).phase !== fase; i++) { avanti(pub(tel.db).T.end - orologio + 10); await tel.tel[0].op('view'); }
    assert.equal(pub(tel.db).phase, fase);
}

test('1-2. ogni giocatore riceve un solo ruolo e la distribuzione rispetta i partecipanti', async () => {
    for (const n of [5, 6, 7, 8, 9, 10, 12, 15, 18, 20]) {
        const s = await stanza(n);
        const j = await s.tel[0].op('start');
        assert.equal(j.ok, true, j.error);
        const ruoli = priv(s.db).ruoli;
        assert.equal(Object.keys(ruoli).length, n);
        for (const t of s.tel) assert.ok(ruoli[t.id]);
        const lupi = Object.values(ruoli).filter(r => r === 'lupo').length;
        assert.equal(lupi, { 5: 1, 6: 2, 7: 2, 8: 2, 9: 3, 10: 3, 12: 3, 15: 4, 18: 5, 20: 5 }[n]);
        assert.equal(pub(s.db).code.length, 6);
    }
});

test('configurazioni impossibili vengono rifiutate', () => {
    assert.ok(L.componi(L.pulisciCfg({ modo: 'classica' }), 4).errori.length);
    assert.ok(L.componi(L.pulisciCfg({ modo: 'custom', lupi: 3 }), 6).errori.length);
    assert.ok(L.componi(L.pulisciCfg({ modo: 'caotico' }), 8).errori.length);
    assert.ok(L.componi(L.pulisciCfg({ modo: 'custom', lupi: 2, speciali: { veggente: true, guardiano: true, guaritrice: true, cacciatore: true, cupido: true, medium: true } }), 7).errori.length);
    const ok = L.componi(L.pulisciCfg({ modo: 'caotico' }), 12);
    assert.equal(ok.errori.length, 0);
    assert.ok(ok.ruoli.includes('solitario'));
    assert.ok(!L.componi(L.pulisciCfg({ modo: 'custom', lupi: 1, speciali: { solitario: true } }), 8).ruoli.includes('solitario'));
});

test('3 e 20. nessun dispositivo riceve ruoli o dati segreti altrui', async () => {
    const s = await stanza(9);
    await s.tel[0].op('start');
    const ruoli = priv(s.db).ruoli;
    for (const t of s.tel) {
        const j = await t.op('view');
        const txt = JSON.stringify(j);
        assert.equal(j.io.ruolo, ruoli[t.id]);
        assert.ok(!('ruoli' in j.pub) && !txt.includes('"priv"') && !txt.includes('tuttiRuoli'));
        if (ruoli[t.id] !== 'lupo') assert.ok(!j.branco, 'un non-lupo non vede il branco');
        else assert.deepEqual(j.branco.sort(), Object.keys(ruoli).filter(k => ruoli[k] === 'lupo').sort());
        assert.ok(!j.chat.lupi || ruoli[t.id] === 'lupo');
        assert.ok(!j.chat.spet);
    }
});

test('4-6. lupi scelgono la vittima, Veggente risposta corretta, Guardiano protegge', async () => {
    const s = await stanza(7);
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'veggente', p3: 'guardiano', p4: 'abitante', p5: 'abitante', p6: 'abitante' });
    await finoA(s, 'notte');
    let r = await s.tel[2].op('notte', { azione: 'veggente', t: 'p1' });
    assert.equal(r.esito.lupo, true);
    assert.match(r.risposte.at(-1).t, /è un LUPO/);
    r = await s.tel[2].op('notte', { azione: 'veggente', t: 'p4' });
    assert.equal(r.ok, false, 'una sola consultazione per notte');
    assert.equal((await s.tel[0].op('notte', { azione: 'lupi', t: 'p1' })).ok, false, 'niente lupi tra le vittime');
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p4', conferma: true });
    await s.tel[1].op('notte', { azione: 'lupi', t: 'p4', conferma: true });
    await s.tel[3].op('notte', { azione: 'guardiano', t: 'p4' });
    await finoA(s, 'alba');
    assert.equal(pub(s.db).vivi.p4, true, 'protetto dal Guardiano');
    assert.match(pub(s.db).eventi.at(-1).t, /senza perdite/);
    // notte successiva: stesso protetto vietato, vittima colpita
    await finoA(s, 'notte');
    assert.equal((await s.tel[3].op('notte', { azione: 'guardiano', t: 'p4' })).ok, false);
    await s.tel[3].op('notte', { azione: 'guardiano', t: 'p5' });
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p4', conferma: true });
    await finoA(s, 'alba');
    assert.equal(pub(s.db).vivi.p4, false);
});

test('lupi senza accordo: vince il più votato, a parità scelta casuale tra i pari', async () => {
    const s = await stanza(9);
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'lupo', p3: 'veggente', p4: 'abitante', p5: 'abitante', p6: 'abitante', p7: 'abitante', p8: 'abitante' });
    await finoA(s, 'notte');
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p5' });
    await s.tel[1].op('notte', { azione: 'lupi', t: 'p5' });
    await s.tel[2].op('notte', { azione: 'lupi', t: 'p6' });
    await finoA(s, 'alba');
    assert.equal(pub(s.db).vivi.p5, false);
    assert.equal(pub(s.db).vivi.p6, true);
});

test('7. la Guaritrice non usa due volte lo stesso potere', async () => {
    const s = await stanza(9);
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'lupo', p3: 'guaritrice', p4: 'abitante', p5: 'abitante', p6: 'abitante', p7: 'abitante', p8: 'abitante' });
    await finoA(s, 'notte');
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p4', conferma: true });
    await finoA(s, 'notte2');
    const v = await s.tel[3].op('view');
    assert.equal(v.notte.bersaglio, 'p4', 'la Guaritrice vede il bersaglio');
    const altro = await s.tel[5].op('view');
    assert.equal(altro.notte.tipo, 'dorme');
    assert.ok(!JSON.stringify(altro).includes('bersaglio'));
    assert.equal((await s.tel[3].op('notte', { azione: 'guaritrice', potere: 'cura' })).ok, true);
    assert.equal((await s.tel[3].op('notte', { azione: 'guaritrice', potere: 'veleno', t: 'p0' })).ok, false, 'un solo potere a notte');
    await finoA(s, 'alba');
    assert.equal(pub(s.db).vivi.p4, true);
    await finoA(s, 'notte');
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p5', conferma: true });
    await finoA(s, 'notte2');
    const r = await s.tel[3].op('notte', { azione: 'guaritrice', potere: 'cura' });
    assert.equal(r.ok, false);
    assert.match(r.error, /già usato/);
});

test('8. Cupido collega gli innamorati: se uno muore muore anche l\'altro', async () => {
    const s = await stanza(11);
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'lupo', p3: 'cupido', p4: 'abitante', p5: 'abitante', p6: 'abitante', p7: 'abitante', p8: 'abitante', p9: 'abitante', p10: 'abitante' });
    await finoA(s, 'notte');
    assert.equal((await s.tel[3].op('notte', { azione: 'cupido', t: 'p4', t2: 'p4' })).ok, false);
    assert.equal((await s.tel[3].op('notte', { azione: 'cupido', t: 'p4', t2: 'p3' })).ok, true, 'Cupido può scegliere sé stesso');
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p4', conferma: true });
    await finoA(s, 'alba');
    assert.deepEqual(priv(s.db).innamorati, ['p4', 'p3']);
    assert.equal(pub(s.db).vivi.p4, false);
    assert.equal(pub(s.db).vivi.p3, false, 'muore di crepacuore');
    const v = await s.tel[3].op('view');
    assert.equal(v.amato, 'p4');
    const altro = await s.tel[5].op('view');
    assert.ok(!altro.amato && !altro.coppia);
});

test('9. il Cacciatore spara una sola volta; senza scelta il potere si annulla', async () => {
    const s = await stanza(8);
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'cacciatore', p3: 'veggente', p4: 'abitante', p5: 'abitante', p6: 'abitante', p7: 'abitante' });
    await finoA(s, 'notte');
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p2', conferma: true });
    await finoA(s, 'caccia');
    assert.equal((await s.tel[4].op('caccia', { t: 'p0' })).ok, false, 'solo il cacciatore');
    assert.equal((await s.tel[2].op('caccia', { t: 'p0' })).ok, true);
    assert.equal(pub(s.db).vivi.p0, false);
    const r = await s.tel[2].op('caccia', { t: 'p1' });
    assert.equal(r.ok, false);
    assert.equal(pub(s.db).vivi.p1, true);

    const s2 = await stanza(8);
    await s2.tel[0].op('start');
    forzaRuoli(s2.db, { p0: 'lupo', p1: 'lupo', p2: 'cacciatore', p3: 'veggente', p4: 'abitante', p5: 'abitante', p6: 'abitante', p7: 'abitante' });
    await finoA(s2, 'notte');
    await s2.tel[0].op('notte', { azione: 'lupi', t: 'p2', conferma: true });
    await finoA(s2, 'caccia');
    avanti(25000); await s2.tel[1].op('view');
    assert.notEqual(pub(s2.db).phase, 'caccia');
    assert.ok(pub(s2.db).eventi.some(e => /potere annullato/.test(e.t)));
    assert.equal(Object.values(pub(s2.db).vivi).filter(x => !x).length, 1);
});

test('10-13. voti segreti, uno a testa, ballottaggio, gli eliminati non votano', async () => {
    const s = await stanza(7, { sindaco: false });
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'veggente', p3: 'abitante', p4: 'abitante', p5: 'abitante', p6: 'abitante' });
    await finoA(s, 'notte');
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p6', conferma: true });
    await finoA(s, 'voto');
    assert.equal((await s.tel[6].op('vota', { t: 'p0' })).ok, false, 'eliminato non vota');
    assert.equal((await s.tel[2].op('vota', { t: 'p2' })).ok, false, 'niente voto a sé stessi');
    // 2 voti su p0, 2 su p3, due astenuti → parità
    await s.tel[2].op('vota', { t: 'p0' });
    const doppio = await s.tel[2].op('vota', { t: 'p3' });
    assert.equal(doppio.ok, false, 'nessuna modifica dopo la conferma');
    await s.tel[4].op('vota', { t: 'p0' });
    const spia = await s.tel[3].op('view');
    assert.ok(!JSON.stringify(spia).includes('"voti"'));
    assert.equal(spia.pub.votoInfo.hanVotato, 2);
    assert.ok(!JSON.stringify(spia.pub.votoInfo).includes('p0'.repeat(1) + '":'), 'nessun conteggio prima della fine');
    await s.tel[0].op('vota', { t: 'p3' });
    await s.tel[1].op('vota', { t: 'p3' });
    await finoA(s, 'ballDisc');
    assert.deepEqual(pub(s.db).esitoVoto.parita, ['p0', 'p3']);
    await finoA(s, 'ballVoto');
    assert.equal((await s.tel[2].op('vota', { t: 'p4' })).ok, false, 'solo i candidati al ballottaggio');
    for (const i of [2, 3, 4, 5]) await s.tel[i].op('vota', { t: i === 3 ? 'p0' : 'p0' });
    await s.tel[0].op('vota', { t: 'p3' });
    await finoA(s, 'esito');
    assert.equal(pub(s.db).esitoVoto.eliminato, 'p0');
    assert.equal(pub(s.db).vivi.p0, false);
});

test('ballottaggio con parità persistente: nessuno eliminato', async () => {
    const s = await stanza(6, { sindaco: false });
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'veggente', p3: 'abitante', p4: 'abitante', p5: 'abitante' });
    await finoA(s, 'voto');
    await s.tel[0].op('vota', { t: 'p2' }); await s.tel[1].op('vota', { t: 'p2' });
    await s.tel[2].op('vota', { t: 'p0' }); await s.tel[3].op('vota', { t: 'p0' });
    await finoA(s, 'ballVoto');
    await s.tel[0].op('vota', { t: 'p2' }); await s.tel[1].op('vota', { t: 'p2' });
    await s.tel[2].op('vota', { t: 'p0' }); await s.tel[3].op('vota', { t: 'p0' });
    await finoA(s, 'esito');
    assert.equal(pub(s.db).esitoVoto.eliminato, null);
    assert.ok(Object.values(pub(s.db).vivi).every(Boolean));
});

test('Sindaco: voto doppio e successore', async () => {
    const s = await stanza(6);
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'veggente', p3: 'abitante', p4: 'abitante', p5: 'abitante' });
    await finoA(s, 'elezione');
    for (const t of s.tel) if (t.id !== 'p3') await t.op('vota', { t: 'p3' });
    await s.tel[3].op('vota', { t: 'p4' });
    await finoA(s, 'discussione');
    assert.equal(pub(s.db).sindaco, 'p3');
    await finoA(s, 'voto');
    await s.tel[3].op('vota', { t: 'p0' });
    await s.tel[0].op('vota', { t: 'p3' });
    await finoA(s, 'esito');
    assert.equal(pub(s.db).esitoVoto.conteggi.p0, 2);
    assert.equal(pub(s.db).vivi.p0, false);
});

test('14. condizioni di vittoria e priorità', () => {
    const base = (ruoli, vivi, inn) => ({ pub: { partecipanti: Object.keys(ruoli), vivi }, priv: { ruoli, innamorati: inn || null } });
    let x = base({ a: 'lupo', b: 'abitante', c: 'abitante' }, { a: false, b: true, c: true });
    assert.equal(L.vittoria(x.pub, x.priv).fazione, 'villaggio');
    x = base({ a: 'lupo', b: 'abitante', c: 'abitante' }, { a: true, b: true, c: false });
    assert.equal(L.vittoria(x.pub, x.priv).fazione, 'lupi');
    x = base({ a: 'lupo', b: 'abitante', c: 'abitante', d: 'abitante' }, { a: true, b: true, c: true, d: false });
    assert.equal(L.vittoria(x.pub, x.priv), null);
    x = base({ a: 'lupo', b: 'abitante', s: 'solitario' }, { a: false, b: false, s: true });
    assert.equal(L.vittoria(x.pub, x.priv).fazione, 'solitario');
    x = base({ a: 'lupo', b: 'abitante', s: 'solitario' }, { a: false, b: true, s: true });
    assert.equal(L.vittoria(x.pub, x.priv), null, 'il solitario impedisce la vittoria del villaggio');
    x = base({ a: 'lupo', b: 'abitante', c: 'lupo' }, { a: true, b: true, c: false }, ['a', 'b']);
    assert.equal(L.vittoria(x.pub, x.priv).fazione, 'innamorati', 'gli innamorati hanno priorità sui lupi');
    x = base({ a: 'lupo', b: 'lupo', c: 'abitante' }, { a: true, b: true, c: false }, ['a', 'b']);
    assert.equal(L.vittoria(x.pub, x.priv).fazione, 'lupi', 'coppia della stessa fazione resta nella fazione');
});

test('15. timer sincronizzati dal server: tutti ricevono la stessa scadenza e l\'ora del server', async () => {
    const s = await stanza(5);
    await s.tel[0].op('start');
    const viste = await Promise.all(s.tel.map(t => t.op('view')));
    const fine = viste[0].pub.T.end;
    for (const v of viste) { assert.equal(v.pub.T.end, fine); assert.equal(v.now, orologio); }
    // durata della notte identica per chi agisce e chi dorme
    await finoA(s, 'notte');
    const n1 = pub(s.db).T.end;
    await s.tel[1].op('notte', { azione: 'veggente', t: 'p2' });
    assert.equal(pub(s.db).T.end, n1);
});

test('16. riconnessioni senza duplicati, voti conservati, chiave diversa respinta', async () => {
    const s = await stanza(5, { sindaco: false });
    await s.tel[0].op('start');
    const j = await s.tel[2].op('join', { name: 'Giocatore2' });
    assert.equal(j.ok, true);
    assert.equal(pub(s.db).players.length, 5);
    const intruso = { ...s.tel[2], key: 'un-altra-chiave-lunga-123' };
    assert.equal((await chiama(s.db, { op: 'view', id: intruso.id, key: intruso.key, code: s.code })).ok, false);
    await finoA(s, 'voto');
    await s.tel[1].op('vota', { t: 'p2' });
    const rientro = await s.tel[1].op('join', { name: 'Giocatore1' });
    assert.equal(rientro.mioVoto, 'p2');
});

test('17. stanze indipendenti da dispositivi diversi', async () => {
    const a = await stanza(5), b = await stanza(6);
    assert.notEqual(a.code, b.code);
    const fuori = await chiama(a.db, { op: 'view', id: 'p5', key: b.tel[5].key, code: a.code });
    assert.equal(fuori.ok, true);
    assert.ok(!fuori.io, 'chi non è nella stanza non ha ruoli');
});

test('18. la rivincita distribuisce nuovi ruoli', async () => {
    const s = await stanza(8);
    await s.tel[0].op('start');
    const prima = [];
    let diversi = false;
    for (let k = 0; k < 8 && !diversi; k++) {
        prima.push(JSON.stringify(priv(s.db).ruoli));
        const r = riga(s.db); r.pub.phase = 'fine'; r.pub.T = {};
        const j = await s.tel[0].op('rivincita');
        assert.equal(j.ok, true, j.error);
        assert.equal(pub(s.db).phase, 'ruolo');
        assert.equal(pub(s.db).ciclo, 0);
        diversi = JSON.stringify(priv(s.db).ruoli) !== prima.at(-1);
    }
    assert.ok(diversi);
    assert.equal((await s.tel[1].op('rivincita')).ok, false, 'solo l\'host');
});

test('19. poteri simultanei risolti in ordine deterministico', async () => {
    const s = await stanza(12);
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'solitario', p3: 'guardiano', p4: 'guaritrice', p5: 'abitante', p6: 'abitante', p7: 'abitante', p8: 'abitante', p9: 'veggente', p10: 'abitante', p11: 'abitante' });
    await finoA(s, 'notte');
    await s.tel[3].op('notte', { azione: 'guardiano', t: 'p6' });
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p5', conferma: true });
    await s.tel[2].op('notte', { azione: 'solitario', t: 'p6' });
    await finoA(s, 'notte2');
    await s.tel[4].op('notte', { azione: 'guaritrice', potere: 'veleno', t: 'p7' });
    await finoA(s, 'alba');
    assert.deepEqual(pub(s.db).alba.morti.map(m => m.id), ['p5', 'p7']);
    assert.equal(pub(s.db).vivi.p6, true, 'protezione vale anche contro il Lupo Solitario');
});

test('chat autorizzate: lupi di notte, spettatori separati, pubblica di giorno', async () => {
    const s = await stanza(7, { sindaco: false });
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'veggente', p3: 'abitante', p4: 'abitante', p5: 'abitante', p6: 'abitante' });
    await finoA(s, 'notte');
    assert.equal((await s.tel[0].op('chat', { canale: 'lupi', testo: 'prendiamo p6' })).ok, true);
    assert.equal((await s.tel[3].op('chat', { canale: 'lupi', testo: 'spio' })).ok, false);
    assert.equal((await s.tel[3].op('chat', { canale: 'pub', testo: 'di notte' })).ok, false);
    assert.ok(!JSON.stringify(await s.tel[3].op('view')).includes('prendiamo'));
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p6', conferma: true });
    await finoA(s, 'discussione');
    assert.equal((await s.tel[3].op('chat', { canale: 'pub', testo: 'sospetto di p0' })).ok, true);
    assert.equal((await s.tel[6].op('chat', { canale: 'pub', testo: 'sono morto' })).ok, false);
    assert.equal((await s.tel[6].op('chat', { canale: 'spet', testo: 'era p0!' })).ok, true);
    const vivo = await s.tel[3].op('view');
    assert.ok(!vivo.chat.spet && !JSON.stringify(vivo).includes('era p0'));
    const morto = await s.tel[6].op('view');
    assert.ok(morto.chat.spet.length === 1 && morto.chat.pub.length === 1);
    assert.ok(!morto.branco && !JSON.stringify(morto).includes('tuttiRuoli'));
});

test('Medium: una sola domanda su un eliminato, risposta privata', async () => {
    const s = await stanza(12);
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'lupo', p2: 'lupo', p3: 'medium', p4: 'abitante', p5: 'abitante', p6: 'abitante', p7: 'abitante', p8: 'abitante', p9: 'veggente', p10: 'abitante', p11: 'abitante' });
    await finoA(s, 'notte');
    assert.equal((await s.tel[3].op('notte', { azione: 'medium', t: 'p4' })).ok, false, 'p4 è ancora vivo');
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p4', conferma: true });
    await finoA(s, 'alba');
    await finoA(s, 'notte');
    const r = await s.tel[3].op('notte', { azione: 'medium', t: 'p4' });
    assert.equal(r.ok, true, r.error);
    assert.equal(r.esito.fazione, 'villaggio');
    assert.equal((await s.tel[3].op('notte', { azione: 'medium', t: 'p4' })).ok, false);
    assert.ok(!JSON.stringify(await s.tel[5].op('view')).includes('spirito'));
});

test('conduttore: niente ruolo, nessun ruolo visibile senza accordo, può avanzare e annunciare', async () => {
    const s = await stanza(6, { modo: 'conduttore' });
    const j = await s.tel[0].op('start');
    assert.equal(j.ok, true, j.error);
    assert.ok(!priv(s.db).ruoli.p0);
    assert.equal(Object.keys(priv(s.db).ruoli).length, 5);
    const v = await s.tel[0].op('view');
    assert.ok(v.conduttore && !v.tuttiRuoli && !v.io);
    assert.equal((await s.tel[0].op('avanza')).pub.phase, 'notte');
    assert.equal((await s.tel[0].op('annuncio', { testo: 'Silenzio!' })).pub.annuncio.t, 'Silenzio!');
    assert.equal((await s.tel[1].op('avanza')).ok, false);
});

test('fine partita completa: dalla stanza alla vittoria con riepilogo e premi', async () => {
    const s = await stanza(5, { sindaco: false });
    await s.tel[0].op('start');
    forzaRuoli(s.db, { p0: 'lupo', p1: 'veggente', p2: 'abitante', p3: 'abitante', p4: 'abitante' });
    for (const t of s.tel) await t.op('letto');
    assert.equal(pub(s.db).letti, 5);
    await finoA(s, 'notte');
    await s.tel[1].op('notte', { azione: 'veggente', t: 'p0' });
    await s.tel[0].op('notte', { azione: 'lupi', t: 'p4', conferma: true });
    await finoA(s, 'voto');
    for (const i of [1, 2, 3]) await s.tel[i].op('vota', { t: 'p0' });
    await s.tel[0].op('vota', { t: 'p1' });
    await finoA(s, 'fine');
    const f = pub(s.db).finale;
    assert.equal(f.fazione, 'villaggio');
    assert.equal(f.ruoli.length, 5);
    assert.ok(f.premi.some(p => p.k === 'sopravvissuto'));
    assert.equal(pub(s.db).classifica.p1.vittorie, 1);
    const fv = await s.tel[2].op('torna');
    assert.equal(fv.pub.phase, 'lobby');
});

test.after(() => { Date.now = realNow; });
