// ═════════════════════ LUPUS IN FABULA · illustrazioni originali ═════════════════════
// Grafica vettoriale disegnata per questo gioco: villaggio misterioso, boschi notturni, lune, lanterne.
// Per sostituirla con illustrazioni definitive basta mettere un URL in LP_IMG (es. LP_IMG.lupo = '/lupus/lupo.webp'):
// la carta userà l'immagine al posto del disegno vettoriale.
const LP_IMG = {};

// gli id dei gradienti sono fissi per disegno: lo stesso disegno ripetuto usa definizioni identiche
function lpCielo(u, c1, c2, luna) {
    return `<defs>
        <linearGradient id="cs${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
        <radialGradient id="cl${u}"><stop offset="0" stop-color="${luna}" stop-opacity=".9"/><stop offset=".35" stop-color="${luna}" stop-opacity=".25"/><stop offset="1" stop-color="${luna}" stop-opacity="0"/></radialGradient>
        <linearGradient id="cn${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#cbd5f5" stop-opacity=".35"/></linearGradient>
    </defs>
    <rect width="200" height="240" fill="url(#cs${u})"/>
    ${[[18, 22], [44, 54], [168, 30], [150, 70], [26, 96], [92, 18], [184, 110], [120, 44]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? .9 : 1.4}" fill="#fff" opacity=".8"/>`).join('')}`;
}
function lpLuna(u, x, y, r, col) {
    return `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="url(#cl${u})"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x - r * .3}" cy="${y - r * .2}" r="${r * .18}" fill="#000" opacity=".08"/><circle cx="${x + r * .35}" cy="${y + r * .3}" r="${r * .12}" fill="#000" opacity=".08"/>`;
}
function lpAlberi(col, y, k) {
    let h = ''; k = k || 1;
    for (let i = 0; i < 9; i++) { const x = i * 25 - 5, hh = (40 + (i * 37 % 30)) * k; h += `<path d="M${x} ${y} L${x + 12} ${y - hh} L${x + 24} ${y} Z" fill="${col}"/>`; }
    return h;
}
function lpCase(col, fin, y) {
    return `<g fill="${col}"><path d="M8 ${y}v-26l16-14 16 14v26z"/><path d="M150 ${y}v-30l20-16 20 16v30z"/><rect x="172" y="${y - 52}" width="6" height="12"/></g>
        <rect x="20" y="${y - 18}" width="7" height="8" fill="${fin}"/><rect x="164" y="${y - 22}" width="8" height="9" fill="${fin}"/>`;
}
function lpNebbia(u) { return `<rect y="170" width="200" height="70" fill="url(#cn${u})"/><path d="M0 200c30-8 60 6 100-2s70 4 100-2v44H0z" fill="#e2e8f0" opacity=".12"/>`; }
function lpCornice(col) {
    const ang = (x, y, sx, sy) => `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 22V6a6 6 0 0 1 6-6h16M5 14c3-1 6-4 6-9M12 5c-2 3 0 6 3 6" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
    return `<rect x="5" y="5" width="190" height="230" rx="10" fill="none" stroke="${col}" stroke-width="2.4"/><rect x="10" y="10" width="180" height="220" rx="7" fill="none" stroke="${col}" stroke-width=".8" opacity=".6"/>
        ${ang(9, 9, 1, 1)}${ang(191, 9, -1, 1)}${ang(9, 231, 1, -1)}${ang(191, 231, -1, -1)}
        <path d="M86 8h28l-14 7z" fill="${col}"/><path d="M86 232h28l-14-7z" fill="${col}"/>`;
}

// figure dei ruoli (in primo piano, sopra cielo e paesaggio)
const LP_FIG = {
    lupo: () => `<path d="M58 210c0-30 10-52 20-64l-6-30 18 16c6-3 14-3 20 0l18-16-6 30c10 12 20 34 20 64z" fill="#2b2645" stroke="#a5b4fc" stroke-width="1.4" stroke-opacity=".7"/>
        <path d="M78 146c-6 10-10 30-10 60M122 146c6 10 10 30 10 60" stroke="#c7d2fe" stroke-width="1" opacity=".35" fill="none"/>
        <path d="M96 122c-10-20-8-40-2-52l8 16 8-16c6 12 8 32-2 52z" fill="#3a3358"/>
        <path d="M78 116l-12-36 22 22zM122 116l12-36-22 22z" fill="#3a3358" stroke="#a5b4fc" stroke-width="1" stroke-opacity=".6"/>
        <path d="M80 140c8-6 32-6 40 0l-8 26c-4 6-20 6-24 0z" fill="#4a4270"/>
        <path d="M84 132l10 4M116 132l-10 4" stroke="#fbbf24" stroke-width="3.4" stroke-linecap="round"/>
        <circle cx="88" cy="134" r="1.6" fill="#fff7c2"/><circle cx="112" cy="134" r="1.6" fill="#fff7c2"/>
        <path d="M96 160h8l-4 5z" fill="#0b0a14"/>`,
    abitante: () => `<path d="M70 214c0-34 12-56 30-56s30 22 30 56z" fill="#7c4a2d"/>
        <path d="M82 214c0-26 8-42 18-42s18 16 18 42z" fill="#a16207"/>
        <circle cx="100" cy="140" r="17" fill="#f2c9a0"/><path d="M82 136c2-14 10-20 18-20s16 6 18 20c-6-6-12-8-18-8s-12 2-18 8z" fill="#5b3a1e"/>
        <path d="M94 146c3 3 9 3 12 0" stroke="#7c4a2d" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <circle cx="94" cy="139" r="1.4" fill="#3b2412"/><circle cx="106" cy="139" r="1.4" fill="#3b2412"/>
        <path d="M134 168v28" stroke="#3f2a18" stroke-width="2"/><rect x="128" y="196" width="12" height="16" rx="3" fill="#fbbf24"/><rect x="126" y="194" width="16" height="4" rx="1" fill="#3f2a18"/>
        <circle cx="134" cy="204" r="14" fill="#fde68a" opacity=".25"/>`,
    veggente: () => `<path d="M64 216c0-40 12-74 36-92 24 18 36 52 36 92z" fill="#4c1d95"/>
        <path d="M78 140c4-22 12-34 22-38 10 4 18 16 22 38-6-6-14-8-22-8s-16 2-22 8z" fill="#6d28d9"/>
        <ellipse cx="100" cy="142" rx="13" ry="15" fill="#e9d5ff" opacity=".25"/>
        <circle cx="94" cy="141" r="1.6" fill="#f5d0fe"/><circle cx="106" cy="141" r="1.6" fill="#f5d0fe"/>
        <circle cx="100" cy="190" r="20" fill="#a5f3fc" opacity=".3"/><circle cx="100" cy="190" r="13" fill="#67e8f9" opacity=".85"/>
        <path d="M94 186a7 7 0 0 1 8-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M86 206h28l-4 6H90z" fill="#f59e0b"/>
        <path d="M100 116l2 5 5 .5-4 3 1 5-4-3-4 3 1-5-4-3 5-.5z" fill="#fde68a"/>`,
    guardiano: () => `<path d="M66 214c0-36 14-58 34-58s34 22 34 58z" fill="#1e3a5f"/>
        <circle cx="100" cy="140" r="16" fill="#e8c39e"/><path d="M82 140c0-14 8-24 18-24s18 10 18 24h-6c0-6-5-10-12-10s-12 4-12 10z" fill="#94a3b8"/><path d="M98 112h4v8h-4z" fill="#cbd5e1"/>
        <circle cx="94" cy="142" r="1.4" fill="#1f2937"/><circle cx="106" cy="142" r="1.4" fill="#1f2937"/>
        <path d="M78 172h44v18c0 14-10 22-22 26-12-4-22-12-22-26z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/>
        <path d="M100 178v32M86 190h28" stroke="#1e3a5f" stroke-width="4"/>
        <path d="M144 96v120" stroke="#78350f" stroke-width="3"/><path d="M144 84l6 14h-12z" fill="#cbd5e1"/>`,
    guaritrice: () => `<path d="M64 216c2-36 16-60 36-60s34 24 36 60z" fill="#166534"/>
        <path d="M80 150c-4-20 6-36 20-36s24 16 20 36c-2-12-10-18-20-18s-18 6-20 18z" fill="#9a3412"/>
        <path d="M80 150c-2 18-6 30-10 36M120 150c2 18 6 30 10 36" stroke="#9a3412" stroke-width="5" stroke-linecap="round"/>
        <circle cx="100" cy="144" r="14" fill="#f1c7a3"/>
        <circle cx="95" cy="143" r="1.4" fill="#3b2412"/><circle cx="105" cy="143" r="1.4" fill="#3b2412"/><path d="M96 149c2 2 6 2 8 0" stroke="#9a3412" stroke-width="1.4" fill="none"/>
        <path d="M78 196c0 10 10 16 22 16s22-6 22-16z" fill="#a16207"/><path d="M90 196c2-10 6-14 10-20M104 196c0-8 4-12 8-16M96 196c-2-6-4-10-10-12" stroke="#22c55e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M138 170h10v8l6 10v18h-22v-18l6-10z" fill="#86efac" opacity=".85"/><rect x="138" y="164" width="10" height="6" fill="#78350f"/>`,
    cacciatore: () => `<path d="M66 216c0-36 14-60 34-60s34 24 34 60z" fill="#3f6212"/>
        <path d="M78 214c2-18 8-28 22-28s20 10 22 28z" fill="#713f12"/>
        <circle cx="100" cy="142" r="15" fill="#e0b48c"/><path d="M80 134c4-14 12-18 20-18s16 4 20 18z" fill="#4d7c0f"/><path d="M76 134h48" stroke="#365314" stroke-width="4" stroke-linecap="round"/><path d="M116 124c8-8 14-12 22-14-4 6-10 10-18 16z" fill="#dc2626"/>
        <path d="M90 150c4 6 16 6 20 0" fill="#5b3a1e"/><circle cx="94" cy="142" r="1.4" fill="#1c1917"/><circle cx="106" cy="142" r="1.4" fill="#1c1917"/>
        <path d="M146 110c-14 20-14 64 0 84" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M146 110v84" stroke="#e7e5e4" stroke-width="1"/>
        <path d="M58 200l92-56" stroke="#a8a29e" stroke-width="2"/><path d="M150 144l-9 1 4 6z" fill="#e7e5e4"/>`,
    cupido: () => `<path d="M70 150c-26-14-34-34-30-50 14 8 26 22 30 40zM130 150c26-14 34-34 30-50-14 8-26 22-30 40z" fill="#fbcfe8" opacity=".9"/>
        <path d="M76 214c0-30 10-50 24-50s24 20 24 50z" fill="#f9a8d4"/>
        <circle cx="100" cy="142" r="17" fill="#fcd9bd"/><path d="M84 138c0-14 8-22 16-22s16 8 16 22c-2-8-4-10-6-10 0 4-4 6-10 6s-10-2-10-6c-2 0-4 2-6 10z" fill="#fbbf24"/>
        <circle cx="94" cy="142" r="1.5" fill="#831843"/><circle cx="106" cy="142" r="1.5" fill="#831843"/><path d="M95 149c3 3 7 3 10 0" stroke="#be185d" stroke-width="1.5" fill="none"/>
        <path d="M58 184c10-20 28-30 42-30" stroke="#92400e" stroke-width="3" fill="none"/><path d="M60 182l84-14" stroke="#e5e7eb" stroke-width="1.6"/>
        <path d="M150 166c-3-6-11-4-10 2 0 4 5 7 10 11 5-4 10-7 10-11 1-6-7-8-10-2z" fill="#e11d48"/>`,
    solitario: () => `<path d="M30 214l40-60h70l40 60z" fill="#111019"/>
        <path d="M82 156c0-14 6-26 14-32l-4-18 12 10c6-2 12-2 18 2l10-12-2 20c8 8 10 18 8 30z" fill="#1c1a2b"/>
        <path d="M110 124c4-16 10-26 18-30-2 12-6 22-12 30z" fill="#1c1a2b"/>
        <path d="M86 156c-10 0-18 6-22 14h86c-4-8-12-14-22-14z" fill="#1c1a2b"/>
        <circle cx="116" cy="128" r="2.2" fill="#f87171"/>
        <path d="M64 170c-10 4-16 2-22-4" stroke="#1c1a2b" stroke-width="6" stroke-linecap="round" fill="none"/>`,
    sindaco: () => `<path d="M64 216c0-38 16-62 36-62s36 24 36 62z" fill="#1f2937"/>
        <path d="M76 160l48 50" stroke="#b91c1c" stroke-width="10"/><path d="M76 160l48 50" stroke="#16a34a" stroke-width="3" transform="translate(-3 3)"/>
        <circle cx="100" cy="184" r="8" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
        <circle cx="100" cy="138" r="16" fill="#efc7a4"/><path d="M86 152c4 8 24 8 28 0-6 3-22 3-28 0z" fill="#e5e7eb"/>
        <path d="M80 126h40v-4c0-10-40-10-40 0z" fill="#111827"/><rect x="86" y="96" width="28" height="28" rx="2" fill="#111827"/><rect x="86" y="116" width="28" height="4" fill="#b91c1c"/>
        <circle cx="94" cy="138" r="1.4" fill="#1f2937"/><circle cx="106" cy="138" r="1.4" fill="#1f2937"/>`,
    medium: () => `<path d="M66 216c0-38 14-64 34-64s34 26 34 64z" fill="#334155"/>
        <path d="M80 146c0-20 8-32 20-32s20 12 20 32c-4-8-10-12-20-12s-16 4-20 12z" fill="#0f172a"/>
        <circle cx="100" cy="146" r="13" fill="#e2c6a8"/><path d="M94 146h4M102 146h4" stroke="#334155" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="58" y="186" width="8" height="22" fill="#f8fafc"/><path d="M62 186c-3-5 0-9 0-12 3 3 4 7 0 12z" fill="#fbbf24"/><circle cx="62" cy="180" r="10" fill="#fde68a" opacity=".2"/>
        <rect x="134" y="190" width="8" height="18" fill="#f8fafc"/><path d="M138 190c-3-5 0-9 0-12 3 3 4 7 0 12z" fill="#fbbf24"/><circle cx="138" cy="184" r="10" fill="#fde68a" opacity=".2"/>
        <path d="M120 120c10-10 24-8 30 2s-2 22-10 20c6-6 4-14-4-16s-10 6-6 10c-6-2-14-8-10-16z" fill="#e0f2fe" opacity=".55"/>
        <path d="M66 104c-8-8-6-20 4-24s18 4 16 12c-4-6-12-6-14 0s4 10 8 10c-6 4-12 4-14 2z" fill="#e0f2fe" opacity=".4"/>`
};
const LP_SCENA = {
    lupo: ['#0b1026', '#3b1f4a', '#fef3c7'], abitante: ['#13213d', '#3c3a5a', '#fde68a'], veggente: ['#1e1145', '#4c1d95', '#e9d5ff'],
    guardiano: ['#0c1d36', '#24456e', '#e0f2fe'], guaritrice: ['#0c2a22', '#1f4d3a', '#dcfce7'], cacciatore: ['#152211', '#3f4d1c', '#fef9c3'],
    cupido: ['#3a1030', '#7a2650', '#fce7f3'], solitario: ['#160b14', '#4a1222', '#fecaca'], sindaco: ['#1a1a2e', '#44334f', '#fde68a'], medium: ['#0f172a', '#334155', '#e0f2fe']
};
function lpArte(ruolo) {
    if (LP_IMG[ruolo]) return `<img class="lp-img" src="${LP_IMG[ruolo]}" alt="">`;
    const u = 'r' + ruolo, [c1, c2, luna] = LP_SCENA[ruolo] || LP_SCENA.abitante;
    const lx = ruolo === 'solitario' ? 100 : 150, ly = ruolo === 'solitario' ? 70 : 52, lr = ruolo === 'solitario' ? 30 : 20;
    return `<svg viewBox="0 0 200 240" role="img" aria-hidden="true" class="lp-svg">${lpCielo(u, c1, c2, luna)}${lpLuna(u, lx, ly, lr, luna)}
        ${lpAlberi('rgba(5,8,20,.55)', 186)}${ruolo === 'solitario' ? '' : lpCase('rgba(10,12,28,.8)', '#fbbf24', 214)}
        ${(LP_FIG[ruolo] || LP_FIG.abitante)()}${lpNebbia(u)}${lpCornice('#d4af6a')}</svg>`;
}
// dorso della carta coperta
function lpDorso() {
    const u = 'dorso';
    return `<svg viewBox="0 0 200 240" class="lp-svg" aria-hidden="true">${lpCielo(u, '#0b1026', '#1e1b4b', '#fef3c7')}
        <g fill="none" stroke="#d4af6a" stroke-width="1.2" opacity=".55">${Array.from({ length: 6 }, (_, i) => `<circle cx="100" cy="120" r="${16 + i * 13}"/>`).join('')}</g>
        ${lpLuna(u, 100, 120, 22, '#fef3c7')}<path d="M100 74l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="#d4af6a"/>
        <text x="100" y="196" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#d4af6a" letter-spacing="3">LUPUS</text>
        <text x="100" y="212" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="#d4af6a" letter-spacing="4">IN FABULA</text>${lpCornice('#d4af6a')}</svg>`;
}
// scene di fase: notte, alba, giorno, voto, vittoria
function lpScena(tipo) {
    const u = 's' + tipo;
    const S = {
        notte: ['#060a1f', '#1e1b4b', '#fef3c7', 150, 40],
        alba: ['#3b1d4a', '#f59e0b', '#fde68a', 100, 120],
        giorno: ['#7dd3fc', '#e0f2fe', '#fff7d6', 160, 36],
        voto: ['#2a1606', '#7c2d12', '#fdba74', 40, 40],
        vittoria: ['#1e1b4b', '#9333ea', '#fde68a', 100, 50],
        lupi: ['#1a0610', '#7f1d1d', '#fecaca', 100, 50]
    }[tipo] || ['#060a1f', '#1e1b4b', '#fef3c7', 150, 40];
    const giorno = tipo === 'giorno';
    return `<svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice" class="lp-scena-svg lp-sc-${tipo}" aria-hidden="true">
        <defs><linearGradient id="ss${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S[0]}"/><stop offset="1" stop-color="${S[1]}"/></linearGradient>
        <radialGradient id="sl${u}"><stop offset="0" stop-color="${S[2]}" stop-opacity=".9"/><stop offset=".4" stop-color="${S[2]}" stop-opacity=".2"/><stop offset="1" stop-color="${S[2]}" stop-opacity="0"/></radialGradient></defs>
        <rect width="200" height="110" fill="url(#ss${u})"/>
        ${giorno ? '' : [[14, 12], [40, 26], [70, 10], [120, 22], [176, 14], [188, 44], [60, 40]].map(([x, y]) => `<circle class="lp-stella" cx="${x}" cy="${y}" r=".9" fill="#fff"/>`).join('')}
        <g class="lp-astro"><circle cx="${S[3]}" cy="${S[4]}" r="34" fill="url(#sl${u})"/><circle cx="${S[3]}" cy="${S[4]}" r="${tipo === 'alba' ? 16 : 11}" fill="${S[2]}"/></g>
        <path d="M0 84c20-10 40-14 60-8s40-12 70-10 50 8 70 2v42H0z" fill="${giorno ? '#4d7c0f' : '#0b1222'}" opacity=".85"/>
        ${lpAlberi(giorno ? '#166534' : '#050914', 100, .45)}
        <g fill="${giorno ? '#7c2d12' : '#0a0f1d'}"><path d="M70 100V86l10-8 10 8v14z"/><path d="M96 100V82l14-10 14 10v18z"/><path d="M130 100V88l8-6 8 6v12z"/><rect x="113" y="66" width="4" height="10"/></g>
        <g fill="#fbbf24" class="lp-finestre"><rect x="77" y="90" width="4" height="4"/><rect x="104" y="86" width="5" height="5"/><rect x="136" y="92" width="4" height="4"/></g>
        ${giorno ? '' : `<rect class="lp-nebbia" x="-40" y="88" width="280" height="22" fill="#cbd5f5" opacity=".12" rx="11"/>`}
    </svg>`;
}

// ritratti originali degli abitanti (l'avatar): il simbolo scelto è solo la chiave del ritratto
const LP_AVATAR = ['🧔', '👵', '🧑', '👩', '👴', '👧', '🧓', '👦', '🧕', '🤠', '👲', '👸', '🤴', '🧙', '🥷', '🧝'];
const LP_PELLE = ['#f2c9a0', '#e0ac7e', '#c68a5c', '#8d5a3b', '#f5d3b5', '#b07650'];
const LP_COLORI = [['#dc2626', 'Rosso'], ['#ea580c', 'Arancio'], ['#ca8a04', 'Oro'], ['#16a34a', 'Verde'], ['#0d9488', 'Verde acqua'], ['#2563eb', 'Blu'], ['#7c3aed', 'Viola'], ['#db2777', 'Rosa'], ['#64748b', 'Grigio'], ['#92400e', 'Marrone']];
function lpRitratto(token, colore) {
    const i = Math.max(0, LP_AVATAR.indexOf(token));
    const pelle = LP_PELLE[i % LP_PELLE.length], c = colore || '#64748b';
    const capelli = ['#3b2412', '#e5e7eb', '#7c2d12', '#facc15', '#9ca3af', '#111827', '#d6d3d1', '#78350f'][i % 8];
    const testa = [
        `<path d="M14 22c0-8 4-13 10-13s10 5 10 13c-3-4-6-5-10-5s-7 1-10 5z" fill="${capelli}"/><path d="M17 30c2 6 12 6 14 0v4c-2 5-12 5-14 0z" fill="${capelli}"/>`,
        `<path d="M13 24c0-10 5-15 11-15s11 5 11 15c-2-5-6-8-11-8s-9 3-11 8z" fill="${capelli}"/><circle cx="24" cy="9" r="4" fill="${capelli}"/>`,
        `<path d="M14 22c1-8 5-12 10-12s9 4 10 12c-3-3-6-4-10-4s-7 1-10 4z" fill="${capelli}"/>`,
        `<path d="M13 34c-1-16 3-25 11-25s12 9 11 25c-2-8-3-14-3-16-3 2-13 2-16 0 0 2-1 8-3 16z" fill="${capelli}"/>`,
        `<path d="M14 18c3-3 7-4 10-4s7 1 10 4c0-1-1-6-10-6s-10 5-10 6z" fill="${capelli}"/><path d="M18 30c2 4 10 4 12 0" stroke="${capelli}" stroke-width="2.4" fill="none"/>`,
        `<path d="M13 28c0-12 5-18 11-18s11 6 11 18l-3-8c-2 2-14 2-16 0z" fill="${capelli}"/><circle cx="12" cy="26" r="3" fill="${capelli}"/><circle cx="36" cy="26" r="3" fill="${capelli}"/>`,
        `<path d="M14 22c0-8 4-12 10-12s10 4 10 12c-1-2-4-6-10-6s-9 4-10 6z" fill="${capelli}"/><circle cx="20" cy="24" r="3.2" fill="none" stroke="#475569" stroke-width="1.2"/><circle cx="28" cy="24" r="3.2" fill="none" stroke="#475569" stroke-width="1.2"/>`,
        `<path d="M14 21c1-7 5-11 10-11s9 4 10 11c-2-2-4-3-6-3l-4 3-4-3c-2 0-4 1-6 3z" fill="${capelli}"/>`,
        `<path d="M11 36c0-18 5-28 13-28s13 10 13 28h-5c0-10-3-16-8-16s-8 6-8 16z" fill="#0f766e"/>`,
        `<path d="M8 17h32c0-2-4-3-6-3l-2-6c-2-2-14-2-16 0l-2 6c-2 0-6 1-6 3z" fill="#92400e"/>`,
        `<path d="M10 17l14-9 14 9z" fill="#b45309"/>`,
        `<path d="M15 14l3 4 3-5 3 5 3-5 3 5 3-4v5H15z" fill="#facc15"/><path d="M14 24c0-4 1-6 2-7h16c1 1 2 3 2 7" fill="${capelli}"/>`,
        `<path d="M15 15l3 4 3-5 3 5 3-5 3 5 3-4v4H15z" fill="#facc15"/>`,
        `<path d="M10 19l14-16 14 16z" fill="#4338ca"/><circle cx="24" cy="12" r="1.4" fill="#fde68a"/>`,
        `<path d="M12 22c0-9 5-14 12-14s12 5 12 14h-4c-1-3-4-4-8-4s-7 1-8 4z" fill="#1f2937"/><rect x="14" y="21" width="20" height="4" fill="#1f2937"/>`,
        `<path d="M14 22c0-8 4-12 10-12s10 4 10 12" fill="${capelli}"/><path d="M13 22l-5-6 6 2zM35 22l5-6-6 2z" fill="${pelle}"/>`
    ][i];
    return `<svg viewBox="0 0 48 48" class="lp-ritratto" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${c}"/>
        <path d="M8 46c2-9 8-13 16-13s14 4 16 13" fill="#1f2937" opacity=".55"/><circle cx="24" cy="24" r="10" fill="${pelle}"/>
        <circle cx="20.5" cy="24" r="1.2" fill="#1f2937"/><circle cx="27.5" cy="24" r="1.2" fill="#1f2937"/><path d="M21 28.5c2 1.4 4 1.4 6 0" stroke="#7c2d12" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        ${testa}</svg>`;
}
