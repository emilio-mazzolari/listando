// ═════════════════════ Elenco dei giochi (sezione Giochi) ═════════════════════
// Tutti i giochi con la stessa scheda illustrata, ordinabili per nome, tipo, durata, giocatori e difficoltà,
// e filtrabili per modalità (da solo, online, un telefono) e per tipo.
(function () {
function stile(id, css) { if (document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s); }
stile('hubcss', `
#sHub .hub-bar { padding: 4px 0 10px; margin-bottom: 4px; }
#sHub .hub-cerca { width: 100%; padding: 12px 14px 12px 42px; border-radius: 14px; border: 2.5px solid #e3e6e8; background: #fff; font: inherit; font-size: 15px; font-weight: 700; outline: none; }
#sHub .hub-cerca:focus { border-color: #0fba8d; }
#sHub .hub-cerca-w { position: relative; margin-bottom: 10px; }
#sHub .hub-cerca-w svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; stroke: #6b7280; fill: none; stroke-width: 2.2; stroke-linecap: round; }
#sHub .hub-row { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
#sHub .hub-row::-webkit-scrollbar { display: none; }
#sHub .hub-row + .hub-row { margin-top: 8px; }
#sHub .hub-lab { flex-shrink: 0; align-self: center; font-size: 11px; font-weight: 900; color: #6b7280; letter-spacing: .5px; text-transform: uppercase; margin-right: 2px; }
#sHub .hub-chip { flex-shrink: 0; padding: 8px 12px; border-radius: 12px; border: 2px solid #e3e6e8; background: #fff; color: #6b7280; font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; white-space: nowrap; }
#sHub .hub-chip.on { border-color: #16181d; background: #16181d; color: #fff; }
#sHub .hub-chip.verso { padding: 8px 10px; }
#sHub .hub-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
#sHub .hub-grid .game-card { margin-bottom: 0; height: 100%; }
#sHub .hub-grp { grid-column: 1 / -1; font-size: 12px; font-weight: 900; color: #6b7280; letter-spacing: .6px; text-transform: uppercase; margin: 10px 2px -2px; }
#sHub .hub-vuoto { grid-column: 1 / -1; text-align: center; padding: 30px 10px; color: #6b7280; font-weight: 700; }
#sHub .game-card.ar-gc .gc-desc { min-height: 34px; }
#sHub .gc-tipi { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 7px; }
#sHub .gc-tipi span { font-size: 11px; font-weight: 800; color: #6b7280; background: #f1f2f4; border-radius: 8px; padding: 3px 7px; }
#sHub .gc-nuovo { position: absolute; top: 10px; left: 10px; background: #16181d; color: #fff; font-size: 10.5px; font-weight: 900; letter-spacing: .6px; padding: 4px 8px; border-radius: 8px; }
#sHub .game-card.ar-gc { position: relative; }
@media (min-width: 760px) {
    .wrap:has(> #sHub.on) { max-width: 1040px; }
    #sHub .hub-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1180px) { .wrap:has(> #sHub.on) { max-width: 1180px; } #sHub .hub-grid { grid-template-columns: repeat(3, 1fr); } }
`);

const svg = (bg, body) => cls => `<svg class="cov ${cls || ''}" viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice"><rect width="320" height="140" fill="${bg}"/>${body}</svg>`;
const T = (x, y, t, size, col, extra) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-weight="900" font-size="${size}" fill="${col}" ${extra || ''}>${t}</text>`;

// copertine dei giochi già presenti (stesso stile piatto dei giochi nuovi)
const COP = {
    unisono: svg('#fff7e6', `<circle cx="40" cy="120" r="56" fill="#ffe9c2"/><circle cx="292" cy="20" r="44" fill="#ffe9c2"/>
        ${[[78, 46, '#f59e0b'], [160, 30, '#f97316'], [242, 46, '#f59e0b']].map(([x, y, c], i) => `<g transform="translate(${x} ${y})"><rect x="-38" y="-20" width="76" height="40" rx="14" fill="#fff" stroke="${c}" stroke-width="3"/>${T(0, 7, 'PIZZA', 15, c)}<path d="M${i === 2 ? 14 : -14} 20 l${i === 2 ? 8 : -8} 12 l${i === 2 ? -16 : 4} -12z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/></g>`).join('')}
        ${[[78, '#f6d3b8', '#2b2b33'], [160, '#dca47a', '#6b4226'], [242, '#8a5a3c', '#16181d']].map(([x, sk, h]) => `<g transform="translate(${x} 112)"><circle r="17" fill="${sk}"/><path d="M-17 -2 C-18 -20 18 -20 17 -2 C12 -10 -12 -10 -17 -2Z" fill="${h}"/><circle cx="-6" cy="0" r="2" fill="#16181d"/><circle cx="6" cy="0" r="2" fill="#16181d"/><path d="M-6 7 Q0 12 6 7" stroke="#16181d" stroke-width="2" fill="none" stroke-linecap="round"/></g>`).join('')}
        <path d="M110 112 h12 M198 112 h12" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`),
    beat: svg('#1e1b4b', `${Array.from({ length: 16 }, (_, i) => { const h = [30, 52, 70, 44, 86, 60, 38, 74, 56, 92, 48, 66, 34, 58, 80, 42][i]; return `<rect x="${12 + i * 19}" y="${140 - h}" width="12" height="${h}" rx="4" fill="${i % 3 ? '#4c1d95' : '#6d28d9'}"/>`; }).join('')}
        <g transform="translate(160 64)"><path d="M-46 14 v-10 a46 46 0 0 1 92 0 v10" stroke="#f5f3ff" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="-60" y="6" width="26" height="40" rx="11" fill="#a78bfa"/><rect x="34" y="6" width="26" height="40" rx="11" fill="#a78bfa"/></g>
        <g fill="#feb310"><circle cx="62" cy="40" r="9"/><rect x="68" y="10" width="4" height="30"/><path d="M72 10 l16 6 v8 l-16 -6z"/><circle cx="262" cy="34" r="8"/><circle cx="288" cy="28" r="8"/><path d="M266 34 V8 l26 -6 v26" stroke="#feb310" stroke-width="4" fill="none"/></g>`),
    cluesync: svg('#f3f0ff', `<circle cx="280" cy="120" r="50" fill="#e4ddff"/>
        <g transform="translate(110 22) rotate(-6)"><rect width="100" height="96" rx="16" fill="#8b5cf6"/>${T(50, 60, '?', 52, '#fff')}</g>
        ${[[50, 34, 'mare'], [262, 40, 'sabbia'], [44, 104, 'onde'], [262, 100, 'estate']].map(([x, y, t]) => `<g transform="translate(${x} ${y})"><rect x="-38" y="-17" width="76" height="34" rx="12" fill="#fff" stroke="#c4b5fd" stroke-width="2.5"/>${T(0, 6, t, 14, '#6d28d9')}</g>`).join('')}`),
    cassaforte: svg('#e6f6f4', `<circle cx="40" cy="20" r="46" fill="#cdeee9"/>
        <rect x="104" y="14" width="112" height="112" rx="16" fill="#0d9488"/><rect x="116" y="26" width="88" height="88" rx="10" fill="#0f766e"/>
        <circle cx="160" cy="70" r="30" fill="#e6f6f4"/><circle cx="160" cy="70" r="20" fill="#fff" stroke="#0d9488" stroke-width="3"/><path d="M160 70 L172 58" stroke="#16181d" stroke-width="4" stroke-linecap="round"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4; return `<circle cx="${160 + 25 * Math.cos(a)}" cy="${70 + 25 * Math.sin(a)}" r="2" fill="#0d9488"/>`; }).join('')}
        ${['#e8483f', '#3384d4', '#feb310', '#0fba8d'].map((c, i) => `<circle cx="${246 + (i % 2) * 34}" cy="${46 + Math.floor(i / 2) * 40}" r="13" fill="${c}"/>`).join('')}
        ${['#6a5ae0', '#f43f5e', '#feb310'].map((c, i) => `<circle cx="${40 + i * 0}" cy="${44 + i * 30}" r="11" fill="${c}"/>`).join('')}`),
    gregge: svg('#e9f9ee', `<path d="M0 110 C60 96 120 104 170 100 C230 96 280 104 320 98 V140 H0Z" fill="#bbf7d0"/>
        ${[[60, 80, '#fff'], [118, 70, '#fff'], [176, 82, '#fff'], [250, 68, '#2b2b33']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[[-14, -6], [0, -12], [14, -6], [-8, 6], [8, 6], [0, 0]].map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="13" fill="${c}" stroke="${c === '#fff' ? '#d1d5db' : '#16181d'}" stroke-width="1.5"/>`).join('')}<ellipse cx="22" cy="-6" rx="9" ry="11" fill="${c === '#fff' ? '#3f3f46' : '#16181d'}"/><circle cx="25" cy="-8" r="2" fill="#fff"/><path d="M-8 16 v12 M8 16 v12" stroke="#3f3f46" stroke-width="4" stroke-linecap="round"/></g>`).join('')}
        <circle cx="290" cy="26" r="16" fill="#feb310"/>`),
    infiltrato: svg('#fff0f3', `<circle cx="160" cy="150" r="90" fill="#ffd6de"/>
        ${[[70, '#f6d3b8'], [160, '#dca47a'], [250, '#f6d3b8']].map(([x, sk], i) => `<g transform="translate(${x} 82)"><circle r="26" fill="${sk}"/>${i === 1 ? `<path d="M-38 -10 h76" stroke="#16181d" stroke-width="6" stroke-linecap="round"/><path d="M-24 -12 l6 -26 h36 l6 26z" fill="#16181d"/><circle cx="-11" cy="4" r="8" fill="#16181d"/><circle cx="11" cy="4" r="8" fill="#16181d"/><path d="M-3 4 h6" stroke="#16181d" stroke-width="3"/>` : `<circle cx="-8" cy="2" r="2.6" fill="#16181d"/><circle cx="8" cy="2" r="2.6" fill="#16181d"/><path d="M-26 -6 C-26 -32 26 -32 26 -6 C18 -18 -18 -18 -26 -6Z" fill="#2b2b33"/>`}<path d="M-7 13 Q0 ${i === 1 ? 11 : 18} 7 13" stroke="#16181d" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`).join('')}
        <g transform="translate(160 22)"><rect x="-22" y="-14" width="44" height="28" rx="10" fill="#e11d48"/>${T(0, 7, '?', 20, '#fff')}</g>`),
    lupus: svg('#1c2436', `${[[24, 18], [60, 40], [110, 16], [200, 30], [240, 12], [300, 44], [150, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".8"/>`).join('')}
        <circle cx="236" cy="48" r="30" fill="#f3e2bd"/><circle cx="248" cy="42" r="27" fill="#1c2436"/>
        <path d="M0 140 L28 86 L56 140Z M40 140 L76 72 L112 140Z M230 140 L262 80 L294 140Z M270 140 L300 92 L330 140Z" fill="#141a28"/>
        <g transform="translate(150 70)" fill="#0d121c"><path d="M-40 70 C-40 40 -30 22 -14 16 L-22 -6 L-6 8 L4 -10 L8 12 C26 18 38 40 40 70Z"/></g>
        <circle cx="146" cy="94" r="3" fill="#d9a35b"/><circle cx="160" cy="94" r="3" fill="#d9a35b"/>`),
    memory: svg('#f3eefe', `${Array.from({ length: 8 }, (_, i) => { const x = 34 + (i % 4) * 66, y = 14 + Math.floor(i / 4) * 62, su = i === 1 || i === 6; return `<g transform="translate(${x} ${y})"><rect width="54" height="54" rx="12" fill="${su ? '#fff' : '#8b5cf6'}" stroke="${su ? '#8b5cf6' : 'none'}" stroke-width="3"/>${su ? `<path d="M27 12 l5 10 11 1.5 -8 7.5 2 11 -10 -5.5 -10 5.5 2 -11 -8 -7.5 11 -1.5z" fill="#feb310"/>` : `<circle cx="27" cy="27" r="9" fill="none" stroke="#c4b5fd" stroke-width="3"/>`}</g>`; }).join('')}`),
    mondi: svg('#fdf2f8', `<circle cx="40" cy="30" r="40" fill="#fbcfe8"/><circle cx="296" cy="120" r="44" fill="#ede9fe"/>
        ${[[-16, 110, '#6d28d9'], [0, 160, '#9d174d'], [16, 210, '#0d9488']].map(([r, x, c], i) => `<g transform="translate(${x} 74) rotate(${r})"><rect x="-38" y="-56" width="76" height="108" rx="12" fill="${c}"/><rect x="-30" y="-48" width="60" height="70" rx="7" fill="#fff" opacity=".92"/>${[
            '<circle cx="0" cy="-18" r="14" fill="#feb310"/><path d="M-30 22 L-8 -4 L6 10 L16 0 L30 22Z" fill="#6d28d9"/>',
            '<path d="M-14 -36 a16 16 0 1 0 22 20 a12 12 0 1 1 -22 -20z" fill="#9d174d"/><circle cx="14" cy="-30" r="2" fill="#feb310"/><circle cx="20" cy="-8" r="1.6" fill="#feb310"/><path d="M-30 22 Q0 4 30 22Z" fill="#fbcfe8"/>',
            '<path d="M0 -40 C14 -20 14 0 0 18 C-14 0 -14 -20 0 -40z" fill="#0d9488"/><path d="M0 18 V22" stroke="#0d9488" stroke-width="3"/><circle cx="-16" cy="-30" r="3" fill="#feb310"/>'][i]}<rect x="-24" y="30" width="48" height="5" rx="2.5" fill="#fff" opacity=".7"/></g>`).join('')}`),
    ncc: svg('#fff3e8', `<circle cx="290" cy="30" r="46" fill="#ffe1c7"/>
        <g transform="translate(66 12) rotate(-4)"><rect width="150" height="118" rx="12" fill="#fff" stroke="#fdba74" stroke-width="2.5"/>
        ${['NOMI', 'COSE', 'CITTÀ', 'ANIMALI'].map((t, i) => `<text x="12" y="${30 + i * 24}" font-family="system-ui" font-weight="900" font-size="11" fill="#9ca3af">${t}</text><path d="M66 ${26 + i * 24} h${[60, 48, 66, 40][i]}" stroke="#f97316" stroke-width="3.5" stroke-linecap="round"/>`).join('')}</g>
        <g transform="translate(258 92)"><circle r="34" fill="#f97316"/>${T(0, 16, 'M', 44, '#fff')}</g>
        <g transform="translate(36 100)"><circle r="20" fill="#fff" stroke="#f97316" stroke-width="3"/><path d="M0 0 V-11 M0 0 L8 5" stroke="#16181d" stroke-width="3" stroke-linecap="round"/></g>`),
    sintonia: svg('#e6f8fb', `<path d="M60 126 A100 100 0 0 1 260 126Z" fill="#fff" stroke="#a5f3fc" stroke-width="3"/>
        <path d="M160 126 L118 37 A100 100 0 0 1 150 27Z" fill="#fde68a"/><path d="M160 126 L130 31 A100 100 0 0 1 145 27.5Z" fill="#fb923c"/><path d="M160 126 L136 29.5 A100 100 0 0 1 142 28Z" fill="#e11d48"/>
        <path d="M160 126 L120 46" stroke="#16181d" stroke-width="6" stroke-linecap="round"/><circle cx="160" cy="126" r="12" fill="#16181d"/>
        <g transform="translate(34 40)"><rect x="-26" y="-14" width="52" height="28" rx="10" fill="#06b6d4"/>${T(0, 6, 'Freddo', 11, '#fff')}</g><g transform="translate(286 40)"><rect x="-26" y="-14" width="52" height="28" rx="10" fill="#6366f1"/>${T(0, 6, 'Caldo', 11, '#fff')}</g>`),
    collegamento: svg('#f3effe', `<circle cx="160" cy="70" r="58" fill="#e9e1ff"/>
        <path d="M70 40 L160 108 L250 40 Z" fill="none" stroke="#7c3aed" stroke-width="4" stroke-dasharray="6 7" stroke-linecap="round"/>
        ${[[70, 40, 'LUNA'], [250, 40, 'MIELE'], [160, 108, 'VIAGGIO']].map(([x, y, t]) => `<g transform="translate(${x} ${y})"><rect x="-42" y="-17" width="84" height="34" rx="12" fill="#fff" stroke="#7c3aed" stroke-width="3"/>${T(0, 6, t, 13, '#6d28d9')}</g>`).join('')}
        <circle cx="160" cy="62" r="17" fill="#7c3aed"/>${T(160, 69, '?', 20, '#fff')}`),
    tombola: svg('#fff1f1', `<g transform="translate(26 24)"><rect width="184" height="96" rx="12" fill="#fff" stroke="#fca5a5" stroke-width="2.5"/>
        ${Array.from({ length: 15 }, (_, i) => { const c = i % 5, r = Math.floor(i / 5), n = [4, 17, 23, 48, 62, 9, 31, 55, 70, 88, 12, 26, 44, 77, 90][i], seg = [1, 3, 7, 12].includes(i); return `<g transform="translate(${12 + c * 34} ${12 + r * 28})"><rect width="28" height="22" rx="6" fill="${seg ? '#dc2626' : '#fee2e2'}"/>${T(14, 16, n, 12, seg ? '#fff' : '#b91c1c')}</g>`; }).join('')}</g>
        <g transform="translate(264 70)"><circle r="40" fill="#dc2626"/><circle r="24" fill="#fff"/>${T(0, 9, '90', 22, '#dc2626')}</g>`)
};

// catalogo: d = difficoltà 1–3, solo/online/telefono = modalità disponibili
const GIOCHI_HUB = [
    { id: 'panico', ar: 1 }, { id: 'mimo', ar: 1 }, { id: 'chi', ar: 1 }, { id: 'quattro', ar: 1 }, { id: 'giallo', ar: 1 },
    { id: 'unisono', t: 'Allunisono', c: '#f59e0b', b: 'Tutta la squadra deve dare la stessa risposta nello stesso momento.', min: 2, max: 12, dur: 15, d: 1, tipi: ['Party', 'Parole', 'A squadre'], online: 1, go: "gApri('unisono')" },
    { id: 'beat', t: 'Beat Battle', c: '#7c3aed', b: 'Il party game musicale: quiz, ascolto dal vivo, canta o mima e sfida al buzzer.', min: 1, max: 12, dur: 20, d: 2, tipi: ['Musica', 'Quiz', 'Party'], solo: 1, online: 1, go: "xApri('beat')" },
    { id: 'cluesync', t: 'ClueSync', c: '#8b5cf6', b: 'Una parola segreta, un indizio a testa per farla indovinare.', min: 3, max: 8, dur: 20, d: 2, tipi: ['Parole', 'Cooperativo'], online: 1, telefono: 1, go: "vai('dMode')" },
    { id: 'cassaforte', t: 'Il Codice Segreto', c: '#0d9488', b: 'Trova il codice di colori segreto. Vince chi lo indovina per primo.', min: 1, max: 12, dur: 10, d: 2, tipi: ['Logica', 'Deduzione'], solo: 1, online: 1, go: 'kApri()' },
    { id: 'gregge', t: 'Il Gregge', c: '#22c55e', b: 'Rispondi come la maggioranza per fare punti… e non restare la pecora nera!', min: 3, max: 12, dur: 15, d: 1, tipi: ['Party', 'Parole'], online: 1, go: "gApri('gregge')" },
    { id: 'infiltrato', t: 'L’Infiltrato', c: '#e11d48', b: 'Tutti conoscono la parola segreta tranne uno. Smascheratelo prima che la indovini!', min: 3, max: 12, dur: 15, d: 2, tipi: ['Deduzione', 'Bluff', 'Parole'], online: 1, go: "gApri('infiltrato')" },
    { id: 'lupus', t: 'Lupus', c: '#2a3350', ct: '#a8732f', b: 'Lupi mannari nel villaggio: ruoli segreti, notti di paura, sospetti e votazioni.', min: 5, max: 20, dur: 30, d: 3, tipi: ['Ruoli segreti', 'Bluff', 'Deduzione'], online: 1, telefono: 1, go: "xApri('lupus')" },
    { id: 'memory', t: 'Memory Match', c: '#8b5cf6', b: 'Gira le carte e trova le coppie di illustrazioni uguali, da solo o in sfida.', min: 1, max: 12, dur: 10, d: 1, tipi: ['Memoria'], solo: 1, online: 1, go: "xApri('memory')" },
    { id: 'mondi', t: 'Mondi Immaginari', c: '#6d28d9', b: 'Un indizio, tante carte illustrate: trova quella del narratore senza farti ingannare.', min: 1, max: 8, dur: 25, d: 2, tipi: ['Creatività', 'Bluff'], solo: 1, online: 1, go: "xApri('mondi')" },
    { id: 'ncc', t: 'Nomi Cose Città', c: '#f97316', b: 'Esce una lettera e via a riempire le categorie prima che qualcuno gridi STOP!', min: 2, max: 12, dur: 15, d: 1, tipi: ['Parole', 'Velocità'], online: 1, go: 'nApri()' },
    { id: 'sintonia', t: 'Sintonia', c: '#06b6d4', b: 'Un indizio per centrare un punto nascosto tra due estremi: siete in sintonia?', min: 2, max: 12, dur: 20, d: 1, tipi: ['Party', 'Cooperativo'], online: 1, go: "gApri('sintonia')" },
    { id: 'collegamento', t: 'The Link', c: '#7c3aed', b: 'Tre parole scollegate: scopri cosa le unisce prima degli altri e con meno indizi.', min: 1, max: 12, dur: 15, d: 2, tipi: ['Parole', 'Logica'], solo: 1, online: 1, go: "xApri('collegamento')" },
    { id: 'tombola', t: 'Tombola Party', c: '#dc2626', b: 'La tombola di sempre: cartelle, estrazione automatica, Smorfia e premi a punti.', min: 1, max: 20, dur: 30, d: 1, tipi: ['Fortuna', 'Classici'], solo: 1, online: 1, go: "xApri('tombola')" }
];
const TIPI_AR = { panico: ['Velocità', 'Quiz'], mimo: ['Party', 'Mimo'], chi: ['Deduzione', 'Classici'], quattro: ['Strategia', 'Classici'], giallo: ['Deduzione', 'Investigativo'] };
const DUR_AR = { panico: 3, mimo: 15, chi: 8, quattro: 5, giallo: 25 }, DIFF_AR = { panico: 2, mimo: 1, chi: 2, quattro: 1, giallo: 3 };
function scheda(x) {
    if (x.ar) {
        const d = ARGIOCHI[x.id]; if (!d) return null;
        return { id: x.id, t: d.titolo, c: d.colore, ct: d.coloreTesto, b: d.breve, min: d.id === 'chi' || d.id === 'quattro' ? 2 : d.min === 2 && d.id === 'mimo' ? 1 : d.min, max: d.max, dur: DUR_AR[x.id], d: DIFF_AR[x.id], tipi: TIPI_AR[x.id], solo: 1, online: 1, telefono: x.id === 'mimo' ? 1 : 0, nuovo: 1, go: `arApri('${x.id}')`, cop: d.copertina };
    }
    return Object.assign({ cop: COP[x.id] }, x);
}
const DIFF = ['', 'Facile', 'Media', 'Impegnativa'];
const H = Object.assign({ ord: 'nome', verso: 1, modo: 'tutti', tipo: 'tutti', q: '' }, (() => { try { return JSON.parse(localStorage.getItem('giochi_hub') || '{}'); } catch (e) { return {}; } })());
H.q = '';
const giocatori = x => x.min === x.max ? `${x.min} giocator${x.min === 1 ? 'e' : 'i'}` : `${x.min}–${x.max} giocatori`;

function cardHtml(x) {
    return `<button class="game-card ar-gc" onclick="${x.go}" style="border-color:${x.c}">
        ${x.cop('ar-gc-cov')}${x.nuovo ? '<span class="gc-nuovo">NUOVO</span>' : ''}
        <div class="ar-gc-txt"><div style="min-width:0;flex:1"><div class="gc-title">${esc(x.t)}</div><div class="gc-desc">${x.b}</div>
            <div class="gc-meta" style="color:${x.ct || x.c}"><span>${giocatori(x).toUpperCase()}</span><span>${x.dur} MIN</span><span>${DIFF[x.d].toUpperCase()}</span></div>
            <div class="gc-tipi">${[x.solo ? 'Da solo' : '', x.online ? 'Online' : '', x.telefono ? 'Un telefono' : ''].filter(Boolean).concat(x.tipi).map(t => `<span>${t}</span>`).join('')}</div></div>
            <span class="ar-gc-play" style="background:${x.c}">Gioca</span></div></button>`;
}
function hubRender() {
    const box = document.getElementById('arSchede'); if (!box) return;
    const tutti = GIOCHI_HUB.map(scheda).filter(Boolean);
    const tipi = [...new Set([].concat(...tutti.map(x => x.tipi)))].sort((a, b) => a.localeCompare(b, 'it'));
    const ORD = [['nome', 'Nome'], ['tipo', 'Tipo'], ['dur', 'Durata'], ['gioc', 'Giocatori'], ['diff', 'Difficoltà'], ['nuovi', 'Novità']];
    const MODI = [['tutti', 'Tutti'], ['solo', 'Da solo'], ['online', 'Online'], ['telefono', 'Un telefono']];
    const chip = (on, f, t) => `<button class="hub-chip${on ? ' on' : ''}" onclick="${f}">${t}</button>`;
    if (!box.querySelector('.hub-bar')) {
        box.innerHTML = `<div class="hub-bar"><div class="hub-cerca-w"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/></svg><input class="hub-cerca" id="hubQ" placeholder="Cerca un gioco" autocomplete="off" oninput="hubSet('q', this.value)"></div><div id="hubCtl"></div></div><div class="hub-grid" id="hubGrid"></div>`;
    }
    document.getElementById('hubCtl').innerHTML =
        `<div class="hub-row"><span class="hub-lab">Ordina</span>${ORD.map(([k, t]) => chip(H.ord === k, `hubSet('ord','${k}')`, t)).join('')}<button class="hub-chip verso" onclick="hubSet('verso',${-H.verso})" aria-label="Inverti ordine">${H.verso > 0 ? '↑' : '↓'}</button></div>
         <div class="hub-row"><span class="hub-lab">Come</span>${MODI.map(([k, t]) => chip(H.modo === k, `hubSet('modo','${k}')`, t)).join('')}</div>
         <div class="hub-row"><span class="hub-lab">Tipo</span>${chip(H.tipo === 'tutti', "hubSet('tipo','tutti')", 'Tutti')}${tipi.map(t => chip(H.tipo === t, `hubSet('tipo',${JSON.stringify(t).replace(/"/g, '&quot;')})`, t)).join('')}</div>`;
    const q = (H.q || '').toLowerCase().trim();
    let lista = tutti.filter(x => (H.modo === 'tutti' || x[H.modo]) && (H.tipo === 'tutti' || x.tipi.includes(H.tipo)) && (!q || (x.t + ' ' + x.b + ' ' + x.tipi.join(' ')).toLowerCase().includes(q)));
    const nome = (a, b) => a.t.localeCompare(b.t, 'it');
    const cmp = { nome, tipo: (a, b) => a.tipi[0].localeCompare(b.tipi[0], 'it') || nome(a, b), dur: (a, b) => a.dur - b.dur || nome(a, b), gioc: (a, b) => a.min - b.min || a.max - b.max || nome(a, b), diff: (a, b) => a.d - b.d || nome(a, b), nuovi: (a, b) => (b.nuovo || 0) - (a.nuovo || 0) || nome(a, b) }[H.ord] || nome;
    lista.sort((a, b) => cmp(a, b) * H.verso);
    let h = '';
    if (!lista.length) h = '<div class="hub-vuoto">Nessun gioco con questi filtri.</div>';
    else if (H.ord === 'tipo') {
        // raggruppati per tipo principale
        let g = null;
        lista.forEach(x => { if (x.tipi[0] !== g) { g = x.tipi[0]; h += `<div class="hub-grp">${esc(g)}</div>`; } h += cardHtml(x); });
    } else if (H.ord === 'diff') {
        let g = null;
        lista.forEach(x => { if (x.d !== g) { g = x.d; h += `<div class="hub-grp">${DIFF[g]}</div>`; } h += cardHtml(x); });
    } else h = lista.map(cardHtml).join('');
    document.getElementById('hubGrid').innerHTML = h;
}
window.hubSet = (k, v) => {
    H[k] = v;
    const { q, ...salva } = H; localStorage.setItem('giochi_hub', JSON.stringify(salva));
    hubRender();
};
window.arInserisciSchede = hubRender;
})();
