// ═════════════════════ Mondi Immaginari: illustrazioni delle carte ═════════════════════
// Scene originali in formato verticale (100×150), costruite a strati: cielo, luci, sfondo lontano,
// un grande elemento surreale, il protagonista con ombra e alone, il primo piano e l'atmosfera.
// I personaggi vengono dalla libreria di Memory Match (giochi-memory-arte.js va caricato prima).
(function () {
    const M = window.MEMORY_ARTE, C = window.MONDI_CARTE;
    const O = M.O, SW = M.SW;
    // numeri pseudo-casuali stabili per ogni carta
    const rng = seed => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
    const rad = (id, stops, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
    const punti = (R, n, x0, x1, y0, y1, fn) => Array.from({ length: n }, () => fn(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), R())).join('');
    const nuvola = (x, y, s, c = '#fff', o = .95) => `<g opacity="${o}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="16" ry="5" fill="${c}" opacity=".5"/><circle cx="-8" cy="0" r="6" fill="${c}"/><circle cx="0" cy="-4" r="8" fill="${c}"/><circle cx="9" cy="0" r="6" fill="${c}"/><rect x="-14" y="0" width="29" height="6" rx="3" fill="${c}"/></g>`;
    const monti = (y, h, col, R, n = 5) => { let d = `M0,150 L0,${y}`; for (let i = 0; i <= n; i++) { const x = i * 100 / n; d += ` L${x - 100 / n / 2},${y - h * (.4 + R() * .6)} L${x},${y - h * R() * .3}`; } return `<path d="${d} L100,${y} L100,150 Z" fill="${col}"/>`; };
    const colline = (y, col, amp = 8, fase = 0) => `<path d="M0,${y} q25,${-amp} 50,0 t50,0 V150 H0 Z" fill="${col}" transform="translate(${fase} 0)"/>`;
    const albero = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-1.5" y="-4" width="3" height="10" fill="#5b3a29"/><path d="M0,-30 l-11,20 h6 l-8,12 h26 l-8,-12 h6 Z" fill="${c1}"/><path d="M0,-30 l11,20 h-6 l8,12 h-13 Z" fill="${c2}" opacity=".6"/></g>`;
    const fiore = (x, y, c) => `<path d="M${x},${y} q-1,-5 0,-9" stroke="#3f7d20" stroke-width="1.2" fill="none"/><g transform="translate(${x} ${y - 10})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-2.4" rx="1.6" ry="2.4" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="1.3" fill="#fde047"/></g>`;
    const erba = (R, y, col, n = 26) => `<g stroke="${col}" stroke-width="1.3" stroke-linecap="round" fill="none">${punti(R, n, 0, 100, y, y + 6, (x, yy, k) => `<path d="M${x.toFixed(1)},${yy.toFixed(1) * 1 + 4} q${(k - .5) * 4},-${4 + k * 5} ${(k - .5) * 6},-${7 + k * 6}"/>`)}</g>`;

    // ─── scene: ognuna restituisce i suoi strati e la quota del terreno ───
    const SCENE = {
        notte: (u, R) => ({
            defs: lin(u + 's', [[0, '#050a2e'], [.6, '#24185e'], [1, '#5b2a86']]) + rad(u + 'l', [[0, '#fff7c2', .9], [1, '#fff7c2', 0]]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/>${punti(R, 50, 0, 100, 0, 100, (x, y, k) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.3 + k * .9).toFixed(2)}" fill="#fff" opacity="${(.4 + k * .6).toFixed(2)}"/>`)}
                <path d="M-10,40 q40,-30 70,-6 t60,-14" stroke="#7dd3fc" stroke-width="10" fill="none" opacity=".12"/><path d="M-10,52 q40,-26 72,-4 t56,-16" stroke="#a78bfa" stroke-width="8" fill="none" opacity=".14"/>
                <circle cx="78" cy="24" r="20" fill="url(#${u}l)"/><circle cx="78" cy="24" r="9" fill="#fff6c8"/><circle cx="75" cy="21" r="2" fill="#f1e3a0"/><circle cx="81" cy="27" r="1.4" fill="#f1e3a0"/>`,
            lontano: monti(112, 26, '#1e1650', R, 4) + monti(120, 16, '#2a1d63', R, 6),
            terra: 128,
            medio: colline(126, '#160f3d', 6),
            primo: `${albero(8, 142, .9, '#0d0a2a', '#1a1450')}${albero(94, 146, 1.1, '#0d0a2a', '#1a1450')}`,
            aria: punti(R, 10, 5, 95, 70, 140, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.1" fill="#fde68a" opacity=".9"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#fde68a" opacity=".18"/>`),
            luce: '#fff7c2'
        }),
        mare: (u, R) => ({
            defs: lin(u + 's', [[0, '#38bdf8'], [.55, '#bae6fd'], [1, '#fef3c7']]) + lin(u + 'm', [[0, '#0ea5e9'], [1, '#0369a1']]) + rad(u + 'l', [[0, '#fff', .9], [1, '#fde68a', 0]]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><circle cx="74" cy="30" r="22" fill="url(#${u}l)"/><circle cx="74" cy="30" r="9" fill="#fde047"/>${nuvola(22, 26, .9)}${nuvola(58, 52, .6, '#fff', .8)}
                <path d="M30,44 q2,-2 4,0 q2,-2 4,0 M44,36 q1.5,-1.5 3,0 q1.5,-1.5 3,0" stroke="#334155" stroke-width=".9" fill="none"/>`,
            lontano: `<path d="M0,94 q14,-10 30,-2 q10,-6 18,2 Z" fill="#7dd3fc" opacity=".8"/><rect y="94" width="100" height="40" fill="url(#${u}m)"/><path d="M74,94 l-6,40 h12 Z" fill="#fff" opacity=".25"/>
                ${punti(R, 8, 0, 100, 98, 128, (x, y) => `<path d="M${x.toFixed(1)},${y.toFixed(1)} q3,-2 6,0" stroke="#e0f2fe" stroke-width="1" fill="none" opacity=".7"/>`)}`,
            terra: 134,
            medio: `<path d="M0,126 q30,-8 60,-2 q20,4 40,-2 V150 H0 Z" fill="#fde68a"/><path d="M0,128 q30,-8 60,-2 q20,4 40,-2" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`,
            primo: `<g transform="translate(88 140)"><path d="M0,0 q-2,-14 4,-26" stroke="#7c4a1e" stroke-width="2.6" fill="none"/><path d="M4,-26 q-12,-2 -16,6 M4,-26 q10,-6 16,2 M4,-26 q-4,-10 -12,-10 M4,-26 q8,-10 14,-6" stroke="#16a34a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g><circle cx="12" cy="144" r="3" fill="#f9a8d4"/><path d="M20,146 l3,-2 l3,2" stroke="#fb923c" stroke-width="1.4" fill="none"/>`,
            aria: '', luce: '#fff7c2'
        }),
        deserto: (u, R) => ({
            defs: lin(u + 's', [[0, '#f97316'], [.5, '#fdba74'], [1, '#fef3c7']]) + rad(u + 'l', [[0, '#fff7ed', 1], [.4, '#fde68a', .6], [1, '#fdba74', 0]]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><circle cx="50" cy="46" r="34" fill="url(#${u}l)"/><circle cx="50" cy="46" r="15" fill="#fff7ed"/>${nuvola(18, 22, .6, '#fff7ed', .6)}`,
            lontano: `<path d="M0,104 q20,-18 40,-6 q18,-14 34,-2 q14,-8 26,2 V150 H0 Z" fill="#f59e0b" opacity=".7"/><path d="M62,98 l6,-12 l6,12 Z M70,98 l3,-6 l3,6 Z" fill="#b45309" opacity=".6"/>`,
            terra: 130,
            medio: `<path d="M0,118 q30,-18 60,-4 q22,-10 40,2 V150 H0 Z" fill="#f59e0b"/><path d="M0,132 q40,-14 100,-6 V150 H0 Z" fill="#d97706"/><path d="M10,124 q20,-6 40,0 M56,120 q16,-4 30,0" stroke="#fbbf24" stroke-width="1" fill="none" opacity=".8"/>`,
            primo: `<g transform="translate(86 142)"><rect x="-3" y="-22" width="6" height="22" rx="3" fill="#15803d"/><path d="M-3,-12 h-5 v-6 M3,-8 h5 v-7" stroke="#15803d" stroke-width="4" fill="none" stroke-linecap="round"/></g><ellipse cx="14" cy="144" rx="6" ry="2.5" fill="#92400e" opacity=".5"/><path d="M8,144 q6,-6 12,0" fill="#a8a29e"/>`,
            aria: punti(R, 12, 0, 100, 90, 140, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r=".7" fill="#fff7ed" opacity=".6"/>`), luce: '#fff7ed'
        }),
        bosco: (u, R) => ({
            defs: lin(u + 's', [[0, '#d9f99d'], [.5, '#86efac'], [1, '#14532d']]) + lin(u + 'r', [[0, '#fff', .55], [1, '#fff', 0]]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><path d="M30,0 L10,150 L22,150 L42,0 Z M58,0 L52,150 L60,150 L68,0 Z" fill="url(#${u}r)" opacity=".5"/>`,
            lontano: [10, 28, 46, 64, 82, 98].map((x, i) => albero(x, 112 - (i % 2) * 6, 1.1 + (i % 3) * .2, '#3f7d3a', '#6aa84f')).join(''),
            terra: 132,
            medio: `${[0, 22, 74, 96].map((x, i) => albero(x, 128 + i % 2 * 3, 1.6, '#1f4d22', '#2f6b30')).join('')}<path d="M0,128 q50,-8 100,0 V150 H0 Z" fill="#285e2a"/>`,
            primo: `${erba(R, 140, '#1a3d1c', 30)}${[[14, 146, '#f472b6'], [30, 148, '#fde047'], [70, 147, '#c084fc']].map(([x, y, c]) => fiore(x, y, c)).join('')}<g transform="translate(84 146)"><path d="M-6,0 q6,-12 12,0 Z" fill="#ef4444"/><circle cx="-2" cy="-5" r="1.2" fill="#fff"/><circle cx="2" cy="-7" r="1" fill="#fff"/><rect x="-1.4" y="0" width="2.8" height="4" fill="#f5f5f4"/></g>`,
            aria: punti(R, 12, 5, 95, 40, 135, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1" fill="#fef08a"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#fef08a" opacity=".2"/>`), luce: '#fef9c3'
        }),
        citta: (u, R) => ({
            defs: lin(u + 's', [[0, '#312e81'], [.5, '#a855f7'], [1, '#fda4af']]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/>${punti(R, 14, 0, 100, 0, 50, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r=".6" fill="#fff" opacity=".7"/>`)}<circle cx="22" cy="28" r="10" fill="#fef3c7" opacity=".9"/>`,
            lontano: [[0, 60, 14], [12, 74, 12], [26, 52, 16], [40, 82, 10], [52, 64, 18], [70, 90, 12], [84, 70, 16]].map(([x, h, w]) => `<rect x="${x}" y="${132 - h}" width="${w}" height="${h}" fill="#4c1d95" opacity=".55"/>`).join(''),
            terra: 136,
            medio: [[0, 46, 18], [18, 60, 14], [34, 38, 16], [52, 54, 14], [68, 44, 18], [86, 64, 14]].map(([x, h, w]) => `<rect x="${x}" y="${136 - h}" width="${w}" height="${h}" fill="#2e1065"/>${Array.from({ length: Math.floor(h / 9) }, (_, i) => [0, 1].map(j => R() > .35 ? `<rect x="${x + 3 + j * (w / 2 - 1)}" y="${140 - h + i * 9}" width="3" height="4" fill="#fde68a" opacity="${(.6 + R() * .4).toFixed(2)}"/>` : '').join('')).join('')}`).join('') + `<rect y="136" width="100" height="14" fill="#1e1b4b"/><path d="M0,143 h100" stroke="#fde68a" stroke-width="1" stroke-dasharray="5 5" opacity=".7"/>`,
            primo: `<g transform="translate(10 136)"><rect x="-1" y="-26" width="2" height="26" fill="#0f0a2e"/><path d="M-1,-26 q8,0 9,4" stroke="#0f0a2e" stroke-width="2" fill="none"/><circle cx="8" cy="-21" r="2.4" fill="#fde68a"/><path d="M8,-19 l-8,19 h16 Z" fill="#fde68a" opacity=".2"/></g>`,
            aria: '', luce: '#fde68a'
        }),
        montagne: (u, R) => ({
            defs: lin(u + 's', [[0, '#60a5fa'], [.6, '#dbeafe'], [1, '#f0f9ff']]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><circle cx="80" cy="20" r="7" fill="#fef9c3"/>${nuvola(26, 30, .7)}${nuvola(70, 46, .5, '#fff', .7)}<path d="M50,24 q1.5,-1.5 3,0 q1.5,-1.5 3,0" stroke="#334155" stroke-width=".9" fill="none"/>`,
            lontano: `<path d="M-10,120 L22,52 L40,84 L58,44 L82,90 L110,60 V150 H-10 Z" fill="#94a3b8"/><path d="M22,52 l6,12 l-4,-2 l-4,4 l-3,-3 Z M58,44 l7,14 l-4,-2 l-4,4 l-4,-4 l-3,2 Z" fill="#fff"/>`,
            terra: 134,
            medio: `<path d="M-10,150 L30,90 L70,150 Z" fill="#64748b"/><path d="M30,90 l8,14 l-5,-3 l-4,5 l-5,-4 l-4,2 Z" fill="#fff"/><path d="M40,150 L80,98 L120,150 Z" fill="#475569"/><path d="M0,132 q50,-10 100,0 V150 H0 Z" fill="#4d7c0f"/>`,
            primo: `${albero(8, 146, 1, '#166534', '#22c55e')}${albero(18, 148, .7, '#166534', '#22c55e')}${erba(R, 141, '#365314', 18)}`,
            aria: punti(R, 6, 0, 100, 20, 80, (x, y) => `<path d="M${x.toFixed(1)},${y.toFixed(1)} h10" stroke="#fff" stroke-width="1.4" opacity=".5" stroke-linecap="round"/>`), luce: '#fff'
        }),
        nuvole: (u, R) => ({
            defs: lin(u + 's', [[0, '#f9a8d4'], [.5, '#c4b5fd'], [1, '#bae6fd']]) + rad(u + 'l', [[0, '#fff', .9], [1, '#fff', 0]]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><circle cx="50" cy="40" r="40" fill="url(#${u}l)" opacity=".6"/>${nuvola(18, 26, 1)}${nuvola(84, 40, .8)}${nuvola(50, 70, .7, '#fff', .7)}`,
            lontano: `${nuvola(12, 104, 1.3, '#fdf2f8')}${nuvola(86, 110, 1.4, '#f5f3ff')}`,
            terra: 132,
            medio: `<path d="M-6,150 q-4,-22 16,-22 q4,-14 20,-10 q8,-12 24,-4 q14,-8 26,4 q16,-4 22,14 q8,6 4,18 Z" fill="#fff"/><path d="M8,134 q20,-8 40,-2 q20,-8 40,2" stroke="#e9d5ff" stroke-width="2" fill="none"/>`,
            primo: `${nuvola(90, 148, 1, '#fff')}`,
            aria: punti(R, 10, 0, 100, 0, 130, (x, y) => `<path d="M${x.toFixed(1)},${y.toFixed(1)} l1,2 l2,.4 l-1.6,1.2 l.4,2 l-1.8,-1 l-1.8,1 l.4,-2 l-1.6,-1.2 l2,-.4 Z" fill="#fff" opacity=".8"/>`), luce: '#fff'
        }),
        spazio: (u, R) => ({
            defs: rad(u + 's', [[0, '#6d28d9'], [.6, '#1e0b4b'], [1, '#020010']], .3, .3, .9) + rad(u + 'n', [[0, '#f472b6', .5], [1, '#f472b6', 0]]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><ellipse cx="66" cy="70" rx="50" ry="22" fill="url(#${u}n)" transform="rotate(-30 66 70)"/>${punti(R, 70, 0, 100, 0, 150, (x, y, k) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.2 + k * .8).toFixed(2)}" fill="#fff" opacity="${(.3 + k * .7).toFixed(2)}"/>`)}
                <circle cx="18" cy="24" r="9" fill="#f472b6"/><path d="M12,20 q6,4 12,0" stroke="#be185d" stroke-width="1.5" fill="none"/><circle cx="88" cy="18" r="4" fill="#fbbf24"/>`,
            lontano: `<circle cx="84" cy="128" r="22" fill="#38bdf8"/><path d="M66,120 q18,6 36,-4 M64,132 q20,6 40,-4" stroke="#0284c7" stroke-width="3" fill="none" opacity=".6"/><ellipse cx="84" cy="128" rx="34" ry="6" fill="none" stroke="#fde68a" stroke-width="1.6" transform="rotate(-12 84 128)"/>`,
            terra: 134,
            medio: `<path d="M-4,150 q2,-18 24,-18 q20,-6 36,2 q8,-4 14,4 V150 Z" fill="#9ca3af"/><circle cx="14" cy="140" r="3" fill="#6b7280"/><circle cx="36" cy="138" r="2" fill="#6b7280"/><circle cx="50" cy="143" r="2.6" fill="#6b7280"/>`,
            primo: '',
            aria: `<path d="M8,60 l22,10" stroke="#fff" stroke-width="1" opacity=".7" stroke-linecap="round"/>`, luce: '#e9d5ff'
        }),
        abisso: (u, R) => ({
            defs: lin(u + 's', [[0, '#0ea5e9'], [.35, '#075985'], [1, '#020617']]) + lin(u + 'r', [[0, '#e0f2fe', .45], [1, '#e0f2fe', 0]]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><path d="M20,0 L4,110 L14,110 L32,0 Z M54,0 L46,120 L54,120 L64,0 Z M82,0 L86,100 L94,100 L92,0 Z" fill="url(#${u}r)" opacity=".5"/>`,
            lontano: `${punti(R, 5, 10, 90, 40, 100, (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.4 + k * .4).toFixed(2)})" opacity=".45"><path d="M0,0 q8,-6 16,0 q-8,6 -16,0 Z M16,0 l5,-4 v8 Z" fill="#0c4a6e"/></g>`)}`,
            terra: 136,
            medio: `<path d="M0,134 q30,-10 60,-2 q24,6 40,-4 V150 H0 Z" fill="#1c1917"/><path d="M0,138 q30,-10 60,-2 q24,6 40,-4 V150 H0 Z" fill="#292524"/>`,
            primo: `<path d="M6,150 q-6,-18 4,-34 q-8,-14 2,-28 M14,150 q6,-14 -2,-26 M92,150 q6,-18 -2,-32 q6,-12 -2,-24 M84,150 q-4,-10 2,-20" fill="none" stroke="#10b981" stroke-width="3.5" stroke-linecap="round"/>
                <g transform="translate(70 144)">${[0, 1, 2, 3, 4].map(i => `<path d="M0,0 q${-8 + i * 4},-8 ${-10 + i * 5},-14" stroke="#fb7185" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')}</g><ellipse cx="34" cy="146" rx="6" ry="3" fill="#fde68a"/><path d="M28,146 q6,-6 12,0" fill="#fcd34d"/>`,
            aria: punti(R, 14, 5, 95, 10, 130, (x, y, k) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.8 + k * 1.6).toFixed(2)}" fill="none" stroke="#bae6fd" stroke-width=".7" opacity=".8"/>`), luce: '#a5f3fc'
        }),
        tramonto: (u, R) => ({
            defs: lin(u + 's', [[0, '#4c1d95'], [.45, '#db2777'], [.75, '#fb923c'], [1, '#fde68a']]) + rad(u + 'l', [[0, '#fef08a', 1], [1, '#fb923c', 0]]) + lin(u + 'm', [[0, '#9d174d'], [1, '#3b0764']]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><circle cx="50" cy="104" r="40" fill="url(#${u}l)"/><circle cx="50" cy="104" r="20" fill="#fef08a"/>${nuvola(20, 60, .9, '#f9a8d4', .7)}${nuvola(80, 46, .7, '#fbcfe8', .6)}
                <path d="M62,30 q2,-2 4,0 q2,-2 4,0 M72,24 q1.5,-1.5 3,0 q1.5,-1.5 3,0" stroke="#3b0764" stroke-width="1" fill="none"/>`,
            lontano: `<path d="M0,104 q10,-6 22,-2 q8,-8 18,2 Z" fill="#3b0764" opacity=".6"/><rect y="104" width="100" height="46" fill="url(#${u}m)"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${36 - i * 4},${110 + i * 6} h${28 + i * 8}" stroke="#fef08a" stroke-width="${2 - i * .3}" opacity="${.8 - i * .12}"/>`).join('')}`,
            terra: 136,
            medio: `<path d="M0,132 q20,-6 44,-2 V150 H0 Z M60,136 q20,-8 40,-4 V150 H60 Z" fill="#1e0638"/>`,
            primo: `<g transform="translate(12 132)" fill="#1e0638"><rect x="-1" y="-24" width="2.4" height="24"/><path d="M0,-24 q-12,-2 -14,6 q6,-6 14,-4 q-4,-8 -12,-8 q8,-2 12,4 q4,-8 12,-6 q-8,2 -12,8 q10,-4 14,4 q-6,-4 -14,-4 Z"/></g>`,
            aria: '', luce: '#fef08a'
        }),
        neve: (u, R) => ({
            defs: lin(u + 's', [[0, '#94a3b8'], [.6, '#e2e8f0'], [1, '#f8fafc']]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><circle cx="24" cy="26" r="8" fill="#f8fafc" opacity=".8"/>`,
            lontano: `<path d="M-10,118 L20,70 L44,104 L64,64 L96,110 L110,96 V150 H-10 Z" fill="#cbd5e1"/><path d="M20,70 l8,12 l-8,-3 l-8,3 Z M64,64 l9,14 l-9,-3 l-9,3 Z" fill="#fff"/>${[70, 80, 90].map((x, i) => albero(x, 116 + i * 2, .9, '#334155', '#475569')).join('')}`,
            terra: 134,
            medio: `<path d="M0,126 q30,-12 60,-2 q20,-6 40,0 V150 H0 Z" fill="#fff"/><path d="M0,132 q30,-8 60,0 q24,-6 40,2" stroke="#e2e8f0" stroke-width="2" fill="none"/><g transform="translate(88 128)"><path d="M-10,0 v-10 l10,-8 l10,8 v10 Z" fill="#b45309"/><path d="M-12,-9 l12,-11 l12,11" stroke="#fff" stroke-width="3" fill="none"/><rect x="-3" y="-6" width="5" height="6" fill="#fde68a"/></g>`,
            primo: `${albero(8, 148, 1.2, '#1e3a5f', '#2c4f7c')}<path d="M0,144 q8,-6 18,-2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
            aria: punti(R, 40, 0, 100, 0, 150, (x, y, k) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.4 + k).toFixed(2)}" fill="#fff" opacity="${(.5 + k * .5).toFixed(2)}"/>`), luce: '#f8fafc'
        }),
        giardino: (u, R) => ({
            defs: lin(u + 's', [[0, '#7dd3fc'], [.6, '#e0f2fe'], [1, '#fef9c3']]) + rad(u + 'l', [[0, '#fef9c3', .9], [1, '#fef9c3', 0]]),
            cielo: `<rect width="100" height="150" fill="url(#${u}s)"/><circle cx="82" cy="18" r="20" fill="url(#${u}l)"/><circle cx="82" cy="18" r="7" fill="#fde047"/>${nuvola(26, 30, .8)}<path d="M4,130 a46,46 0 0 1 92,0" fill="none" stroke="#f472b6" stroke-width="2" opacity=".35"/><path d="M8,130 a42,42 0 0 1 84,0" fill="none" stroke="#facc15" stroke-width="2" opacity=".35"/><path d="M12,130 a38,38 0 0 1 76,0" fill="none" stroke="#38bdf8" stroke-width="2" opacity=".35"/>`,
            lontano: `<path d="M0,112 q25,-12 50,-4 q30,-12 50,2 V150 H0 Z" fill="#86efac"/>${[12, 30, 78].map(x => `<circle cx="${x}" cy="${104 - x % 7}" r="8" fill="#4ade80"/><rect x="${x - 1}" y="${108 - x % 7}" width="2" height="8" fill="#7c4a1e"/>`).join('')}`,
            terra: 134,
            medio: `<path d="M0,126 q50,-10 100,0 V150 H0 Z" fill="#65a30d"/><path d="M40,150 q6,-14 10,-24 q4,10 10,24 Z" fill="#d6d3d1" opacity=".7"/>`,
            primo: `${erba(R, 140, '#3f6212', 24)}${[[8, 146, '#f472b6'], [20, 149, '#facc15'], [74, 148, '#a78bfa'], [86, 145, '#fb7185'], [94, 149, '#facc15'], [28, 144, '#f97316']].map(([x, y, c]) => fiore(x, y, c)).join('')}`,
            aria: punti(R, 3, 10, 90, 30, 110, (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(k * 40 - 20).toFixed(0)})"><ellipse cx="-2.5" cy="0" rx="2.6" ry="1.8" fill="${['#f472b6', '#facc15', '#a78bfa'][Math.floor(k * 3)]}"/><ellipse cx="2.5" cy="0" rx="2.6" ry="1.8" fill="${['#f472b6', '#facc15', '#a78bfa'][Math.floor(k * 3)]}"/><path d="M0,-2 v4" stroke="#1f2937" stroke-width=".8"/></g>`), luce: '#fef9c3'
        })
    };

    // ─── grandi elementi surreali: decidono anche dove sta il protagonista ───
    // ognuno restituisce { dietro, davanti, sx, sy, k } (posizione e scala del protagonista)
    const MOTIVI = {
        porta: (u, c, T) => ({
            dietro: `<defs>${rad(u + 'p', [[0, '#fff', 1], [.5, '#fde68a', .8], [1, '#fde68a', 0]])}</defs><path d="M20,${T} l-14,20 h44 l-10,-20 Z" fill="#fde68a" opacity=".35"/><rect x="14" y="${T - 58}" width="26" height="58" rx="13" fill="#7c2d12" stroke="${O}" stroke-width="2.4"/><rect x="18" y="${T - 53}" width="18" height="53" rx="9" fill="url(#${u}p)"/><circle cx="27" cy="${T - 30}" r="16" fill="#fde68a" opacity=".25"/>`,
            davanti: '', sx: 46, sy: T - 52, k: .52
        }),
        chiave: (u, c, T) => ({
            dietro: `<g transform="translate(50 ${T - 74}) rotate(-20)"><circle cx="0" cy="0" r="14" fill="none" stroke="${O}" stroke-width="9"/><circle cx="0" cy="0" r="14" fill="none" stroke="#facc15" stroke-width="5"/><circle cx="0" cy="0" r="5" fill="#facc15" opacity=".4"/><path d="M14,0 h46 M48,0 v10 M56,0 v8" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M14,0 h46 M48,0 v10 M56,0 v8" stroke="#facc15" stroke-width="5" stroke-linecap="round"/><path d="M-8,-8 q4,-4 10,-2" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>${punti(rng(c.v + 3), 8, 30, 90, T - 100, T - 50, (x, y) => `<path d="M${x.toFixed(1)},${y.toFixed(1)} l1,2.4 l2.4,1 l-2.4,1 l-1,2.4 l-1,-2.4 l-2.4,-1 l2.4,-1 Z" fill="#fef08a"/>`)}`,
            davanti: '', sx: 22, sy: T - 54, k: .55
        }),
        scala: (u, c, T) => ({
            dietro: `<g opacity=".95"><path d="M62,${T} L84,6 M74,${T} L94,8" stroke="#a16207" stroke-width="2.6"/>${Array.from({ length: 14 }, (_, i) => { const f = i / 14; return `<path d="M${62 + 22 * f},${T - (T - 6) * f} h${12 - f * 2}" stroke="#ca8a04" stroke-width="2.2"/>`; }).join('')}</g><circle cx="88" cy="8" r="10" fill="#fef9c3" opacity=".9"/><circle cx="88" cy="8" r="16" fill="#fef9c3" opacity=".25"/>`,
            davanti: '', sx: 8, sy: T - 52, k: .55
        }),
        occhio: (u, c, T) => ({
            dietro: `<defs>${rad(u + 'o', [[0, '#38bdf8'], [.7, '#0c4a6e'], [1, '#082f49']])}</defs><g transform="translate(50 36)"><path d="M-42,0 q42,-38 84,0 q-42,38 -84,0 Z" fill="#fff" opacity=".95" stroke="${O}" stroke-width="2.4"/><circle r="15" fill="url(#${u}o)"/><circle r="6.5" fill="${O}"/><circle cx="4" cy="-5" r="3" fill="#fff"/>${[-30, -15, 0, 15, 30].map(x => `<path d="M${x},${-Math.sqrt(Math.max(0, 1 - (x / 42) ** 2)) * 19 - 1} l${x / 10},-7" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`).join('')}</g>`,
            davanti: '', sx: 28, sy: T - 56, k: .58
        }),
        cuore: (u, c, T) => ({
            dietro: `<g transform="translate(50 50)"><path d="M0,26 q-34,-20 -30,-44 q4,-16 30,-6 q26,-10 30,6 q4,24 -30,44 Z" fill="#ef4444" stroke="${O}" stroke-width="2.4"/><path d="M-20,-14 q2,-6 10,-6" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/><path d="M-8,26 l2,12 M8,26 l-2,12" stroke="${O}" stroke-width="1.4"/><rect x="-8" y="38" width="16" height="9" rx="2" fill="#a16207" stroke="${O}" stroke-width="2"/></g>`,
            davanti: '', sx: 30, sy: T - 48, k: .5
        }),
        clessidra: (u, c, T) => ({
            dietro: `<g transform="translate(70 ${T - 64})"><rect x="-17" y="-4" width="34" height="6" rx="2" fill="#92400e" stroke="${O}" stroke-width="2"/><rect x="-17" y="62" width="34" height="6" rx="2" fill="#92400e" stroke="${O}" stroke-width="2"/><path d="M-13,2 q0,22 13,30 q-13,8 -13,30 h26 q0,-22 -13,-30 q13,-8 13,-30 Z" fill="#e0f2fe" fill-opacity=".8" stroke="${O}" stroke-width="2"/><path d="M-9,8 h18 q-2,10 -9,18 q-7,-8 -9,-18 Z" fill="#f59e0b"/><path d="M0,26 v30" stroke="#f59e0b" stroke-width="1.4"/><path d="M-12,62 q12,-16 24,0 Z" fill="#f59e0b"/></g>`,
            davanti: '', sx: 2, sy: T - 52, k: .55
        }),
        palloncini: (u, c, T) => ({
            dietro: '',
            davanti: `${[[30, 10, '#f472b6'], [46, 4, '#38bdf8'], [62, 12, '#facc15'], [38, 24, '#a78bfa'], [56, 26, '#4ade80']].map(([x, y, col]) => `<path d="M${x},${y + 10} Q${(x + 50) / 2},${y + 30} 50,${T - 76}" fill="none" stroke="${O}" stroke-width=".8"/><ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${col}" stroke="${O}" stroke-width="1.8"/><ellipse cx="${x - 3}" cy="${y - 4}" rx="2" ry="3" fill="#fff" opacity=".6"/>`).join('')}<ellipse cx="50" cy="${T + 4}" rx="16" ry="3" fill="#000" opacity=".15"/>`,
            sx: 24, sy: T - 82, k: .52, vola: true
        }),
        specchio: (u, c, T) => ({
            dietro: `<defs>${lin(u + 'sp', [[0, '#e0e7ff'], [1, '#a5b4fc']], 1, 1)}</defs><g transform="translate(72 ${T - 40})"><ellipse cx="0" cy="-10" rx="17" ry="24" fill="#a16207" stroke="${O}" stroke-width="2.2"/><ellipse cx="0" cy="-10" rx="13" ry="20" fill="url(#${u}sp)"/><path d="M0,-28 l3,7 l7,1 l-5,5 l1,7 l-6,-3 l-6,3 l1,-7 l-5,-5 l7,-1 Z" fill="#fde047" opacity=".9"/><path d="M-8,-20 l6,-6 M-8,-12 l10,-10" stroke="#fff" stroke-width="1.8" opacity=".8"/><path d="M-10,14 l-4,26 M10,14 l4,26" stroke="#a16207" stroke-width="2.4"/></g>`,
            davanti: '', sx: 4, sy: T - 54, k: .56
        }),
        spirale: (u, c, T) => ({
            dietro: `<g transform="translate(50 44)" fill="none" stroke-linecap="round">${[0, 1, 2].map(i => `<path d="M0,0 m0,-3 a3,3 0 1 1 -3,3 a8,8 0 0 1 8,-8 a14,14 0 0 1 14,14 a20,20 0 0 1 -20,20 a27,27 0 0 1 -27,-27 a34,34 0 0 1 34,-34" stroke="${['#c084fc', '#f472b6', '#fde047'][i]}" stroke-width="${4 - i}" opacity="${.7 - i * .15}" transform="rotate(${i * 40})"/>`).join('')}</g>`,
            davanti: '', sx: 26, sy: T - 54, k: .56
        }),
        gabbia: (u, c, T) => ({
            dietro: `<g transform="translate(74 ${T - 2})"><path d="M-14,0 v-30 q14,-24 28,0 v30 Z" fill="none" stroke="${O}" stroke-width="2"/>${[-7, 0, 7].map(x => `<path d="M${x},0 v${x ? -40 : -44}" stroke="${O}" stroke-width="1.2"/>`).join('')}<path d="M-14,0 h28" stroke="${O}" stroke-width="2.4"/><path d="M14,-30 l12,-10 v28 l-12,8" fill="#fde68a" fill-opacity=".4" stroke="${O}" stroke-width="1.6"/><path d="M0,-52 v-6" stroke="${O}" stroke-width="1.6"/></g>${[[60, 30], [74, 20], [86, 36], [50, 18]].map(([x, y]) => `<path d="M${x - 4},${y} q2,-3 4,0 q2,-3 4,0" stroke="${O}" stroke-width="1.4" fill="none"/>`).join('')}`,
            davanti: '', sx: 6, sy: T - 54, k: .56
        }),
        filo: (u, c, T) => ({
            dietro: `<path d="M82,14 l2.4,5 l5.4,.6 l-4,3.8 l1,5.4 l-4.8,-2.6 l-4.8,2.6 l1,-5.4 l-4,-3.8 l5.4,-.6 Z" fill="#fde047" stroke="${O}" stroke-width="1.6"/><circle cx="82" cy="22" r="12" fill="#fde047" opacity=".25"/>`,
            davanti: `<path d="M44,${T - 26} C30,${T - 70} 96,${T - 60} 80,26" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>`,
            sx: 20, sy: T - 54, k: .54
        }),
        nessuno: (u, c, T) => ({ dietro: '', davanti: '', sx: 22, sy: T - 60, k: .62 })
    };

    const cache = {};
    function svg(id) {
        if (cache[id]) return cache[id];
        const c = C.CARTE.find(x => x.id === id); if (!c) return '';
        const u = 'mg' + id, R = rng(parseInt(id.slice(1), 10) * 97 + 13);
        const sc = SCENE[c.scena](u, R);
        const T = sc.terra;
        const mo = (MOTIVI[c.extra] || MOTIVI.nessuno)(u, c, T);
        let k = mo.k, sx = mo.sx, sy = mo.sy;
        if (c.dim === 'gigante') { k = .86; sx = 7; sy = T - 88; }
        else if (c.dim === 'minuscolo') { k = .3; sx += 14; sy += 30; }
        const sog = M.S[c.sog](c.col) + (M.A[c.acc] ? M.A[c.acc]() : '');
        const tr = c.flip ? `translate(${sx + 100 * k} ${sy}) scale(${-k} ${k})` : `translate(${sx} ${sy}) scale(${k})`;
        const cx = sx + 50 * k, base = sy + 90 * k;
        // un piccolo compagno di viaggio, dalla parte opposta
        const amico = c.amico && c.dim !== 'gigante' && M.S[c.amico] ? `<g transform="translate(${cx > 50 ? 8 : 70} ${T - 22}) scale(.22)">${M.S[c.amico](c.col2)}</g>` : '';
        const out = `<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${c.nome}">
            <defs>${sc.defs}${rad(u + 'g', [[0, sc.luce, .55], [1, sc.luce, 0]])}${rad(u + 'v', [[.55, '#000', 0], [1, '#000', .45]], .5, .5, .75)}</defs>
            ${sc.cielo}${sc.lontano}${mo.dietro}${sc.medio}
            <ellipse cx="${cx}" cy="${sy + 50 * k}" rx="${56 * k}" ry="${56 * k}" fill="url(#${u}g)"/>
            ${mo.vola ? '' : `<ellipse cx="${cx}" cy="${base + 2}" rx="${30 * k}" ry="${5 * k}" fill="#000" opacity=".22"/>`}
            ${amico}<g transform="${tr}">${sog}</g>${mo.davanti}${sc.primo}${sc.aria}
            <rect width="100" height="150" fill="url(#${u}v)"/></svg>`;
        return cache[id] = out.replace(/\n\s*/g, '');
    }
    const DORSO = `<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="mgdorso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#312e81"/><stop offset="1" stop-color="#9d174d"/></linearGradient></defs><rect width="100" height="150" rx="10" fill="url(#mgdorso)"/><rect x="7" y="7" width="86" height="136" rx="7" fill="none" stroke="#fcd34d" stroke-width="2"/><circle cx="50" cy="75" r="22" fill="none" stroke="#fcd34d" stroke-width="2"/><path d="M50,55 l5,15 l15,5 l-15,5 l-5,15 l-5,-15 l-15,-5 l15,-5 Z" fill="#fcd34d"/></svg>`;
    window.MONDI_ARTE = { svg, DORSO };
})();
