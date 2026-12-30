// ═════════════════════ LUPUS · UN TELEFONO AL CENTRO ═════════════════════
// Modalità senza rete e senza moderatore: un solo telefono gira per distribuire le carte, poi resta al
// centro del tavolo e fa da narratore con la voce. Tutto resta su questo dispositivo.
// Regole di segretezza: ogni notte vengono chiamati tutti i ruoli del mazzo, anche quelli già morti;
// ogni finestra d'azione dura uguale; all'alba si dicono i nomi, mai i ruoli.
const LPT_RUOLI = {
    abitante: { nome: 'Abitante', faz: 'villaggio', min: 4, breve: 'Nessun potere: ragiona, accusa e vota per scovare i lupi.' },
    lupo: { nome: 'Lupo mannaro', faz: 'lupi', min: 4, breve: 'Ogni notte apre gli occhi con gli altri lupi e insieme scelgono una vittima.' },
    veggente: { nome: 'Veggente', faz: 'villaggio', min: 4, breve: 'Ogni notte indica un giocatore e scopre se è un lupo oppure no.' },
    guardiano: { nome: 'Guardiano', faz: 'villaggio', min: 7, breve: 'Ogni notte protegge un giocatore dai lupi. Può proteggere sé stesso una sola volta.' },
    medium: { nome: 'Medium', faz: 'villaggio', min: 9, breve: 'Dalla seconda notte scopre se l\'ultimo mandato al rogo era un lupo.' },
    traditore: { nome: 'Traditore', faz: 'lupi', min: 10, breve: 'È umano e la Veggente non lo vede lupo, ma vince con i lupi. Non sa chi siano.' },
    corvo: { nome: 'Corvo', faz: 'villaggio', min: 12, breve: 'Ogni notte indica un giocatore, che il giorno dopo va al ballottaggio con il più votato. Con 20 giocatori o più, se l\'indicato non è un lupo muore all\'alba.' },
    gemelli: { nome: 'Gemelle', faz: 'villaggio', min: 13, breve: 'Sono due. La prima notte aprono gli occhi insieme e si riconoscono: possono fidarsi l\'una dell\'altra.' },
    folletto: { nome: 'Folletto', faz: 'solitario', min: 15, breve: 'Gioca da solo. I lupi non possono ucciderlo, ma muore se la Veggente lo indica. Se è vivo a fine partita, vince lui.' },
    imitatore: { nome: 'Imitatore', faz: 'villaggio', min: 16, breve: 'La seconda notte indica un giocatore: se è un lupo diventa lupo, se è la Veggente diventa Veggente, altrimenti resta umano.' }
};
const LPT_ORDINE = ['lupo', 'veggente', 'guardiano', 'medium', 'traditore', 'corvo', 'gemelli', 'folletto', 'imitatore', 'abitante'];
const LPT_CHIAMA = {
    gemelli: ['Si sveglino le Gemelle', 'Guardatevi e riconoscetevi.', 'Le Gemelle chiudono gli occhi'],
    guardiano: ['Si svegli il Guardiano', 'Scegli chi vuoi proteggere stanotte.', 'Il Guardiano chiude gli occhi'],
    veggente: ['Si svegli la Veggente', 'Tocca chi vuoi scoprire.', 'La Veggente chiude gli occhi'],
    corvo: ['Si svegli il Corvo', 'Scegli chi vuoi mandare al ballottaggio domani.', 'Il Corvo chiude gli occhi'],
    lupo: ['Si sveglino i Lupi', 'Riconoscetevi e scegliete la vostra vittima.', 'I Lupi chiudono gli occhi'],
    medium: ['Si svegli il Medium', 'Leggi la risposta sullo schermo.', 'Il Medium chiude gli occhi'],
    imitatore: ['Si svegli l\'Imitatore', 'Tocca chi vuoi imitare.', 'L\'Imitatore chiude gli occhi']
};
// Annunci con le parole del narratore, a giro così ogni alba suona diversa.
// Ogni frase ha due forme: [sullo schermo, col nome] e [a voce, senza nome]. La voce è registrata
// una volta per tutte (gratis), quindi non può contenere i nomi: quelli si leggono sullo schermo.
// Niente aggettivi al maschile/femminile: vanno bene per chiunque.
const LPT_ALBA = {
    uno: [
        ['Il gallo canta, ma {N} non risponde più.', 'Il gallo canta, ma qualcuno non risponde più.'],
        ['All\'alba la porta di {N} è spalancata e la casa è vuota.', 'All\'alba una porta è spalancata, e la casa è vuota.'],
        ['Il villaggio si sveglia con uno in meno: {N}.', 'Il villaggio si sveglia con uno in meno.'],
        ['Nel bosco si trova il mantello strappato di {N}.', 'Nel bosco si trova un mantello strappato.'],
        ['La luna se n\'è andata e ha portato via {N}.', 'La luna se n\'è andata e ha portato via qualcuno.'],
        ['Il fuoco nel camino di {N} è spento per sempre.', 'In una casa il fuoco nel camino è spento per sempre.'],
        ['Davanti alla casa di {N} ci sono solo orme di lupo sulla neve.', 'Davanti a una casa ci sono solo orme di lupo sulla neve.'],
        ['Stanotte i lupi hanno bussato alla porta di {N}.', 'Stanotte i lupi hanno bussato a una porta.']
    ],
    piu: [
        ['Notte crudele: {N} non sono più tra noi.', 'Notte crudele: più di uno di voi non è più tra noi.'],
        ['All\'alba mancano in tanti: {N}.', 'All\'alba mancano in tanti.'],
        ['I lupi hanno banchettato: {N} non vedranno il sole sorgere oggi.', 'I lupi hanno banchettato: più di uno non vedrà il sole sorgere oggi.'],
        ['Il villaggio si sveglia in lutto per {N}.', 'Il villaggio si sveglia in lutto.']
    ],
    nessuno: [
        ['Notte tranquilla: nessuno manca all\'appello.'],
        ['I lupi sono rimasti a bocca asciutta.'],
        ['Il sole sorge e siete ancora tutti qui. Per ora.'],
        ['Stanotte qualcuno ha vegliato su di voi: nessuna vittima.']
    ],
    rogo: [
        ['{N} va al rogo.', 'Il condannato va al rogo.'],
        ['Il villaggio ha deciso: {N} sale sulla pira.', 'Il villaggio ha deciso. Si sale sulla pira.'],
        ['Le fiamme si alzano: tocca a {N}.', 'Le fiamme si alzano.'],
        ['Le torce si accendono per {N}.', 'Le torce si accendono, una dopo l\'altra.']
    ]
};
const LPT_SOLE = 'Il sole sorge e il villaggio si sveglia. ';
// a giro: ogni categoria ricomincia solo dopo aver usato tutte le sue frasi (ordine rimescolato a ogni giro)
function lptCaso(a, k) {
    let st = {}; try { st = JSON.parse(localStorage.getItem('lp_frasi') || '{}'); } catch (e) {}
    let g = st[k];
    if (!g || !Array.isArray(g.o) || g.o.length !== a.length || g.i >= a.length) {
        const prima = g && g.o ? g.o[g.o.length - 1] : -1;
        const o = lptMescola(a.map((_, i) => i));
        if (o[0] === prima && o.length > 1) [o[0], o[1]] = [o[1], o[0]];
        g = { o, i: 0 };
    }
    const frase = a[g.o[g.i++]];
    st[k] = g; try { localStorage.setItem('lp_frasi', JSON.stringify(st)); } catch (e) {}
    return frase;
}
const lptElenco = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
// restituisce { t: testo sullo schermo, v: frase detta dal narratore }
function lptFrase(tipo, nomi) {
    const k = tipo === 'rogo' ? 'rogo' : !nomi.length ? 'nessuno' : nomi.length === 1 ? 'uno' : 'piu';
    const [t, v] = lptCaso(LPT_ALBA[k], k);
    const testo = t.replace('{N}', lptElenco(nomi));
    return { t: testo, v: (tipo === 'rogo' ? '' : LPT_SOLE) + (v || t) };
}
const LPT_KEY = 'lp_tavolo';
let LPT = null;          // partita in corso
let LPT_UI = { run: 0, timer: null, slot: null, carta: null, wake: null, disc: null };

// ─── utilità ───
const lptEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lptVivi = () => LPT.g.filter(g => g.vivo);
const lptDi = r => LPT.g.filter(g => g.ruolo === r);
const lptSalva = () => { try { localStorage.setItem(LPT_KEY, JSON.stringify(LPT)); } catch (e) {} };
const lptAttendi = ms => new Promise(r => { LPT_UI.timer = setTimeout(r, ms); });
function lptMescola(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function lptLupiPer(n) { return n < 6 ? 1 : n < 9 ? 2 : n < 15 ? 3 : n < 18 ? 4 : 5; }
function lptConsigliato(n) {
    const m = { lupo: lptLupiPer(n), veggente: 1 };
    for (const r of ['guardiano', 'medium', 'traditore', 'corvo', 'gemelli', 'folletto', 'imitatore']) if (n >= LPT_RUOLI[r].min) m[r] = r === 'gemelli' ? 2 : 1;
    m.abitante = Math.max(0, n - Object.values(m).reduce((a, b) => a + b, 0));
    return m;
}
function lptCarta(r, mini) {
    return `<figure class="lp-carta${mini ? ' mini' : ''}"><div class="lp-carta-arte">${lpArte(r)}</div><figcaption>${lptEsc(LPT_RUOLI[r].nome)}</figcaption></figure>`;
}
function lptTema(t) { document.body.dataset.lpt = t; }

// ─── voce ───
// Voce maschile profonda (Charon) registrata una volta per frase e salvata per sempre: gratis.
// Sul telefono resta in cache, così poi funziona anche senza rete. Se una frase non è ancora
// registrata, il narratore tace e il testo resta sullo schermo (niente voce sintetica del telefono).
const LPT_VOCE_V = 3, LPT_VOCE_CACHE = 'lp-voce-v' + LPT_VOCE_V;
const LPT_AUDIO = typeof Audio !== 'undefined' ? new Audio() : null;
const LPT_URL = new Map();
const LPT_SILENZIO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
function lptSblocca() { try { if (LPT_AUDIO) { LPT_AUDIO.src = LPT_SILENZIO; LPT_AUDIO.play().catch(() => {}); } } catch (e) {} }
// nome del file registrato di una frase: hash FNV-1a del testo (lo stesso calcolo è nello script che le genera)
function lpVoceId(t) { let h = 0x811c9dc5; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
async function lptAudio(testo, attesa) {
    if (LPT_URL.has(testo)) return LPT_URL.get(testo);
    // 1) frase già registrata nello storage  2) il server la registra ora (quota gratuita permettendo)
    const fisso = `https://eejdpophfxsrqdvsucye.supabase.co/storage/v1/object/public/lupus-voce/v${LPT_VOCE_V}/${lpVoceId(testo)}.wav`;
    const url = `/api/run-sql?action=lupus-voce&v=${LPT_VOCE_V}&t=${encodeURIComponent(testo)}`;
    try {
        const cache = window.caches ? await caches.open(LPT_VOCE_CACHE) : null;
        let r = cache ? (await cache.match(fisso)) || (await cache.match(url)) : null;
        if (!r) {
            const f = await fetch(fisso).catch(() => null);
            if (f && f.ok) { if (cache) cache.put(fisso, f.clone()).catch(() => {}); r = f; }
        }
        if (!r) {
            const ac = new AbortController(), to = setTimeout(() => ac.abort(), attesa || 9000);
            r = await fetch(url, { signal: ac.signal }).finally(() => clearTimeout(to));
            if (!r.ok || !/audio/.test(r.headers.get('content-type') || '')) return null;
            if (cache) cache.put(url, r.clone()).catch(() => {});
        }
        const u = URL.createObjectURL(await r.blob());
        LPT_URL.set(testo, u);
        return u;
    } catch (e) { return null; }
}
async function lptPrecarica(frasi, sempre) { for (const f of frasi) { if (!LPT && !sempre) return; await lptAudio(f, 20000); } }
async function lptParla(testo) {
    if (!LPT || !LPT.opz.voce) return;
    return lpVoce(testo);
}
// legge una frase con la voce del narratore (usata anche dalle partite online sul telefono narratore)
async function lpVoce(testo) {
    const url = LPT_AUDIO ? await lptAudio(testo) : null;
    if (!url) return;   // niente voce del telefono: il testo è comunque sullo schermo
    return new Promise(res => {
        let fatto = false;
        const fine = () => { if (!fatto) { fatto = true; res(); } };
        LPT_AUDIO.onended = fine; LPT_AUDIO.onerror = fine;
        LPT_AUDIO.src = url;
        LPT_AUDIO.play().catch(() => { fine(); });
        setTimeout(fine, 25000);
    });
}
const LPT_FISSE = ['Cala la notte. Tutti chiudono gli occhi. Il villaggio sprofonda nel sonno.', 'Cala la notte. Tutti chiudono gli occhi.',
    'Discutete: accusate, difendetevi, bluffate.', 'Discutete. Il corvo ha indicato qualcuno: guardate lo schermo. Oggi andrà al ballottaggio.',
    'Il tempo è finito. Si vota.', 'Votate a voce. Chi è il più votato?', 'Ballottaggio tra i due nomi sullo schermo. Votate a voce.',
    'Il villaggio non manda nessuno al rogo.', 'I lupi hanno conquistato il villaggio.', 'Il folletto è sopravvissuto, e ruba la vittoria a tutti.', 'Il villaggio ha sconfitto i lupi.'];
function lptFrasiAlba() {
    const f = [];
    for (const k of ['uno', 'piu', 'nessuno']) for (const [t, v] of LPT_ALBA[k]) f.push(LPT_SOLE + (v || t));
    for (const [t, v] of LPT_ALBA.rogo) f.push(v || t);
    return f;
}
function lptFrasiFisse() {
    const f = LPT_FISSE.slice();
    for (const r of lptSlot.tutti()) { const c = LPT_CHIAMA[r]; f.push(c[0] + '. ' + c[1], c[2] + '.'); }
    return f.concat(lptFrasiAlba());
}
// tutte le frasi del narratore, per lo script che le registra una volta per tutte
function lpTutteLeFrasi() {
    const f = LPT_FISSE.slice();
    for (const c of Object.values(LPT_CHIAMA)) f.push(c[0] + '. ' + c[1], c[2] + '.');
    if (typeof lpFrasiOnline === 'function') f.push(...lpFrasiOnline());
    return [...new Set(f.concat(lptFrasiAlba()))];
}
async function lptSveglia() {
    try { if (navigator.wakeLock && !LPT_UI.wake) LPT_UI.wake = await navigator.wakeLock.request('screen'); } catch (e) {}
}

// ─── apertura / chiusura ───
function lpTavApri() {
    let salvata = null;
    try { salvata = JSON.parse(localStorage.getItem(LPT_KEY) || 'null'); } catch (e) {}
    if (salvata && salvata.fase && salvata.fase !== 'fine' && salvata.fase !== 'setup' && confirm('C\'è una partita in corso su questo telefono. Vuoi riprenderla?')) {
        LPT = salvata;
        if (LPT.fase === 'notte') { LPT.az = {}; LPT.risultati = {}; }
    } else {
        LPT = { fase: 'setup', n: 8, mazzo: lptConsigliato(8), opz: { azione: 15, disc: 180, voce: true, rivela: false }, g: [], notte: 0, giorno: 0, az: {}, risultati: {}, corvato: null, ultimoRogo: null, autoProt: false, morti: [], storia: [] };
    }
    let el = document.getElementById('lpTav');
    if (!el) { el = document.createElement('div'); el.id = 'lpTav'; document.body.appendChild(el); }
    document.body.classList.add('lpt-aperto');
    lptSveglia();
    lptRender();
    if (LPT.fase === 'notte') lptNotte();
    if (LPT.fase === 'giorno') lptTic();
}
function lpTavChiudi(forza) {
    if (!forza && LPT && !['setup', 'fine'].includes(LPT.fase) && !confirm('Uscire dalla partita? Potrai riprenderla dal menu.')) return;
    LPT_UI.run++; clearTimeout(LPT_UI.timer); clearInterval(LPT_UI.disc);
    try { speechSynthesis.cancel(); } catch (e) {}
    try { LPT_UI.wake && LPT_UI.wake.release(); } catch (e) {}
    LPT_UI.wake = null;
    if (LPT && LPT.fase === 'fine') localStorage.removeItem(LPT_KEY);
    document.getElementById('lpTav')?.remove();
    document.body.classList.remove('lpt-aperto');
    lptTema('notte');
    LPT = null;
}

// ─── disegno ───
function lptRender() {
    const el = document.getElementById('lpTav'); if (!el || !LPT) return;
    const f = LPT.fase;
    lptTema(f === 'notte' || f === 'carte' || f === 'setup' ? 'notte' : f === 'alba' ? 'alba' : f === 'fine' ? (LPT.vincitore === 'lupi' ? 'sangue' : 'alba') : 'giorno');
    const testa = `<div class="lpt-top"><button class="lpt-x" onclick="lpTavChiudi()" aria-label="Esci">✕</button><b>${f === 'setup' ? 'Un telefono al centro' : f === 'carte' ? 'Le carte' : f === 'notte' ? `Notte ${LPT.notte}` : f === 'fine' ? 'Fine' : `Giorno ${LPT.giorno}`}</b>
        ${['alba', 'giorno', 'verdetto', 'ballottaggio', 'esito'].includes(f) ? `<button class="lpt-mini" onclick="lptMostraMazzo()">Carte in gioco</button>` : '<span></span>'}</div>`;
    let h = '';
    if (f === 'setup') h = lptSetupHtml();
    else if (f === 'carte') h = lptCarteHtml();
    else if (f === 'notte') h = lptNotteHtml();
    else if (f === 'alba') h = lptAlbaHtml();
    else if (f === 'giorno') h = lptGiornoHtml();
    else if (f === 'verdetto') h = lptVerdettoHtml();
    else if (f === 'ballottaggio') h = lptBallHtml();
    else if (f === 'esito') h = lptEsitoHtml();
    else if (f === 'fine') h = lptFineHtml();
    el.innerHTML = testa + `<div class="lpt-in">${h}</div>` + (LPT_UI.carta != null ? lptCartaOverlay() : '') + (LPT_UI.mazzo ? lptMazzoOverlay() : '');
}

// ─── 1. preparazione ───
function lptTotale() { return Object.values(LPT.mazzo).reduce((a, b) => a + b, 0); }
function lptProblemi() {
    const m = LPT.mazzo, n = LPT.n, tot = lptTotale(), lupi = m.lupo || 0;
    const p = [];
    if (tot !== n) p.push(tot < n ? `Mancano ${n - tot} carte` : `Ci sono ${tot - n} carte di troppo`);
    if (lupi < 1) p.push('Serve almeno un lupo');
    else if (lupi >= n - lupi) p.push('Troppi lupi: vincerebbero subito');
    return p;
}
function lptSetupHtml() {
    const m = LPT.mazzo, pr = lptProblemi();
    const riga = r => {
        const R = LPT_RUOLI[r], c = m[r] || 0, passo = r === 'gemelli' ? 2 : 1, max = r === 'abitante' ? 30 : r === 'lupo' ? 8 : r === 'gemelli' ? 2 : 1;
        return `<div class="lpt-ruolo${c ? ' on' : ''}"><div class="lpt-rarte">${lptCarta(r, true)}</div><div class="lpt-rtx"><b>${R.nome}</b><small>${LP_FAZ[R.faz] ? LP_FAZ[R.faz][0] : ''}${R.min > 4 ? ` · consigliato da ${R.min}` : ''}</small><p>${R.breve}</p></div>
            <div class="lpt-step"><button onclick="lptCambia('${r}',-${passo})" ${c ? '' : 'disabled'} aria-label="Meno">−</button><span>${c}</span><button onclick="lptCambia('${r}',${passo})" ${c >= max ? 'disabled' : ''} aria-label="Più">+</button></div></div>`;
    };
    return `<p class="lp-sussurro">Nessuno deve fare il narratore: lo fa il telefono. Giocate tutti.</p>
        <h4 class="lp-h4">Quanti siete</h4>
        <div class="lpt-num"><button onclick="lptGiocatori(-1)" ${LPT.n <= 4 ? 'disabled' : ''}>−</button><b>${LPT.n}</b><button onclick="lptGiocatori(1)" ${LPT.n >= 30 ? 'disabled' : ''}>+</button></div>
        <h4 class="lp-h4">Il mazzo <span class="lp-mu">· ${lptTotale()} carte su ${LPT.n}</span> <button class="lpt-mini" onclick="LPT.mazzo=lptConsigliato(LPT.n);lptRender()">Consigliato</button></h4>
        ${LPT_ORDINE.map(riga).join('')}
        <h4 class="lp-h4">Tempi</h4>
        <div class="lpt-opz"><span>Azione notturna</span>${[10, 15, 20, 30].map(s => `<button class="${LPT.opz.azione === s ? 'on' : ''}" onclick="LPT.opz.azione=${s};lptRender()">${s} s</button>`).join('')}</div>
        <div class="lpt-opz"><span>Discussione</span>${[[120, '2 min'], [180, '3 min'], [300, '5 min'], [0, 'Libera']].map(([s, t]) => `<button class="${LPT.opz.disc === s ? 'on' : ''}" onclick="LPT.opz.disc=${s};lptRender()">${t}</button>`).join('')}</div>
        <label class="lp-check"><input type="checkbox" ${LPT.opz.voce ? 'checked' : ''} onchange="LPT.opz.voce=this.checked"> Voce narrante</label>
        <label class="lp-check"><input type="checkbox" ${LPT.opz.rivela ? 'checked' : ''} onchange="LPT.opz.rivela=this.checked"> Rivela il ruolo di chi muore</label>
        ${pr.length ? `<p class="lpt-avv">${pr.join(' · ')}</p>` : ''}
        <button class="lp-btn" onclick="lptDistribuisci()" ${pr.length ? 'disabled' : ''}>Distribuisci le carte</button>`;
}
function lptGiocatori(d) {
    LPT.n = Math.max(4, Math.min(30, LPT.n + d));
    LPT.mazzo = lptConsigliato(LPT.n);
    lptRender();
}
function lptCambia(r, d) {
    LPT.mazzo[r] = Math.max(0, (LPT.mazzo[r] || 0) + d);
    lptRender();
}

// ─── 2. distribuzione ───
function lptDistribuisci() {
    if (lptProblemi().length) return;
    const carte = [];
    for (const [r, c] of Object.entries(LPT.mazzo)) for (let i = 0; i < c; i++) carte.push(r);
    LPT.g = lptMescola(carte).map((r, i) => ({ id: i, nome: '', ruolo: r, orig: r, vivo: true }));
    LPT.ruoliMazzo = [...new Set(carte)];
    LPT.fase = 'carte';
    lptSblocca();
    if (LPT.opz.voce) lptPrecarica(lptFrasiFisse());
    lptSalva(); lptRender();
}
function lptCarteHtml() {
    const fatte = LPT.g.filter(g => g.nome).length;
    return `<p class="lp-sussurro">Il telefono gira al tavolo. A turno toccate una carta coperta, scrivete il vostro nome e guardate il ruolo senza farlo vedere.</p>
        <div class="lpt-mazzo">${LPT.g.map(g => g.nome ? `<div class="lpt-presa"><span>${lptEsc(g.nome)}</span></div>` : `<button class="lpt-coperta" onclick="lptPesca(${g.id})" aria-label="Carta coperta">${lpDorso()}</button>`).join('')}</div>
        <p class="lp-p lp-mu lp-c">${fatte} di ${LPT.g.length} carte pescate</p>
        <button class="lp-btn" onclick="lptIniziaNotte()" ${fatte < LPT.g.length ? 'disabled' : ''}>Tutti hanno la carta: cala la notte</button>`;
}
function lptPesca(id) { LPT_UI.carta = { id, passo: 'nome' }; lptRender(); setTimeout(() => document.getElementById('lptNome')?.focus(), 50); }
function lptCartaOverlay() {
    const c = LPT_UI.carta, g = LPT.g[c.id];
    let h;
    if (c.passo === 'nome') h = `<h3 class="lp-sheet-t">Come ti chiami?</h3>
        <input id="lptNome" class="lpt-inp" maxlength="18" placeholder="Il tuo nome" autocomplete="off" onkeydown="if(event.key==='Enter')lptVediCarta()">
        <p class="lpt-avv" id="lptNomeErr"></p>
        <button class="lp-btn" onclick="lptVediCarta()">Guarda la carta</button><button class="lp-btn lp-sec" onclick="LPT_UI.carta=null;lptRender()">Annulla</button>`;
    else {
        const R = LPT_RUOLI[g.ruolo];
        h = `<p class="lp-p lp-mu lp-c">${lptEsc(g.nome)}, questa è la tua carta</p>${lptCarta(g.ruolo)}<div class="lp-c">${lpFaz(R.faz)}</div><p class="lp-p lp-c">${R.breve}</p>
            <button class="lp-btn" onclick="LPT_UI.carta=null;lptSalva();lptRender()">Fatto: copri e passa il telefono</button>`;
    }
    return `<div class="lpt-ov"><div class="lpt-sheet">${h}</div></div>`;
}
function lptVediCarta() {
    const nome = (document.getElementById('lptNome').value || '').trim();
    const err = document.getElementById('lptNomeErr');
    if (!nome) { err.textContent = 'Scrivi il tuo nome'; return; }
    if (LPT.g.some(g => g.nome.toLowerCase() === nome.toLowerCase())) { err.textContent = 'Questo nome c\'è già: aggiungi un\'iniziale'; return; }
    LPT.g[LPT_UI.carta.id].nome = nome;
    LPT_UI.carta.passo = 'ruolo';
    lptRender();
}

// ─── 3. la notte ───
function lptSlot() {
    const r = new Set(LPT.ruoliMazzo), s = [];
    if (LPT.notte === 1 && r.has('gemelli')) s.push('gemelli');
    if (r.has('guardiano')) s.push('guardiano');
    if (r.has('veggente')) s.push('veggente');
    if (r.has('corvo')) s.push('corvo');
    s.push('lupo');
    if (LPT.notte >= 2 && r.has('medium')) s.push('medium');
    if (LPT.notte === 2 && r.has('imitatore')) s.push('imitatore');
    return s;
}
lptSlot.tutti = () => ['gemelli', 'guardiano', 'veggente', 'corvo', 'lupo', 'medium', 'imitatore'].filter(r => r === 'lupo' || (LPT.ruoliMazzo || []).includes(r));
function lptIniziaNotte() {
    LPT.notte++; LPT.fase = 'notte'; LPT.az = {}; LPT.risultati = {};
    lptSalva(); lptRender(); lptNotte();
}
async function lptNotte() {
    lptSblocca();
    const run = ++LPT_UI.run;
    const vivo = () => run === LPT_UI.run && LPT && LPT.fase === 'notte';
    LPT_UI.slot = null; lptRender();
    await lptParla(LPT.notte === 1 ? 'Cala la notte. Tutti chiudono gli occhi. Il villaggio sprofonda nel sonno.' : 'Cala la notte. Tutti chiudono gli occhi.');
    if (!vivo()) return;
    await lptAttendi(1500);
    for (const r of lptSlot()) {
        if (!vivo()) return;
        const [sv, istr, dorme] = LPT_CHIAMA[r];
        LPT_UI.slot = { r, fine: 0, scelte: [] };
        lptRender();
        await lptParla(sv + '. ' + istr);
        if (!vivo()) return;
        const durata = LPT.opz.azione * 1000;
        LPT_UI.slot.fine = Date.now() + durata;
        lptRender();
        await lptAttendi(durata);
        if (!vivo()) return;
        LPT_UI.slot.chiuso = true; lptRender();
        await lptParla(dorme + '.');
        if (!vivo()) return;
        LPT_UI.slot = null; lptRender();
        await lptAttendi(1200);
    }
    if (!vivo()) return;
    lptRisolviNotte();
}
function lptNotteHtml() {
    const s = LPT_UI.slot;
    if (!s) return `<div class="lpt-buio">${lpScena('notte')}<p class="lp-sussurro">Occhi chiusi. Il telefono resta al centro del tavolo.</p></div>`;
    const R = LPT_RUOLI[s.r], nomeSlot = s.r === 'lupo' ? 'I Lupi' : s.r === 'gemelli' ? 'Le Gemelle' : R.nome;
    const resto = s.fine ? Math.max(0, Math.ceil((s.fine - Date.now()) / 1000)) : LPT.opz.azione;
    let corpo = '';
    if (s.r === 'gemelli') corpo = `<p class="lp-sussurro">Guardatevi e riconoscetevi, senza parlare.</p>`;
    else if (s.r === 'medium') {
        const u = LPT.ultimoRogo != null ? LPT.g[LPT.ultimoRogo] : null;
        corpo = !s.fine ? '' : u ? `<div class="lpt-resp ${u.ruolo === 'lupo' ? 'ko' : 'ok'}"><b>${lptEsc(u.nome)}</b><span>${u.ruolo === 'lupo' ? 'era un lupo' : 'non era un lupo'}</span></div>` : `<p class="lp-sussurro">Ieri nessuno è andato al rogo.</p>`;
    } else {
        const max = s.r === 'veggente' ? Math.max(1, lptDi('veggente').filter(g => g.vivo).length) : 1;
        corpo = `<div class="lpt-griglia">${lptVivi().map(g => {
            const sc = s.scelte.includes(g.id), vietato = s.r === 'guardiano' && LPT.autoProt && g.ruolo === 'guardiano';
            const res = s.r === 'veggente' && sc ? `<em class="${g.ruolo === 'lupo' ? 'ko' : 'ok'}">${g.ruolo === 'lupo' ? 'LUPO' : 'NON LUPO'}</em>` : '';
            return `<button class="lpt-nome${sc ? ' on' : ''}" ${!s.fine || s.chiuso || vietato || (s.r === 'veggente' && (sc || s.scelte.length >= max)) ? 'disabled' : ''} onclick="lptScegli(${g.id})">${lptEsc(g.nome)}${res}</button>`;
        }).join('')}</div>`;
    }
    return `<div class="lpt-chiamata"><div class="lpt-carta-n">${lptCarta(s.r === 'gemelli' ? 'gemelli' : s.r, true)}</div><h2>${nomeSlot}</h2>
        <div class="lpt-tempo"><i style="animation-duration:${LPT.opz.azione}s;animation-delay:-${s.fine ? Math.min(LPT.opz.azione, LPT.opz.azione - (s.fine - Date.now()) / 1000).toFixed(2) : 0}s" class="${s.fine && !s.chiuso ? 'va' : s.chiuso ? 'zero' : ''}"></i></div>
        <p class="lp-p lp-mu lp-c">${s.chiuso ? 'Chiudi gli occhi.' : s.fine ? `${LPT_CHIAMA[s.r][1]} · ${resto} s` : 'Apri gli occhi…'}</p>${corpo}</div>`;
}
function lptScegli(id) {
    const s = LPT_UI.slot; if (!s || !s.fine || s.chiuso) return;
    if (s.r === 'veggente') {
        if (s.scelte.includes(id)) return;
        s.scelte.push(id);
        (LPT.az.veggente = LPT.az.veggente || []).push(id);
    } else {
        s.scelte = [id];
        LPT.az[s.r] = id;
    }
    lptRender();
}
function lptRisolviNotte() {
    const az = LPT.az, morti = [];
    const vittima = az.lupo, prot = az.guardiano;
    if (prot != null && LPT.g[prot].ruolo === 'guardiano') LPT.autoProt = true;
    if (vittima != null && LPT.g[vittima].vivo && vittima !== prot && LPT.g[vittima].ruolo !== 'folletto') morti.push(vittima);
    for (const id of az.veggente || []) if (LPT.g[id].ruolo === 'folletto' && LPT.g[id].vivo && !morti.includes(id)) morti.push(id);
    LPT.corvato = az.corvo != null && LPT.g[az.corvo].vivo && !morti.includes(az.corvo) ? az.corvo : null;
    if (LPT.corvato != null && LPT.n >= 20 && LPT.g[LPT.corvato].ruolo !== 'lupo') { morti.push(LPT.corvato); LPT.corvato = null; }
    if (az.imitatore != null) {
        const imi = lptDi('imitatore').find(g => g.vivo), t = LPT.g[az.imitatore].ruolo;
        if (imi && (t === 'lupo' || t === 'veggente')) imi.ruolo = t;
    }
    for (const id of morti) LPT.g[id].vivo = false;
    LPT.morti = morti;
    LPT.storia.push({ t: 'notte', n: LPT.notte, morti: morti.slice() });
    LPT.giorno++; LPT.fase = 'alba'; LPT.ultimoRogo = null;
    const fr = lptFrase('alba', morti.map(id => LPT.g[id].nome));
    LPT.frase = fr.t;
    lptSalva(); lptRender();
    lptParla(fr.v);
}

// ─── 4. il giorno ───
function lptMorto(id) {
    const g = LPT.g[id];
    return `<div class="lpt-morto"><b>${lptEsc(g.nome)}</b>${LPT.opz.rivela ? `<small>era ${LPT_RUOLI[g.ruolo].nome}</small>` : ''}</div>`;
}
function lptAlbaHtml() {
    const v = lptVince();
    return `<div class="lpt-scena">${lpScena('alba')}</div>
        <h2 class="lpt-t">Sorge il sole</h2>
        <p class="lp-sussurro">${lptEsc(LPT.frase || '')}</p>
        ${LPT.morti.map(lptMorto).join('')}
        ${v ? `<button class="lp-btn" onclick="lptFine()">Scopri chi ha vinto</button>` : `<button class="lp-btn" onclick="lptDiscussione()">Si apre la discussione</button>`}`;
}
function lptDiscussione() {
    LPT.fase = 'giorno';
    LPT.discFine = LPT.opz.disc ? Date.now() + LPT.opz.disc * 1000 : 0;
    LPT.discPausa = null;
    lptSalva(); lptRender(); lptTic();
    lptParla(LPT.corvato != null ? 'Discutete. Il corvo ha indicato qualcuno: guardate lo schermo. Oggi andrà al ballottaggio.' : 'Discutete: accusate, difendetevi, bluffate.');
}
function lptTic() {
    clearInterval(LPT_UI.disc);
    LPT_UI.disc = setInterval(() => {
        if (!LPT || LPT.fase !== 'giorno') return clearInterval(LPT_UI.disc);
        const el = document.getElementById('lptOrologio'); if (!el) return;
        const s = lptResto();
        el.textContent = lptMMSS(s);
        if (s === 0 && LPT.discFine && !LPT.discAvvisato) { LPT.discAvvisato = true; lptParla('Il tempo è finito. Si vota.'); el.classList.add('ko'); }
    }, 250);
}
const lptMMSS = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function lptResto() { if (!LPT.discFine) return 0; if (LPT.discPausa != null) return LPT.discPausa; return Math.max(0, Math.ceil((LPT.discFine - Date.now()) / 1000)); }
function lptPausa() {
    if (LPT.discPausa != null) { LPT.discFine = Date.now() + LPT.discPausa * 1000; LPT.discPausa = null; }
    else LPT.discPausa = lptResto();
    lptRender();
}
function lptGiornoHtml() {
    const timer = LPT.discFine ? `<div class="lpt-orologio" id="lptOrologio">${lptMMSS(lptResto())}</div>
        <div class="lp-btn2"><button class="lp-btn lp-sec" onclick="lptPausa()">${LPT.discPausa != null ? 'Riprendi' : 'Pausa'}</button><button class="lp-btn lp-sec" onclick="LPT.discFine+=30000;if(LPT.discPausa!=null)LPT.discPausa+=30;LPT.discAvvisato=false;lptRender()">+30 s</button></div>` : '';
    return `<h2 class="lpt-t">Il consiglio</h2>
        <p class="lp-sussurro">Accuse, difese, sospetti. Poi votate a voce: nel telefono finisce solo il verdetto.</p>
        ${timer}
        ${LPT.corvato != null ? `<p class="lpt-nota">Il corvo ha indicato <b>${lptEsc(LPT.g[LPT.corvato].nome)}</b>: va al ballottaggio con il più votato.</p>` : ''}
        <h4 class="lp-h4">Ancora in gioco · ${lptVivi().length}</h4>
        <div class="lpt-lista">${lptVivi().map(g => `<span>${lptEsc(g.nome)}</span>`).join('')}</div>
        <button class="lp-btn" onclick="LPT.fase='verdetto';LPT.sel=null;lptSalva();lptRender();lptParla('Votate a voce. Chi è il più votato?')">Si vota</button>`;
}
function lptVerdettoHtml() {
    return `<h2 class="lpt-t">Il verdetto</h2><p class="lp-sussurro">Votate a voce. Chi ha preso più voti?</p>
        <div class="lpt-griglia">${lptVivi().map(g => `<button class="lpt-nome${LPT.sel === g.id ? ' on' : ''}" onclick="LPT.sel=${g.id};lptRender()">${lptEsc(g.nome)}</button>`).join('')}
        <button class="lpt-nome lpt-nessuno${LPT.sel === -1 ? ' on' : ''}" onclick="LPT.sel=-1;lptRender()">Nessuno</button></div>
        <button class="lp-btn" ${LPT.sel == null ? 'disabled' : ''} onclick="lptConfermaVerdetto()">Conferma</button>
        <button class="lp-btn lp-sec" onclick="LPT.fase='giorno';lptRender()">Torna alla discussione</button>`;
}
function lptConfermaVerdetto() {
    const s = LPT.sel, c = LPT.corvato;
    if (c != null && LPT.g[c].vivo && s !== c && s !== -1) {
        LPT.ball = [s, c]; LPT.sel = null; LPT.fase = 'ballottaggio';
        lptSalva(); lptRender();
        lptParla('Ballottaggio tra i due nomi sullo schermo. Votate a voce.');
        return;
    }
    lptRogo(s === -1 ? null : s);
}
function lptBallHtml() {
    return `<h2 class="lpt-t">Il ballottaggio</h2><p class="lp-sussurro">Il più votato contro chi ha indicato il corvo. Votate di nuovo a voce: chi va al rogo?</p>
        <div class="lpt-griglia due">${LPT.ball.map(id => `<button class="lpt-nome${LPT.sel === id ? ' on' : ''}" onclick="LPT.sel=${id};lptRender()">${lptEsc(LPT.g[id].nome)}</button>`).join('')}</div>
        <button class="lp-btn" ${LPT.sel == null ? 'disabled' : ''} onclick="lptRogo(LPT.sel)">Conferma</button>`;
}
function lptRogo(id) {
    LPT.corvato = null; LPT.ball = null; LPT.sel = null;
    LPT.ultimoRogo = id;
    if (id != null) LPT.g[id].vivo = false;
    LPT.storia.push({ t: 'rogo', n: LPT.giorno, id });
    LPT.fase = 'esito';
    lptSalva(); lptRender();
    const fr = id == null ? { t: 'Il villaggio non manda nessuno al rogo.', v: 'Il villaggio non manda nessuno al rogo.' } : lptFrase('rogo', [LPT.g[id].nome]);
    LPT.frase = fr.t;
    lptSalva(); lptRender();
    lptParla(fr.v);
}
function lptEsitoHtml() {
    const id = LPT.ultimoRogo, v = lptVince();
    return `<div class="lpt-scena">${lpScena('voto')}</div><h2 class="lpt-t">${id == null ? 'Nessuno va al rogo' : 'Il rogo'}</h2>
        <p class="lp-sussurro">${lptEsc(LPT.frase || '')}</p>
        ${id != null ? lptMorto(id) : ''}
        ${v ? `<button class="lp-btn" onclick="lptFine()">Scopri chi ha vinto</button>` : `<button class="lp-btn" onclick="lptIniziaNotte()">Cala la notte</button>`}`;
}

// ─── 5. la fine ───
function lptVince() {
    const v = lptVivi(), lupi = v.filter(g => g.ruolo === 'lupo').length;
    let f = null;
    if (lupi === 0) f = 'villaggio';
    else if (lupi >= v.length - lupi) f = 'lupi';
    if (f && v.some(g => g.ruolo === 'folletto')) f = 'folletto';
    return f;
}
function lptFazione(g) { return g.ruolo === 'lupo' ? 'lupi' : LPT_RUOLI[g.orig].faz; }
function lptFine() {
    LPT.vincitore = lptVince();
    LPT.fase = 'fine';
    localStorage.removeItem(LPT_KEY);
    lptRender();
    lptParla(LPT.vincitore === 'lupi' ? 'I lupi hanno conquistato il villaggio.' : LPT.vincitore === 'folletto' ? 'Il folletto è sopravvissuto, e ruba la vittoria a tutti.' : 'Il villaggio ha sconfitto i lupi.');
}
function lptFineHtml() {
    const f = LPT.vincitore;
    const vince = g => f === 'folletto' ? g.ruolo === 'folletto' : lptFazione(g) === f;
    const titolo = f === 'lupi' ? 'Vincono i Lupi' : f === 'folletto' ? 'Vince il Folletto' : 'Vince il Villaggio';
    return `<div class="lpt-scena">${lpScena(f === 'lupi' ? 'lupi' : 'vittoria')}</div><h2 class="lpt-t">${titolo}</h2>
        <p class="lp-p lp-c lp-mu">${LPT.notte} nott${LPT.notte === 1 ? 'e' : 'i'} · ${LPT.g.length} giocatori</p>
        <div class="lpt-finale">${LPT.g.map(g => `<div class="${vince(g) ? 'win' : ''}${g.vivo ? '' : ' dead'}">${lptCarta(g.ruolo, true)}<b>${lptEsc(g.nome)}</b><small>${g.orig !== g.ruolo ? 'Imitatore · ' : ''}${g.vivo ? 'vivo' : 'eliminato'}</small></div>`).join('')}</div>
        <button class="lp-btn" onclick="lptRigioca()">Nuova partita</button>
        <button class="lp-btn lp-sec" onclick="lpTavChiudi(true)">Esci</button>`;
}
function lptRigioca() {
    const n = LPT.n, opz = LPT.opz, mazzo = LPT.mazzo;
    LPT = { fase: 'setup', n, mazzo, opz, g: [], notte: 0, giorno: 0, az: {}, risultati: {}, corvato: null, ultimoRogo: null, autoProt: false, morti: [], storia: [] };
    lptRender();
}

// ─── carte in gioco (pubblico: il mazzo, non chi ha cosa) ───
function lptMostraMazzo() { LPT_UI.mazzo = true; lptRender(); }
function lptMazzoOverlay() {
    return `<div class="lpt-ov" onclick="if(event.target===this){LPT_UI.mazzo=false;lptRender()}"><div class="lpt-sheet"><h3 class="lp-sheet-t">Carte in gioco</h3>
        <div class="lpt-gal">${LPT_ORDINE.filter(r => LPT.mazzo[r]).map(r => `<div>${lptCarta(r, true)}<small>×${LPT.mazzo[r]}</small><p>${LPT_RUOLI[r].breve}</p></div>`).join('')}</div>
        <button class="lp-btn" onclick="LPT_UI.mazzo=false;lptRender()">Chiudi</button></div></div>`;
}

// aggiorna il conto alla rovescia della notte senza ridisegnare tutto
setInterval(() => {
    if (!LPT || LPT.fase !== 'notte' || !LPT_UI.slot || !LPT_UI.slot.fine || LPT_UI.slot.chiuso) return;
    const p = document.querySelector('#lpTav .lpt-chiamata > .lp-p');
    if (p) p.textContent = `${LPT_CHIAMA[LPT_UI.slot.r][1]} · ${Math.max(0, Math.ceil((LPT_UI.slot.fine - Date.now()) / 1000))} s`;
}, 500);
if (window.speechSynthesis) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); }
// i browser dei telefoni riproducono audio solo dopo un tocco: il primo tocco sblocca il lettore
document.addEventListener('pointerdown', function sb() { lptSblocca(); document.removeEventListener('pointerdown', sb, true); }, true);

(function () {
    const css = `
body.lpt-aperto{overflow:hidden}
#lpTav{position:fixed;inset:0;z-index:950;background:var(--lp-bg);color:var(--lp-tx);overflow-y:auto;transition:background-color .8s;font-size:15px;padding-bottom:calc(30px + env(safe-area-inset-bottom,0px))}
#lpTav .lpt-top{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;background:color-mix(in srgb,var(--lp-bg) 90%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--lp-ln)}
#lpTav .lpt-top b{font-family:var(--lp-serif);font-size:22px;font-weight:600;text-align:center}
#lpTav .lpt-x{width:40px;height:40px;border-radius:50%;border:1px solid var(--lp-ln);background:none;color:var(--lp-tx);font-size:16px;cursor:pointer}
#lpTav .lpt-mini{border:1px solid var(--lp-ln);background:none;color:var(--lp-tx);border-radius:999px;padding:6px 12px;font:inherit;font-size:12px;font-weight:600;cursor:pointer;letter-spacing:0;text-transform:none}
#lpTav .lpt-in{max-width:640px;margin:0 auto;padding:16px 16px 0}
#lpTav .lp-h4{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#lpTav .lp-h4 .lpt-mini{margin-left:auto}
.lpt-num{display:flex;align-items:center;justify-content:center;gap:24px}
.lpt-num b{font-family:var(--lp-serif);font-size:54px;font-weight:600;min-width:80px;text-align:center}
.lpt-num button,.lpt-step button{width:44px;height:44px;border-radius:50%;border:1px solid var(--lp-ln);background:var(--lp-sf);color:var(--lp-tx);font-size:22px;cursor:pointer}
.lpt-num button:disabled,.lpt-step button:disabled{opacity:.3;cursor:default}
.lpt-ruolo{display:grid;grid-template-columns:62px 1fr auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--lp-ln);opacity:.6}
.lpt-ruolo.on{opacity:1}
.lpt-rarte .lp-carta.mini{max-width:62px}.lpt-rarte figcaption{display:none}
.lpt-rtx b{font-family:var(--lp-serif);font-size:19px;font-weight:600}.lpt-rtx small{display:block;color:var(--lp-mu);font-size:12px}
.lpt-rtx p{margin:3px 0 0;font-size:13px;line-height:1.4;color:var(--lp-mu)}
.lpt-step{display:flex;align-items:center;gap:8px}.lpt-step button{width:36px;height:36px;font-size:18px}.lpt-step span{min-width:20px;text-align:center;font-weight:700;font-size:17px}
.lpt-opz{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0}
.lpt-opz span{flex:1 0 100%;font-size:13px;color:var(--lp-mu)}
.lpt-opz button{border:1px solid var(--lp-ln);background:none;color:var(--lp-tx);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer}
.lpt-opz button.on{background:var(--lp-tx);color:var(--lp-bg);border-color:var(--lp-tx)}
.lpt-avv{color:var(--lp-ko);font-weight:600;text-align:center;margin:12px 0 0;min-height:1em}
.lpt-mazzo{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:10px;margin:14px 0}
.lpt-coperta{padding:0;border:none;background:none;cursor:pointer;border-radius:8px;overflow:hidden;box-shadow:0 8px 20px rgba(0,0,0,.35);transition:transform .15s}
.lpt-coperta:hover{transform:translateY(-3px)}.lpt-coperta svg{display:block;width:100%;height:auto}
.lpt-presa{aspect-ratio:200/260;border:1px dashed var(--lp-ln);border-radius:8px;display:flex;align-items:center;justify-content:center;padding:6px;text-align:center}
.lpt-presa span{font-family:var(--lp-serif);font-size:16px;font-weight:600;word-break:break-word}
.lpt-ov{position:fixed;inset:0;z-index:960;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}
.lpt-sheet{background:var(--lp-bg);border:1px solid var(--lp-ln);border-radius:20px;padding:20px;width:100%;max-width:440px;max-height:92vh;overflow-y:auto}
.lpt-inp{width:100%;box-sizing:border-box;background:transparent;border:1px solid var(--lp-ln);border-radius:12px;color:var(--lp-tx);font:inherit;font-size:18px;padding:13px 14px;margin-top:10px}
.lpt-inp:focus{outline:none;border-color:var(--lp-ac)}
.lpt-buio{text-align:center;padding-top:30px}.lpt-buio svg{width:100%;height:auto;border-radius:16px;opacity:.7}
.lpt-chiamata{text-align:center}.lpt-chiamata h2,.lpt-t{font-family:var(--lp-serif);font-weight:600;font-size:34px;margin:6px 0 10px;text-align:center}
.lpt-carta-n .lp-carta.mini{max-width:92px}.lpt-carta-n figcaption{display:none}
.lpt-tempo{height:4px;background:var(--lp-sf2);border-radius:4px;overflow:hidden;margin:4px 0 8px}
.lpt-tempo i{display:block;height:100%;width:100%;background:var(--lp-ac);transform-origin:left}
.lpt-tempo i.va{animation:lptTempo linear forwards}.lpt-tempo i.zero{transform:scaleX(0)}@keyframes lptTempo{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.lpt-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:14px 0}
.lpt-griglia.due{grid-template-columns:1fr 1fr}
.lpt-nome{position:relative;min-height:60px;border:1px solid var(--lp-ln);background:var(--lp-sf);color:var(--lp-tx);border-radius:14px;font:inherit;font-family:var(--lp-serif);font-size:19px;font-weight:600;cursor:pointer;padding:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.lpt-nome.on{border-color:var(--lp-ac);background:var(--lp-sf2);box-shadow:0 0 0 2px var(--lp-ac) inset}
.lpt-nome:disabled{cursor:default}.lpt-nome:disabled:not(.on){opacity:.55}
.lpt-nome em{font-style:normal;font-family:system-ui,sans-serif;font-size:11px;font-weight:800;letter-spacing:1.5px}
.lpt-nome em.ko,.lpt-resp.ko span{color:var(--lp-ko)}.lpt-nome em.ok,.lpt-resp.ok span{color:var(--lp-ok)}
.lpt-nessuno{font-family:inherit;font-size:15px;color:var(--lp-mu)}
.lpt-resp{margin:20px 0;display:flex;flex-direction:column;gap:4px}.lpt-resp b{font-family:var(--lp-serif);font-size:30px}.lpt-resp span{font-size:20px;font-weight:700}
.lpt-scena svg{display:block;width:100%;height:auto;border-radius:16px}
.lpt-morto{text-align:center;margin:10px 0}.lpt-morto b{display:block;font-family:var(--lp-serif);font-size:34px;font-weight:700;text-transform:uppercase;letter-spacing:2px}
.lpt-morto small{color:var(--lp-mu);font-size:14px}
.lpt-orologio{font-family:var(--lp-serif);font-size:64px;font-weight:600;text-align:center;font-variant-numeric:tabular-nums;margin:6px 0}
.lpt-orologio.ko{color:var(--lp-ko)}
.lpt-nota{background:var(--lp-sf2);border-radius:12px;padding:10px 14px;text-align:center;margin:14px 0}
.lpt-lista{display:flex;flex-wrap:wrap;gap:6px}.lpt-lista span{border:1px solid var(--lp-ln);border-radius:999px;padding:5px 12px;font-size:14px}
.lpt-finale{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:12px;margin:16px 0}
.lpt-finale>div{text-align:center;opacity:.7}.lpt-finale>div.win{opacity:1}.lpt-finale>div.dead .lp-carta-arte{filter:grayscale(.8)}
.lpt-finale b{display:block;font-family:var(--lp-serif);font-size:17px;margin-top:4px}.lpt-finale small{color:var(--lp-mu);font-size:11px}
.lpt-finale>div.win b{color:var(--lp-ac)}
.lpt-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}
.lpt-gal>div{text-align:center}.lpt-gal small{font-weight:700}.lpt-gal p{font-size:12px;line-height:1.35;color:var(--lp-mu);margin:4px 0 0}
`;
    const st = document.createElement('style'); st.id = 'lptCss'; st.textContent = css; document.head.appendChild(st);
})();
