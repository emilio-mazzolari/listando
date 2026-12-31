// ═════════════════════ CHI SARÀ? ═════════════════════
// Gioco di deduzione: ognuno ha un personaggio segreto, si fanno domande sì/no e si abbassano i ritratti.
// I 24 personaggi sono originali e disegnati in SVG (ritratto() è usato anche da Giallo a Villa Ortensia).
(function () {
function arStile(id, css) { if (document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s); }
arStile('chicss', `
.chi-io { display: flex; align-items: center; gap: 12px; }
.chi-io .rt { width: 72px; flex-shrink: 0; border-radius: 16px; overflow: hidden; border: 3px solid var(--ac); }
.chi-io .rt svg { display: block; width: 100%; height: auto; }
.chi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; perspective: 700px; }
@media (min-width: 560px) { .chi-grid { grid-template-columns: repeat(6, 1fr); } }
.chi-card { position: relative; border-radius: 14px; overflow: hidden; border: 2.5px solid var(--a-line); background: var(--a-card); cursor: pointer; padding: 0; font: inherit; color: var(--a-text); transition: transform .35s cubic-bezier(.3,1.3,.5,1), filter .3s, opacity .3s, border-color .2s; transform-origin: 50% 100%; }
.chi-card svg { display: block; width: 100%; height: auto; }
.chi-card .nm { display: block; font-size: 11.5px; font-weight: 900; padding: 3px 2px 4px; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.chi-card.giu { transform: scale(.9) translateY(4px); filter: grayscale(1); opacity: .32; }
.chi-card.giu::after { content: ''; position: absolute; left: 12%; right: 12%; top: 38%; height: 4px; border-radius: 3px; background: var(--a-ko); transform: rotate(-35deg); box-shadow: 0 0 0 0 transparent; }
.chi-card.giu::before { content: ''; position: absolute; left: 12%; right: 12%; top: 38%; height: 4px; border-radius: 3px; background: var(--a-ko); transform: rotate(35deg); }
.chi-card.mira { border-color: var(--ac); animation: chiMira 1s ease-in-out infinite alternate; }
@keyframes chiMira { to { box-shadow: 0 0 0 4px color-mix(in srgb, var(--ac) 35%, transparent); } }
.chi-card.segreto { border-color: #feb310; }
.chi-qs { display: flex; flex-wrap: wrap; gap: 7px; }
.chi-qs button { padding: 9px 12px; border-radius: 12px; border: 2px solid var(--a-line); background: var(--a-card); color: var(--a-text); font: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer; min-height: 40px; }
.chi-qs button:disabled { opacity: .35; text-decoration: line-through; cursor: default; }
.chi-qs button:not(:disabled):active { transform: scale(.96); }
.chi-tabs { display: flex; gap: 6px; overflow-x: auto; margin-bottom: 10px; scrollbar-width: none; }
.chi-tabs button { flex-shrink: 0; }
.chi-log { max-height: 170px; overflow: auto; }
.chi-log div { display: flex; gap: 8px; align-items: center; padding: 6px 0; border-top: 1.5px solid var(--a-line); font-size: 13.5px; font-weight: 700; }
.chi-log div:first-child { border-top: 0; }
.chi-log b.si { color: var(--a-ok); } .chi-log b.no { color: var(--a-ko); }
.chi-risp { font-size: 34px; font-weight: 900; text-align: center; animation: arPop .4s; }
.chi-risp.si { color: var(--a-ok); } .chi-risp.no { color: var(--a-ko); }
.chi-cnt { font-weight: 900; color: var(--ac); }
`);

// ── ritratti ──
const PELLE = { chiara: '#f6d3b8', rosata: '#efc0a0', media: '#dca47a', ambra: '#b9804f', scura: '#8a5a3c' };
const CAPELLI = { neri: '#2b2b33', castani: '#6b4226', biondi: '#e8c060', rossi: '#c8553d', bianchi: '#dfe3e8' };
const OCCHI = { azzurri: '#3384d4', verdi: '#0f9e78', scuri: '#4a3426' };
const SFONDI = ['#dbeafe', '#fde2e4', '#dcfce7', '#fef3c7', '#ede9fe', '#cffafe', '#ffe4d1', '#e2e8f0'];
const MAGLIE = ['#6a5ae0', '#f43f5e', '#2bb3c0', '#f7931e', '#0fba8d', '#3384d4', '#e8483f', '#feb310', '#16181d', '#a16207'];
function scurisci(hex, k) { const n = parseInt(hex.slice(1), 16); const f = x => Math.max(0, Math.round(x * (1 - k))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function ritratto(c, cls) {
    const sk = PELLE[c.pelle] || PELLE.chiara, hc = CAPELLI[c.capelli] || CAPELLI.castani, ec = OCCHI[c.occhi] || OCCHI.scuri;
    const bg = c.sfondo || SFONDI[(c.n || 0) % SFONDI.length], shirt = c.maglia || MAGLIE[(c.n || 0) % MAGLIE.length];
    const skD = scurisci(sk, .12), hD = scurisci(hc, .18);
    let back = '', front = '', extra = '';
    if (c.taglio === 'lunghi') back = `<path d="M27 50 C24 24 38 16 50 16 C62 16 76 24 73 50 L77 88 C70 93 62 92 59 86 L59 62 L41 62 L41 86 C38 92 30 93 23 88 Z" fill="${hc}"/>`;
    if (c.taglio === 'coda') back = `<ellipse cx="76" cy="44" rx="8" ry="13" fill="${hc}" transform="rotate(20 76 44)"/><circle cx="71" cy="34" r="3.2" fill="${c.fiocco || '#f43f5e'}"/>`;
    if (c.taglio === 'corti') front = `<path d="M28 48 C26 27 38 20 50 20 C63 20 75 27 72 48 C70 39 64 33 50 32 C37 32 31 38 28 48Z" fill="${hc}"/>`;
    if (c.taglio === 'lunghi') front = `<path d="M28 50 C26 27 38 20 50 20 C62 20 74 27 72 50 C70 40 63 32 56 30 C52 36 44 38 34 38 C31 41 29 45 28 50Z" fill="${hc}"/>`;
    if (c.taglio === 'coda') front = `<path d="M28 47 C27 27 38 21 50 21 C62 21 73 27 72 47 C69 37 62 31 50 31 C40 31 31 37 28 47Z" fill="${hc}"/><path d="M36 30 C42 27 50 27 58 29" stroke="${hD}" stroke-width="1.4" fill="none"/>`;
    if (c.taglio === 'ricci') front = [[30, 40], [33, 31], [40, 25], [49, 22], [58, 24], [65, 30], [70, 38], [72, 47], [28, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${hc}"/>`).join('') + `<path d="M34 36 C40 33 60 33 66 36" stroke="${hD}" stroke-width="1.2" fill="none"/>`;
    if (c.taglio === 'calvo') front = `<path d="M28 52 C27 44 29 40 31 38 C31 44 32 48 32 54Z" fill="${hc}"/><path d="M72 52 C73 44 71 40 69 38 C69 44 68 48 68 54Z" fill="${hc}"/><path d="M40 27 C46 25 52 25 56 26" stroke="rgba(255,255,255,.45)" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    if (c.taglio === 'ricci' && c.lunghi) back = [[26, 58], [27, 70], [31, 80], [74, 58], [73, 70], [69, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${hc}"/>`).join('');
    const sorpreso = c.espr === 'sorpreso', serio = c.espr === 'serio';
    const occhio = x => `<ellipse cx="${x}" cy="51" rx="${sorpreso ? 4.4 : 3.8}" ry="${sorpreso ? 4.2 : 3.2}" fill="#fff"/><circle cx="${x + .3}" cy="51.4" r="${sorpreso ? 2.3 : 2.1}" fill="${ec}"/><circle cx="${x + .3}" cy="51.4" r="1" fill="#16181d"/><circle cx="${x + 1}" cy="50.5" r=".55" fill="#fff"/>`;
    // sopracciglia sempre ad arco morbido: nessun volto deve sembrare arrabbiato
    const sopr = sorpreso ? `<path d="M36 42.5 Q41 38.5 46 42" /><path d="M54 42 Q59 38.5 64 42.5" />` : `<path d="M36.5 45.2 Q41 42 45.5 44" /><path d="M54.5 44 Q59 42 63.5 45.2" />`;
    const bocca = c.espr === 'sorride' ? `<path d="M42 64 Q50 73 58 64 Q50 67.5 42 64Z" fill="#8a2b2b"/><path d="M44 64.6 Q50 66.6 56 64.6 L55.4 66 Q50 67.6 44.6 66Z" fill="#fff"/>`
        : sorpreso ? `<path d="M45.5 64.5 Q50 63 54.5 64.5 Q54.5 71 50 71 Q45.5 71 45.5 64.5Z" fill="#8a2b2b"/>` : `<path d="M43.5 65 Q50 70.5 56.5 65" stroke="#8a2b2b" stroke-width="2.3" stroke-linecap="round" fill="none"/>`;
    const barba = c.barba === 'barba' ? `<path d="M28.5 52 C29 76 39 82 50 82 C61 82 71 76 71.5 52 C68 62 64 70 50 70.5 C36 70 32 62 28.5 52Z" fill="${hc}"/><path d="M41 62.5 Q46 59 50 61.5 Q54 59 59 62.5 Q54 64.5 50 63 Q46 64.5 41 62.5Z" fill="${hD}"/>` :
        c.barba === 'baffi' ? `<path d="M40 63 Q45.5 58.5 50 61.6 Q54.5 58.5 60 63 Q55 65.2 50 63.4 Q45 65.2 40 63Z" fill="${hc === CAPELLI.bianchi ? '#c9ced6' : hc}"/>` : '';
    const occhiali = c.occhiali ? `<g fill="rgba(255,255,255,.18)" stroke="#16181d" stroke-width="1.8"><rect x="33.5" y="45.5" width="13" height="11" rx="4"/><rect x="53.5" y="45.5" width="13" height="11" rx="4"/></g><path d="M46.5 50 Q50 48 53.5 50 M33.5 49 L29.5 47.5 M66.5 49 L70.5 47.5" stroke="#16181d" stroke-width="1.8" fill="none"/>` : '';
    const guance = c.espr !== 'sorpreso' ? `<circle cx="36" cy="60" r="3.6" fill="#f43f5e" opacity=".18"/><circle cx="64" cy="60" r="3.6" fill="#f43f5e" opacity=".18"/>` : '';
    let cappello = '';
    if (c.cappello === 'bombetta') cappello = `<ellipse cx="50" cy="30" rx="30" ry="5.5" fill="#16181d"/><path d="M33 30 C33 12 67 12 67 30Z" fill="#16181d"/><path d="M33.5 26 H66.5 V29.5 H33.5Z" fill="#e8483f"/>`;
    if (c.cappello === 'paglia') cappello = `<ellipse cx="50" cy="30" rx="34" ry="7" fill="#e9c46a"/><path d="M34 30 C34 14 66 14 66 30Z" fill="#e9c46a"/><path d="M34.5 25.5 H65.5 V29.5 H34.5Z" fill="${c.nastro || '#f43f5e'}"/><path d="M20 30 Q50 38 80 30" stroke="#c9a03f" stroke-width="1.2" fill="none"/>`;
    if (c.cappello === 'berretto') cappello = `<path d="M27 36 C26 16 74 16 73 36 Q50 30 27 36Z" fill="${c.nastro || '#3384d4'}"/><circle cx="50" cy="15" r="4.5" fill="${scurisci(c.nastro || '#3384d4', .2)}"/><path d="M27.5 33 Q50 27 72.5 33 L73 37 Q50 31 27 37Z" fill="${scurisci(c.nastro || '#3384d4', .2)}"/>`;
    if (c.cappello === 'coppola') cappello = `<path d="M28 37 C26 20 72 18 73 32 L82 36 Q60 33 28 37Z" fill="${c.nastro || '#6b7280'}"/><path d="M28 37 Q55 31 82 36" stroke="${scurisci(c.nastro || '#6b7280', .25)}" stroke-width="1.6" fill="none"/>`;
    const orecchini = c.acc === 'orecchini' ? `<circle cx="29" cy="60" r="2.4" fill="#feb310"/><circle cx="71" cy="60" r="2.4" fill="#feb310"/>` : '';
    const papillon = c.acc === 'papillon' ? `<path d="M50 87 L40 82 L40 92Z M50 87 L60 82 L60 92Z" fill="${c.colAcc || '#e8483f'}"/><circle cx="50" cy="87" r="2.4" fill="${scurisci(c.colAcc || '#e8483f', .25)}"/>` : '';
    const sciarpa = c.acc === 'sciarpa' ? `<path d="M36 78 Q50 86 64 78 L66 85 Q50 93 34 85Z" fill="${c.colAcc || '#feb310'}"/><path d="M56 86 L60 104 L66 102 L62 84Z" fill="${scurisci(c.colAcc || '#feb310', .12)}"/>` : '';
    const collana = c.acc === 'collana' ? `<path d="M40 82 Q50 92 60 82" stroke="#feb310" stroke-width="1.8" fill="none"/><circle cx="50" cy="89" r="2.6" fill="#2bb3c0"/>` : '';
    return `<svg class="${cls || ''}" viewBox="0 0 100 110" aria-label="${esc(c.nome || '')}"><rect width="100" height="110" fill="${bg}"/>
        ${back}
        <path d="M12 112 C14 90 30 82 50 82 C70 82 86 90 88 112Z" fill="${shirt}"/>
        <path d="M42 80 Q50 88 58 80" stroke="${scurisci(shirt, .2)}" stroke-width="2" fill="none"/>
        <rect x="42.5" y="66" width="15" height="18" rx="5" fill="${skD}"/>
        <circle cx="29" cy="53" r="5" fill="${skD}"/><circle cx="71" cy="53" r="5" fill="${skD}"/>
        <ellipse cx="50" cy="50" rx="21.5" ry="25" fill="${sk}"/>
        ${guance}${barba}
        <g>${occhio(41)}${occhio(59)}</g>
        <g stroke="${c.capelli === 'bianchi' ? '#9aa1ad' : hD}" stroke-width="2.2" stroke-linecap="round" fill="none">${sopr}</g>
        <path d="M50 52 Q46.5 60 50.5 60.5" stroke="${scurisci(sk, .3)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        ${bocca}${front}${occhiali}${orecchini}${cappello}${papillon}${sciarpa}${collana}</svg>`;
}
window.CHI_RITRATTO = ritratto;

const P = [
    ['Alba', 'd', 'chiara', 'biondi', 'lunghi', 'azzurri', 'sorride', { acc: 'orecchini' }],
    ['Bruno', 'u', 'media', 'castani', 'corti', 'scuri', 'serio', { barba: 'baffi' }],
    ['Carla', 'd', 'scura', 'neri', 'ricci', 'scuri', 'sorride', { occhiali: 1, lunghi: 1 }],
    ['Dario', 'u', 'rosata', 'rossi', 'corti', 'verdi', 'sorride', { barba: 'barba', cappello: 'coppola', nastro: '#0f9e78' }],
    ['Elena', 'd', 'media', 'castani', 'coda', 'verdi', 'sorpreso', { acc: 'sciarpa', colAcc: '#2bb3c0' }],
    ['Fausto', 'u', 'chiara', 'bianchi', 'calvo', 'azzurri', 'serio', { occhiali: 1, barba: 'baffi', acc: 'papillon' }],
    ['Gina', 'd', 'chiara', 'rossi', 'lunghi', 'verdi', 'sorride', { cappello: 'paglia', nastro: '#6a5ae0' }],
    ['Ivo', 'u', 'scura', 'neri', 'corti', 'scuri', 'sorride', { acc: 'sciarpa', colAcc: '#e8483f' }],
    ['Lia', 'd', 'ambra', 'neri', 'coda', 'scuri', 'serio', { acc: 'orecchini', fiocco: '#feb310' }],
    ['Marco', 'u', 'media', 'castani', 'ricci', 'scuri', 'sorpreso', { occhiali: 1 }],
    ['Nora', 'd', 'rosata', 'bianchi', 'corti', 'azzurri', 'sorride', { occhiali: 1, acc: 'collana' }],
    ['Oscar', 'u', 'ambra', 'neri', 'calvo', 'scuri', 'sorride', { barba: 'barba' }],
    ['Paola', 'd', 'media', 'biondi', 'ricci', 'scuri', 'serio', { cappello: 'berretto', nastro: '#f43f5e', lunghi: 1 }],
    ['Rino', 'u', 'chiara', 'biondi', 'corti', 'azzurri', 'sorpreso', { acc: 'papillon', colAcc: '#3384d4' }],
    ['Sara', 'd', 'chiara', 'castani', 'lunghi', 'verdi', 'serio', { occhiali: 1 }],
    ['Tito', 'u', 'scura', 'bianchi', 'ricci', 'scuri', 'sorride', { barba: 'barba', cappello: 'coppola', nastro: '#a16207' }],
    ['Ugo', 'u', 'rosata', 'castani', 'corti', 'azzurri', 'serio', { occhiali: 1, cappello: 'bombetta' }],
    ['Vera', 'd', 'scura', 'biondi', 'lunghi', 'scuri', 'sorpreso', { acc: 'orecchini' }],
    ['Zeno', 'u', 'media', 'rossi', 'ricci', 'verdi', 'sorpreso', { barba: 'baffi' }],
    ['Anna', 'd', 'ambra', 'neri', 'lunghi', 'scuri', 'sorride', { cappello: 'paglia', nastro: '#0fba8d', acc: 'sciarpa', colAcc: '#f7931e' }],
    ['Livio', 'u', 'chiara', 'neri', 'corti', 'verdi', 'serio', { occhiali: 1, barba: 'barba', acc: 'sciarpa', colAcc: '#6a5ae0' }],
    ['Mira', 'd', 'chiara', 'rossi', 'coda', 'verdi', 'sorpreso', { occhiali: 1, acc: 'orecchini', fiocco: '#3384d4' }],
    ['Teo', 'u', 'rosata', 'biondi', 'ricci', 'azzurri', 'sorride', { cappello: 'berretto', nastro: '#feb310' }],
    ['Ada', 'd', 'scura', 'bianchi', 'coda', 'scuri', 'serio', { occhiali: 1, acc: 'collana', fiocco: '#6a5ae0' }]
].map(([nome, sesso, pelle, capelli, taglio, occhi, espr, x], n) => Object.assign({ n, nome, sesso, pelle, capelli, taglio, occhi, espr, occhiali: 0, barba: '', cappello: '', acc: '' }, x));

const DOM = [
    ['Persona', [['È una donna?', c => c.sesso === 'd'], ['È un uomo?', c => c.sesso === 'u']]],
    ['Capelli', [['Ha i capelli neri?', c => c.capelli === 'neri'], ['Ha i capelli castani?', c => c.capelli === 'castani'], ['Ha i capelli biondi?', c => c.capelli === 'biondi'], ['Ha i capelli rossi?', c => c.capelli === 'rossi'], ['Ha i capelli bianchi?', c => c.capelli === 'bianchi'],
        ['Ha i capelli lunghi?', c => c.taglio === 'lunghi' || !!c.lunghi], ['Ha i capelli ricci?', c => c.taglio === 'ricci'], ['Ha la coda di cavallo?', c => c.taglio === 'coda'], ['È calvo?', c => c.taglio === 'calvo']]],
    ['Viso', [['Ha gli occhi azzurri?', c => c.occhi === 'azzurri'], ['Ha gli occhi verdi?', c => c.occhi === 'verdi'], ['Ha gli occhi scuri?', c => c.occhi === 'scuri'], ['Ha la barba?', c => c.barba === 'barba'], ['Ha i baffi (senza barba)?', c => c.barba === 'baffi']]],
    ['Espressione', [['Ride a bocca aperta?', c => c.espr === 'sorride'], ['Sorride a bocca chiusa?', c => c.espr === 'serio'], ['Ha un’aria stupita?', c => c.espr === 'sorpreso']]],
    ['Accessori', [['Porta gli occhiali?', c => !!c.occhiali], ['Porta un cappello?', c => !!c.cappello], ['Porta gli orecchini?', c => c.acc === 'orecchini'], ['Porta una sciarpa?', c => c.acc === 'sciarpa'], ['Porta il papillon?', c => c.acc === 'papillon'], ['Porta una collana?', c => c.acc === 'collana']]]
];
const DOMANDE = [].concat(...DOM.map(([, l]) => l));
const CHI = { tab: 0, modo: 'domanda', mira: null, auto: localStorage.getItem('chi_auto') !== '0' };

function candidati(g, id) { // chi resta compatibile con le risposte ricevute
    const rs = g.storico.filter(x => x.da === id && x.q != null);
    return P.filter(c => rs.every(x => DOMANDE[x.q][1](c) === x.r)).map(c => c.n);
}
function botDomanda(g, id) {
    const cand = candidati(g, id), fatte = new Set(g.storico.filter(x => x.da === id).map(x => x.q));
    const utili = DOMANDE.map((d, q) => ({ q, si: cand.filter(n => d[1](P[n])).length })).filter(x => !fatte.has(x.q) && x.si > 0 && x.si < cand.length);
    if (!utili.length) return null;
    if (g.diff === 'facile' && Math.random() < .6) return arScegli(utili).q;
    utili.sort((a, b) => Math.abs(a.si - cand.length / 2) - Math.abs(b.si - cand.length / 2));
    if (g.diff === 'media' && Math.random() < .35) return utili[Math.min(utili.length - 1, 1 + Math.floor(Math.random() * 3))].q;
    return utili[0].q;
}
function passaTurno(g) { g.turno = 1 - g.turno; g.botAt = Date.now() + 1500 + Math.random() * 1200; }
function chiudi(s, g, chi, n, ctx) {
    const altro = g.p[1 - g.p.indexOf(chi)];
    const giusto = g.segreto[altro] === n;
    g.tentativo = { da: chi, n, giusto };
    const vinc = giusto ? chi : altro;
    s.fine = { vincitori: [vinc], punti: { [vinc]: 1, [giusto ? altro : chi]: 0 },
        testo: giusto ? `${esc(ctx.nome(chi))} ha indovinato: era ${P[n].nome}!` : `${esc(ctx.nome(chi))} ha detto ${P[n].nome}, ma era ${P[g.segreto[altro]].nome}.` };
    if (g.p.includes('bot')) s.fine.titolo = vinc === 'bot' ? 'Ha vinto il computer' : 'Hai vinto!';
}

function copertina(cls) {
    const pick = [0, 5, 6, 11, 13, 19];
    return `<svg class="cov ${cls || ''}" viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice"><rect width="320" height="140" fill="#fff1f2"/>
        ${pick.map((k, i) => { const x = 18 + i * 49, y = 14 + (i % 2) * 8, giu = i === 1 || i === 4; return `<g transform="translate(${x} ${y})"><rect x="-3" y="-3" width="52" height="66" rx="9" fill="${giu ? '#fda4af' : '#f43f5e'}"/><g ${giu ? 'opacity=".35"' : ''}><svg x="0" y="0" width="46" height="51" viewBox="0 0 100 110">${ritratto(P[k]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g><rect x="0" y="51" width="46" height="9" rx="3" fill="#fff"/></g>`; }).join('')}
        <g transform="translate(250 84)"><circle r="30" fill="#f43f5e"/><text y="13" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="38" fill="#fff">?</text></g>
        <path d="M40 100 h150" stroke="#fda4af" stroke-width="6" stroke-linecap="round"/><path d="M40 116 h110" stroke="#fda4af" stroke-width="6" stroke-linecap="round"/></svg>`;
}
const illDomanda = () => `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#fff1f2"/><rect x="30" y="30" width="190" height="46" rx="14" fill="#fff" stroke="#f43f5e" stroke-width="3"/><text x="125" y="60" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="17" fill="#16181d">Porta gli occhiali?</text><rect x="230" y="84" width="64" height="42" rx="14" fill="#0fba8d"/><text x="262" y="112" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="20" fill="#fff">NO</text></svg>`;
const illAbbassa = () => `<svg viewBox="0 0 320 150"><rect width="320" height="150" fill="#fff1f2"/>${[2, 9, 14, 21].map((k, i) => `<g transform="translate(${30 + i * 68} 24)" ${i % 2 ? 'opacity=".3"' : ''}><svg width="58" height="64" viewBox="0 0 100 110">${ritratto(P[k]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>${i % 2 ? '<path d="M4 4 L54 60 M54 4 L4 60" stroke="#e8483f" stroke-width="5" stroke-linecap="round"/>' : ''}</g>`).join('')}<text x="160" y="124" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="14" fill="#6b7280">chi ha gli occhiali viene abbassato</text></svg>`;

arRegistra({
    id: 'chi', titolo: 'Chi sarà?', colore: '#f43f5e', colore2: '#feb310',
    breve: 'Fai domande sì o no e scopri il personaggio segreto dell’avversario.',
    sottotitolo: '24 personaggi, un solo segreto: deduci prima dell’avversario.',
    giocatori: '2 giocatori', durata: '8 min', difficolta: 'Media', min: 2, max: 2,
    soloTesto: 'Sfida un avversario virtuale: anche lui ha un personaggio segreto e fa le sue domande.',
    onlineTesto: 'Una sfida a due con turni sincronizzati: le risposte arrivano in automatico, niente imbrogli.',
    copertina,
    cfgDefault: { diff: 'media' },
    soloCfg: [{ k: 'diff', label: 'Avversario', opts: [['facile', 'Distratto'], ['media', 'Sveglio'], ['difficile', 'Implacabile']] }],
    regole: `<ul><li>Ognuno ha un <b>personaggio segreto</b> tra i 24 della griglia. Il tuo lo vedi in alto.</li>
        <li>Al tuo turno fai <b>una domanda</b> dall’elenco: la risposta (sì o no) arriva subito, in base al personaggio dell’avversario.</li>
        <li>Abbassa i ritratti che non c’entrano toccandoli. Con <b>Abbassa da solo</b> attivo lo fa l’app per te.</li>
        <li>Quando pensi di sapere chi è, premi <b>Indovina</b> e tocca il ritratto. Se hai ragione vinci, se sbagli <b>perdi</b>.</li>
        <li>Indovinare è una mossa che sostituisce la domanda del turno.</li></ul>`,
    tutorial: [
        { t: 'Fai una domanda', d: 'Al tuo turno scegli una domanda sì o no sul personaggio dell’avversario. La risposta arriva subito.', img: illDomanda },
        { t: 'Abbassa i ritratti', d: 'Chi non corrisponde alla risposta si abbassa. Puoi farlo a mano oppure lasciarlo fare all’app.', img: illAbbassa },
        { t: 'Indovina al momento giusto', d: 'Quando resta un solo volto (o te la senti) premi Indovina. Attenzione: se sbagli, perdi!', img: copertina }
    ],
    bots: cfg => [{ id: 'bot', name: { facile: 'Ottavio il distratto', media: 'Greta la sveglia', difficile: 'Ivan l’implacabile' }[cfg.diff] || 'Computer' }],
    nuovo(s, cfg) {
        const p = s.inGioco.slice(0, 2);
        const ord = arMescola(P.map(c => c.n));
        const g = { seed: Math.floor(Math.random() * 1e9), p, segreto: { [p[0]]: ord[0], [p[1]]: ord[1] }, turno: s.partite % 2 === 1 ? 0 : 1, elim: { [p[0]]: [], [p[1]]: [] }, storico: [], diff: cfg.diff || 'media', botAt: Date.now() + 1800, tentativo: null };
        CHI.modo = 'domanda'; CHI.mira = null;
        return g;
    },
    azione(s, a, ctx) {
        const g = s.g, io = a.from;
        if (a.type === 'abbassa') {
            const l = g.elim[io]; if (!l) return false;
            const k = l.indexOf(a.n); if (k >= 0) l.splice(k, 1); else l.push(a.n);
            return true;
        }
        if (g.p[g.turno] !== io) { ctx.rifiuta(io, 'Aspetta il tuo turno'); return false; }
        if (a.type === 'domanda') {
            const q = +a.q; if (!DOMANDE[q] || g.storico.some(x => x.da === io && x.q === q)) return false;
            const altro = g.p[1 - g.turno];
            const r = DOMANDE[q][1](P[g.segreto[altro]]);
            g.storico.push({ da: io, q, r, t: Date.now() });
            if (a.auto) P.forEach(c => { if (DOMANDE[q][1](c) !== r && !g.elim[io].includes(c.n)) g.elim[io].push(c.n); });
            passaTurno(g);
            return true;
        }
        if (a.type === 'indovina') { chiudi(s, g, io, +a.n, ctx); return true; }
        return false;
    },
    tick(s, ctx) {
        const g = s.g, chi = g.p[g.turno], pl = ctx.giocatore(chi);
        if (pl && pl.bot && Date.now() >= g.botAt) {
            const cand = candidati(g, chi);
            g.elim[chi] = P.map(c => c.n).filter(n => !cand.includes(n));
            const azzardo = g.diff === 'facile' ? .35 : g.diff === 'media' ? .12 : 0;
            if (cand.length === 1 || (cand.length <= 3 && Math.random() < azzardo)) { chiudi(s, g, chi, arScegli(cand), ctx); return true; }
            const q = botDomanda(g, chi);
            if (q == null) { chiudi(s, g, chi, arScegli(cand), ctx); return true; }
            const altro = g.p[1 - g.turno], r = DOMANDE[q][1](P[g.segreto[altro]]);
            g.storico.push({ da: chi, q, r, t: Date.now() });
            passaTurno(g); return true;
        }
        if (!ctx.solo && ctx.offline(chi) > 90000) {
            const altro = g.p[1 - g.turno];
            s.fine = { vincitori: [altro], punti: { [altro]: 1, [chi]: 0 }, testo: `${esc(ctx.nome(chi))} si è disconnesso per più di un minuto e mezzo.` };
            return true;
        }
        return false;
    },
    suoni(pg, g, ctx) {
        if (g.storico.length > pg.storico.length) {
            const u = g.storico[g.storico.length - 1];
            if (u.da !== ctx.me) arSuona('carta'); else arSuona(u.r ? 'ok' : 'pop');
        }
        if (g.turno !== pg.turno && g.p[g.turno] === ctx.me) { setTimeout(() => arSuona('turno'), 300); arFlash('Tocca a te'); }
    },
    esito(s, id) { return { v: s.fine.vincitori.includes(id) ? 1 : 0, punti: 0 }; },
    renderFine(s, ctx) {
        const g = s.g;
        return `<div class="ar-card"><div class="ar-lbl">I personaggi segreti</div><div class="ar-row">${g.p.map(id => `<div class="ar-c"><div style="border-radius:14px;overflow:hidden;border:3px solid var(--ac);max-width:120px;margin:0 auto">${ritratto(P[g.segreto[id]])}</div><div style="font-weight:900;margin-top:6px">${P[g.segreto[id]].nome}</div><div class="ar-sub" style="font-size:12.5px">di ${esc(ctx.nome(id))}</div></div>`).join('')}</div>
            <div class="ar-sub ar-c" style="margin-top:10px">Domande fatte: ${g.p.map(id => `${esc(ctx.nome(id))} ${g.storico.filter(x => x.da === id).length}`).join(' · ')}</div></div>`;
    },
    render(s, ctx) {
        const g = s.g, me = ctx.me, gioco = g.p.includes(me);
        const vista = gioco ? me : g.p[0];
        const altro = g.p[1 - g.p.indexOf(vista)];
        const tocca = g.p[g.turno] === me;
        const mio = P[g.segreto[vista]];
        const elim = new Set(g.elim[vista] || []);
        const restano = 24 - elim.size;
        const sue = g.storico.filter(x => x.da === altro).length;
        const ult = g.storico[g.storico.length - 1];
        const off = !ctx.solo && ctx.offline(g.p[g.turno]) > 3000;
        let h = `<div class="ar-card"><div class="chi-io"><div class="rt">${gioco ? ritratto(mio) : ritratto({ nome: '?', pelle: 'media', capelli: 'neri', taglio: 'corti', espr: 'serio', sfondo: '#e3e6e8', maglia: '#9aa1ad' })}</div>
            <div style="min-width:0"><div class="ar-lbl" style="margin-bottom:2px">${gioco ? 'Il tuo personaggio segreto' : 'Stai guardando'}</div><div class="ar-h" style="font-size:20px">${gioco ? mio.nome : esc(ctx.nome(vista))}</div>
            <div class="ar-sub" style="font-size:13px">Ti restano <span class="chi-cnt">${restano}</span> volti · ${esc(ctx.nome(altro))} ha fatto ${sue} domand${sue === 1 ? 'a' : 'e'}</div></div></div></div>`;
        if (ult) {
            const mia = ult.da === me;
            h += `<div class="ar-banner ${ult.r ? 'ok' : 'ko'}">${arI(ult.r ? 'check' : 'croce')}<span>${mia ? 'Hai chiesto' : esc(ctx.nome(ult.da)) + ' ha chiesto'}: <b>${DOMANDE[ult.q][0]}</b> → <b>${ult.r ? 'Sì' : 'No'}</b>${mia ? '' : ' (riguarda il tuo personaggio)'}</span></div>`;
        }
        if (tocca) {
            h += `<div class="ar-row" style="margin-bottom:10px"><button class="ar-chip${CHI.modo === 'domanda' ? ' on' : ''}" onclick="chiModo('domanda')">${arI('domanda', 'style="width:16px;height:16px;vertical-align:-3px"')} Fai una domanda</button><button class="ar-chip${CHI.modo === 'indovina' ? ' on' : ''}" onclick="chiModo('indovina')">${arI('cerca', 'style="width:16px;height:16px;vertical-align:-3px"')} Indovina</button></div>`;
            if (CHI.modo === 'domanda') {
                const fatte = new Set(g.storico.filter(x => x.da === me).map(x => x.q));
                const [, lista] = DOM[CHI.tab];
                const base = DOMANDE.indexOf(lista[0]);
                h += `<div class="ar-card ac"><div class="ar-lbl">Tocca a te · scegli una domanda</div>
                    <div class="chi-tabs">${DOM.map(([n], i) => `<button class="ar-chip${i === CHI.tab ? ' on' : ''}" onclick="chiTab(${i})">${n}</button>`).join('')}</div>
                    <div class="chi-qs">${lista.map((d, k) => `<button ${fatte.has(base + k) ? 'disabled' : ''} onclick="chiChiedi(${base + k})">${d[0]}</button>`).join('')}</div>
                    <label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-weight:800;font-size:13.5px;color:var(--a-sub);cursor:pointer"><input type="checkbox" ${CHI.auto ? 'checked' : ''} onchange="chiAuto(this.checked)" style="width:20px;height:20px;accent-color:var(--ac)"> Abbassa da solo i volti esclusi</label></div>`;
            } else h += `<div class="ar-banner">${arI('cerca')}Tocca il ritratto che secondo te è il personaggio di ${esc(ctx.nome(altro))}. Se sbagli perdi!</div>`;
        } else if (gioco) {
            h += `<div class="ar-banner">${arI(off ? 'nowifi' : 'attesa')}${off ? esc(ctx.nome(g.p[g.turno])) + ' si è disconnesso: aspettiamo…' : (ctx.giocatore(g.p[g.turno]) || {}).bot ? esc(ctx.nome(g.p[g.turno])) + ' sta pensando a una domanda…' : 'Turno di ' + esc(ctx.nome(g.p[g.turno])) + '. Intanto puoi abbassare i volti.'}</div>`;
        }
        if (CHI.mira != null && tocca && CHI.modo === 'indovina') h += `<div class="ar-card ac ar-c"><div class="ar-sub">Confermi?</div><div class="ar-h" style="margin:4px 0 10px">È ${P[CHI.mira].nome}</div><div class="ar-row"><button class="ar-btn sec" onclick="chiMira(null)">No, aspetta</button><button class="ar-btn" onclick="chiIndovina()">${arI('check')}Sì, è ${P[CHI.mira].nome}</button></div></div>`;
        h += `<div class="chi-grid">${P.map(c => `<button class="chi-card${elim.has(c.n) ? ' giu' : ''}${CHI.mira === c.n ? ' mira' : ''}" onclick="chiTocca(${c.n})" aria-label="${c.nome}${elim.has(c.n) ? ' (abbassato)' : ''}">${ritratto(c)}<span class="nm">${c.nome}</span></button>`).join('')}</div>`;
        const mieD = g.storico.filter(x => x.da === vista);
        if (mieD.length) h += `<div class="ar-card" style="margin-top:12px"><div class="ar-lbl">Le tue domande</div><div class="chi-log">${mieD.slice().reverse().map(x => `<div><span style="flex:1">${DOMANDE[x.q][0]}</span><b class="${x.r ? 'si' : 'no'}">${x.r ? 'SÌ' : 'NO'}</b></div>`).join('')}</div></div>`;
        return h;
    }
});
window.chiModo = m => { CHI.modo = m; CHI.mira = null; arSuona('tap'); arRender(); };
window.chiTab = i => { CHI.tab = i; arRender(); };
window.chiAuto = v => { CHI.auto = v; localStorage.setItem('chi_auto', v ? '1' : '0'); };
window.chiChiedi = q => { arSuona('tap'); arAction('domanda', { q, auto: CHI.auto }); };
window.chiMira = n => { CHI.mira = n; arRender(); };
window.chiIndovina = () => { const n = CHI.mira; CHI.mira = null; CHI.modo = 'domanda'; arAction('indovina', { n }); };
window.chiTocca = n => {
    const s = AR.state; if (!s || !s.g) return;
    const g = s.g;
    if (g.p[g.turno] === AR.me && CHI.modo === 'indovina') { CHI.mira = n; arSuona('tap'); arRender(); return; }
    if (!g.p.includes(AR.me)) return;
    arSuona('carta');
    arAction('abbassa', { n });
};
})();
