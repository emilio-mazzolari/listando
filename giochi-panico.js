// ═════════════════════ SANGUE FREDDO ═════════════════════
// Prove lampo di velocità e concentrazione: colori, numeri, simboli, categorie e domande.
// Online tutti affrontano le stesse prove nello stesso momento (generate dallo stesso seme).
(function () {
function arStile(id, css) { if (document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s); }
arStile('pfcss', `
.pf-q { text-align: center; padding: 18px 14px 16px; border-radius: 22px; border: 3px solid var(--ac); background: var(--a-card); margin-bottom: 12px; animation: pfIn .28s cubic-bezier(.2,1.3,.4,1); }
@keyframes pfIn { from { transform: scale(.92) rotate(-1deg); opacity: 0; } }
.pf-tipo { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 900; letter-spacing: .6px; text-transform: uppercase; color: var(--ac); background: color-mix(in srgb, var(--ac) 12%, var(--a-card)); padding: 5px 10px; border-radius: 10px; }
.pf-testo { font-size: 21px; font-weight: 900; margin: 10px 0 4px; line-height: 1.2; }
.pf-big { font-size: 46px; font-weight: 900; letter-spacing: 2px; margin: 8px 0 2px; }
.pf-grid { display: grid; grid-template-columns: repeat(var(--n, 5), 1fr); gap: 6px; max-width: 300px; margin: 10px auto 0; }
.pf-grid svg { width: 100%; height: auto; display: block; }
.pf-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pf-opt { min-height: 74px; border-radius: 18px; border: 3px solid var(--a-line); background: var(--a-card); color: var(--a-text); font: inherit; font-size: 20px; font-weight: 900; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 8px; transition: transform .1s, border-color .15s, background .15s; line-height: 1.15; }
.pf-opt:active { transform: scale(.95); }
.pf-opt.sw { padding: 0; overflow: hidden; }
.pf-opt.sw i { display: block; width: 100%; height: 100%; min-height: 68px; }
.pf-opt.mia { border-color: var(--ac); background: color-mix(in srgb, var(--ac) 14%, var(--a-card)); }
.pf-opt.giusta { border-color: var(--a-ok); background: color-mix(in srgb, var(--a-ok) 18%, var(--a-card)); animation: pfOk .4s; }
.pf-opt.sbagliata { border-color: var(--a-ko); background: color-mix(in srgb, var(--a-ko) 14%, var(--a-card)); animation: arShake .35s; }
.pf-opt:disabled { cursor: default; }
@keyframes pfOk { 50% { transform: scale(1.06); } }
.pf-cells { display: grid; grid-template-columns: repeat(var(--n, 4), 1fr); gap: 8px; }
.pf-cells .pf-opt { min-height: 0; aspect-ratio: 1; padding: 10%; }
.pf-cells .pf-opt svg { width: 100%; height: 100%; }
.pf-hud { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.pf-hud .sp { flex: 1; }
.pf-vite { display: flex; gap: 3px; }
.pf-vite svg { width: 22px; height: 22px; fill: var(--a-ko); stroke: none; }
.pf-vite svg.persa { fill: var(--a-line); }
.pf-sec { font-size: 26px; font-weight: 900; color: var(--ac); min-width: 34px; text-align: right; font-variant-numeric: tabular-nums; }
.pf-mini { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 12px; }
.pf-mini span { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; font-weight: 800; padding: 5px 9px; border-radius: 10px; background: var(--a-soft); color: var(--a-sub); }
.pf-mini span.ok { background: color-mix(in srgb, var(--a-ok) 16%, var(--a-card)); color: var(--a-ok); }
.pf-mini span.ko { background: color-mix(in srgb, var(--a-ko) 14%, var(--a-card)); color: var(--a-ko); }
.pf-punti { position: relative; }
.pf-float { position: absolute; right: 0; top: -6px; font-weight: 900; font-size: 18px; animation: pfFloat 1s forwards; pointer-events: none; }
@keyframes pfFloat { to { transform: translateY(-26px); opacity: 0; } }
`);

// ── contenuti ──
const COLORI = [['ROSSO', '#e8483f'], ['BLU', '#3384d4'], ['VERDE', '#0fba8d'], ['GIALLO', '#feb310'], ['VIOLA', '#6a5ae0'], ['ARANCIO', '#f7931e'], ['ROSA', '#f43f5e'], ['GRIGIO', '#6b7280']];
const FORME = {
    cerchio: ['cerchi', c => `<circle cx="12" cy="12" r="8.5" fill="${c}"/>`],
    stella: ['stelle', c => `<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill="${c}"/>`],
    triangolo: ['triangoli', c => `<path d="M12 3.2 21.3 20H2.7z" fill="${c}"/>`],
    quadrato: ['quadrati', c => `<rect x="4" y="4" width="16" height="16" rx="2.5" fill="${c}"/>`],
    cuore: ['cuori', c => `<path d="M12 20.5s-8.5-5-8.5-11.2A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.7C20.5 15.5 12 20.5 12 20.5z" fill="${c}"/>`],
    rombo: ['rombi', c => `<path d="M12 2.5 21 12l-9 9.5L3 12z" fill="${c}"/>`],
    luna: ['lune', c => `<path d="M17.5 15.5A8 8 0 0 1 9 4a8.5 8.5 0 1 0 11 11 8 8 0 0 1-2.5.5z" fill="${c}"/>`]
};
const forma = (f, c, rot) => `<svg viewBox="0 0 24 24"${rot ? ` style="transform:rotate(${rot}deg)"` : ''}>${FORME[f][1](c)}</svg>`;
const CAT = {
    'un animale': ['Cane', 'Gatto', 'Cavallo', 'Leone', 'Giraffa', 'Delfino', 'Aquila', 'Rana', 'Volpe', 'Pinguino', 'Zebra', 'Canguro', 'Gufo', 'Lupo', 'Orso'],
    'un frutto': ['Mela', 'Pera', 'Banana', 'Ciliegia', 'Fragola', 'Arancia', 'Kiwi', 'Ananas', 'Pesca', 'Albicocca', 'Mango', 'Melone', 'Lampone', 'Prugna'],
    'un ortaggio': ['Carota', 'Zucchina', 'Melanzana', 'Spinaci', 'Cipolla', 'Peperone', 'Sedano', 'Cavolfiore', 'Lattuga', 'Porro', 'Carciofo', 'Ravanello'],
    'uno sport': ['Calcio', 'Tennis', 'Nuoto', 'Rugby', 'Pallavolo', 'Scherma', 'Golf', 'Ciclismo', 'Judo', 'Canottaggio', 'Basket', 'Sci'],
    'uno strumento musicale': ['Violino', 'Chitarra', 'Pianoforte', 'Flauto', 'Tromba', 'Arpa', 'Batteria', 'Sassofono', 'Clarinetto', 'Violoncello', 'Fisarmonica'],
    'un mestiere': ['Idraulico', 'Medico', 'Fornaio', 'Pilota', 'Maestro', 'Falegname', 'Avvocato', 'Elettricista', 'Infermiere', 'Pompiere', 'Sarto', 'Giardiniere'],
    'una città italiana': ['Torino', 'Bari', 'Verona', 'Palermo', 'Genova', 'Trieste', 'Perugia', 'Cagliari', 'Lecce', 'Bergamo', 'Parma', 'Ancona', 'Matera'],
    'un Paese': ['Francia', 'Spagna', 'Brasile', 'Giappone', 'Canada', 'Egitto', 'Norvegia', 'Grecia', 'Messico', 'India', 'Kenya', 'Perù', 'Islanda'],
    'un mezzo di trasporto': ['Treno', 'Bicicletta', 'Aereo', 'Traghetto', 'Tram', 'Monopattino', 'Elicottero', 'Autobus', 'Moto', 'Funivia', 'Camion', 'Gondola'],
    'un capo di vestiario': ['Maglione', 'Gonna', 'Cappotto', 'Camicia', 'Sciarpa', 'Pantaloni', 'Calzini', 'Giacca', 'Felpa', 'Cravatta', 'Guanti'],
    'un mobile': ['Armadio', 'Divano', 'Comodino', 'Libreria', 'Poltrona', 'Credenza', 'Scrivania', 'Sgabello', 'Cassettiera', 'Tavolo'],
    'un fiore': ['Rosa', 'Tulipano', 'Girasole', 'Margherita', 'Orchidea', 'Viola', 'Giglio', 'Papavero', 'Lavanda', 'Ciclamino', 'Gardenia'],
    'una parte del corpo': ['Ginocchio', 'Gomito', 'Spalla', 'Caviglia', 'Polso', 'Fronte', 'Mento', 'Tallone', 'Collo', 'Schiena', 'Orecchio'],
    'un tipo di pasta': ['Spaghetti', 'Fusilli', 'Penne', 'Farfalle', 'Rigatoni', 'Orecchiette', 'Tagliatelle', 'Linguine', 'Paccheri', 'Trofie', 'Bucatini'],
    'un attrezzo': ['Martello', 'Cacciavite', 'Pinza', 'Sega', 'Trapano', 'Chiave inglese', 'Livella', 'Metro', 'Scalpello', 'Lima'],
    'un pianeta': ['Mercurio', 'Venere', 'Marte', 'Giove', 'Saturno', 'Urano', 'Nettuno']
};
const QUIZ = [
    ['Capitale della Francia?', 'Parigi', 'Lione', 'Marsiglia', 'Nizza'], ['Quante zampe ha un ragno?', '8', '6', '10', '12'], ['Il pianeta rosso è…', 'Marte', 'Giove', 'Venere', 'Saturno'],
    ['Quanti giorni ha una settimana?', '7', '5', '6', '8'], ['Di che colore è il cielo sereno?', 'Azzurro', 'Verde', 'Viola', 'Rosso'], ['Quanti minuti in un’ora?', '60', '100', '30', '90'],
    ['Il contrario di "alto"?', 'Basso', 'Largo', 'Corto', 'Lungo'], ['Quante ore in un giorno?', '24', '12', '20', '36'], ['Capitale della Spagna?', 'Madrid', 'Barcellona', 'Siviglia', 'Valencia'],
    ['Il fiume più lungo d’Italia?', 'Po', 'Tevere', 'Arno', 'Adige'], ['Quanti lati ha un triangolo?', '3', '4', '5', '6'], ['Che animale fa le uova e fa "coccodè"?', 'Gallina', 'Anatra', 'Oca', 'Tacchino'],
    ['Quanti mesi in un anno?', '12', '10', '11', '13'], ['Il mese più corto?', 'Febbraio', 'Aprile', 'Giugno', 'Novembre'], ['Quanto fa 9 × 9?', '81', '72', '99', '89'],
    ['Capitale della Germania?', 'Berlino', 'Monaco', 'Amburgo', 'Francoforte'], ['Il contrario di "veloce"?', 'Lento', 'Pesante', 'Lungo', 'Debole'], ['Quante stagioni ci sono?', '4', '3', '5', '6'],
    ['Il vulcano vicino a Napoli?', 'Vesuvio', 'Etna', 'Stromboli', 'Vulcano'], ['In che città c’è il Colosseo?', 'Roma', 'Milano', 'Firenze', 'Napoli'], ['La lettera dopo la M?', 'N', 'L', 'O', 'P'],
    ['Quante facce ha un cubo?', '6', '4', '8', '12'], ['Di che colore è uno smeraldo?', 'Verde', 'Rosso', 'Blu', 'Giallo'], ['Mescolando giallo e blu ottieni…', 'Verde', 'Viola', 'Arancio', 'Marrone'],
    ['Mescolando rosso e giallo ottieni…', 'Arancio', 'Verde', 'Viola', 'Rosa'], ['L’animale più grande del mondo?', 'Balena azzurra', 'Elefante', 'Squalo bianco', 'Giraffa'],
    ['Quanti giocatori in una squadra di calcio in campo?', '11', '9', '10', '12'], ['Il contrario di "pieno"?', 'Vuoto', 'Chiuso', 'Rotto', 'Spento'], ['Capitale del Portogallo?', 'Lisbona', 'Porto', 'Madrid', 'Faro'],
    ['Su quale isola c’è l’Etna?', 'Sicilia', 'Sardegna', 'Elba', 'Capri'], ['Quante dita in due mani?', '10', '8', '12', '5'], ['L’acqua bolle a…', '100 °C', '50 °C', '80 °C', '200 °C'],
    ['Cosa producono le api?', 'Miele', 'Latte', 'Seta', 'Cera d’api e latte'], ['Capitale del Regno Unito?', 'Londra', 'Manchester', 'Dublino', 'Edimburgo'], ['Il satellite della Terra?', 'Luna', 'Sole', 'Marte', 'Titano'],
    ['Quanti secondi in un minuto?', '60', '100', '30', '120'], ['Il contrario di "aperto"?', 'Chiuso', 'Spento', 'Basso', 'Vuoto'], ['In che regione è Firenze?', 'Toscana', 'Umbria', 'Lazio', 'Emilia-Romagna'],
    ['Quanto fa 12 + 15?', '27', '25', '28', '37'], ['Quale mare bagna Venezia?', 'Adriatico', 'Tirreno', 'Ionio', 'Ligure'], ['La stella più vicina alla Terra?', 'Il Sole', 'Sirio', 'La Polare', 'Vega'],
    ['Quante note musicali ci sono?', '7', '5', '8', '12'], ['Il colore del limone maturo?', 'Giallo', 'Rosso', 'Blu', 'Viola'], ['Che cosa misura il termometro?', 'Temperatura', 'Peso', 'Velocità', 'Pressione'],
    ['Capitale della Grecia?', 'Atene', 'Salonicco', 'Creta', 'Sparta'], ['Quanto fa 100 − 37?', '63', '73', '67', '53'], ['L’oceano più grande?', 'Pacifico', 'Atlantico', 'Indiano', 'Artico'],
    ['Il re della savana?', 'Leone', 'Elefante', 'Ghepardo', 'Rinoceronte'], ['Quanti anni in un secolo?', '100', '10', '1000', '50'], ['Il contrario di "dolce"?', 'Amaro', 'Caldo', 'Morbido', 'Freddo'],
    ['Cosa si usa per vedere le stelle lontane?', 'Telescopio', 'Microscopio', 'Periscopio', 'Stetoscopio'], ['Quanti cuori ha un polpo?', '3', '1', '2', '4'], ['Capitale del Giappone?', 'Tokyo', 'Osaka', 'Kyoto', 'Pechino'],
    ['Quante ruote ha un triciclo?', '3', '2', '4', '1'], ['Il metallo delle medaglie del primo posto?', 'Oro', 'Argento', 'Bronzo', 'Rame'], ['In che città c’è la Torre pendente?', 'Pisa', 'Bologna', 'Siena', 'Lucca'],
    ['Quante zampe ha un insetto?', '6', '8', '4', '10'], ['Il gas che respiriamo per vivere?', 'Ossigeno', 'Elio', 'Azoto', 'Metano'], ['Quanto fa 7 × 8?', '56', '54', '64', '48'],
    ['La capitale dell’Austria?', 'Vienna', 'Salisburgo', 'Graz', 'Innsbruck'], ['Che strumento ha 88 tasti?', 'Pianoforte', 'Fisarmonica', 'Organo', 'Arpa'], ['Il contrario di "nuovo"?', 'Vecchio', 'Rotto', 'Sporco', 'Grande'],
    ['Quante uova in una dozzina?', '12', '10', '6', '24'], ['Il punto cardinale dove sorge il sole?', 'Est', 'Ovest', 'Nord', 'Sud'], ['Quanti grammi in un chilo?', '1000', '100', '10', '10.000'],
    ['L’insetto che si trasforma in farfalla è…', 'Il bruco', 'La formica', 'Il grillo', 'La cimice'], ['Il lago più grande d’Italia?', 'Garda', 'Como', 'Maggiore', 'Trasimeno'], ['Che forma ha un pallone da calcio?', 'Sfera', 'Cubo', 'Cono', 'Cilindro']
];
const NOMI_N = { cerchio: 'cerchi', stella: 'stelle', triangolo: 'triangoli', quadrato: 'quadrati', cuore: 'cuori', rombo: 'rombi', luna: 'lune' };

function vicini(rnd, giusto, n, passo, min) {
    const s = new Set([giusto]); let k = 0;
    while (s.size < n && k++ < 80) { const d = (Math.floor(rnd() * 4) + 1) * passo * (rnd() < .5 ? -1 : 1); const v = giusto + d; if (v >= (min == null ? 0 : min)) s.add(v); }
    let x = giusto + passo; while (s.size < n) s.add(x++);
    return arMescola([...s], rnd);
}
function prova(seed, i, L) {
    const rnd = arRnd(seed * 31 + i * 7919 + 17);
    const tipi = ['stroop', 'conta', 'calcolo', 'maggiore', 'intruso', 'categoria', 'diverso', 'sequenza', 'quiz', 'lettera', 'parita'];
    // evita due prove dello stesso tipo di fila
    const prec = i > 0 ? arRnd(seed * 31 + (i - 1) * 7919 + 17)() : -1;
    let t = tipi[Math.floor(rnd() * tipi.length)];
    if (prec >= 0 && tipi[Math.floor(prec * tipi.length)] === t) t = tipi[(tipi.indexOf(t) + 3) % tipi.length];
    const P = { tipo: t, L };
    if (t === 'stroop') {
        const n = Math.min(COLORI.length, 4 + Math.floor(L / 2));
        const pool = arMescola(COLORI, rnd).slice(0, n);
        const parola = pool[0], ink = pool[1 + Math.floor(rnd() * (n - 1))];
        const chiedi = L >= 3 && rnd() < .4 ? 'parola' : 'colore';
        P.etichetta = 'Colori';
        P.testo = chiedi === 'colore' ? 'Di che <u>colore</u> è scritta la parola?' : 'Che cosa c’è <u>scritto</u>?';
        P.vis = `<div class="pf-big" style="color:${ink[1]}">${parola[0]}</div>`;
        const opz = [parola, ink].concat(arMescola(pool.filter(c => c !== parola && c !== ink), rnd).slice(0, 2));
        P.opz = arMescola(opz, rnd).map(c => chiedi === 'colore' ? { v: c[0], h: `<i style="background:${c[1]}"></i>`, sw: 1, lab: c[0] } : { v: c[0], h: c[0] });
        P.giusta = chiedi === 'colore' ? ink[0] : parola[0];
        if (chiedi === 'parola') P.opz.forEach(o => { const col = COLORI[Math.floor(rnd() * COLORI.length)]; o.h = `<span style="color:${col[1]}">${o.v}</span>`; });
    } else if (t === 'conta') {
        const fk = arMescola(Object.keys(FORME), rnd), target = fk[0];
        const quanti = 2 + Math.floor(rnd() * (3 + L * 2));
        const tot = Math.min(25, quanti + 4 + L * 3);
        const colori = L >= 3 ? COLORI.map(c => c[1]) : [COLORI[Math.floor(rnd() * 5)][1]];
        const celle = arMescola(Array.from({ length: tot }, (_, k) => k < quanti ? target : fk[1 + Math.floor(rnd() * Math.min(fk.length - 1, 1 + L))]), rnd);
        P.etichetta = 'Conta'; P.testo = `Quanti <b>${NOMI_N[target]}</b> vedi?`;
        P.vis = `<div class="pf-grid" style="--n:${tot > 16 ? 6 : 5}">${celle.map(f => forma(f, arScegli(colori, rnd), L >= 4 ? Math.floor(rnd() * 4) * 20 : 0)).join('')}</div>`;
        P.opz = vicini(rnd, quanti, 4, 1, 1).map(v => ({ v, h: v })); P.giusta = quanti;
    } else if (t === 'calcolo') {
        let a, b, op, r;
        if (L <= 1) { a = 2 + Math.floor(rnd() * 12); b = 2 + Math.floor(rnd() * 9); op = '+'; r = a + b; }
        else if (L === 2) { a = 10 + Math.floor(rnd() * 30); b = 2 + Math.floor(rnd() * 9); op = rnd() < .5 ? '+' : '−'; r = op === '+' ? a + b : a - b; }
        else if (L === 3) { a = 2 + Math.floor(rnd() * 8); b = 3 + Math.floor(rnd() * 7); op = '×'; r = a * b; }
        else { a = 12 + Math.floor(rnd() * 60); b = 11 + Math.floor(rnd() * 40); op = rnd() < .5 ? '+' : '−'; if (op === '−' && b > a) [a, b] = [b, a]; r = op === '+' ? a + b : a - b; }
        P.etichetta = 'Calcolo'; P.testo = 'Quanto fa?'; P.vis = `<div class="pf-big">${a} ${op} ${b}</div>`;
        P.opz = vicini(rnd, r, 4, op === '×' ? (rnd() < .5 ? a : b) : (L >= 4 ? 10 : 1), 0).map(v => ({ v, h: v })); P.giusta = r;
    } else if (t === 'maggiore') {
        const piu = rnd() < .5;
        const base = L <= 2 ? 10 + Math.floor(rnd() * 80) : 100 + Math.floor(rnd() * 800);
        const spread = L <= 2 ? 30 : L === 3 ? 60 : 25;
        const s = new Set(); while (s.size < 4) s.add(Math.max(1, base + Math.floor((rnd() - .5) * spread * 2)));
        const nums = [...s]; const g = piu ? Math.max(...nums) : Math.min(...nums);
        P.etichetta = 'Numeri'; P.testo = `Tocca il numero più <b>${piu ? 'grande' : 'piccolo'}</b>`;
        if (L >= 4) { // numeri con le cifre simili per confondere
            const st = String(g).split(''); const sc = st.slice().reverse().join('');
            if (+sc !== g && !nums.includes(+sc) && +sc > 0) { const k = nums.findIndex(x => x !== g); nums[k] = +sc; }
        }
        const gg = piu ? Math.max(...nums) : Math.min(...nums);
        P.opz = arMescola(nums, rnd).map(v => ({ v, h: v })); P.giusta = gg;
    } else if (t === 'intruso' || t === 'categoria') {
        const cats = arMescola(Object.keys(CAT), rnd);
        if (t === 'intruso') {
            const tre = arMescola(CAT[cats[0]], rnd).slice(0, 3), uno = arScegli(CAT[cats[1]].filter(x => !CAT[cats[0]].includes(x)), rnd);
            P.etichetta = 'Intruso'; P.testo = `Quale <b>non</b> è ${cats[0]}?`;
            P.opz = arMescola(tre.concat(uno), rnd).map(v => ({ v, h: v })); P.giusta = uno;
        } else {
            const uno = arScegli(CAT[cats[0]], rnd), altri = cats.slice(1, 4).map(c => arScegli(CAT[c].filter(x => !CAT[cats[0]].includes(x)), rnd));
            P.etichetta = 'Categorie'; P.testo = `Quale è ${cats[0]}?`;
            P.opz = arMescola(altri.concat(uno), rnd).map(v => ({ v, h: v })); P.giusta = uno;
        }
    } else if (t === 'diverso') {
        const n = L <= 1 ? 9 : L <= 3 ? 12 : 16, col = n === 9 ? 3 : 4;
        const f = arScegli(Object.keys(FORME), rnd), c = arScegli(COLORI.slice(0, 6), rnd)[1];
        const k = Math.floor(rnd() * n);
        const modo = L <= 2 ? 'forma' : rnd() < .5 ? 'rot' : 'colore';
        const altraF = arScegli(Object.keys(FORME).filter(x => x !== f), rnd);
        const quasi = COLORI.find(x => x[1] !== c && rnd() < .5) || COLORI[0];
        P.etichetta = 'Occhio'; P.testo = 'Tocca quello <b>diverso</b>'; P.celle = col;
        P.opz = Array.from({ length: n }, (_, j) => ({ v: j, h: j === k ? (modo === 'forma' ? forma(altraF, c) : modo === 'rot' ? forma(f === 'cerchio' || f === 'quadrato' ? 'triangolo' : f, c, 180) : forma(f, quasi[1])) : forma(modo === 'rot' && (f === 'cerchio' || f === 'quadrato') ? 'triangolo' : f, c) }));
        P.giusta = k;
    } else if (t === 'sequenza') {
        const a0 = 1 + Math.floor(rnd() * 9), d = 2 + Math.floor(rnd() * (L + 3));
        let seq, r;
        if (L >= 4 && rnd() < .5) { const q = 2 + Math.floor(rnd() * 2); seq = [a0, a0 * q, a0 * q * q]; r = a0 * q * q * q; }
        else if (L >= 3 && rnd() < .4) { seq = [a0 + 30, a0 + 30 - d, a0 + 30 - 2 * d]; r = a0 + 30 - 3 * d; }
        else { seq = [a0, a0 + d, a0 + 2 * d]; r = a0 + 3 * d; }
        P.etichetta = 'Sequenza'; P.testo = 'Quale numero viene dopo?'; P.vis = `<div class="pf-big">${seq.join(', ')}, ?</div>`;
        P.opz = vicini(rnd, r, 4, Math.max(1, Math.floor(d / 2)), 0).map(v => ({ v, h: v })); P.giusta = r;
    } else if (t === 'quiz') {
        const q = QUIZ[Math.floor(rnd() * QUIZ.length)];
        P.etichetta = 'Domanda lampo'; P.testo = q[0];
        P.opz = arMescola(q.slice(1), rnd).map(v => ({ v, h: v })); P.giusta = q[1];
        P.extra = 1500;
    } else if (t === 'lettera') {
        const tutte = [].concat(...Object.values(CAT));
        const giusta = arScegli(tutte, rnd), lett = giusta[0];
        const altre = arMescola(tutte.filter(x => x[0] !== lett), rnd).slice(0, 3);
        P.etichetta = 'Lettere'; P.testo = `Quale parola inizia con la lettera <b>${lett}</b>?`;
        P.opz = arMescola(altre.concat(giusta), rnd).map(v => ({ v, h: v })); P.giusta = giusta;
    } else {
        const pari = rnd() < .5;
        const max = L <= 2 ? 50 : 999;
        const nums = new Set(); let g;
        do { g = 1 + Math.floor(rnd() * max); } while ((g % 2 === 0) !== pari);
        nums.add(g);
        while (nums.size < 4) { const x = 1 + Math.floor(rnd() * max); if ((x % 2 === 0) !== pari) nums.add(x); }
        P.etichetta = 'Pari e dispari'; P.testo = `Quale numero è <b>${pari ? 'pari' : 'dispari'}</b>?`;
        P.opz = arMescola([...nums], rnd).map(v => ({ v, h: v })); P.giusta = g;
    }
    P.dur = Math.round((L <= 1 ? 8000 : L === 2 ? 7000 : L === 3 ? 6000 : L === 4 ? 5200 : 4500) + (P.extra || 0));
    return P;
}
const livello = (g, i) => g.modo === 'record' ? Math.min(6, 1 + Math.floor(i / 5)) : Math.min(5, 1 + Math.floor(i * 5 / g.tot));
const puntiPer = (ok, ms, dur, L) => ok ? Math.round((100 + 100 * Math.max(0, 1 - ms / dur)) * (1 + (L - 1) * .25)) : -60;
const PF = { mia: null };

function nuovaProva(g) { g.fase = 'domanda'; g.L = livello(g, g.i); g.dur = prova(g.seed, g.i, g.L).dur; g.inizio = Date.now() + 250; g.risp = {}; g.bot = {}; }
function chiudiProva(s, g) {
    const P = prova(g.seed, g.i, g.L);
    s.inGioco.forEach(id => {
        if (!g.risp[id]) { g.risp[id] = { v: null, ok: false, ms: g.dur, pt: g.modo === 'record' ? 0 : -30 }; g.punti[id] = (g.punti[id] || 0) - (g.modo === 'record' ? 0 : 30); g.serie[id] = 0; }
    });
    if (g.modo === 'record') { const r = g.risp[s.inGioco[0]]; if (!r.ok) g.vite--; }
    g.fase = 'esito'; g.esitoFino = Date.now() + (g.modo === 'record' ? 1100 : 1900); g.giusta = P.giusta;
}
function fineGioco(s, g) {
    const fine = { punti: Object.assign({}, g.punti) };
    if (g.modo === 'record') {
        const me = s.inGioco[0];
        fine.tutti = true; fine.vincitori = []; fine.titolo = `${g.punti[me] || 0} punti`;
        fine.testo = `Hai superato ${g.giuste[me] || 0} prove su ${g.i}. Il livello è arrivato a ${g.L}.`;
    } else {
        const max = Math.max(...s.inGioco.map(id => g.punti[id] || 0));
        fine.vincitori = s.inGioco.filter(id => (g.punti[id] || 0) === max);
        fine.testo = `${g.tot} prove, sempre più veloci.`;
    }
    s.fine = fine;
}

function copertina(cls) {
    return `<svg class="cov ${cls || ''}" viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice"><rect width="320" height="140" fill="#e0f7f9"/>
    <circle cx="160" cy="70" r="58" fill="#2bb3c0"/><circle cx="160" cy="70" r="46" fill="#fff"/>
    <path d="M160 70 L160 32 A38 38 0 0 1 196 82 Z" fill="#2bb3c0" opacity=".25"/>
    <path d="M160 70 L188 48" stroke="#16181d" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="70" r="6" fill="#16181d"/>
    <rect x="148" y="2" width="24" height="12" rx="4" fill="#2bb3c0"/><rect x="196" y="12" width="12" height="16" rx="3" fill="#2bb3c0" transform="rotate(40 202 20)"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => { const a = k * Math.PI / 6; return `<circle cx="${160 + 40 * Math.sin(a)}" cy="${70 - 40 * Math.cos(a)}" r="2.6" fill="#16181d" opacity=".5"/>`; }).join('')}
    <g transform="translate(28 22) rotate(-12)"><rect width="70" height="34" rx="9" fill="#fff" stroke="#e3e6e8" stroke-width="2"/><text x="35" y="23" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="15" fill="#3384d4">ROSSO</text></g>
    <g transform="translate(36 80)"><rect width="56" height="38" rx="10" fill="#feb310"/><text x="28" y="26" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="18" fill="#fff">7×8</text></g>
    <g transform="translate(238 18) scale(1.5)">${FORME.stella[1]('#f43f5e')}</g><g transform="translate(262 62) scale(1.3)">${FORME.triangolo[1]('#6a5ae0')}</g>
    <g transform="translate(232 92) scale(1.4)">${FORME.cuore[1]('#0fba8d')}</g><g transform="translate(278 102) scale(1)">${FORME.rombo[1]('#f7931e')}</g>
    <path d="M96 40 l10 -4 M100 52 l12 0 M98 64 l9 4" stroke="#2bb3c0" stroke-width="4" stroke-linecap="round"/>
    <path d="M226 40 l-10 -4 M222 52 l-12 0" stroke="#2bb3c0" stroke-width="4" stroke-linecap="round"/></svg>`;
}
const illRisposte = () => `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#e0f7f9"/><rect x="60" y="12" width="200" height="54" rx="14" fill="#fff" stroke="#2bb3c0" stroke-width="3"/><text x="160" y="48" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="26" fill="#0fba8d">BLU</text>
    <rect x="60" y="78" width="96" height="30" rx="9" fill="#3384d4"/><rect x="164" y="78" width="96" height="30" rx="9" fill="#0fba8d" stroke="#16181d" stroke-width="3"/><rect x="60" y="114" width="96" height="30" rx="9" fill="#e8483f"/><rect x="164" y="114" width="96" height="30" rx="9" fill="#feb310"/>
    <path d="M232 118 l8 18 4-8 8-2z" fill="#16181d"/></svg>`;
const illTempo = () => `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#e0f7f9"/><rect x="40" y="40" width="240" height="18" rx="9" fill="#fff"/><rect x="40" y="40" width="90" height="18" rx="9" fill="#e8483f"/>
    <text x="160" y="100" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="30" fill="#16181d">+184</text><text x="160" y="128" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="14" fill="#6b7280">più sei veloce, più punti</text></svg>`;

arRegistra({
    id: 'panico', titolo: 'Sangue Freddo', colore: '#2bb3c0', colore2: '#feb310', coloreTesto: '#1a8f9a', conRecord: true,
    breve: 'Prove lampo di colori, numeri, simboli e domande. Non farti prendere dal panico!',
    sottotitolo: 'Velocità, concentrazione e nervi saldi: il tempo corre sempre più in fretta.',
    giocatori: '1–12 giocatori', durata: '3 min', difficolta: 'Crescente', min: 1, max: 12, rapidaMax: 6,
    soloTesto: 'Batti il tuo record con 3 vite, oppure sfida tre avversari virtuali sulle stesse 20 prove.',
    onlineTesto: 'Tutti affrontano le stesse prove nello stesso momento: vince chi è più veloce e preciso.',
    copertina,
    cfgDefault: { modo: 'record', diff: 'media', prove: 20 },
    soloCfg: [
        { k: 'modo', label: 'Modalità', opts: [['record', 'Caccia al record'], ['sfida', 'Sfida i virtuali']] },
        { k: 'diff', label: 'Avversari virtuali', opts: [['facile', 'Facili'], ['media', 'Medi'], ['difficile', 'Fortissimi']] }
    ],
    onlineCfg: [{ k: 'prove', label: 'Numero di prove', opts: [[12, '12'], [20, '20'], [30, '30']] }],
    regole: `<ul><li>Arriva una prova alla volta: <b>colori</b>, <b>conta i simboli</b>, <b>calcoli</b>, <b>intrusi</b>, <b>categorie</b>, <b>sequenze</b>, <b>domande lampo</b> e altro.</li>
        <li>Tocca la risposta giusta prima che la barra del tempo finisca.</li>
        <li>Risposta giusta: <b>100 punti</b> più un bonus fino a 100 per la velocità, moltiplicati per il livello.</li>
        <li>Risposta sbagliata: <b>−60</b>. Tempo scaduto: <b>−30</b>.</li>
        <li>Il livello sale durante la partita: meno tempo e prove più insidiose.</li>
        <li><b>Caccia al record</b>: hai 3 vite, ogni errore ne costa una. Quanto resisti?</li>
        <li><b>Online</b>: tutti vedono la stessa prova nello stesso istante. Vince chi ha più punti alla fine.</li></ul>`,
    tutorial: [
        { t: 'Leggi bene la domanda', d: 'Attenzione ai trabocchetti: a volte si chiede il colore dell’inchiostro, a volte la parola scritta.', img: illRisposte },
        { t: 'Veloce ma preciso', d: 'Più rispondi in fretta, più punti prendi. Ma un errore costa 60 punti: niente panico!', img: illTempo },
        { t: 'Sempre più difficile', d: 'Ogni poche prove il livello sale e il tempo si accorcia. Da solo hai 3 vite per fare il record.', img: copertina }
    ],
    bots: cfg => cfg.modo === 'sfida' ? [{ id: 'b1', name: 'Saetta' }, { id: 'b2', name: 'Ghiaccio' }, { id: 'b3', name: 'Tempesta' }] : [],
    nuovo(s, cfg) {
        const solo = s.players.length === 1 || s.inGioco.length === 1 && AR.locale;
        const modo = AR.locale ? (cfg.modo || 'record') : 'gara';
        const g = { seed: Math.floor(Math.random() * 1e9), modo, tot: modo === 'record' ? 9999 : (AR.locale ? 20 : (+cfg.prove || 20)), i: 0, punti: {}, giuste: {}, serie: {}, vite: 3, diff: cfg.diff || 'media' };
        s.inGioco.forEach(id => { g.punti[id] = 0; g.giuste[id] = 0; g.serie[id] = 0; });
        nuovaProva(g); PF.mia = null;
        return g;
    },
    azione(s, a, ctx) {
        const g = s.g;
        if (a.type !== 'risp' || g.fase !== 'domanda' || a.i !== g.i || g.risp[a.from]) return false;
        if (Date.now() > g.inizio + g.dur + 800) return false;
        return registra(s, g, a.from, a.v, Math.max(150, Math.min(g.dur, +a.ms || g.dur)));
    },
    tick(s, ctx) {
        const g = s.g, now = Date.now();
        if (g.fase === 'esito') {
            if (now < g.esitoFino) return false;
            g.i++;
            if ((g.modo === 'record' && g.vite <= 0) || g.i >= g.tot) { fineGioco(s, g); return true; }
            nuovaProva(g); return true;
        }
        let cambiato = false;
        // avversari virtuali
        const prec = { facile: [.62, .75], media: [.78, .55], difficile: [.92, .38] }[g.diff] || [.78, .55];
        s.inGioco.forEach(id => {
            const p = ctx.giocatore(id); if (!p || !p.bot || g.risp[id]) return;
            if (!g.bot[id]) g.bot[id] = g.inizio + g.dur * (prec[1] * (.5 + Math.random() * .7));
            if (now >= g.bot[id]) {
                const P = prova(g.seed, g.i, g.L);
                const ok = Math.random() < prec[0] - (g.L - 1) * .03;
                const v = ok ? P.giusta : arScegli(P.opz.filter(o => o.v !== P.giusta)).v;
                registra(s, g, id, v, Math.min(g.dur, now - g.inizio)); cambiato = true;
            }
        });
        const attivi = s.inGioco.filter(id => { const p = ctx.giocatore(id); return p && (p.bot || ctx.present[id]); });
        if (attivi.every(id => g.risp[id]) || now > g.inizio + g.dur + 400) { chiudiProva(s, g); return true; }
        return cambiato;
    },
    suoni(pg, g, ctx) {
        if (g.i !== pg.i && g.fase === 'domanda') { arSuona('pop'); PF.mia = null; }
        if (g.fase === 'esito' && pg.fase === 'domanda') {
            const r = g.risp[ctx.me];
            if (r) { if (r.ok) { arSuona('ok'); arVibra(20); } else { arSuona('no'); arVibra([60, 30, 60]); } }
        }
    },
    esito(s, id) { const g = s.g; return { v: s.fine.tutti ? (g.i >= 10 ? 1 : 0) : s.fine.vincitori.includes(id) ? (s.fine.vincitori.length > 1 ? .5 : 1) : 0, punti: Math.max(0, g.punti[id] || 0) }; },
    render(s, ctx) {
        const g = s.g, P = prova(g.seed, g.i, g.L), me = ctx.me;
        const mia = g.risp[me] || (PF.mia && PF.mia.i === g.i ? PF.mia : null);
        const esito = g.fase === 'esito';
        const fine = g.inizio + g.dur;
        const hud = `<div class="pf-hud">
            <span class="ar-pill">${arI('livello')}Livello ${g.L}</span>
            ${g.modo === 'record' ? `<span class="pf-vite">${[0, 1, 2].map(k => `<svg viewBox="0 0 24 24" class="${k < g.vite ? '' : 'persa'}"><path d="M12 20.5s-8.5-5-8.5-11.2A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.7C20.5 15.5 12 20.5 12 20.5z"/></svg>`).join('')}</span>` : `<span class="ar-pill">${g.i + 1} / ${g.tot}</span>`}
            <span class="sp"></span><span class="ar-pill pf-punti">${arI('stella')}${g.punti[me] || 0}${esito && g.risp[me] && g.risp[me].pt ? `<span class="pf-float" style="color:${g.risp[me].pt > 0 ? 'var(--a-ok)' : 'var(--a-ko)'}">${g.risp[me].pt > 0 ? '+' : ''}${g.risp[me].pt}</span>` : ''}</span>
            ${esito ? '' : `<span class="pf-sec" data-fine="${fine}">${Math.ceil((fine - arOra()) / 1000)}</span>`}</div>`;
        const timer = esito ? `<div class="ar-timer"><i style="width:0"></i></div>` : arTimerHtml(fine, g.dur);
        const bottone = (o, k) => {
            let cls = 'pf-opt' + (o.sw ? ' sw' : '');
            if (esito) { if (o.v === P.giusta) cls += ' giusta'; else if (mia && mia.v === o.v) cls += ' sbagliata'; }
            else if (mia && mia.v === o.v) cls += ' mia';
            return `<button class="${cls}" ${esito || mia ? 'disabled' : ''} aria-label="${esc(o.lab || String(o.v))}" onclick='pfRisp(${JSON.stringify(o.v)})'>${o.h}</button>`;
        };
        const opz = P.celle ? `<div class="pf-cells" style="--n:${P.celle}">${P.opz.map(bottone).join('')}</div>` : `<div class="pf-opts">${P.opz.map(bottone).join('')}</div>`;
        let sotto = '';
        if (esito) {
            const r = g.risp[me];
            sotto = `<div class="ar-banner ${r && r.ok ? 'ok' : 'ko'}" style="margin-top:12px">${arI(r && r.ok ? 'check' : 'croce')}${r && r.ok ? `Giusto! +${r.pt} in ${(r.ms / 1000).toFixed(1).replace('.', ',')} s` : r && r.v != null ? `Sbagliato: ${r.pt} punti` : 'Tempo scaduto'}</div>`;
            if (s.inGioco.length > 1) sotto += `<div class="pf-mini">${s.inGioco.map(id => { const x = g.risp[id] || {}; return `<span class="${x.ok ? 'ok' : 'ko'}">${esc(ctx.nome(id))} ${x.ok ? '+' + x.pt : x.pt || 0}</span>`; }).join('')}</div>`;
        } else if (mia) sotto = `<div class="ar-sub ar-c" style="margin-top:12px">Risposta data. ${s.inGioco.length > 1 ? `Aspettiamo gli altri: ${Object.keys(g.risp).length} di ${s.inGioco.length}` : ''}</div>`;
        setTimeout(() => { PF.vista = g.i; }, 0);
        return `${hud}${timer}<div class="pf-q" ${esito || PF.vista === g.i ? 'style="animation:none"' : ''}><span class="pf-tipo">${P.etichetta}</span><div class="pf-testo">${P.testo}</div>${P.vis || ''}</div>${opz}${sotto}
            ${s.inGioco.length > 1 ? `<div class="ar-card" style="margin-top:12px"><div class="ar-lbl">Classifica live</div>${s.inGioco.map(id => ({ id, p: g.punti[id] || 0 })).sort((a, b) => b.p - a.p).map((x, i) => `<div class="ar-rank p${i + 1}"><span class="pos">${i + 1}</span><span class="nm">${esc(ctx.nome(x.id))}${x.id === me ? ' (tu)' : ''}</span><span class="pt">${x.p}</span></div>`).join('')}</div>` : ''}`;
    }
});
function registra(s, g, id, v, ms) {
    const P = prova(g.seed, g.i, g.L);
    const ok = v === P.giusta;
    let pt = puntiPer(ok, ms, g.dur, g.L);
    if (ok) { g.serie[id] = (g.serie[id] || 0) + 1; g.giuste[id] = (g.giuste[id] || 0) + 1; if (g.serie[id] >= 3) pt += 25 * Math.min(4, g.serie[id] - 2); }
    else { g.serie[id] = 0; if (g.modo === 'record') pt = 0; }
    g.risp[id] = { v, ok, ms, pt };
    g.punti[id] = (g.punti[id] || 0) + pt;
    return true;
}
window.pfRisp = v => {
    const s = AR.state; if (!s || !s.g) return;
    const g = s.g;
    if (g.fase !== 'domanda' || g.risp[AR.me] || (PF.mia && PF.mia.i === g.i)) return;
    PF.mia = { i: g.i, v };
    arSuona('tap');
    arAction('risp', { i: g.i, v, ms: Math.round(arOra() - g.inizio) });
    arRender();
};
})();
