// ═════════════════════ LUPUS · illustrazioni originali ═════════════════════
// Stile "carta ritagliata": paesaggi a strati, figure in silhouette e un solo dettaglio luminoso per ruolo.
// Tutto vettoriale e disegnato per questo gioco. Per usare illustrazioni definitive basta un URL in LP_IMG
// (es. LP_IMG.lupo = '/lupus/lupo.webp'): la carta mostrerà l'immagine al posto del disegno.
const LP_IMG = {};

// tavolozze per ruolo: cielo alto, cielo basso, luna, colline lontane, bosco, primo piano, dettaglio luminoso
const LP_PAL = {
    lupo: ['#151c2b', '#3b4159', '#eee5cf', '#2b3247', '#1d2333', '#0b0f17', '#e0a55a'],
    abitante: ['#1a2133', '#4a4762', '#efe3c6', '#2f3349', '#20243a', '#0c0f18', '#e8ac58'],
    veggente: ['#161935', '#40396e', '#ece6f5', '#2b2b52', '#1d1c3c', '#0b0b19', '#8fd6d9'],
    guardiano: ['#141f2c', '#3c536b', '#e7eef2', '#283b50', '#1a2838', '#0a1019', '#a9c1d6'],
    guaritrice: ['#13211f', '#385a50', '#e8f0e2', '#24403a', '#172c27', '#08110f', '#93d1a0'],
    cacciatore: ['#191f1a', '#4d553a', '#f0e8c8', '#323a28', '#20271b', '#0b0e09', '#d0703f'],
    cupido: ['#241a29', '#6d4762', '#f6e6ea', '#4a3048', '#301f31', '#120b13', '#e8838f'],
    solitario: ['#170f13', '#4d2127', '#df8a6e', '#33181d', '#220f13', '#0a0507', '#df8a6e'],
    sindaco: ['#1d1a25', '#524659', '#f1e6c9', '#3a3243', '#26212f', '#0d0b11', '#d9b25e'],
    medium: ['#121722', '#333a50', '#e4eef5', '#262c3e', '#191d2b', '#080a10', '#bcd9ea'],
    traditore: ['#1a1214', '#4a2c33', '#ead9cf', '#352027', '#24151a', '#0c0709', '#c9645a'],
    corvo: ['#10141c', '#2e3442', '#dfe3ea', '#222836', '#161b25', '#07090d', '#9aa7c2'],
    gemelli: ['#16202a', '#3f5566', '#eef1e6', '#2b3c4a', '#1c2934', '#0a1016', '#e6c36f'],
    folletto: ['#122016', '#3d5a35', '#eef3d6', '#294226', '#1a2c18', '#08110a', '#c8e06a'],
    imitatore: ['#1c1726', '#4a3d62', '#efe6f6', '#342a47', '#231c31', '#0d0a13', '#d79bd8']
};

function lpGrana(id) {
    return `<filter id="gr${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0"/></filter>`;
}
function lpPini(col, base, xs) {
    return xs.map(([x, h, w]) => `<path d="M${x} ${base}l${w / 2} -${h * .55} -${w * .22} 0 ${w * .36} -${h * .45} ${w * .36} ${h * .45} -${w * .22} 0 ${w / 2} ${h * .55}z" fill="${col}"/>`).join('');
}
function lpCasette(col, luce, base) {
    return `<g fill="${col}"><path d="M18 ${base}v-20l12-10 12 10v20z"/><path d="M40 ${base}v-14l9-8 9 8v14z"/><path d="M150 ${base}v-24l13-11 13 11v24z"/><path d="M172 ${base}v-16l9-8 9 8v16z"/><path d="M163 ${base - 35}v-9h3v9z"/></g>
        <rect x="27" y="${base - 13}" width="4" height="5" fill="${luce}" opacity=".9"/><rect x="159" y="${base - 15}" width="4" height="5" fill="${luce}" opacity=".9"/><rect x="179" y="${base - 9}" width="3" height="4" fill="${luce}" opacity=".7"/>`;
}

// figure: silhouette S, dettaglio luminoso A, luce chiara L
const LP_FIG = {
    lupo: (S, A, L) => `<path d="M46 222c10-18 34-26 58-26s46 8 56 26z" fill="${S}"/>
        <g transform="translate(0 -10)"><path d="M150 214c10-2 18-14 12-26-4 8-10 12-16 10 0-16-4-32-14-42-4-10-8-22-10-36-1-8-4-16-10-22l2-14-8 10c-6-2-12-6-20-14l-6-4c2 6 6 12 12 16l-4 2c6 4 12 10 16 20 2 12 0 28-4 44-2 14-2 30 2 44l-2 14h12c-2-10 0-18 4-24 4 10 8 18 10 24z" fill="${S}"/>
        <circle cx="99" cy="90" r="1.8" fill="${A}"/>
        <path d="M72 66c-5-5-5-12-2-17M64 70c-9-7-9-18-4-26" stroke="${L}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".45"/></g>`,
    abitante: (S, A) => `<circle cx="136" cy="170" r="20" fill="${A}" opacity=".16"/><circle cx="136" cy="170" r="10" fill="${A}" opacity=".3"/>
        <path d="M74 108q26-9 52 0q-26 6-52 0z" fill="${S}"/><path d="M88 106q1-15 12-17q11 2 12 17z" fill="${S}"/><circle cx="100" cy="116" r="8" fill="${S}"/>
        <path d="M91 124q-9 4-12 22l-9 60h60l-9-60q-3-18-12-22z" fill="${S}"/>
        <path d="M118 138q12 8 18 18l-4 3q-6-9-16-13z" fill="${S}"/><path d="M76 132l-10 74" stroke="${S}" stroke-width="3" stroke-linecap="round"/>
        <path d="M136 156v6" stroke="${S}" stroke-width="1.4"/><rect x="129" y="160" width="14" height="3" rx="1" fill="${S}"/><rect x="131" y="163" width="10" height="13" rx="2" fill="${A}"/><path d="M136 163v13M131 169h10" stroke="${S}" stroke-width="1"/><rect x="130" y="176" width="12" height="2.5" rx="1" fill="${S}"/>`,
    veggente: (S, A, L) => `<circle cx="100" cy="158" r="28" fill="${A}" opacity=".14"/><circle cx="100" cy="158" r="16" fill="${A}" opacity=".26"/>
        <path d="M100 76c13 8 19 22 19 36 7 14 11 48 17 94H64c6-46 10-80 17-94 0-14 6-28 19-36z" fill="${S}"/>
        <circle cx="97.5" cy="112" r="1.2" fill="${A}" opacity=".9"/><circle cx="103" cy="112" r="1.2" fill="${A}" opacity=".9"/>
        <circle cx="100" cy="157" r="10" fill="${A}"/><path d="M95 152a6 6 0 0 1 6-3" stroke="${L}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>
        <path d="M86 160q4 12 14 12t14-12l-4-2q-4 9-10 9t-10-9z" fill="${S}"/>
        ${[[66, 118, 3], [136, 100, 4], [130, 138, 2.6], [74, 84, 2.4]].map(([x, y, r]) => `<path d="M${x} ${y - r}l${r * .28} ${r * .72} ${r * .72} ${r * .28} -${r * .72} ${r * .28} -${r * .28} ${r * .72} -${r * .28} -${r * .72} -${r * .72} -${r * .28} ${r * .72} -${r * .28}z" fill="${A}" opacity=".8"/>`).join('')}`,
    guardiano: (S, A) => `<path d="M134 64v142" stroke="${S}" stroke-width="3"/><path d="M134 50l5 15h-10z" fill="${A}"/>
        <path d="M88 112q0-18 12-20 12 2 12 20z" fill="${S}"/><path d="M99 92q1-10 10-13-3 8-6 13z" fill="${S}"/>
        <path d="M86 118h28l10 22 4 66H72l4-66z" fill="${S}"/><path d="M114 128l20-8v6l-18 8z" fill="${S}"/>
        <path d="M76 136h42v28q0 26-21 38-21-12-21-38z" fill="${S}" stroke="${A}" stroke-width="1.3" stroke-opacity=".8"/>
        <path d="M89 172v-18h3v3h3v-3h4v3h3v-3h3v18z" fill="${A}" opacity=".85"/>`,
    guaritrice: (S, A, L) => `<circle cx="128" cy="99" r="22" fill="${A}" opacity=".16"/>
        <path d="M91 104q1-11 9-11t9 11q3 16 7 28H84q4-12 7-28z" fill="${S}"/><circle cx="100" cy="106" r="8" fill="${S}"/>
        <path d="M90 118q-6 8-8 22l-12 66h60l-12-66q-2-14-8-22z" fill="${S}"/>
        <path d="M110 124q12-4 16-16l4 2q-4 16-18 22z" fill="${S}"/>
        <rect x="125" y="84" width="6" height="8" fill="${S}"/><circle cx="128" cy="100" r="8.5" fill="${A}"/>
        <circle cx="125" cy="99" r="1.3" fill="${L}" opacity=".8"/><circle cx="130" cy="96" r=".9" fill="${L}" opacity=".7"/>
        <path d="M70 150q0 12 12 12t12-12z" fill="${S}"/><path d="M76 150q-2-8 2-12M82 150q0-9 5-13M88 150q2-7 0-11" stroke="${A}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>`,
    cacciatore: (S, A, L) => `<path d="M84 100q12-12 24 0z" fill="${S}"/><path d="M82 101l30-2v3l-30 2z" fill="${S}"/><path d="M106 96q12-12 20-14-8 10-18 16z" fill="${A}"/>
        <circle cx="96" cy="107" r="7.5" fill="${S}"/>
        <path d="M88 114h18l6 38-8 54h-8v-44l-6 44H80l4-54z" fill="${S}"/>
        <path d="M80 118l-6 30 4 1 6-30z" fill="${S}"/>
        <path d="M104 118l32 18-2 5-32-15z" fill="${S}"/><path d="M100 121l12 19-4 2-12-18z" fill="${S}"/>
        <path d="M134 90q24 50 0 100" stroke="${S}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="M134 90l-22 50 22 50" stroke="${L}" stroke-width=".8" fill="none" opacity=".5"/>
        <path d="M112 140l50-3" stroke="${S}" stroke-width="1.8"/><path d="M164 137l-9-4 1 8z" fill="${A}"/><path d="M114 136l-6-3M114 143l-6 3" stroke="${A}" stroke-width="1.4"/>`,
    cupido: (S, A) => `<ellipse cx="100" cy="206" rx="20" ry="3" fill="${S}" opacity=".6"/>
        <path d="M96 128c-22-20-38-16-44-4 14-2 18 8 12 16 12-6 22-2 32-4z" fill="${S}" opacity=".9"/><path d="M104 128c22-20 38-16 44-4-14-2-18 8-12 16-12-6-22-2-32-4z" fill="${S}" opacity=".9"/>
        <path d="M70 126c8-2 16 0 22 4M130 126c-8-2-16 0-22 4" stroke="${A}" stroke-width=".9" fill="none" opacity=".5"/>
        <circle cx="100" cy="114" r="9" fill="${S}"/><circle cx="93" cy="108" r="3.4" fill="${S}"/><circle cx="100" cy="105" r="3.6" fill="${S}"/><circle cx="107" cy="108" r="3.4" fill="${S}"/>
        <path d="M92 124q8-4 16 0l4 32H88z" fill="${S}"/><path d="M92 156l-2 18h6l2-18zM102 156l2 18h6l-2-18z" fill="${S}"/>
        <path d="M116 116q14 20 0 40" stroke="${S}" stroke-width="2.4" fill="none"/><path d="M90 136h48" stroke="${S}" stroke-width="1.4"/>
        <path d="M146 136c-2-5-9-4-8 1 0 3 4 6 8 9 4-3 8-6 8-9 1-5-6-6-8-1z" fill="${A}"/>
        <path d="M70 90c-1.5-4-7-3-6 1 0 2 3 4.5 6 7 3-2.5 6-5 6-7 1-4-4.5-5-6-1z" fill="${A}" opacity=".7"/>`,
    solitario: (S) => `<path d="M108 184l92-6v82H92c8-26 12-52 16-76z" fill="${S}"/>
        <path d="M58 150l10-4c6-6 12-10 18-12l4-11 4 11c8 0 16 4 24 6 14 0 28 0 38 4 8 2 14 6 20 14 6 8 8 16 2 24-4-10-8-16-14-18v12h-6l-2-14c-8 2-18 2-26 0v14h-6l-2-16c-8-6-16-8-26-8-10 0-18-2-24-4z" fill="${S}"/>`,
    sindaco: (S, A) => `<g fill="${S}" opacity=".85"><path d="M18 206v-56h64v56z"/><path d="M14 152l36-28 36 28z"/><path d="M42 124v-24h16v24z"/><path d="M40 102l10-18 10 18z"/></g>
        <circle cx="50" cy="112" r="4" fill="${A}" opacity=".8"/><rect x="28" y="164" width="7" height="10" fill="${A}" opacity=".7"/><rect x="64" y="164" width="7" height="10" fill="${A}" opacity=".5"/>
        <rect x="110" y="80" width="20" height="22" fill="${S}"/><rect x="104" y="101" width="32" height="3" fill="${S}"/>
        <circle cx="120" cy="112" r="8" fill="${S}"/><path d="M108 122h24l6 28-2 56h-32l-2-56z" fill="${S}"/>
        <path d="M110 124l24 36-4 4-24-36z" fill="#a8452f"/><circle cx="122" cy="146" r="5" fill="${A}"/>`,
    // la Strega (ruolo interno 'folletto'): cappello a punta, mantello, scopa e calderone che brilla
    folletto: (S, A, L) => `<ellipse cx="58" cy="190" rx="26" ry="8" fill="${A}" opacity=".18"/>
        <path d="M40 184h36c2 12-4 22-18 22s-20-10-18-22z" fill="${S}"/><path d="M38 182h40v4H38z" fill="${S}"/>
        <ellipse cx="58" cy="183" rx="17" ry="3" fill="${A}" opacity=".75"/>
        ${[[52, 172, 2.4], [62, 166, 1.8], [56, 158, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${A}" opacity=".55"/>`).join('')}
        <path d="M150 92l-22 116" stroke="${S}" stroke-width="3" stroke-linecap="round"/>
        <path d="M128 200l-10 8h22l-4-10z" fill="${S}"/><path d="M124 204l-6 4M132 204l2 4" stroke="${S}" stroke-width="1.4"/>
        <path d="M100 116c12 0 18 8 20 18l14 72H66l14-72c2-10 8-18 20-18z" fill="${S}"/>
        <path d="M118 140l22-8 3 6-22 10z" fill="${S}"/>
        <circle cx="100" cy="104" r="10" fill="${S}"/>
        <path d="M78 98c14-4 30-4 44 0l-2 4c-13-3-27-3-40 0z" fill="${S}"/>
        <path d="M88 98l10-36c2-6 8-12 16-10-6 2-8 6-8 12l2 34z" fill="${S}"/>
        <path d="M89 95h21" stroke="${A}" stroke-width="2" opacity=".7"/>`,
    medium: (S, A, L) => `<path d="M118 40c12-6 22 4 18 16-2 8-10 10-14 16-2-10-12-12-10-22 2-6 4-8 6-10z" fill="${A}" opacity=".35"/>
        <path d="M100 98c-10-16 12-26 4-40-6-10 4-18 12-20" stroke="${A}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".6"/>
        <path d="M100 100c10 6 14 16 14 26 6 8 10 24 12 50H74c2-26 6-42 12-50 0-10 4-20 14-26z" fill="${S}"/>
        <path d="M62 176h76v6H62zM68 182h4v24h-4zM128 182h4v24h-4z" fill="${S}"/>
        ${[72, 128].map(x => `<circle cx="${x}" cy="160" r="12" fill="${A}" opacity=".18"/><rect x="${x - 2.5}" y="162" width="5" height="14" fill="${L}" opacity=".85"/><path d="M${x} 152q3 5 0 9q-3-4 0-9z" fill="${A}"/>`).join('')}`
};

function lpArte(ruolo) {
    if (LP_IMG[ruolo]) return `<img class="lp-img" src="${LP_IMG[ruolo]}" alt="">`;
    const [c1, c2, luna, far, mid, near, acc] = LP_PAL[ruolo] || LP_PAL.abitante;
    const id = 'r' + ruolo, sol = ruolo === 'solitario';
    const lx = sol ? 92 : 148, ly = sol ? 104 : 54, lr = sol ? 46 : 18;
    const S = near, L = '#f3ecdc';
    return `<svg viewBox="0 0 200 260" class="lp-svg" aria-hidden="true"><defs>
        <linearGradient id="c${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
        <radialGradient id="h${id}"><stop offset="0" stop-color="${luna}" stop-opacity=".5"/><stop offset="1" stop-color="${luna}" stop-opacity="0"/></radialGradient>
        <linearGradient id="n${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L}" stop-opacity="0"/><stop offset="1" stop-color="${L}" stop-opacity=".16"/></linearGradient>
        ${lpGrana(id)}</defs>
        <rect width="200" height="260" fill="url(#c${id})"/>
        ${[[22, 26], [48, 60], [176, 22], [120, 34], [30, 110], [186, 96], [70, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? .7 : 1.1}" fill="${L}" opacity=".7"/>`).join('')}
        <circle cx="${lx}" cy="${ly}" r="${lr * 2.6}" fill="url(#h${id})"/><circle cx="${lx}" cy="${ly}" r="${lr}" fill="${luna}"/>
        <path d="M0 176c28-12 54-8 84-18s70 2 116-10v112H0z" fill="${far}"/>
        ${sol ? '' : lpPini(mid, 206, [[-4, 62, 24], [14, 48, 20], [150, 58, 24], [170, 70, 26], [188, 46, 20]])}
        ${sol ? lpPini(mid, 214, [[0, 40, 18], [16, 30, 14], [40, 36, 16]]) : lpCasette(mid, acc, 206)}
        <path d="M0 206c40-6 120-6 200 0v54H0z" fill="${near}"/>
        ${(LP_FIG[ruolo] || LP_FIG.abitante)(S, acc, L)}
        <rect y="190" width="200" height="70" fill="url(#n${id})"/>
        <rect width="200" height="260" filter="url(#gr${id})"/>
        <rect x="7" y="7" width="186" height="246" rx="6" fill="none" stroke="${L}" stroke-opacity=".45" stroke-width="1"/>
        <rect x="11" y="11" width="178" height="238" rx="4" fill="none" stroke="${L}" stroke-opacity=".18" stroke-width=".6"/>
        <path d="M100 4l3 3-3 3-3-3zM100 250l3 3-3 3-3-3z" fill="${L}" opacity=".6"/></svg>`;
}
function lpDorso() {
    const L = '#e9dfc7';
    return `<svg viewBox="0 0 200 260" class="lp-svg" aria-hidden="true"><defs><radialGradient id="dorsoh"><stop offset="0" stop-color="#2a3350"/><stop offset="1" stop-color="#0d121c"/></radialGradient>${lpGrana('dorso')}</defs>
        <rect width="200" height="260" fill="url(#dorsoh)"/>
        <g fill="none" stroke="${L}" opacity=".22">${[30, 44, 58, 72].map(r => `<circle cx="100" cy="122" r="${r}" stroke-width="${r === 72 ? 1 : .6}"/>`).join('')}</g>
        <g stroke="${L}" stroke-width=".6" opacity=".25">${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return `<path d="M${(100 + Math.cos(a) * 34).toFixed(1)} ${(122 + Math.sin(a) * 34).toFixed(1)}L${(100 + Math.cos(a) * 70).toFixed(1)} ${(122 + Math.sin(a) * 70).toFixed(1)}"/>`; }).join('')}</g>
        <path d="M112 100a24 24 0 1 0 6 36 19 19 0 0 1-6-36z" fill="${L}" opacity=".92"/>
        <text x="100" y="222" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-size="20" font-weight="600" fill="${L}" letter-spacing="7">LUPUS</text>
        <rect width="200" height="260" filter="url(#grdorso)"/>
        <rect x="7" y="7" width="186" height="246" rx="6" fill="none" stroke="${L}" stroke-opacity=".45"/><rect x="11" y="11" width="178" height="238" rx="4" fill="none" stroke="${L}" stroke-opacity=".18" stroke-width=".6"/></svg>`;
}

// scene delle fasi: fascia panoramica del villaggio, colori secondo il momento
const LP_SCENE = {
    notte: { cielo: ['#0e1420', '#283350'], astro: '#ece4cc', r: 13, x: 286, y: 36, far: '#1d2538', mid: '#141a28', near: '#0a0e16', luce: '#e3a857', stelle: true },
    alba: { cielo: ['#2b2236', '#c9805a'], astro: '#f6d38f', r: 20, x: 180, y: 112, far: '#4a3446', mid: '#33253a', near: '#1c1520', luce: '#f6c879', stelle: false },
    giorno: { cielo: ['#cfd8d4', '#efe6d2'], astro: '#fbf4e2', r: 16, x: 300, y: 32, far: '#b5b49a', mid: '#8f8d70', near: '#6f6a52', luce: '#efe6d2', stelle: false },
    voto: { cielo: ['#3a2523', '#b0644a'], astro: '#f0b07a', r: 16, x: 60, y: 46, far: '#5b3630', mid: '#3e2622', near: '#231513', luce: '#f2b36b', stelle: false },
    vittoria: { cielo: ['#1f2b3a', '#c99a63'], astro: '#f8e5b4', r: 22, x: 180, y: 58, far: '#46505a', mid: '#2e363f', near: '#181d23', luce: '#f6d38f', stelle: true },
    lupi: { cielo: ['#150b0e', '#5a1f24'], astro: '#e6907a', r: 24, x: 180, y: 54, far: '#2e1418', mid: '#1f0d10', near: '#0d0507', luce: '#e6907a', stelle: true }
};
function lpScena(tipo) {
    const s = LP_SCENE[tipo] || LP_SCENE.notte, id = 's' + tipo, L = '#f3ecdc';
    return `<svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" class="lp-scena-svg lp-sc-${tipo}" aria-hidden="true"><defs>
        <linearGradient id="c${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.cielo[0]}"/><stop offset="1" stop-color="${s.cielo[1]}"/></linearGradient>
        <radialGradient id="h${id}"><stop offset="0" stop-color="${s.astro}" stop-opacity=".55"/><stop offset="1" stop-color="${s.astro}" stop-opacity="0"/></radialGradient></defs>
        <rect width="360" height="150" fill="url(#c${id})"/>
        ${s.stelle ? [[20, 18], [64, 40], [110, 14], [150, 30], [214, 12], [250, 44], [330, 70], [344, 20], [90, 66], [198, 58]].map(([x, y], i) => `<circle class="lp-stella" cx="${x}" cy="${y}" r="${i % 3 ? .8 : 1.2}" fill="${L}"/>`).join('') : ''}
        <g class="lp-astro"><circle cx="${s.x}" cy="${s.y}" r="${s.r * 3.4}" fill="url(#h${id})"/><circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.astro}"/></g>
        <path d="M0 108c40-14 90-10 130-18s80 6 120-4 80 0 110-8v72H0z" fill="${s.far}"/>
        ${lpPini(s.mid, 132, [[-6, 50, 22], [12, 38, 18], [28, 56, 22], [296, 48, 22], [314, 60, 24], [334, 42, 20], [348, 54, 22]])}
        <g fill="${s.mid}"><path d="M96 132v-22l14-12 14 12v22z"/><path d="M122 132v-16l10-9 10 9v16z"/><path d="M150 132v-40l7-18 7 18v40z"/><path d="M168 132v-26l16-14 16 14v26z"/><path d="M198 132v-18l11-10 11 10v18z"/><path d="M226 132v-24l14-12 14 12v24z"/><path d="M180 92v-10h3v10z"/></g>
        <g fill="${s.luce}" class="lp-finestre"><rect x="106" y="116" width="4" height="5"/><rect x="155" y="104" width="4" height="6"/><rect x="179" y="114" width="5" height="6"/><rect x="236" y="116" width="4" height="5"/><rect x="207" y="120" width="3" height="4"/></g>
        <path d="M0 132c60-6 120-4 180-2s120 4 180-2v22H0z" fill="${s.near}"/>
        ${s.stelle ? `<rect class="lp-nebbia" x="-40" y="118" width="440" height="20" rx="10" fill="${L}" opacity=".07"/>` : ''}
    </svg>`;
}

// medaglioni dei giocatori: un emblema originale su un disco del colore scelto.
// Il simbolo salvato sul server è solo la chiave dell'emblema.
const LP_AVATAR = ['🏮', '🔑', '👑', '🪶', '🌰', '🦉', '🍄', '🔔', '🕯️', '🪓', '🌾', '🐟', '⭐', '🌸', '🐦', '🌙'];
const LP_EMBLEMI_NOMI = ['Lanterna', 'Chiave', 'Corona', 'Piuma', 'Ghianda', 'Gufo', 'Fungo', 'Campana', 'Candela', 'Ascia', 'Spiga', 'Pesce', 'Stella', 'Fiore', 'Passero', 'Luna'];
const LP_EMBLEMI = [
    '<rect x="9" y="8" width="6" height="10" rx="1"/><path d="M10 8l2-3 2 3M12 5V3M8.5 18h7M12 11v4"/>',
    '<circle cx="8" cy="9" r="3.2"/><path d="M10.4 11.2L18 19M15 16l2-2M17 18l2-2"/>',
    '<path d="M5 16L4 8l4.5 4L12 6l3.5 6L20 8l-1 8zM5 19h14"/>',
    '<path d="M19 4C11 5 6 11 5 20M9 15l5-2M8 11.5l5-2M11 8l4-1.5"/>',
    '<path d="M7 11q5-6 10 0zM8 11q0 7 4 8 4-1 4-8M12 5V3.5"/>',
    '<path d="M7 9l1.5-4L12 8l3.5-3L17 9v6q-5 6-10 0z"/><circle cx="10" cy="11" r="1.4"/><circle cx="14" cy="11" r="1.4"/><path d="M11.5 13.5h1"/>',
    '<path d="M4.5 12q7.5-10 15 0zM10 12v7h4v-7"/><circle cx="9" cy="9.5" r=".6"/><circle cx="14" cy="8.5" r=".6"/>',
    '<path d="M7 16q0-8 5-10 5 2 5 10l2 2H5zM11 19.5q1 1.5 2 0M12 6V4.5"/>',
    '<rect x="10" y="10" width="4" height="10"/><path d="M12 4q2.5 3 0 5-2.5-2 0-5z"/>',
    '<path d="M8 20L16 6M14.5 5q5.5 1 4.5 7l-4-2"/>',
    '<path d="M12 20V6M12 9q-3-1-3-4 3 1 3 4zM12 9q3-1 3-4-3 1-3 4zM12 13q-3-1-3-4 3 1 3 4zM12 13q3-1 3-4-3 1-3 4zM12 17q-3-1-3-4 3 1 3 4zM12 17q3-1 3-4-3 1-3 4z"/>',
    '<path d="M4 12q6-6 12 0-6 6-12 0zM16 12l4-3v6z"/><circle cx="8" cy="11.5" r=".6"/>',
    '<path d="M12 4l2.3 5 5.2.5-4 3.5 1.2 5.2L12 15.5 7.3 18.2l1.2-5.2-4-3.5 5.2-.5z"/>',
    '<circle cx="12" cy="12" r="2"/><path d="M12 10q-1-5 0-6 1 1 0 6M14 12q5-1 6 0-1 1-6 0M12 14q1 5 0 6-1-1 0-6M10 12q-5 1-6 0 1-1 6 0"/>',
    '<path d="M4 14q4-6 9-3l6-4-3 6q-4 5-10 3zM13 11l3 3"/><circle cx="8" cy="12" r=".6"/>',
    '<path d="M15 4a8 8 0 1 0 5 11 6.2 6.2 0 0 1-5-11z"/>'
];
const LP_COLORI = [['#b5543c', 'Terracotta'], ['#c98a3a', 'Ocra'], ['#a39540', 'Senape'], ['#5f8a4f', 'Salvia'], ['#3f8a86', 'Verde acqua'], ['#4a6fa5', 'Blu ardesia'], ['#6e5a9e', 'Viola'], ['#a2546f', 'Rosa antico'], ['#6b7280', 'Grigio'], ['#7a5536', 'Castagna']];
function lpMedaglione(token, colore, iniziale) {
    const i = LP_AVATAR.indexOf(token), c = colore || '#6b7280';
    const dentro = i >= 0 ? `<g transform="translate(12 12)" fill="none" stroke="#f6efdf" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${LP_EMBLEMI[i]}</g>`
        : `<text x="24" y="30.5" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-size="19" font-weight="700" fill="#f6efdf">${esc((iniziale || '?').slice(0, 1).toUpperCase())}</text>`;
    return `<svg viewBox="0 0 48 48" class="lp-ritratto" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${c}"/><circle cx="24" cy="24" r="24" fill="url(#lpMedLuce)"/><circle cx="24" cy="24" r="20.5" fill="none" stroke="#f6efdf" stroke-opacity=".35" stroke-width=".8"/>${dentro}</svg>`;
}
// gradiente comune dei medaglioni (una sola volta nella pagina)
(function () {
    const metti = () => {
        const d = document.createElement('div');
        d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
        d.innerHTML = '<svg aria-hidden="true"><defs><radialGradient id="lpMedLuce" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs></svg>';
        document.body.appendChild(d);
    };
    if (document.body) metti(); else document.addEventListener('DOMContentLoaded', metti);
})();
