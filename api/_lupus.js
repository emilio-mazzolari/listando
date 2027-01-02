// Lupus: deduzione sociale con ruoli segreti. Il server assegna i ruoli, raccoglie le azioni
// notturne, conta i voti e decide le vittorie. In pub c'è solo ciò che tutti possono sapere; ruoli,
// azioni, voti in corso e chat riservate stanno in priv e arrivano a ciascuno tramite vista().
const crypto = require('crypto');
const { mescola, rnd } = require('./_srvgiochi');

const FAZ = { abitante: 'villaggio', lupo: 'lupi', veggente: 'villaggio', guardiano: 'villaggio', guaritrice: 'villaggio', cacciatore: 'villaggio', cupido: 'villaggio', solitario: 'solitario', medium: 'villaggio' };
const NOMI = { abitante: 'Abitante', lupo: 'Lupo mannaro', veggente: 'Veggente', guardiano: 'Guardiano', guaritrice: 'Guaritrice', cacciatore: 'Cacciatore', cupido: 'Cupido', solitario: 'Lupo Solitario', medium: 'Medium' };
const SPECIALI = ['veggente', 'guardiano', 'guaritrice', 'cacciatore', 'cupido', 'medium', 'solitario'];
// pesi indicativi per valutare l'equilibrio: positivo aiuta il villaggio
const PESO = { abitante: 1, lupo: -6, veggente: 7, guardiano: 3, guaritrice: 4, cacciatore: 3, cupido: -2, solitario: -5, medium: 2 };
const LUPI_TAB = [[5, 1], [6, 2], [9, 3], [15, 4], [18, 5]];
const lupiPer = n => LUPI_TAB.filter(([k]) => k <= n).pop()[1];
const MODI = ['classica', 'sprint', 'caotico', 'stanza', 'conduttore', 'custom'];
const TEMPI = { ruolo: 30, notte: 60, alba: 10, disc: 90, voto: 30, ballDisc: 30, ballVoto: 20, caccia: 20 };
const TEMPI_SPRINT = { ruolo: 15, notte: 15, alba: 5, disc: 45, voto: 15, ballDisc: 15, ballVoto: 10, caccia: 15 };
const FASI_TEMPO = new Set(['ruolo', 'notte', 'notte2', 'alba', 'elezione', 'discussione', 'voto', 'ballDisc', 'ballVoto', 'esito', 'caccia', 'successione']);
const PRIORITA = ['Innamorati', 'Lupo Solitario', 'Lupi', 'Villaggio'];

function pulisciCfg(c, vecchia) {
    c = c || {};
    const v = Object.assign({ modo: 'classica', lupi: 0, speciali: { veggente: true, guardiano: true, cacciatore: true }, sindaco: true, rivela: true, autoProt: false, ballottaggio: 'si', solitario: 'ogni', votiPalesi: true, condVede: false, assenza: 'escludi', assenzaMin: 3, tempi: null, chiamata: true }, vecchia || {}, c);
    const num = (x, a, b, d) => { x = parseInt(x, 10); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
    const modo = MODI.includes(v.modo) ? v.modo : 'classica';
    const cambioModo = !vecchia || vecchia.modo !== modo;
    const base = modo === 'sprint' ? TEMPI_SPRINT : TEMPI;
    const t0 = cambioModo && !c.tempi ? base : Object.assign({}, base, v.tempi || {});
    const tempi = {};
    for (const k of Object.keys(TEMPI)) tempi[k] = num(t0[k], 5, 600, base[k]);
    const sp = {};
    for (const r of SPECIALI) sp[r] = !!(v.speciali && v.speciali[r]);
    return {
        modo, tempi,
        lupi: num(v.lupi, 0, 6, 0),
        speciali: sp,
        sindaco: modo === 'sprint' ? false : v.sindaco !== false,
        rivela: v.rivela !== false,
        autoProt: !!v.autoProt,
        ballottaggio: ['si', 'no', 'casuale'].includes(v.ballottaggio) ? v.ballottaggio : 'si',
        solitario: v.solitario === 'alterne' ? 'alterne' : 'ogni',
        votiPalesi: v.votiPalesi !== false,
        condVede: modo === 'conduttore' && !!v.condVede,
        assenza: v.assenza === 'attendi' ? 'attendi' : 'escludi',
        assenzaMin: num(v.assenzaMin, 1, 15, 3),
        chiamata: v.chiamata !== false,
        hostFuori: modo === 'conduttore',
        maxPl: 24
    };
}

// chi riceve un ruolo: non gli schermi condivisi né il conduttore
function iscritti(pub) {
    return pub.players.filter(p => !p.schermo && !(pub.cfg.modo === 'conduttore' && p.id === pub.hostId)).map(p => p.id);
}

function componi(cfg, n) {
    const errori = [], avvisi = [];
    if (n < 5) errori.push(`Servono almeno 5 giocatori con un ruolo (ora ${n})`);
    if (n > 20) errori.push(`Al massimo 20 giocatori con un ruolo (ora ${n})`);
    const nn = Math.max(5, Math.min(20, n));
    const m = cfg.modo;
    let lupi = lupiPer(nn), sp;
    if (m === 'custom') { sp = SPECIALI.filter(r => cfg.speciali[r]); if (cfg.lupi) lupi = cfg.lupi; }
    else if (m === 'sprint') { sp = ['veggente']; if (n >= 8) sp.push('guardiano'); }
    else if (m === 'caotico') {
        if (n < 10) errori.push('Villaggio Caotico si gioca da 10 a 20 giocatori');
        sp = ['veggente', 'guardiano', 'guaritrice', 'cupido', 'cacciatore', 'medium', 'solitario'];
        lupi = Math.max(1, lupi - 1);
    } else {
        sp = ['veggente'];
        if (n >= 7) sp.push('guardiano');
        if (n >= 8) sp.push('cacciatore');
        if (n >= 9) sp.push('guaritrice');
        if (n >= 11) sp.push('cupido');
        if (n >= 12) sp.push('medium');
    }
    if (sp.includes('solitario') && n < 10) {
        if (m === 'custom') avvisi.push('Il Lupo Solitario si attiva solo da 10 giocatori: escluso');
        sp = sp.filter(r => r !== 'solitario');
    }
    if (lupi < 1) errori.push('Serve almeno un lupo');
    const cattivi = lupi + (sp.includes('solitario') ? 1 : 0);
    if (n >= 5 && cattivi * 2 >= n) errori.push(`Troppi lupi (${cattivi} su ${n}): vincerebbero subito`);
    if (lupi + sp.length > n) errori.push(`Lupi e ruoli speciali (${lupi + sp.length}) sono più dei giocatori (${n})`);
    const ab = Math.max(0, n - lupi - sp.length);
    const ruoli = [...Array(lupi).fill('lupo'), ...sp, ...Array(ab).fill('abitante')];
    if (!errori.length && ruoli.length !== n) errori.push('Il numero dei ruoli non corrisponde ai giocatori');
    if (!errori.length && ab === 0) avvisi.push('Nessun semplice abitante: partita molto caotica');
    const peso = ruoli.reduce((s, r) => s + PESO[r], 0) + (cfg.sindaco ? 1 : 0);
    const giudizio = peso > 5 ? 'villaggio' : peso < -5 ? 'lupi' : 'equilibrata';
    if (giudizio === 'villaggio') avvisi.push('Configurazione favorevole al villaggio: prova ad aggiungere un lupo');
    if (giudizio === 'lupi') avvisi.push('Configurazione favorevole ai lupi: aggiungi un ruolo protettivo o togli un lupo');
    return { ruoli, lupi, speciali: sp, abitanti: ab, errori, avvisi, peso, giudizio };
}

// ─── utilità di partita ───
const ruolo = (priv, id) => priv.ruoli[id];
const vivi = pub => pub.partecipanti.filter(id => pub.vivi[id]);
const nomeDi = (pub, id) => (pub.players.find(p => p.id === id) || {}).name || '?';
const elenco = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const chiCon = (pub, priv, r) => pub.partecipanti.find(id => priv.ruoli[id] === r);
function fase(pub, nome, now, sec) { pub.phase = nome; pub.T = { end: now + sec * 1000, inizio: now }; }
function evento(pub, testo, tipo) { pub.eventi.push({ c: pub.ciclo, t: testo, k: tipo || '' }); if (pub.eventi.length > 150) pub.eventi.shift(); }
function rispondi(priv, id, testo, k) { (priv.risposte[id] = priv.risposte[id] || []).push({ c: priv.ciclo || 0, t: testo, k: k || '' }); }
const tempo = (pub, k) => pub.cfg.tempi[k];
const coppiaMista = priv => !!(priv.innamorati && FAZ[priv.ruoli[priv.innamorati[0]]] !== FAZ[priv.ruoli[priv.innamorati[1]]]);
const solitarioAgisce = pub => pub.cfg.solitario === 'ogni' || pub.ciclo % 2 === 0;
const inc = (o, k, d = 1) => { o[k] = (o[k] || 0) + d; };

function uccidi(pub, priv, id, causa) {
    if (!id || !pub.vivi[id]) return [];
    pub.vivi[id] = false;
    pub.morti[id] = { c: pub.ciclo, causa, ruolo: pub.cfg.rivela ? priv.ruoli[id] : null };
    const out = [id];
    if (priv.ruoli[id] === 'cacciatore' && !priv.cacciaUsata) priv.pending.push({ tipo: 'caccia', chi: id });
    if (pub.sindaco === id) { pub.sindaco = null; if (pub.cfg.sindaco) priv.pending.push({ tipo: 'succ', chi: id }); }
    if (priv.innamorati && priv.innamorati.includes(id)) {
        const altro = priv.innamorati.find(x => x !== id);
        if (pub.vivi[altro]) out.push(...uccidi(pub, priv, altro, 'amore'));
    }
    return out;
}

function vittoria(pub, priv) {
    const v = vivi(pub);
    const inn = priv.innamorati, mista = coppiaMista(priv);
    const coppiaViva = mista && inn.every(id => pub.vivi[id]);
    const inCoppia = id => mista && inn.includes(id);
    if (!v.length) return { fazione: 'nessuno', titolo: 'Il villaggio è rimasto deserto', vincitori: [] };
    if (coppiaViva && v.length === 2) return { fazione: 'innamorati', titolo: 'L\'amore ha vinto su tutto!', vincitori: inn.slice() };
    const sol = v.filter(id => priv.ruoli[id] === 'solitario');
    if (sol.length && v.length === 1) return { fazione: 'solitario', titolo: 'Il Lupo Solitario regna sul villaggio!', vincitori: sol };
    const W = v.filter(id => priv.ruoli[id] === 'lupo' && !inCoppia(id)).length;
    const indip = sol.length > 0 || coppiaViva;
    if (W > 0 && W >= v.length - W && !indip) return { fazione: 'lupi', titolo: 'I Lupi hanno conquistato il villaggio!', vincitori: pub.partecipanti.filter(id => priv.ruoli[id] === 'lupo' && !inCoppia(id)) };
    if (W === 0 && !indip) return { fazione: 'villaggio', titolo: 'Il Villaggio ha sconfitto i Lupi!', vincitori: pub.partecipanti.filter(id => FAZ[priv.ruoli[id]] === 'villaggio' && !inCoppia(id)) };
    return null;
}

// ─── fasi ───
function iniziaNotte(pub, priv, now) {
    pub.ciclo++; priv.ciclo = pub.ciclo;
    priv.az = { lupi: {} };
    priv.bersaglio = null; priv.prot = null;
    pub.esitoVoto = null; pub.votoInfo = null;
    evento(pub, `🌙 Cala la notte ${pub.ciclo}`, 'notte');
    pub.chiama = null;
    if (pub.cfg.chiamata) {
        // la voce chiama un ruolo alla volta; ognuno dà l'ok quando ha finito
        const c = new Set(pub.composizione.map(x => x.ruolo));
        priv.turni = ['cupido', 'guardiano', 'veggente', 'lupo', 'solitario', 'medium'].filter(r => c.has(r) && (r !== 'cupido' || pub.ciclo === 1) && (r !== 'solitario' || solitarioAgisce(pub)));
        fase(pub, 'notte', now, 4);   // qualche secondo per chiudere gli occhi
        return;
    }
    fase(pub, 'notte', now, tempo(pub, 'notte'));
}
// Passa al ruolo successivo. Se chi ha quel ruolo è già fuori, lo si chiama lo stesso per qualche
// secondo: saltarlo svelerebbe che è stato eliminato.
function prossimoTurno(pub, priv, now) {
    const r = (priv.turni || []).shift();
    if (!r) { pub.chiama = null; return false; }
    const chi = pub.partecipanti.filter(id => priv.ruoli[id] === r && pub.vivi[id]);
    priv.okNotte = {};
    pub.chiama = { r, n: (pub.chiama ? pub.chiama.n : 0) + 1 };
    fase(pub, 'notte', now, chi.length ? tempo(pub, 'notte') : 6 + rnd(5));
    return true;
}
function chiamatiDi(pub, priv) { return pub.chiama ? pub.partecipanti.filter(id => priv.ruoli[id] === pub.chiama.r && pub.vivi[id]) : []; }
function sceltaLupi(pub, priv) {
    const voti = {};
    for (const [l, x] of Object.entries(priv.az.lupi || {})) if (pub.vivi[l] && x.t && pub.vivi[x.t]) inc(voti, x.t);
    const max = Math.max(0, ...Object.values(voti));
    if (!max) return null;
    const top = Object.keys(voti).filter(k => voti[k] === max).sort();
    return top[rnd(top.length)];
}
const tempoGuaritrice = pub => Math.max(8, Math.round(tempo(pub, 'notte') / 3));
function chiudiNotte(pub, priv, now) {
    if (pub.ciclo === 1 && priv.az.cupido) {
        priv.innamorati = priv.az.cupido.slice();
        const [a, b] = priv.innamorati;
        rispondi(priv, a, `💘 Cupido ti ha fatto innamorare di ${nomeDi(pub, b)}`, 'amore');
        rispondi(priv, b, `💘 Cupido ti ha fatto innamorare di ${nomeDi(pub, a)}`, 'amore');
    }
    priv.prot = priv.az.guardiano || null;
    const w = sceltaLupi(pub, priv);
    priv.attLupi = w;
    priv.bersaglio = w && w !== priv.prot ? w : null;
    if (w && w === priv.prot) inc(priv.st.salvati, chiCon(pub, priv, 'guardiano'));
    // la fase della Guaritrice dura uguale per tutti e c'è anche se lei è già fuori: nessun indizio
    if (pub.composizione.some(c => c.ruolo === 'guaritrice')) fase(pub, 'notte2', now, tempoGuaritrice(pub));
    else risolviNotte(pub, priv, now);
}
function risolviNotte(pub, priv, now) {
    const morti = [], prot = priv.prot, g = priv.az.guaritrice;
    let b = priv.bersaglio;
    if (g && g.tipo === 'cura' && b) { inc(priv.st.salvati, chiCon(pub, priv, 'guaritrice')); b = null; }
    if (b) morti.push(b);
    const s = priv.az.solitario;
    if (s) { if (s === prot) inc(priv.st.salvati, chiCon(pub, priv, 'guardiano')); else morti.push(s); }
    if (g && g.tipo === 'veleno') morti.push(g.t);
    priv.ultimaProt = prot;
    const uccisi = [];
    for (const id of morti) uccisi.push(...uccidi(pub, priv, id, 'notte'));
    pub.alba = { c: pub.ciclo, morti: uccisi.map(id => ({ id, ruolo: pub.cfg.rivela ? priv.ruoli[id] : null })) };
    const nomi = uccisi.map(id => nomeDi(pub, id));
    evento(pub, uccisi.length ? `☀️ Il villaggio si risveglia. ${elenco(nomi)} non ${uccisi.length > 1 ? 'sono' : 'è'} più in gioco.` : '☀️ Il villaggio ha superato la notte senza perdite.', 'alba');
    pub.dopo = 'giorno';
    fase(pub, 'alba', now, tempo(pub, 'alba'));
}
function continua(pub, priv, now) {
    while (priv.pending.length) {
        const p = priv.pending.shift();
        const altri = vivi(pub).filter(id => id !== p.chi);
        if (!altri.length) continue;
        if (p.tipo === 'caccia') { pub.caccia = { chi: p.chi }; evento(pub, `🏹 ${nomeDi(pub, p.chi)} era il Cacciatore: prende la mira…`, 'caccia'); fase(pub, 'caccia', now, tempo(pub, 'caccia')); return; }
        if (p.tipo === 'succ') { pub.succ = { chi: p.chi }; fase(pub, 'successione', now, tempo(pub, 'caccia')); return; }
    }
    pub.caccia = null; pub.succ = null;
    const v = vittoria(pub, priv);
    if (v) return fine(pub, priv, v, now);
    if (pub.ciclo >= 40) return fine(pub, priv, { fazione: 'nessuno', titolo: 'Il villaggio è sfinito: pareggio', vincitori: [] }, now);
    if (pub.dopo === 'giorno') {
        if (pub.cfg.sindaco && !pub.sindacoEletto) return apriVoto(pub, priv, now, 'elezione');
        priv.prontiVoto = {}; pub.prontiVoto = 0;
        evento(pub, `💬 Giorno ${pub.ciclo}: si discute`, 'giorno');
        return fase(pub, 'discussione', now, tempo(pub, 'disc'));
    }
    iniziaNotte(pub, priv, now);
}
function apriVoto(pub, priv, now, tipo, candidati) {
    priv.voti = {};
    pub.votoInfo = { tipo, candidati: candidati || vivi(pub), votanti: vivi(pub).length, hanVotato: 0 };
    if (tipo === 'elezione') evento(pub, '🎗️ Il villaggio elegge il Sindaco', 'giorno');
    fase(pub, tipo, now, tipo === 'ballVoto' ? tempo(pub, 'ballVoto') : tipo === 'elezione' ? tempo(pub, 'voto') + 15 : tempo(pub, 'voto'));
}
function conta(pub, priv, tipo) {
    const conteggi = {}, dettaglio = [];
    for (const [da, a] of Object.entries(priv.voti)) {
        if (!pub.vivi[da] || !pub.vivi[a]) continue;
        const peso = tipo !== 'elezione' && pub.sindaco === da ? 2 : 1;
        inc(conteggi, a, peso);
        dettaglio.push([da, a, peso]);
    }
    const max = Math.max(0, ...Object.values(conteggi));
    const top = max ? Object.keys(conteggi).filter(k => conteggi[k] === max).sort() : [];
    return { conteggi, dettaglio, top };
}
function chiudiElezione(pub, priv, now) {
    const { conteggi, top } = conta(pub, priv, 'elezione');
    const pool = top.length ? top : vivi(pub);
    const s = pool[rnd(pool.length)];
    pub.sindaco = s; pub.sindacoEletto = true;
    pub.esitoVoto = { tipo: 'elezione', conteggi, eletto: s, sorteggio: top.length !== 1 };
    evento(pub, `🎗️ ${nomeDi(pub, s)} è il nuovo Sindaco${top.length !== 1 ? ' (sorteggio tra i più votati)' : ''}: il suo voto vale doppio`, 'sindaco');
    priv.prontiVoto = {}; pub.prontiVoto = 0;
    evento(pub, `💬 Giorno ${pub.ciclo}: si discute`, 'giorno');
    fase(pub, 'discussione', now, tempo(pub, 'disc'));
}
function chiudiVoto(pub, priv, now, tipo) {
    const { conteggi, dettaglio, top } = conta(pub, priv, tipo);
    for (const [da, a] of dettaglio) {
        inc(priv.st.votiRicevuti, a);
        if (['lupo', 'solitario'].includes(priv.ruoli[a])) inc(priv.st.votiSuLupo, da);
    }
    const voce = { c: pub.ciclo, tipo, conteggi, dettaglio: pub.cfg.votiPalesi ? dettaglio : null };
    priv.storicoDett.push({ c: pub.ciclo, tipo, conteggi, dettaglio });
    let elim = null, parita = null;
    if (top.length === 1) elim = top[0];
    else if (top.length > 1) {
        parita = top;
        if (tipo === 'voto' && pub.cfg.ballottaggio !== 'no') {
            pub.esitoVoto = Object.assign({ parita, ballottaggio: true }, voce);
            pub.storicoVoti.push(Object.assign({ esito: 'ballottaggio' }, voce));
            evento(pub, `⚖️ Parità tra ${elenco(top.map(id => nomeDi(pub, id)))}: si va al ballottaggio`, 'voto');
            return fase(pub, 'ballDisc', now, tempo(pub, 'ballDisc'));
        }
        if (tipo === 'ballVoto' && pub.cfg.ballottaggio === 'casuale') elim = top[rnd(top.length)];
    }
    const uccisi = elim ? uccidi(pub, priv, elim, 'voto') : [];
    pub.esitoVoto = Object.assign({ eliminato: elim, parita, uccisi, ruolo: elim && pub.cfg.rivela ? priv.ruoli[elim] : null, sorteggio: !!(elim && parita) }, voce);
    pub.storicoVoti.push(Object.assign({ esito: elim ? nomeDi(pub, elim) : 'nessuno' }, voce));
    if (elim) {
        evento(pub, `🗳️ Il villaggio ha deciso: ${nomeDi(pub, elim)} lascia il gioco${parita ? ' (sorteggio)' : ''}${pub.cfg.rivela ? ` · era ${NOMI[priv.ruoli[elim]]}` : ''}`, 'voto');
        for (const x of uccisi.slice(1)) evento(pub, `💔 ${nomeDi(pub, x)} segue il suo amore e lascia il gioco`, 'amore');
    } else evento(pub, top.length ? '🗳️ La parità persiste: nessuno viene eliminato' : '🗳️ Nessun voto: nessuno viene eliminato', 'voto');
    pub.dopo = 'notte';
    fase(pub, 'esito', now, pub.cfg.modo === 'sprint' ? 4 : 7);
}

const PREMI = {
    bluff: 'Maestro del bluff', investigatore: 'Grande investigatore', sopravvissuto: 'Sopravvissuto',
    difensore: 'Difensore del villaggio', fiuto: 'Fiuto infallibile'
};
function fine(pub, priv, v, now) {
    pub.phase = 'fine'; pub.T = {};
    const st = priv.st, premi = [];
    for (const id of pub.partecipanti) {
        const r = priv.ruoli[id], vinto = v.vincitori.includes(id);
        if (pub.vivi[id]) premi.push({ id, k: 'sopravvissuto' });
        if ((r === 'lupo' || r === 'solitario') && vinto && (st.votiRicevuti[id] || 0) <= 1) premi.push({ id, k: 'bluff' });
        if (r === 'veggente' && (st.lupiTrovati[id] || []).length >= 2) premi.push({ id, k: 'investigatore' });
        if ((st.salvati[id] || 0) >= 1) premi.push({ id, k: 'difensore' });
        if (FAZ[r] === 'villaggio' && (st.votiSuLupo[id] || 0) >= 2) premi.push({ id, k: 'fiuto' });
    }
    const inn = priv.innamorati || [];
    pub.finale = {
        fazione: v.fazione, titolo: v.titolo, vincitori: v.vincitori, notti: pub.ciclo, priorita: PRIORITA,
        ruoli: pub.partecipanti.map(id => ({ id, ruolo: priv.ruoli[id], vivo: !!pub.vivi[id], amore: inn.includes(id), sindaco: pub.sindaco === id, morto: pub.morti[id] ? pub.morti[id].c : null })),
        voti: priv.storicoDett, premi, statistiche: { salvati: st.salvati, lupiTrovati: Object.fromEntries(Object.entries(st.lupiTrovati).map(([k, a]) => [k, a.length])) },
        chiusa: now
    };
    pub.classifica = pub.classifica || {};
    for (const id of pub.partecipanti) {
        const c = pub.classifica[id] = pub.classifica[id] || { partite: 0, vittorie: 0, punti: 0 };
        c.nome = nomeDi(pub, id);
        c.partite++;
        if (v.vincitori.includes(id)) { c.vittorie++; c.punti += 3; }
        c.punti += premi.filter(p => p.id === id).length;
    }
    evento(pub, `🏁 ${v.titolo}`, 'fine');
}

function scaduta(pub, priv, now) {
    switch (pub.phase) {
        case 'ruolo': return iniziaNotte(pub, priv, now);
        case 'notte': if (pub.cfg.chiamata && prossimoTurno(pub, priv, now)) return; return chiudiNotte(pub, priv, now);
        case 'notte2': return risolviNotte(pub, priv, now);
        case 'alba': case 'esito': return continua(pub, priv, now);
        case 'elezione': return chiudiElezione(pub, priv, now);
        case 'discussione': return apriVoto(pub, priv, now, 'voto');
        case 'voto': return chiudiVoto(pub, priv, now, 'voto');
        case 'ballDisc': return apriVoto(pub, priv, now, 'ballVoto', pub.esitoVoto && pub.esitoVoto.parita);
        case 'ballVoto': return chiudiVoto(pub, priv, now, 'ballVoto');
        case 'caccia':
            priv.cacciaUsata = true;
            evento(pub, '🏹 Il Cacciatore non ha scelto in tempo: potere annullato', 'caccia');
            return continua(pub, priv, now);
        case 'successione':
            evento(pub, '🎗️ Nessun successore nominato: il villaggio resta senza Sindaco', 'sindaco');
            return continua(pub, priv, now);
    }
}

function azzera(pub, priv) {
    Object.assign(pub, { partecipanti: null, vivi: {}, morti: {}, ciclo: 0, sindaco: null, sindacoEletto: false, eventi: [], storicoVoti: [], esitoVoto: null, alba: null, finale: null, annuncio: null, chiama: null, letti: 0, votoInfo: null, caccia: null, succ: null, composizione: null, dopo: null, prontiVoto: 0 });
    Object.assign(priv, { ruoli: {}, innamorati: null, az: { lupi: {} }, risposte: {}, guar: { cura: false, veleno: false }, medUsato: false, cacciaUsata: false, ultimaProt: null, prot: null, bersaglio: null, attLupi: null, voti: {}, chat: { pub: [], lupi: [], spet: [] }, chatN: 0, letti: {}, pending: [], prontiVoto: {}, turni: [], okNotte: {}, st: { votiRicevuti: {}, salvati: {}, lupiTrovati: {}, votiSuLupo: {} }, storicoDett: [], ciclo: 0 });
}

function inizia(pub, priv, now) {
    const parts = iscritti(pub);
    const c = componi(pub.cfg, parts.length);
    if (c.errori.length) return { err: c.errori[0] };
    azzera(pub, priv);
    const ruoli = mescola(c.ruoli);
    parts.forEach((id, i) => { priv.ruoli[id] = ruoli[i]; pub.vivi[id] = true; });
    pub.partecipanti = parts;
    const cnt = {};
    for (const r of c.ruoli) inc(cnt, r);
    pub.composizione = Object.keys(NOMI).filter(r => cnt[r]).map(r => ({ ruolo: r, n: cnt[r] }));
    pub.partitaN = (pub.partitaN || 0) + 1;
    pub.partitaId = crypto.randomUUID();
    evento(pub, `🏘️ Nel villaggio vivono ${parts.length} persone. Tra loro si nascondono ${c.lupi} lup${c.lupi > 1 ? 'i' : 'o'}${c.speciali.includes('solitario') ? ' e un Lupo Solitario' : ''}.`, 'inizio');
    fase(pub, 'ruolo', now, tempo(pub, 'ruolo'));
    return {};
}

function vistaNotte(pub, priv, id) {
    const r = priv.ruoli[id], az = priv.az;
    if (pub.cfg.chiamata && pub.phase === 'notte') {
        if (!pub.chiama || pub.chiama.r !== r) return { tipo: 'dorme' };
        const vn = vistaNotteRuolo(pub, priv, id);
        vn.chiamato = true; vn.ok = !!(priv.okNotte && priv.okNotte[id]);
        return vn;
    }
    return vistaNotteRuolo(pub, priv, id);
}
function vistaNotteRuolo(pub, priv, id) {
    const r = priv.ruoli[id], az = priv.az;
    if (pub.phase === 'notte2') {
        if (r !== 'guaritrice') return { tipo: 'dorme' };
        return { tipo: 'guaritrice', bersaglio: priv.bersaglio, cura: !priv.guar.cura, veleno: !priv.guar.veleno, fatto: az.guaritrice || null };
    }
    switch (r) {
        case 'cupido': return pub.ciclo === 1 ? { tipo: 'cupido', fatto: az.cupido || null } : { tipo: 'dorme' };
        case 'guardiano': return { tipo: 'guardiano', fatto: az.guardiano || null, vietato: priv.ultimaProt, auto: pub.cfg.autoProt };
        case 'veggente': return { tipo: 'veggente', fatto: az.veggente || null };
        case 'lupo': return { tipo: 'lupi', voti: az.lupi };
        case 'solitario': return solitarioAgisce(pub) ? { tipo: 'solitario', fatto: az.solitario || null } : { tipo: 'riposo' };
        case 'medium': return { tipo: 'medium', usato: priv.medUsato, fatto: az.medium || null };
        case 'guaritrice': return { tipo: 'attesa' };
    }
    return { tipo: 'dorme' };
}

function azioneNotte(pub, priv, b, id, no) {
    const r = priv.ruoli[id], az = priv.az, t = b.t;
    const okT = x => typeof x === 'string' && pub.partecipanti.includes(x) && pub.vivi[x];
    const tipo = b.azione;
    if (pub.phase === 'notte2') {
        if (r !== 'guaritrice' || tipo !== 'guaritrice') return no('Ora agisce solo la Guaritrice', 403);
        if (az.guaritrice) return { err: 'Hai già deciso per questa notte', status: 409, doppio: true };
        if (b.potere === 'cura') {
            if (priv.guar.cura) return no('Hai già usato la cura');
            if (!priv.bersaglio) return no('Stanotte non c\'è nessuno da curare');
            priv.guar.cura = true; az.guaritrice = { tipo: 'cura', t: priv.bersaglio };
        } else if (b.potere === 'veleno') {
            if (priv.guar.veleno) return no('Hai già usato il potere di eliminazione');
            if (!okT(t) || t === id) return no('Scegli un altro giocatore in gioco');
            priv.guar.veleno = true; az.guaritrice = { tipo: 'veleno', t };
        } else az.guaritrice = { tipo: 'niente' };
        if (pub.cfg.chiamata) pub.T.end = Math.min(pub.T.end, Date.now() + 1500);
        return { esito: { fatto: true } };
    }
    if (pub.phase !== 'notte') return no('Non è notte');
    if (pub.cfg.chiamata && (!pub.chiama || pub.chiama.r !== r)) return no('Aspetta che il narratore chiami il tuo ruolo', 403);
    const fatto = () => ({ err: 'Hai già agito stanotte', status: 409, doppio: true });
    switch (tipo) {
        case 'cupido':
            if (r !== 'cupido' || pub.ciclo !== 1) return no('Non puoi', 403);
            if (az.cupido) return fatto();
            if (!okT(t) || !okT(b.t2) || t === b.t2) return no('Scegli due giocatori diversi');
            az.cupido = [t, b.t2];
            return { esito: { fatto: true } };
        case 'guardiano':
            if (r !== 'guardiano') return no('Non puoi', 403);
            if (az.guardiano) return fatto();
            if (!okT(t)) return no('Giocatore non valido');
            if (t === priv.ultimaProt) return no('Non puoi proteggere la stessa persona due notti di fila');
            if (t === id && !pub.cfg.autoProt) return no('In questa partita non puoi proteggere te stesso');
            az.guardiano = t;
            return { esito: { fatto: true } };
        case 'veggente': {
            if (r !== 'veggente') return no('Non puoi', 403);
            if (az.veggente) return fatto();
            if (!okT(t) || t === id) return no('Scegli un altro giocatore in gioco');
            az.veggente = t;
            const lupo = ['lupo', 'solitario'].includes(priv.ruoli[t]);
            if (lupo) { const a = priv.st.lupiTrovati[id] = priv.st.lupiTrovati[id] || []; if (!a.includes(t)) a.push(t); }
            rispondi(priv, id, `🔮 Notte ${pub.ciclo}: ${nomeDi(pub, t)} ${lupo ? 'è un LUPO' : 'NON è un lupo'}`, lupo ? 'lupo' : 'ok');
            return { esito: { lupo, t } };
        }
        case 'lupi': {
            if (r !== 'lupo') return no('Non puoi', 403);
            const mio = az.lupi[id];
            if (mio && mio.ok) return fatto();
            if (!okT(t) || priv.ruoli[t] === 'lupo') return no('Scegli una vittima che non sia del branco');
            az.lupi[id] = { t, ok: !!b.conferma };
            return { esito: { fatto: !!b.conferma } };
        }
        case 'solitario':
            if (r !== 'solitario') return no('Non puoi', 403);
            if (!solitarioAgisce(pub)) return no('Stanotte il Lupo Solitario riposa');
            if (az.solitario) return fatto();
            if (!okT(t) || t === id) return no('Scegli un altro giocatore in gioco');
            az.solitario = t;
            return { esito: { fatto: true } };
        case 'medium': {
            if (r !== 'medium') return no('Non puoi', 403);
            if (priv.medUsato) return { err: 'Hai già usato il tuo potere', status: 409, doppio: true };
            if (typeof t !== 'string' || !pub.partecipanti.includes(t) || pub.vivi[t]) return no('Scegli un giocatore già eliminato');
            priv.medUsato = true; az.medium = t;
            const f = FAZ[priv.ruoli[t]];
            rispondi(priv, id, `🕯️ Lo spirito di ${nomeDi(pub, t)} sussurra: apparteneva ${f === 'lupi' ? 'ai LUPI' : f === 'solitario' ? 'al LUPO SOLITARIO' : 'al VILLAGGIO'}`, f === 'villaggio' ? 'ok' : 'lupo');
            return { esito: { fazione: f } };
        }
    }
    return no('Azione sconosciuta');
}

function pulisciTesto(s) { return String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240); }
function canaliScrivibili(pub, priv, id) {
    const c = [];
    if (!pub.partecipanti || !pub.partecipanti.includes(id)) return c;
    const vivo = pub.vivi[id];
    if (vivo && ['elezione', 'discussione', 'ballDisc', 'voto', 'ballVoto', 'esito', 'alba', 'caccia', 'successione'].includes(pub.phase) && pub.cfg.modo !== 'stanza') c.push('pub');
    if (vivo && priv.ruoli[id] === 'lupo' && ['notte', 'notte2'].includes(pub.phase)) c.push('lupi');
    if (!vivo && pub.phase !== 'fine') c.push('spet');
    return c;
}

const def = {
    id: 'lupus',
    codeLen: 6,
    pulisciCfg,
    minGiocatori: c => c.modo === 'conduttore' ? 6 : 5,
    pausabile: pub => !['lobby', 'fine'].includes(pub.phase),
    extraGiocatore: b => ({ color: /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : null, schermo: !!b.schermo }),
    azzera,
    inizia,
    // in sala d'attesa ognuno vede l'anteprima della distribuzione calcolata dal server sui presenti
    pubblico(pub) {
        if (pub.phase !== 'lobby') return pub;
        const n = iscritti(pub).length;
        return Object.assign({}, pub, { anteprima: Object.assign(componi(pub.cfg, n), { n }) });
    },
    tick(pub, priv, now) {
        let k = 0, ch = false;
        while (k++ < 12 && FASI_TEMPO.has(pub.phase) && pub.T && pub.T.end && now >= pub.T.end) { scaduta(pub, priv, now); ch = true; }
        return ch;
    },
    azione(pub, priv, b, now) {
        const id = b.id, host = id === pub.hostId;
        const no = (msg, status = 400) => ({ err: msg, status });
        const gioca = !!(pub.partecipanti && pub.partecipanti.includes(id));
        const vivo = gioca && pub.vivi[id];
        const inGioco = pub.phase !== 'lobby' && pub.phase !== 'fine';
        switch (b.op) {
            case 'letto':
                if (pub.phase !== 'ruolo' || !gioca) return { cambiato: false };
                if (priv.letti[id]) return { cambiato: false };
                priv.letti[id] = true;
                pub.letti = Object.keys(priv.letti).length;
                if (pub.letti >= pub.partecipanti.length) pub.T.end = Math.min(pub.T.end, now + 1200);
                return {};
            case 'notte':
                if (!vivo) return no('Sei fuori dal gioco: niente poteri', 403);
                return azioneNotte(pub, priv, b, id, no);
            case 'okNotte': {
                if (pub.phase !== 'notte' || !pub.cfg.chiamata || !pub.chiama || !vivo || priv.ruoli[id] !== pub.chiama.r) return no('Non ora');
                priv.okNotte = priv.okNotte || {};
                priv.okNotte[id] = true;
                if (chiamatiDi(pub, priv).every(x => priv.okNotte[x])) pub.T.end = Math.min(pub.T.end, now + 800);
                return {};
            }
            case 'vota': {
                if (!['voto', 'ballVoto', 'elezione'].includes(pub.phase)) return no('Non è il momento di votare');
                if (!vivo) return no('Chi è fuori dal gioco non vota', 403);
                if (priv.voti[id]) return { err: 'Hai già votato: il voto non si cambia', status: 409, doppio: true };
                const t = b.t;
                if (t === id) return no('Non puoi votare te stesso');
                if (typeof t !== 'string' || !pub.vivi[t] || !pub.votoInfo.candidati.includes(t)) return no('Puoi votare solo un candidato ancora in gioco');
                priv.voti[id] = t;
                pub.votoInfo.hanVotato = Object.keys(priv.voti).length;
                if (pub.votoInfo.hanVotato >= vivi(pub).length) pub.T.end = Math.min(pub.T.end, now + 1500);
                return { esito: { votato: true } };
            }
            case 'pronto':
                if (pub.phase !== 'discussione' || !vivo) return no('Non ora');
                priv.prontiVoto[id] = true;
                pub.prontiVoto = Object.keys(priv.prontiVoto).filter(x => pub.vivi[x]).length;
                if (pub.prontiVoto >= vivi(pub).length) pub.T.end = Math.min(pub.T.end, now + 1500);
                return {};
            case 'chat': {
                const c = b.canale;
                if (!canaliScrivibili(pub, priv, id).includes(c)) return no('Non puoi scrivere in questa chat ora', 403);
                const t = pulisciTesto(b.testo);
                if (!t) return no('Messaggio vuoto');
                const lista = priv.chat[c];
                const ultimo = [...lista].reverse().find(m => m.da === id);
                if (ultimo && now - ultimo.at < 700) return no('Piano, un messaggio alla volta');
                lista.push({ n: ++priv.chatN, da: id, t, at: now, c: pub.ciclo });
                if (lista.length > 100) lista.shift();
                return {};
            }
            case 'segnala': {
                const m = (priv.chat[b.canale] || []).find(x => x.n === +b.n);
                if (!m) return no('Messaggio non trovato');
                return { cambiato: false, segnala: { gioco: 'lupus', ref: pub.code + ':' + b.canale + ':' + m.n, nota: m.t.slice(0, 240), da: id }, esito: { segnalato: true } };
            }
            case 'caccia': {
                if (pub.phase !== 'caccia' || !pub.caccia || pub.caccia.chi !== id) return no('Non puoi', 403);
                if (priv.cacciaUsata) return { err: 'Potere già usato', status: 409, doppio: true };
                if (typeof b.t !== 'string' || !pub.vivi[b.t] || b.t === id) return no('Scegli un giocatore ancora in gioco');
                priv.cacciaUsata = true;
                const uccisi = uccidi(pub, priv, b.t, 'caccia');
                evento(pub, `🏹 Il Cacciatore colpisce ${nomeDi(pub, b.t)}${pub.cfg.rivela ? ` · era ${NOMI[priv.ruoli[b.t]]}` : ''}`, 'caccia');
                for (const x of uccisi.slice(1)) evento(pub, `💔 ${nomeDi(pub, x)} segue il suo amore e lascia il gioco`, 'amore');
                pub.caccia = null;
                continua(pub, priv, now);
                return {};
            }
            case 'successore': {
                if (pub.phase !== 'successione' || !pub.succ || pub.succ.chi !== id) return no('Non puoi', 403);
                if (typeof b.t !== 'string' || !pub.vivi[b.t]) return no('Scegli un giocatore ancora in gioco');
                pub.sindaco = b.t;
                evento(pub, `🎗️ ${nomeDi(pub, id)} nomina ${nomeDi(pub, b.t)} nuovo Sindaco`, 'sindaco');
                pub.succ = null;
                continua(pub, priv, now);
                return {};
            }
            case 'avanza':
                if (!host || !FASI_TEMPO.has(pub.phase)) return no('Solo il master', 403);
                pub.T.end = now;
                def.tick(pub, priv, now);
                return {};
            case 'prolunga':
                if (!host || !FASI_TEMPO.has(pub.phase)) return no('Solo il master', 403);
                pub.T.end += 30000;
                if (['discussione', 'ballDisc'].includes(pub.phase)) evento(pub, '⏳ La discussione è stata prolungata di 30 secondi', 'giorno');
                return {};
            case 'annuncio': {
                if (!host || pub.cfg.modo !== 'conduttore') return no('Solo il conduttore', 403);
                const t = pulisciTesto(b.testo).slice(0, 160);
                if (!t) return no('Scrivi l\'annuncio');
                pub.annuncio = { t, at: now };
                evento(pub, '📢 ' + t, 'annuncio');
                return {};
            }
            case 'escludi': {
                if (!host || !inGioco) return no('Solo l\'host, a partita in corso', 403);
                if (pub.cfg.assenza !== 'escludi') return no('Le regole di questa partita non prevedono esclusioni');
                if (!pub.partecipanti.includes(b.who) || !pub.vivi[b.who]) return no('Giocatore non in gioco');
                const uccisi = uccidi(pub, priv, b.who, 'assenza');
                evento(pub, `🚪 ${nomeDi(pub, b.who)} lascia il villaggio per assenza prolungata${pub.cfg.rivela ? ` · era ${NOMI[priv.ruoli[b.who]]}` : ''}`, 'assenza');
                for (const x of uccisi.slice(1)) evento(pub, `💔 ${nomeDi(pub, x)} segue il suo amore e lascia il gioco`, 'amore');
                return {};
            }
            case 'torna':
                if (pub.phase !== 'fine') return no('La partita è in corso');
                pub.phase = 'lobby'; pub.round = 0; pub.T = {}; priv.T = {}; pub.paused = null;
                azzera(pub, priv);
                pub.players.forEach(p => { p.ready = false; });
                return {};
            case 'rivincita': {
                if (!host) return no('Solo l\'host può avviare la rivincita', 403);
                if (pub.phase !== 'fine') return no('La partita è in corso');
                pub.round = 1; pub.scores = {}; pub.T = {}; priv.T = {}; pub.paused = null;
                const r = inizia(pub, priv, now);
                if (r.err) { pub.phase = 'lobby'; azzera(pub, priv); return { err: r.err, salva: true }; }
                return {};
            }
        }
        return no('Operazione sconosciuta');
    },
    vista(pub, priv, id) {
        const v = {};
        if (!pub.partecipanti) return v;
        const gioca = pub.partecipanti.includes(id);
        const c = priv.chat || { pub: [], lupi: [], spet: [] };
        v.chat = { pub: c.pub };
        v.scrivi = canaliScrivibili(pub, priv, id);
        if (pub.cfg.modo === 'conduttore' && id === pub.hostId) {
            v.conduttore = true;
            if (pub.cfg.condVede && pub.phase !== 'fine') { v.tuttiRuoli = priv.ruoli; v.innamorati = priv.innamorati; }
        }
        if (!gioca) return v;
        const r = priv.ruoli[id], vivo = !!pub.vivi[id];
        v.io = { ruolo: r, fazione: FAZ[r], vivo, letto: !!priv.letti[id] };
        v.risposte = priv.risposte[id] || [];
        if (priv.innamorati && priv.innamorati.includes(id)) v.amato = priv.innamorati.find(x => x !== id);
        if (r === 'cupido' && priv.innamorati) v.coppia = priv.innamorati;
        if (r === 'lupo') {
            v.branco = pub.partecipanti.filter(x => priv.ruoli[x] === 'lupo');
            if (vivo) v.chat.lupi = c.lupi;
        }
        if (r === 'guardiano') v.ultimaProt = priv.ultimaProt;
        if (r === 'guaritrice') v.poteri = { cura: !priv.guar.cura, veleno: !priv.guar.veleno };
        if (r === 'medium') v.mediumUsato = priv.medUsato;
        if (!vivo && pub.phase !== 'fine') v.chat.spet = c.spet;
        if (vivo && (pub.phase === 'notte' || pub.phase === 'notte2')) v.notte = vistaNotte(pub, priv, id);
        if (['voto', 'ballVoto', 'elezione'].includes(pub.phase)) v.mioVoto = priv.voti[id] || null;
        if (pub.phase === 'discussione') v.pronto = !!priv.prontiVoto[id];
        if (pub.phase === 'caccia' && pub.caccia && pub.caccia.chi === id) v.spara = true;
        if (pub.phase === 'successione' && pub.succ && pub.succ.chi === id) v.nomina = true;
        return v;
    }
};

module.exports = { def, componi, vittoria, pulisciCfg, lupiPer, FAZ, NOMI, PESO, TEMPI, TEMPI_SPRINT, PRIORITA };
