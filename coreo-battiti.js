// ── Battiti reali del brano: i conti della coreo seguono la musica anche se il tempo cambia ──
// Inviluppo degli attacchi (flusso spettrale) + programmazione dinamica (metodo di Ellis):
// trova la sequenza di battiti più regolare che cade sugli attacchi, permettendo al tempo di variare.
(function (root) {
function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
        const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
        for (let i = 0; i < n; i += len) {
            let cr = 1, ci = 0;
            for (let k = 0; k < len / 2; k++) {
                const p = i + k, q = p + len / 2;
                const tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
                re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
                const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
            }
        }
    }
}
// mono: Float32Array, sr: frequenza; bpmGuida: BPM indicativo (facoltativo)
function trovaBattiti(mono, sr, bpmGuida) {
    const f = Math.max(1, Math.round(sr / 11025)), tsr = sr / f;
    const len = Math.floor(mono.length / f), x = new Float32Array(len);
    for (let i = 0; i < len; i++) { let s = 0; for (let j = 0; j < f; j++) s += mono[i * f + j]; x[i] = s / f; }
    const N = 512, H = 128, nF = Math.floor((len - N) / H);
    if (nF < 200) return null;
    const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    const re = new Float32Array(N), im = new Float32Array(N), prev = new Float32Array(N / 2), env = new Float32Array(nF);
    for (let fr = 0; fr < nF; fr++) {
        const b = fr * H;
        for (let i = 0; i < N; i++) { re[i] = x[b + i] * win[i]; im[i] = 0; }
        fft(re, im);
        let fl = 0;
        for (let k = 1; k < N / 2; k++) {
            const m = Math.log1p(100 * Math.hypot(re[k], im[k]));
            if (fr && m > prev[k]) fl += m - prev[k];
            prev[k] = m;
        }
        env[fr] = fl;
    }
    const hop = H / tsr, off = (N / 2) / tsr;
    // toglie la media locale (~0,4 s) e normalizza
    const w = Math.max(3, Math.round(0.4 / hop)), o = new Float32Array(nF);
    let acc = 0; for (let i = 0; i < Math.min(nF, w); i++) acc += env[i];
    for (let i = 0; i < nF; i++) {
        const a = i - (w >> 1) - 1, z = i + (w >> 1);
        if (z < nF && i) acc += env[z]; if (a >= 0) acc -= env[a];
        const cnt = Math.min(nF - 1, z) - Math.max(0, a + 1) + 1;
        o[i] = Math.max(0, env[i] - acc / cnt);
    }
    let sd = 0; for (let i = 0; i < nF; i++) sd += o[i] * o[i]; sd = Math.sqrt(sd / nF) || 1;
    for (let i = 0; i < nF; i++) o[i] /= sd;
    // tempo medio: autocorrelazione, con preferenza vicino al BPM indicato
    const g = bpmGuida && bpmGuida > 40 && bpmGuida < 400 ? bpmGuida : 140;
    const lagMin = Math.max(2, Math.floor(60 / (g * 1.25) / hop)), lagMax = Math.ceil(60 / (g * 0.8) / hop);
    let best = -1, P = Math.round(60 / g / hop);
    for (let lag = lagMin; lag <= lagMax; lag++) {
        let c = 0; for (let i = 0; i + lag < nF; i++) c += o[i] * o[i + lag];
        c /= (nF - lag);
        const pr = Math.exp(-0.5 * Math.pow(Math.log2(lag * hop * g / 60) / 0.2, 2));
        if (c * pr > best) { best = c * pr; P = lag; }
    }
    // affina il periodo a frazioni di frame
    const ac = lag => { let c = 0; for (let i = 0; i + lag < nF; i++) c += o[i] * o[i + lag]; return c / (nF - lag); };
    const y0 = ac(P - 1), y1 = ac(P), y2 = ac(P + 1), den = y0 - 2 * y1 + y2;
    const Pf = den < 0 ? P + 0.5 * (y0 - y2) / den : P;
    // programmazione dinamica
    const alfa = 400, score = new Float32Array(nF), back = new Int32Array(nF).fill(-1);
    const lo = Math.round(Pf * 0.75), hi = Math.round(Pf * 1.33);
    for (let t = 0; t < nF; t++) {
        let m = 0, mi = -1;
        for (let d = lo; d <= hi && d <= t; d++) {
            const sc = score[t - d] - alfa * Math.pow(Math.log(d / Pf), 2);
            if (mi < 0 || sc > m) { m = sc; mi = t - d; }
        }
        score[t] = o[t] + (mi >= 0 ? Math.max(0, m) : 0);
        back[t] = mi >= 0 && m > 0 ? mi : -1;
    }
    let t = nF - 1, mx = -Infinity;
    for (let i = nF - 1; i >= Math.max(0, nF - 1 - hi); i--) if (score[i] > mx) { mx = score[i]; t = i; }
    const beats = [];
    while (t >= 0) { beats.push(t); t = back[t]; }
    beats.reverse();
    // istante preciso: picco parabolico dell'inviluppo
    return beats.map(b => {
        let p = b;
        if (b > 0 && b < nF - 1) { const a = o[b - 1], c = o[b], d = o[b + 1], q = a - 2 * c + d; if (q < 0) p = b + Math.max(-0.5, Math.min(0.5, 0.5 * (a - d) / q)); }
        return Math.round((p * hop + off) * 1000) / 1000;
    });
}
root.coreoTrovaBattiti = trovaBattiti;
if (typeof module !== 'undefined') module.exports = { trovaBattiti };
})(typeof window !== 'undefined' ? window : globalThis);
