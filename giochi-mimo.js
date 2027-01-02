// ═════════════════════ INDOMIMANDO ═════════════════════
// Mimo e indovinelli: chi mima vede la parola segreta, gli altri indovinano.
// Online: "Stessa stanza" (chi mima indica chi ha indovinato) o "A distanza" (risposte scritte, controllo automatico).
// Da solo: allenamento con timer e autovalutazione.
(function () {
function arStile(id, css) { if (document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s); }
arStile('mimocss', `
.mm-carta { position: relative; border-radius: 24px; border: 3px solid var(--ac); background: var(--a-card); padding: 22px 16px 20px; text-align: center; margin-bottom: 12px; overflow: hidden; }
.mm-carta.nuova { animation: mmGira .5s cubic-bezier(.3,1.2,.5,1); }
@keyframes mmGira { from { transform: perspective(600px) rotateY(80deg); opacity: 0; } }
.mm-cat { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 11px; font-size: 12.5px; font-weight: 900; letter-spacing: .5px; text-transform: uppercase; color: #fff; }
.mm-cat svg.i { width: 15px; height: 15px; }
.mm-parola { font-size: 34px; font-weight: 900; line-height: 1.1; margin: 16px 0 6px; word-break: break-word; }
.mm-nasc { font-size: 15px; font-weight: 800; color: var(--a-sub); margin: 14px 0 4px; }
.mm-trattini { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 22px; margin-top: 12px; }
.mm-w { display: inline-flex; gap: 7px; align-items: center; }
.mm-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--ac); display: inline-block; }
.mm-seg { font-style: normal; font-weight: 900; font-size: 20px; color: var(--a-sub); line-height: 12px; }
.mm-tempo { font-size: 56px; font-weight: 900; color: var(--ac); font-variant-numeric: tabular-nums; line-height: 1; margin: 6px 0; }
.mm-feed { max-height: 220px; overflow: auto; display: flex; flex-direction: column-reverse; gap: 6px; }
.mm-feed div { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; padding: 8px 10px; border-radius: 12px; background: var(--a-soft); animation: arIn .25s; }
.mm-feed div.ok { background: color-mix(in srgb, var(--a-ok) 18%, var(--a-card)); color: var(--a-text); }
.mm-feed b { font-weight: 900; }
.mm-chi { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 8px; }
.mm-stelle { display: flex; gap: 8px; }
.mm-stelle button { flex: 1; min-height: 84px; border-radius: 18px; border: 3px solid var(--a-line); background: var(--a-card); color: var(--a-text); font: inherit; font-weight: 900; font-size: 13.5px; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.mm-stelle button:active { transform: scale(.96); }
.mm-stelle svg { width: 22px; height: 22px; fill: #feb310; stroke: none; }
.mm-turno { display: flex; align-items: center; gap: 12px; }
`);

const CATS = {
    animali: { n: 'Animali', col: '#0fba8d', ico: 'stella', l: ['Elefante', 'Canguro', 'Pinguino', 'Gorilla', 'Serpente', 'Giraffa', 'Coccodrillo', 'Gallina', 'Rana', 'Polpo', 'Granchio', 'Farfalla', 'Scimmia', 'Cavallo', 'Gatto che fa le fusa', 'Cane che scodinzola', 'Ape', 'Tartaruga', 'Delfino', 'Gufo', 'Leone che ruggisce', 'Struzzo', 'Fenicottero', 'Bradipo', 'Lumaca', 'Pavone', 'Orso', 'Coniglio', 'Zanzara', 'Foca', 'Riccio', 'Squalo', 'Aquila', 'Mucca', 'Cammello', 'Ragno'] },
    film: { n: 'Film e storie', col: '#6a5ae0', ico: 'stella', l: ['Il re leone', 'Titanic', 'Biancaneve', 'Pinocchio', 'Cenerentola', 'La bella e la bestia', 'Lo squalo', 'Harry Potter', 'Il mago di Oz', 'King Kong', 'Frankenstein', 'Robin Hood', 'Peter Pan', 'Il gatto con gli stivali', 'Cappuccetto Rosso', 'Alice nel paese delle meraviglie', 'La sirenetta', 'Dracula', 'Rocky', 'Jurassic Park', 'Il libro della giungla', 'Mary Poppins', 'Il piccolo principe', 'Hansel e Gretel', 'I tre porcellini', 'Il brutto anatroccolo', 'La spada nella roccia', 'Ghostbusters', 'Toy Story', 'Il signore degli anelli', 'Ritorno al futuro', 'E.T.'] },
    mestieri: { n: 'Mestieri', col: '#f7931e', ico: 'mano', l: ['Pompiere', 'Dentista', 'Pizzaiolo', 'Parrucchiere', 'Vigile urbano', 'Pilota di aerei', 'Chirurgo', 'Giardiniere', 'Fotografo', 'Direttore d’orchestra', 'Postino', 'Muratore', 'Astronauta', 'Cameriere', 'Pescatore', 'Mago', 'Clown', 'Ballerina', 'Pittore', 'Idraulico', 'Bagnino', 'Cuoco', 'Insegnante', 'Meccanico', 'Sub', 'Detective', 'Calciatore', 'Contadino', 'Giornalista', 'Sarto', 'Domatore di leoni', 'Barista'] },
    oggetti: { n: 'Oggetti', col: '#3384d4', ico: 'carte', l: ['Ombrello', 'Aspirapolvere', 'Forbici', 'Spazzolino', 'Telescopio', 'Altalena', 'Tostapane', 'Lavatrice', 'Chitarra', 'Martello', 'Cavatappi', 'Frullatore', 'Macchina fotografica', 'Bilancia', 'Paracadute', 'Ventilatore', 'Sveglia', 'Asciugacapelli', 'Mappamondo', 'Trapano', 'Palloncino', 'Ferro da stiro', 'Sedia a dondolo', 'Tamburo', 'Monopattino', 'Ombrellone', 'Clessidra', 'Scopa', 'Binocolo', 'Pentola a pressione', 'Lanterna', 'Altoparlante'] },
    azioni: { n: 'Azioni', col: '#f43f5e', ico: 'rapida', l: ['Fare la pizza', 'Lavarsi i denti', 'Andare in bicicletta', 'Pescare', 'Fare surf', 'Cambiare una lampadina', 'Sciare', 'Fare un selfie', 'Montare una tenda', 'Fare il bucato', 'Guidare sotto la pioggia', 'Arrampicarsi', 'Tagliare la legna', 'Pattinare sul ghiaccio', 'Fare yoga', 'Cucinare gli spaghetti', 'Truccarsi', 'Allacciarsi le scarpe', 'Russare', 'Starnutire', 'Mangiare un gelato che si scioglie', 'Ballare il tango', 'Imbiancare una parete', 'Fare la valigia', 'Prendere il sole', 'Suonare il campanello e scappare', 'Rincorrere l’autobus', 'Fare la maglia', 'Svegliarsi tardi', 'Impastare il pane', 'Giocare a bowling', 'Cercare le chiavi'] },
    sport: { n: 'Sport', col: '#2bb3c0', ico: 'coppa', l: ['Tennis', 'Nuoto a farfalla', 'Pugilato', 'Golf', 'Scherma', 'Tiro con l’arco', 'Sollevamento pesi', 'Canottaggio', 'Salto con l’asta', 'Pallavolo', 'Basket', 'Equitazione', 'Ginnastica artistica', 'Sci di fondo', 'Judo', 'Ping pong', 'Rugby', 'Curling', 'Bob', 'Lancio del peso', 'Pattinaggio artistico', 'Corsa a ostacoli', 'Hockey', 'Baseball', 'Tuffi', 'Karate', 'Ciclismo in salita', 'Calcio di rigore'] },
    situazioni: { n: 'Situazioni', col: '#a16207', ico: 'maschera', l: ['In coda alla posta', 'Primo giorno di scuola', 'Ascensore bloccato', 'Ballo di matrimonio', 'Picnic con le formiche', 'Esame di guida', 'Concerto rock', 'Partita allo stadio', 'Colloquio di lavoro', 'Pranzo di Natale', 'Treno affollato', 'Notte in campeggio', 'Spesa al supermercato', 'Dal parrucchiere', 'In palestra', 'Gita in montagna', 'Montagne russe', 'Sala d’attesa del dottore', 'Appuntamento romantico', 'Festa a sorpresa', 'Temporale in spiaggia', 'Volo con turbolenza', 'Lezione di danza', 'Trasloco'] }
};
const CAT_IDS = Object.keys(CATS);
const ARTICOLI = /^(il|lo|la|i|gli|le|un|uno|una|l|del|dello|della|dei|degli|delle|di|a|e)$/;
function parolePiene(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').split(/[^a-z0-9]+/).filter(w => w && !ARTICOLI.test(w)); }
function indovinata(tentativo, parola) {
    const a = parolePiene(tentativo), b = parolePiene(parola);
    if (!a.length || !b.length) return false;
    if (a.join('') === b.join('')) return true;
    const rad = w => w.length > 4 ? w.slice(0, -1) : w;
    // basta la parola principale per le frasi lunghe; per quelle corte servono tutte
    const servono = b.length >= 3 ? b.filter(w => w.length > 3) : b;
    return servono.every(w => a.some(x => rad(x) === rad(w) || (w.length > 5 && Math.abs(x.length - w.length) <= 1 && lev(x, w) <= 1)));
}
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
function mazzo(seed, cats) {
    const rnd = arRnd(seed), lista = [];
    (cats && cats.length ? cats : CAT_IDS).forEach(c => CATS[c].l.forEach(p => lista.push([c, p])));
    return arMescola(lista, rnd);
}
function prossima(g) { const m = mazzo(g.seed, g.cats); const x = m[g.idx % m.length]; g.idx++; g.cat = x[0]; g.parola = x[1]; }
// un pallino per lettera, parole separate; apostrofi e punti restano visibili
function trattini(p) { return p.split(' ').map(w => `<span class="mm-w">${[...w].map(c => /[’'.\-]/.test(c) ? `<i class="mm-seg">${esc(c)}</i>` : '<i class="mm-dot"></i>').join('')}</span>`).join(''); }
const lettere = p => [...p].filter(c => /\p{L}/u.test(c)).length;
const MM = { vista: '' };
const durTesto = g => g.dur >= 120000 ? g.dur / 60000 + ' minuti' : g.dur / 1000 + ' secondi';

function copertina(cls) {
    return `<svg class="cov ${cls || ''}" viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice"><rect width="320" height="140" fill="#fff4e6"/>
        <circle cx="270" cy="30" r="40" fill="#ffe0bd"/><circle cx="40" cy="130" r="50" fill="#ffe0bd"/>
        <g transform="translate(120 18)">
          <circle cx="40" cy="22" r="17" fill="#f6d3b8"/><path d="M24 18 C24 2 56 2 56 18 C50 12 30 12 24 18Z" fill="#2b2b33"/>
          <circle cx="34" cy="22" r="2.2" fill="#16181d"/><circle cx="46" cy="22" r="2.2" fill="#16181d"/><ellipse cx="40" cy="31" rx="4" ry="4.6" fill="#8a2b2b"/>
          <path d="M40 40 L40 82" stroke="#f7931e" stroke-width="16" stroke-linecap="round"/>
          <path d="M33 48 L8 30 L2 8" stroke="#f7931e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="2" cy="6" r="5.5" fill="#f6d3b8"/>
          <path d="M47 48 L70 58 L84 40" stroke="#f7931e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="86" cy="37" r="5.5" fill="#f6d3b8"/>
          <path d="M36 82 L26 116 M44 82 L60 112" stroke="#3384d4" stroke-width="10" stroke-linecap="round"/>
        </g>
        <g transform="translate(22 22)"><rect width="78" height="46" rx="14" fill="#fff" stroke="#f7931e" stroke-width="3"/><text x="39" y="31" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="24" fill="#f7931e">?!</text><path d="M56 46 L66 58 L62 44Z" fill="#fff" stroke="#f7931e" stroke-width="3" stroke-linejoin="round"/></g>
        <g transform="translate(232 78)"><rect width="70" height="44" rx="14" fill="#f7931e"/><text x="35" y="29" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="15" fill="#fff">Leone!</text><path d="M14 44 L8 56 L22 44Z" fill="#f7931e"/></g>
        <path d="M100 76 q6 -6 12 0 M206 60 q6 -6 12 0" stroke="#f7931e" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
}
const illParola = () => `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#fff4e6"/><rect x="80" y="16" width="160" height="118" rx="18" fill="#fff" stroke="#f7931e" stroke-width="3"/><rect x="118" y="30" width="84" height="20" rx="7" fill="#0fba8d"/><text x="160" y="44" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="11" fill="#fff">ANIMALI</text><text x="160" y="88" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="24" fill="#16181d">Pinguino</text><text x="160" y="118" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="22" fill="#f7931e">0:42</text></svg>`;
const illScritte = () => `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#fff4e6"/>${[['Anatra?', 0], ['Gabbiano?', 0], ['Pinguino!', 1]].map(([t, ok], i) => `<rect x="60" y="${18 + i * 40}" width="200" height="32" rx="10" fill="${ok ? '#c9f2e5' : '#fff'}" stroke="${ok ? '#0fba8d' : '#e3e6e8'}" stroke-width="2"/><text x="78" y="${39 + i * 40}" font-family="system-ui" font-weight="800" font-size="15" fill="#16181d">${t}</text>`).join('')}<path d="M232 108 l6 6 12-12" stroke="#0fba8d" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;

arRegistra({
    id: 'mimo', titolo: 'Indomimando', colore: '#f7931e', colore2: '#6a5ae0', coloreTesto: '#d97706', conRecord: true,
    breve: 'Mima la parola segreta senza parlare: gli altri devono indovinarla prima che scada il tempo.',
    sottotitolo: 'Animali, film, mestieri, oggetti e azioni da mimare. Vietato parlare!',
    giocatori: '1–12 giocatori', durata: '15 min', difficolta: 'Facile', min: 2, max: 12, rapidaMax: 6,
    soloTesto: 'In gruppo con un solo telefono: uno mima e gli altri indovinano, poi il telefono passa al prossimo. Oppure allenati da solo davanti allo specchio.',
    onlineTesto: 'Nella stessa stanza: chiunque segna chi ha indovinato per primo. A distanza (in videochiamata): gli altri scrivono le risposte e l’app le controlla.',
    copertina,
    cfgDefault: { modo: 'presenza', soloModo: 'telefono', tempo: 60, giri: 2, cats: 'tutte' },
    soloTitolo: 'Gioca qui, con un telefono',
    soloCfg: [
        { k: 'soloModo', label: 'Come giochi', opts: [['allenamento', 'Allenati da solo'], ['telefono', 'In gruppo, un telefono']] },
        { k: 'tempo', label: 'Tempo per parola', opts: [[45, '45 s'], [60, '60 s'], [90, '90 s'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [0, 'Senza limite']] },
        { k: 'cats', label: 'Categorie', opts: [['tutte', 'Tutte']].concat(CAT_IDS.map(c => [c, CATS[c].n])) }
    ],
    onlineCfg: [
        { k: 'modo', label: 'Come giocate', opts: [['presenza', 'Nella stessa stanza'], ['scritte', 'A distanza, risposte scritte']] },
        { k: 'giri', label: 'Quante volte mima ciascuno', opts: [[1, '1'], [2, '2'], [3, '3']] },
        { k: 'tempo', label: 'Tempo per parola', opts: [[45, '45 s'], [60, '60 s'], [90, '90 s'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [0, 'Senza limite']] }
    ],
    regole: `<ul><li>A turno uno di voi <b>mima</b>: solo lui vede la parola segreta sul telefono. Niente parole, niente suoni, niente lettere con le dita!</li>
        <li>La categoria è visibile a tutti: animali, film e storie, mestieri, oggetti, azioni, sport, situazioni.</li>
        <li><b>In gruppo con un telefono</b>: scrivete i nomi, il telefono passa a chi mima, che vede la parola e poi tocca il nome di chi ha indovinato.</li>
        <li><b>Nella stessa stanza</b>: quando qualcuno indovina, chiunque tocca il suo nome sul proprio telefono.</li>
        <li>Se siete in tanti, la parola la vince <b>chi indovina per primo</b>. Alla fine vince chi ha più punti.</li>
        <li><b>A distanza</b> (per esempio in videochiamata): gli altri scrivono le risposte, l’app riconosce quella giusta anche con piccoli errori. Sullo schermo vedono un pallino per ogni lettera.</li>
        <li>Chi indovina prende da <b>10 a 15 punti</b> (più è veloce, più punti), chi mima ne prende <b>8</b>.</li>
        <li>Se la parola viene indovinata prima che scada il tempo, chi mima può <b>andare avanti</b> con un’altra parola usando il tempo che resta, oppure passare il turno.</li>
        <li>Con il tempo <b>Senza limite</b> il turno dura finché qualcuno indovina: vince la parola chi indovina per primo.</li>
        <li>Puoi <b>saltare</b> fino a 2 parole per turno, ma il tempo continua a scorrere.</li>
        <li><b>Da solo</b>: mima, poi dai un voto onesto alla tua prova. Più è chiara e veloce, più punti.</li></ul>`,
    tutorial: [
        { t: 'Solo tu vedi la parola', d: 'Quando tocca a te, il telefono mostra la parola e fa partire il tempo. Mimala senza parlare.', img: illParola },
        { t: 'Gli altri indovinano', d: 'Di persona gridano la risposta e tu tocchi il nome di chi ha indovinato. A distanza la scrivono: l’app la controlla da sola.', img: illScritte },
        { t: 'Punti e turni automatici', d: 'L’app tiene i turni, il tempo e la classifica. Se una parola è impossibile, saltala.', img: copertina }
    ],
    // in gruppo con un telefono: gli altri giocatori sono i nomi scritti, sullo stesso dispositivo
    bots: cfg => cfg.soloModo === 'telefono' ? nomiTel(cfg).slice(1).map((n, i) => ({ id: 'tel' + (i + 1), name: n, bot: false })) : [],
    soloExtra: cfg => cfg.soloModo !== 'telefono' ? '' : `<div class="ar-lbl" style="margin-top:12px">Chi gioca</div>
        <div class="ar-sub" style="margin-bottom:6px">A turno uno mima e gli altri gridano la risposta. Il telefono passa a chi mima.</div>
        ${(cfg.nomi && cfg.nomi.length ? cfg.nomi : ['', '', '']).map((n, i) => `<div class="ar-row" style="margin-bottom:6px"><input class="ar-inp" maxlength="16" placeholder="Giocatore ${i + 1}" value="${esc(n)}" autocomplete="off" oninput="mmNomeTel(${i},this.value)">${i > 1 ? `<button class="ar-ibtn" style="flex:0 0 44px;height:44px" aria-label="Togli" onclick="mmTogliTel(${i})">${arI('croce')}</button>` : ''}</div>`).join('')}
        ${(cfg.nomi || []).length < 12 ? `<button class="ar-btn sec sm" onclick="mmAggTel()">${arI('crea')}Aggiungi giocatore</button>` : ''}
        ${arCfgHtml([{ k: 'giri', label: 'Quante volte mima ciascuno', opts: [[1, '1'], [2, '2'], [3, '3']] }], cfg, 'arCfgSet')}`,
    soloBottone: cfg => cfg.soloModo === 'telefono' ? 'Inizia la partita' : 'Inizia da solo',
    soloErrore: cfg => cfg.soloModo === 'telefono' && nomiTel(cfg).length < 2 ? 'Scrivi almeno 2 nomi' : '',
    nuovo(s, cfg) {
        const tel = AR.locale && cfg.soloModo === 'telefono';
        if (tel) { const n = nomiTel(cfg); s.players[0].name = n[0]; AR.present[s.players[0].id] = n[0]; s.tel = true; }
        const solo = AR.locale && !tel;
        const cats = cfg.cats && cfg.cats !== 'tutte' ? [cfg.cats] : null;
        const ordine = arMescola(s.inGioco);
        const g = { seed: Math.floor(Math.random() * 1e9), solo, tel, modo: solo ? 'solo' : tel ? 'presenza' : (cfg.modo || 'presenza'), cats, dur: cfg.tempo === 0 ? 0 : (+cfg.tempo || 60) * 1000, giri: solo ? 8 : (+cfg.giri || 2), ordine, k: 0, idx: 0, fase: 'pronto', punti: {}, feed: [], saltate: 0, storico: [] };
        s.inGioco.forEach(id => g.punti[id] = 0);
        prossima(g);
        return g;
    },
    azione(s, a, ctx) {
        const g = s.g, mimo = g.ordine[g.k % g.ordine.length];
        if (g.tel) a = Object.assign({}, a, { from: mimo }); // un solo telefono: agisce sempre chi ha il turno
        if (a.type === 'via') {
            if (a.from !== mimo || g.fase !== 'pronto') return false;
            g.fase = 'mima'; g.inizio = Date.now(); g.fine = g.dur ? Date.now() + g.dur : 0; g.saltate = 0; g.feed = [];
            return true;
        }
        if (a.type === 'salta') {
            if (a.from !== mimo || g.fase !== 'mima' || g.saltate >= 2) return false;
            g.saltate++; g.storico.push({ p: g.parola, cat: g.cat, chi: mimo, esito: 'saltata' }); prossima(g); g.feed = [];
            return true;
        }
        if (a.type === 'presa') { // stessa stanza: chiunque può segnare chi ha indovinato; da solo lo fa chi mima
            if (g.fase !== 'mima' || (a.from !== mimo && (g.solo || g.modo !== 'presenza' || !s.inGioco.includes(a.from)))) return false;
            if (g.solo) { g.fase = 'voto'; g.tempoUsato = Date.now() - g.inizio; return true; }
            if (!s.inGioco.includes(a.chi) || a.chi === mimo) return false;
            premia(s, g, a.chi, mimo); return true;
        }
        if (a.type === 'voto') {
            if (!g.solo || g.fase !== 'voto') return false;
            const st = Math.max(0, Math.min(3, +a.v || 0));
            const bonus = g.dur ? Math.round(10 * Math.max(0, 1 - g.tempoUsato / g.dur)) : Math.round(10 * Math.max(0, 1 - g.tempoUsato / 120000));
            const pt = st === 0 ? 0 : st * 10 + bonus;
            g.punti[mimo] += pt; g.storico.push({ p: g.parola, cat: g.cat, chi: mimo, esito: st ? 'ok' : 'no', pt, stelle: st });
            avanti(s, g); return true;
        }
        if (a.type === 'prova') {
            if (g.modo !== 'scritte' || g.fase !== 'mima' || a.from === mimo) return false;
            const t = String(a.t || '').trim().slice(0, 60); if (!t) return false;
            if (indovinata(t, g.parola)) { premia(s, g, a.from, mimo, t); }
            else { g.feed.push({ id: a.from, t, ok: false }); g.feed = g.feed.slice(-30); }
            return true;
        }
        if (a.type === 'continua') { // indovinata in anticipo: altra parola con il tempo che resta
            if (!puoContinuare(g) || (a.from !== mimo && !ctx.isArb)) return false;
            prossima(g); g.fase = 'mima'; g.fine = Date.now() + g.resta; g.resta = 0; g.esito = null; g.feed = [];
            return true;
        }
        if (a.type === 'prossimo') { if (g.fase !== 'esito' || (a.from !== mimo && !ctx.isArb)) return false; avanti(s, g); return true; }
        return false;
    },
    tick(s, ctx) {
        const g = s.g, now = Date.now(), mimo = g.ordine[g.k % g.ordine.length];
        if (g.fase === 'mima' && g.fine && now > g.fine) {
            if (g.solo) { g.fase = 'voto'; g.tempoUsato = g.dur; g.scaduto = true; return true; }
            g.storico.push({ p: g.parola, cat: g.cat, chi: mimo, esito: 'tempo' });
            g.fase = 'esito'; g.esito = { tipo: 'tempo', parola: g.parola }; g.esitoFino = now + 5000; return true;
        }
        if (g.fase === 'esito' && now > g.esitoFino && !puoContinuare(g)) { avanti(s, g); return true; }
        if (!ctx.solo && g.fase === 'esito' && ctx.offline(mimo) > 20000) { avanti(s, g); return true; }
        // chi deve mimare è uscito: si passa al prossimo
        if (!ctx.solo && g.fase === 'pronto' && ctx.offline(mimo) > 20000) { g.k++; if (fineGiri(s, g)) return true; prossima(g); return true; }
        if (!ctx.solo && g.fase === 'mima' && ctx.offline(mimo) > 30000) { if (g.fine) g.fine = now; else { g.storico.push({ p: g.parola, cat: g.cat, chi: mimo, esito: 'tempo' }); g.fase = 'esito'; g.esito = { tipo: 'tempo', parola: g.parola }; g.esitoFino = now + 5000; } return true; }
        return false;
    },
    suoni(pg, g, ctx) {
        if (g.fase === 'mima' && pg.fase !== 'mima') arSuona('via');
        if (g.fase === 'esito' && pg.fase === 'mima') { if (g.esito && g.esito.tipo === 'ok') { arSuona('ok'); arVibra(30); if (g.esito.chi === ctx.me) arCoriandoli(); } else arSuona('lose'); }
        if (g.feed.length > pg.feed.length && g.feed[g.feed.length - 1].id !== ctx.me) arSuona('tic');
        if (g.k !== pg.k && g.fase === 'pronto' && g.tel) { arFlash('Tocca a ' + ctx.nome(g.ordine[g.k % g.ordine.length])); arSuona('turno'); }
        else if (g.k !== pg.k && g.ordine[g.k % g.ordine.length] === ctx.me && g.fase === 'pronto' && !g.solo) { arFlash('Tocca a te mimare'); arSuona('turno'); }
    },
    ogniTick(s) { const g = s.g; if (g.fase === 'mima' && g.fine) { const r = g.fine - arOra(); if (r < 5000 && r > 0 && Math.ceil(r / 1000) !== MM.ultTic) { MM.ultTic = Math.ceil(r / 1000); arSuona('tic'); } } },
    esito(s, id) { const f = s.fine; return { v: f.tutti ? 1 : f.vincitori.includes(id) ? (f.vincitori.length > 1 ? .5 : 1) : 0, punti: s.g.punti[id] || 0 }; },
    renderFine(s) {
        const g = s.g;
        return `<div class="ar-card"><div class="ar-lbl">Le parole della partita</div>${g.storico.map(x => `<div class="ar-rank"><span class="pos" style="background:${CATS[x.cat].col};color:#fff">${arI(x.esito === 'ok' ? 'check' : x.esito === 'saltata' ? 'salta' : 'croce', 'style="width:15px;height:15px"')}</span><span class="nm">${esc(x.p)}</span><span class="pt" style="font-size:13px;color:var(--a-sub)">${x.esito === 'ok' ? (x.pt != null ? '+' + x.pt : esc(arNomeDi(s, x.da || ''))) : x.esito === 'saltata' ? 'saltata' : x.esito === 'no' ? 'non chiara' : 'tempo scaduto'}</span></div>`).join('')}</div>`;
    },
    render(s, ctx) {
        const g = s.g, me = g.tel ? g.ordine[g.k % g.ordine.length] : ctx.me, mimo = g.ordine[g.k % g.ordine.length], io = mimo === me;
        const C = CATS[g.cat], totTurni = g.ordine.length * g.giri;
        const nuova = MM.vista !== g.k + '-' + g.idx + '-' + g.fase; setTimeout(() => { MM.vista = g.k + '-' + g.idx + '-' + g.fase; }, 0);
        const cat = `<span class="mm-cat" style="background:${C.col}">${arI(C.ico)}${C.n}</span>`;
        let h = `<div class="ar-top" style="margin-top:-4px"><span class="ar-pill">${arI('maschera')}${g.solo ? `Parola ${g.k + 1} di ${g.giri}` : `Turno ${g.k + 1} di ${totTurni}`}</span><span class="sp"></span>${g.tel ? '' : `<span class="ar-pill">${arI('stella')}${g.punti[me] || 0}</span>`}</div>`;
        if (g.fase === 'pronto') {
            if (g.tel) h += `<div class="mm-carta${nuova ? ' nuova' : ''}"><div class="mm-turno" style="justify-content:center">${arAvatar(ctx.giocatore(mimo))}<div class="ar-h">${esc(ctx.nome(mimo))}</div></div><div class="mm-nasc">Passa il telefono a ${esc(ctx.nome(mimo))}: tocca a te mimare!</div>${cat}<div class="ar-sub" style="margin-top:10px">Gli altri non devono guardare lo schermo. ${g.dur ? 'Il tempo è di ' + durTesto(g) + '.' : 'Nessun limite di tempo: il turno finisce quando qualcuno indovina.'}</div></div>
                <button class="ar-btn" onclick="mmAz('via')">${arI('occhio')}Sono ${esc(ctx.nome(mimo))}: mostra la parola</button>`;
            else if (io) h += `<div class="mm-carta${nuova ? ' nuova' : ''}">${cat}<div class="mm-nasc">${g.solo ? 'Mettiti davanti a uno specchio o a qualcuno che ti guarda.' : 'Tocca a te mimare!'}</div><div class="ar-sub">Quando premi il pulsante vedi la parola${g.dur ? ' e parte il tempo: ' + durTesto(g) : ': nessun limite di tempo, mimi finché qualcuno indovina'}.</div></div>
                <button class="ar-btn" onclick="mmAz('via')">${arI('occhio')}Mostra la parola e via!</button>`;
            else h += `<div class="mm-carta${nuova ? ' nuova' : ''}"><div class="mm-turno" style="justify-content:center">${arAvatar(ctx.giocatore(mimo))}<div class="ar-h">${esc(ctx.nome(mimo))}</div></div><div class="mm-nasc">sta per mimare</div>${cat}<div class="ar-sub" style="margin-top:10px">${g.modo === 'scritte' ? 'Quando parte, scrivi qui sotto le tue risposte.' : 'Guardate bene e gridate la risposta!'}</div></div>`;
        } else if (g.fase === 'mima') {
            const timer = g.dur ? arTimerHtml(g.fine, g.dur) : '';
            const orologio = g.dur ? `<div class="mm-tempo" data-fine="${g.fine}" data-fmt="mm">${xSecondi(g.fine - arOra())}</div>` : `<div class="ar-sub" style="margin-top:8px;font-weight:800">Senza limite di tempo</div>`;
            if (io) {
                h += `<div class="mm-carta${nuova ? ' nuova' : ''}">${cat}<div class="mm-parola">${esc(g.parola)}</div>${orologio}${timer}<div class="ar-sub">Mima senza parlare!</div></div>`;
                if (g.solo) h += `<button class="ar-btn ok" onclick="mmAz('presa')">${arI('check')}Fatto, ho finito di mimarla</button>`;
                else if (g.modo === 'presenza') h += `<div class="ar-card ac"><div class="ar-lbl">Chi ha indovinato per primo?</div><div class="mm-chi">${s.inGioco.filter(id => id !== mimo).map(id => `<button class="ar-btn sec sm" onclick="mmPresa('${id}')">${esc(ctx.nome(id))}</button>`).join('')}</div></div>`;
                else h += `<div class="ar-card"><div class="ar-lbl">Le risposte degli altri</div>${feed(g, ctx)}</div>`;
                h += `<button class="ar-btn sec" style="margin-top:10px" ${g.saltate >= 2 ? 'disabled' : ''} onclick="mmAz('salta')">${arI('salta')}Salta parola (${2 - g.saltate} rimast${2 - g.saltate === 1 ? 'a' : 'e'})</button>`;
            } else {
                h += `<div class="mm-carta">${cat}<div class="mm-nasc">${esc(ctx.nome(mimo))} sta mimando</div><div class="mm-trattini">${trattini(g.parola)}</div><div class="ar-sub" style="font-size:12.5px;margin-top:8px">${g.parola.split(' ').length} parol${g.parola.split(' ').length === 1 ? 'a' : 'e'} · ${lettere(g.parola)} lettere</div>${orologio}${timer}</div>`;
                if (g.modo === 'scritte' && s.inGioco.includes(me)) h += `<div class="ar-row"><input class="ar-inp" id="mmIn" data-keep="mm" placeholder="Scrivi la tua risposta" autocomplete="off" onkeydown="if(event.key==='Enter')mmProva()"><button class="ar-btn" style="flex:0 0 auto;width:auto" onclick="mmProva()">${arI('avanti')}</button></div><div class="ar-card" style="margin-top:10px"><div class="ar-lbl">Risposte</div>${feed(g, ctx)}</div>`;
                else if (g.modo === 'presenza') h += `<div class="ar-sub ar-c" style="margin-bottom:8px">Gridate la risposta! Chiunque può segnare chi ha indovinato per primo.</div>${s.inGioco.includes(me) ? `<div class="ar-card ac"><div class="ar-lbl">Chi ha indovinato per primo?</div><div class="mm-chi">${s.inGioco.filter(id => id !== mimo).map(id => `<button class="ar-btn sec sm" onclick="mmPresa('${id}')">${esc(ctx.nome(id))}${id === me ? ' (io)' : ''}</button>`).join('')}</div></div>` : ''}`;
            }
        } else if (g.fase === 'voto') {
            h += `<div class="mm-carta">${cat}<div class="mm-parola">${esc(g.parola)}</div><div class="ar-sub">${g.scaduto ? 'Tempo scaduto!' : 'Finito in ' + Math.round(g.tempoUsato / 1000) + ' secondi.'} Com’è andata? Sii onesto.</div></div>
                <div class="mm-stelle">${[[0, 'Non sono riuscito'], [1, 'Poco chiara'], [2, 'Abbastanza chiara'], [3, 'Perfetta!']].map(([v, t]) => `<button onclick="mmVoto(${v})"><span>${[1, 2, 3].map(k => `<svg viewBox="0 0 24 24" style="${k > v ? 'fill:var(--a-line)' : ''}"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>`).join('')}</span>${t}</button>`).join('')}</div>`;
        } else if (g.fase === 'esito') {
            const e = g.esito || {};
            h += `<div class="ar-esito ${e.tipo === 'ok' ? 'vinto' : 'perso'}"><div class="big">${arI(e.tipo === 'ok' ? 'check' : 'orologio')}</div><div class="ar-sub">${e.tipo === 'ok' ? `${esc(ctx.nome(e.chi))} ha indovinato${e.t ? ` scrivendo “${esc(e.t)}”` : ''}!` : 'Tempo scaduto! La parola era'}</div><div class="ar-h" style="font-size:28px;margin-top:6px">${esc(e.parola)}</div>${e.tipo === 'ok' ? `<div class="ar-sub" style="margin-top:6px">+${e.pt} a ${esc(ctx.nome(e.chi))} · +8 a ${esc(ctx.nome(mimo))}</div>` : ''}</div>
                ${puoContinuare(g)
                    ? (io || ctx.isArb ? `<button class="ar-btn ok" onclick="mmAz('continua')">${arI('avanti')}Altra parola · restano ${xSecondi(g.resta)}</button><button class="ar-btn sec" style="margin-top:8px" onclick="mmAz('prossimo')">Passa il turno</button>` : `<div class="ar-sub ar-c">${esc(ctx.nome(mimo))} può mimare un’altra parola con il tempo che resta (${xSecondi(g.resta)}).</div>`)
                    : io || ctx.isArb ? `<button class="ar-btn" onclick="mmAz('prossimo')">${arI('avanti')}Prossimo turno</button>` : `<div class="ar-sub ar-c">Tra poco il prossimo turno…</div>`}`;
        }
        if (!g.solo) h += `<div class="ar-card" style="margin-top:12px"><div class="ar-lbl">Classifica</div>${s.inGioco.map(id => ({ id, p: g.punti[id] || 0 })).sort((a, b) => b.p - a.p).map((x, i) => `<div class="ar-rank p${i + 1}"><span class="pos">${i + 1}</span>${arAvatar(ctx.giocatore(x.id))}<span class="nm">${esc(ctx.nome(x.id))}${x.id === mimo ? ' · mima' : ''}${ctx.present[x.id] || g.tel ? '' : ' · disconnesso'}</span><span class="pt">${x.p}</span></div>`).join('')}</div>`;
        return h;
    }
});
function feed(g, ctx) {
    if (!g.feed.length) return '<div class="ar-sub">Ancora nessuna risposta.</div>';
    return `<div class="mm-feed">${g.feed.slice().reverse().map(f => `<div class="${f.ok ? 'ok' : ''}"><b>${esc(ctx.nome(f.id))}</b><span>${esc(f.t)}</span></div>`).join('')}</div>`;
}
function premia(s, g, chi, mimo, testo) {
    const pt = g.dur ? 10 + Math.round(5 * Math.max(0, (g.fine - Date.now()) / g.dur)) : 10 + Math.round(5 * Math.max(0, 1 - (Date.now() - g.inizio) / 120000));
    g.punti[chi] = (g.punti[chi] || 0) + pt; g.punti[mimo] = (g.punti[mimo] || 0) + 8;
    if (testo) g.feed.push({ id: chi, t: testo, ok: true });
    g.storico.push({ p: g.parola, cat: g.cat, chi: mimo, da: chi, esito: 'ok' });
    g.fase = 'esito'; g.esito = { tipo: 'ok', chi, pt, parola: g.parola, t: testo }; g.esitoFino = Date.now() + 5000;
    g.resta = g.fine ? Math.max(0, g.fine - Date.now()) : 0;
}
const puoContinuare = g => g.fase === 'esito' && g.esito && g.esito.tipo === 'ok' && (g.resta || 0) > 3000;
function fineGiri(s, g) {
    if (g.k < g.ordine.length * g.giri) return false;
    if (g.solo) {
        const me = s.inGioco[0], ok = g.storico.filter(x => x.esito === 'ok').length;
        s.fine = { tutti: true, vincitori: [], titolo: `${g.punti[me]} punti`, punti: { [me]: g.punti[me] }, testo: `${ok} parole mimate bene su ${g.giri}.` };
    } else {
        const max = Math.max(...s.inGioco.map(id => g.punti[id] || 0));
        s.fine = { vincitori: s.inGioco.filter(id => (g.punti[id] || 0) === max), punti: Object.assign({}, g.punti) };
        if (g.tel) { const v = s.fine.vincitori.map(id => arNomeDi(s, id)); s.fine.tutti = true; s.fine.titolo = v.length > 1 ? 'Pareggio tra ' + v.join(' e ') : 'Vince ' + v[0] + '!'; s.fine.testo = `${max} punti`; }
    }
    return true;
}
function avanti(s, g) {
    g.k++; g.fase = 'pronto'; g.esito = null; g.scaduto = false; g.feed = [];
    if (fineGiri(s, g)) return;
    prossima(g);
}
function nomiTel(cfg) { return (cfg.nomi || []).map(n => String(n || '').trim()).filter(Boolean).slice(0, 12); }
const salvaCfg = () => localStorage.setItem('arc_cfg_' + AR.def.id, JSON.stringify(AR.cfg));
window.mmNomeTel = (i, v) => { const l = (AR.cfg.nomi && AR.cfg.nomi.length ? AR.cfg.nomi : ['', '', '']).slice(); l[i] = v; AR.cfg.nomi = l; salvaCfg(); const e = document.getElementById('arSoloErr'); if (e) e.textContent = ''; };
window.mmAggTel = () => { const l = (AR.cfg.nomi && AR.cfg.nomi.length ? AR.cfg.nomi : ['', '', '']).slice(); l.push(''); AR.cfg.nomi = l; salvaCfg(); arRenderHome(); };
window.mmTogliTel = i => { const l = (AR.cfg.nomi || []).slice(); l.splice(i, 1); AR.cfg.nomi = l; salvaCfg(); arRenderHome(); };
window.mmAz = t => { arSuona('tap'); arAction(t); };
window.mmPresa = id => { arAction('presa', { chi: id }); };
window.mmVoto = v => { arSuona(v ? 'ok' : 'pop'); arAction('voto', { v }); };
window.mmProva = () => {
    const i = document.getElementById('mmIn'); if (!i) return;
    const t = i.value.trim(); if (!t) return;
    i.value = ''; arAction('prova', { t }); arSuona('tap');
    setTimeout(() => { const j = document.getElementById('mmIn'); if (j) j.focus(); }, 50);
};
})();
