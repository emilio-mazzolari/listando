// ── Taglio brano con sfumatura incrociata (non distruttivo: il file originale resta intatto) ──
(function () {
const css = `
.tg-ov{position:fixed;inset:0;background:#fff;z-index:9000;display:none;flex-direction:column;font-family:inherit}
.tg-ov.open{display:flex}
.tg-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1.5px solid #eee}
.tg-x{width:36px;height:36px;border-radius:50%;border:none;background:#f0f0f0;font-size:16px;cursor:pointer;flex-shrink:0}
.tg-tit{flex:1;min-width:0}.tg-tit b{display:block;font-size:16px;font-weight:900}.tg-tit span{display:block;font-size:12px;color:#888;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tg-body{flex:1;overflow-y:auto;padding:12px 14px 20px}
.tg-durate{font-size:12px;font-weight:800;color:#555;margin-bottom:8px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.tg-durate em{font-style:normal;color:#18a957}
.tg-wrap{position:relative;overflow-x:auto;overflow-y:hidden;border:1.5px solid #e4e4e4;border-radius:12px;background:#fafafa;touch-action:pan-x;-webkit-overflow-scrolling:touch}
.tg-wrap canvas{display:block;touch-action:none;cursor:crosshair}
.tg-load{padding:50px 10px;text-align:center;color:#888;font-weight:800;font-size:13px}
.tg-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px}
.tg-btn{padding:9px 12px;border-radius:10px;border:2px solid #e0e0e0;background:#fff;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit;color:#333}
.tg-btn.pri{background:#18a957;border-color:#18a957;color:#fff}
.tg-btn.red{background:#e74c3c;border-color:#e74c3c;color:#fff}
.tg-btn:disabled{opacity:.4;cursor:default}
.tg-sm{padding:5px 9px;font-size:12px;border-radius:8px}
.tg-lbl{font-size:12px;font-weight:800;color:#777}
.tg-sel{margin-top:10px;padding:10px;border-radius:12px;background:#eef5ff;border:1.5px solid #cfe0ff;font-size:13px;font-weight:700;color:#2b4d80}
.tg-sel .tg-nud{display:inline-flex;align-items:center;gap:3px;margin:4px 8px 0 0}
.tg-chip{padding:5px 9px;border-radius:14px;border:1.5px solid #ddd;background:#fff;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;color:#555}
.tg-chip.on{background:#18a957;border-color:#18a957;color:#fff}
.tg-h3{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:900;margin:20px 0 8px;color:#222;text-transform:uppercase;letter-spacing:.06em}
.tg-h3 .tg-i{width:26px;height:26px;padding:5px;border-radius:8px;background:#e74c3c;color:#fff;box-sizing:border-box}
.tg-cut{border:1.5px solid #f3c9c4;background:#fff6f5;border-radius:12px;padding:9px 10px;margin-bottom:8px}
.tg-cut.on{border-color:#e74c3c;box-shadow:0 0 0 2px rgba(231,76,60,.18)}
.tg-cut-t{font-size:13px;font-weight:800;color:#a33;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.tg-foot{display:flex;gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1.5px solid #eee;background:#fff}
.tg-foot .tg-btn{flex:1;padding:12px}
.tg-info{width:32px;height:32px;border-radius:50%;border:2px solid #18a957;background:#fff;color:#18a957;font-weight:900;font-style:italic;font-family:Georgia,serif;font-size:16px;cursor:pointer;flex-shrink:0}
.tg-guida{background:#f4fbf6;border-bottom:1.5px solid #cdebd6;padding:10px 14px;font-size:13px;font-weight:600;color:#335;line-height:1.5;margin-bottom:10px}
.tg-guida b{display:inline-flex;width:20px;height:20px;border-radius:50%;background:#18a957;color:#fff;align-items:center;justify-content:center;font-size:11px;margin-right:6px}
.tg-legenda{display:flex;flex-wrap:wrap;gap:12px;margin-top:6px;font-size:11px;font-weight:800;color:#666}
.tg-legenda span{display:inline-flex;align-items:center;gap:5px}
.tg-legenda i{display:inline-block;width:14px;height:10px;border-radius:2px}
.tg-i{width:1.15em;height:1.15em;vertical-align:-.2em;flex-shrink:0}
.tg-btn,.tg-chip{display:inline-flex;align-items:center;justify-content:center;gap:6px}
.tg-box{--c:#18a957;--cb:#eaf8ef;margin-top:14px;padding:0 14px 12px;border:1.5px solid #e6e6e6;border-left:4px solid var(--c);border-radius:12px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.04)}
.tg-box.c-blu{--c:#3384d4;--cb:#eaf3fc}.tg-box.c-ros{--c:#e74c3c;--cb:#fdeeec}.tg-box.c-ara{--c:#f39c12;--cb:#fef5e7}.tg-box.c-ver{--c:#18a957;--cb:#eaf8ef}
.tg-box-t{display:flex;align-items:center;gap:8px;margin:0 -14px 8px;padding:9px 14px;background:var(--cb);border-bottom:1px solid #eee;border-radius:0 10px 0 0;font-size:12.5px;font-weight:900;color:#222;text-transform:uppercase;letter-spacing:.06em}
.tg-box-t .tg-i{width:26px;height:26px;padding:5px;border-radius:8px;background:var(--c);color:#fff;box-sizing:border-box}
.tg-box-t .tg-lbl{text-transform:none;letter-spacing:0}
.tg-scelta .tg-box-t{all:unset;display:block;font-size:16px;font-weight:900;margin-bottom:4px}
.tg-time{width:78px;padding:6px 8px;border-radius:8px;border:2px solid #cfd8e3;font-size:13px;font-weight:800;font-family:inherit;text-align:center}
.tg-time.err{border-color:#e74c3c}
.tg-scelta{max-width:560px;margin:10px auto}
.tg-sc{display:block;width:100%;text-align:left;margin-bottom:10px;padding:14px 16px;border-radius:14px;border:2px solid #e4e4e4;background:#fff;cursor:pointer;font-family:inherit}
.tg-sc:hover{border-color:#18a957;background:#f4fbf6}
.tg-sc b{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:900;color:#222;margin-bottom:3px}
.tg-sc span{display:block;font-size:12.5px;font-weight:600;color:#777;line-height:1.4}
.tg-hint{font-size:12px;color:#888;font-weight:600;margin-top:6px;line-height:1.4}
`;
const TG_I = {
  cuffie:'<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/>',
  forbici:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  onda:'<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>',
  pulisci:'<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M19 15l.8 1.7 1.7.8-1.7.8L19 20l-.8-1.7-1.7-.8 1.7-.8z"/>',
  lista:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  play:'<polygon points="6 4 20 12 6 20 6 4" fill="currentColor"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
  pausa:'<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
  inizio:'<path d="M19 20 9 12l10-8z" fill="currentColor"/><path d="M5 19V5"/>',
  fine:'<path d="M5 4l10 8-10 8z" fill="currentColor"/><path d="M19 5v14"/>',
  salva:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
  scarica:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
  matita:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  cestino:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  indietro:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  mano:'<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15"/>',
  ok:'<path d="M20 6 9 17l-5-5"/>',
  attesa:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
const tgI = (n, c) => `<svg class="tg-i${c ? ' ' + c : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TG_I[n]}</svg>`;
window.tgI = tgI;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

const SFUMATURE = [0, 0.5, 1, 2, 3, 5, 8];
const ZOOM = [1, 2, 4, 8, 16, 32, 64];

// ── Calcolo ────────────────────────────────────────────────────────
function tgLista(s) {
    let t = s && s.tagli;
    if (typeof t === 'string') { try { t = JSON.parse(t); } catch (e) { t = null; } }
    return Array.isArray(t) ? t.filter(x => x && isFinite(x.da) && isFinite(x.a) && x.a > x.da) : [];
}
// Unisce tagli sovrapposti e li limita alla durata
function tgNorm(tagli, dur) {
    const l = tagli.map(t => ({ da: Math.max(0, +t.da), a: Math.min(dur, +t.a), f: Math.max(0, Math.min(10, t.f == null ? 2 : +t.f)) }))
        .filter(t => t.a - t.da > 0.01).sort((x, y) => x.da - y.da);
    const out = [];
    for (const t of l) {
        const p = out[out.length - 1];
        if (p && t.da <= p.a + 0.05) { p.a = Math.max(p.a, t.a); p.f = Math.max(p.f, t.f); }
        else out.push({ ...t });
    }
    return out;
}
// Pezzi da tenere: s,e sorgente (incluse le code per la dissolvenza), h0/h1 code, fi/fo sfumature, o inizio in uscita
function tgPiano(tagli, dur) {
    const cuts = tgNorm(tagli, dur), EPS = 0.05, pezzi = [];
    let cur = 0, fi = 0, h0 = 0;
    for (const c of cuts) {
        if (c.da <= EPS) { cur = c.a; fi = c.f; h0 = 0; continue; }                 // taglio all'inizio: entra sfumando
        if (c.a >= dur - EPS) { pezzi.push({ s: cur - h0, e: c.da, h0, h1: 0, fi, fo: c.f }); cur = dur; break; } // alla fine: esce sfumando
        const h1 = Math.min(c.f / 2, dur - c.da), hn = Math.min(c.f / 2, c.a);
        pezzi.push({ s: cur - h0, e: c.da + h1, h0, h1, fi, fo: h1 + hn });
        cur = c.a; h0 = hn; fi = h1 + hn;                                             // in mezzo: dissolvenza incrociata
    }
    if (cur < dur - EPS) pezzi.push({ s: cur - h0, e: dur, h0, h1: 0, fi, fo: 0 });
    let o = 0;
    pezzi.forEach((p, i) => {
        const len = p.e - p.s;
        if (p.fi + p.fo > len) { const k = len / (p.fi + p.fo); p.fi *= k; p.fo *= k; }
        if (i > 0) o -= (pezzi[i - 1].h1 + p.h0);
        p.o = o; o += len;
    });
    return { pezzi, durata: Math.max(0, o), cuts };
}
function tgOrigToOut(piano, t) {
    for (const p of piano.pezzi) {
        if (t < p.s) return p.o + p.h0;
        if (t <= p.e - p.h1) return p.o + (t - p.s);
    }
    return piano.durata;
}
function tgOutToOrig(piano, t) {
    let r = 0;
    for (const p of piano.pezzi) if (t >= p.o + p.h0 || p === piano.pezzi[0]) r = p.s + Math.max(0, t - p.o);
    return r;
}
// Mixaggio diretto dei campioni con dissolvenze a potenza costante
function tgRender(buf, tagli) {
    const sr = buf.sampleRate, nc = buf.numberOfChannels, dur = buf.length / sr;
    const piano = tgPiano(tagli, dur);
    const L = Math.max(1, Math.ceil(piano.durata * sr));
    const out = []; for (let c = 0; c < nc; c++) out.push(new Float32Array(L));
    const src = []; for (let c = 0; c < nc; c++) src.push(buf.getChannelData(c));
    for (const p of piano.pezzi) {
        const s0 = Math.floor(p.s * sr), s1 = Math.min(buf.length, Math.floor(p.e * sr)), o0 = Math.floor(p.o * sr);
        const fi = Math.floor(p.fi * sr), fo = Math.floor(p.fo * sr), n = s1 - s0;
        for (let i = 0; i < n; i++) {
            const oi = o0 + i; if (oi >= L) break;
            let g = 1;
            if (i < fi) g = Math.sin((i / fi) * Math.PI / 2);
            if (i >= n - fo) g *= Math.cos(((i - (n - fo)) / fo) * Math.PI / 2);
            for (let c = 0; c < nc; c++) out[c][oi] += src[c][s0 + i] * g;
        }
    }
    return { sampleRate: sr, channels: out, length: L, piano };
}
function tgAudioBuffer(r) {
    const b = new AudioBuffer({ length: r.length, numberOfChannels: r.channels.length, sampleRate: r.sampleRate });
    r.channels.forEach((ch, i) => b.copyToChannel(ch, i));
    return b;
}
function tgWav(r) {
    const nc = r.channels.length, len = r.length, ab = new ArrayBuffer(44 + len * nc * 2), v = new DataView(ab);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + len * nc * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nc, true); v.setUint32(24, r.sampleRate, true);
    v.setUint32(28, r.sampleRate * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true);
    w(36, 'data'); v.setUint32(40, len * nc * 2, true);
    let o = 44;
    for (let i = 0; i < len; i++) for (let c = 0; c < nc; c++) {
        const x = Math.max(-1, Math.min(1, r.channels[c][i])); v.setInt16(o, x < 0 ? x * 32768 : x * 32767, true); o += 2;
    }
    return new Blob([ab], { type: 'audio/wav' });
}

// ── Pulizia audio (non distruttiva) ───────────────────────────────
function tgPul(s) {
    let p = s && s.pulizia;
    if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) { p = null; } }
    return tgPulNorm(p);
}
function tgPulNorm(p) {
    if (!p || typeof p !== 'object') return null;
    const o = { hiss: Math.max(0, Math.min(3, Math.round(+p.hiss || 0))), rumble: !!p.rumble, norm: !!p.norm };
    return (o.hiss || o.rumble || o.norm) ? o : null;
}
const PUL_HISS = [null, { a: 1.3, fl: 0.30 }, { a: 2.0, fl: 0.18 }, { a: 3.0, fl: 0.10 }];
function fft(re, im, inv) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
        if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
        const ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang), h = len >> 1;
        for (let i = 0; i < n; i += len) {
            let cr = 1, ci = 0;
            for (let k = 0; k < h; k++) {
                const a = i + k, b = a + h;
                const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
                re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
                const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
            }
        }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
const pausa = () => new Promise(r => setTimeout(r, 0));
// Riduzione fruscio: sottrazione spettrale con profilo del rumore preso dai frammenti più silenziosi.
// I due canali viaggiano insieme in una sola FFT complessa (L reale, R immaginario).
async function tgDenoise(L, R, livello, prog) {
    const cfg = PUL_HISS[livello]; if (!cfg) return;
    const N = 2048, H = 1024, n = L.length, B = N / 2 + 1;
    const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = Math.sqrt(0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    const nfr = Math.max(1, Math.ceil(n / H));
    const re = new Float64Array(N), im = new Float64Array(N);
    const carica = f => { const o = f * H - H; for (let i = 0; i < N; i++) { const j = o + i, w = win[i]; re[i] = (j >= 0 && j < n) ? L[j] * w : 0; im[i] = (j >= 0 && j < n) ? R[j] * w : 0; } };
    const potenze = (out) => { for (let k = 0; k < B; k++) { const k2 = (N - k) % N;
        const lr = (re[k] + re[k2]) / 2, li = (im[k] - im[k2]) / 2, rr = (im[k] + im[k2]) / 2, ri = (re[k2] - re[k]) / 2;
        out[k] = (lr * lr + li * li + rr * rr + ri * ri) / 2; } };
    const en = [];
    for (let f = 0; f < nfr; f++) { let e = 0; const o = f * H; for (let i = 0; i < H && o + i < n; i += 4) e += L[o + i] * L[o + i] + R[o + i] * R[o + i]; if (e > 1e-7) en.push([e, f]); }
    en.sort((a, b) => a[0] - b[0]);
    const scelti = en.slice(0, Math.max(8, Math.floor(en.length * 0.08)));
    const rum = new Float64Array(B), pw = new Float64Array(B);
    for (const [, f] of scelti) { carica(f + 1); fft(re, im, false); potenze(pw); for (let k = 0; k < B; k++) rum[k] += pw[k]; }
    for (let k = 0; k < B; k++) rum[k] /= scelti.length || 1;
    const oL = new Float32Array(n), oR = new Float32Array(n), g = new Float64Array(B), gPrev = new Float64Array(B).fill(1);
    for (let f = 0; f <= nfr; f++) {
        carica(f); fft(re, im, false); potenze(pw);
        for (let k = 0; k < B; k++) {
            const x = Math.max(1e-12, pw[k]);
            let v = Math.max(cfg.fl, 1 - cfg.a * Math.sqrt(rum[k] / x));
            v = Math.max(v, gPrev[k] * 0.55);  // evita il "gorgoglio" sulle code
            g[k] = v;
        }
        for (let k = 0; k < B; k++) { const sm = (g[Math.max(0, k - 1)] + 2 * g[k] + g[Math.min(B - 1, k + 1)]) / 4; gPrev[k] = g[k];
            re[k] *= sm; im[k] *= sm; if (k > 0 && k < N / 2) { re[N - k] *= sm; im[N - k] *= sm; } }
        fft(re, im, true);
        const o = f * H - H;
        for (let i = 0; i < N; i++) { const j = o + i; if (j >= 0 && j < n) { oL[j] += re[i] * win[i]; oR[j] += im[i] * win[i]; } }
        if (f % 300 === 0) { if (prog) prog(f / nfr); await pausa(); }
    }
    L.set(oL); R.set(oR);
}
const _pulCache = new WeakMap();
// Ritorna un buffer (stessa interfaccia di AudioBuffer in lettura) con la pulizia applicata
function tgPulisci(buf, pul, prog) {
    pul = tgPulNorm(pul);
    if (!pul) return Promise.resolve(buf);
    const k = JSON.stringify(pul);
    let m = _pulCache.get(buf); if (!m) { m = new Map(); _pulCache.set(buf, m); }
    if (m.has(k)) return m.get(k);
    const p = (async () => {
        const sr = buf.sampleRate, nc = buf.numberOfChannels, n = buf.length;
        let L = new Float32Array(buf.getChannelData(0)), R = nc > 1 ? new Float32Array(buf.getChannelData(1)) : null;
        if (pul.hiss) { const r2 = R || new Float32Array(L); await tgDenoise(L, r2, pul.hiss, prog); if (R) R = r2; }
        if (pul.rumble || pul.norm) {
            const off = new OfflineAudioContext(R ? 2 : 1, n, sr);
            const b = off.createBuffer(R ? 2 : 1, n, sr); b.copyToChannel(L, 0); if (R) b.copyToChannel(R, 1);
            const src = off.createBufferSource(); src.buffer = b; let nodo = src;
            if (pul.rumble) { const hp = off.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70; hp.Q.value = 0.7; nodo.connect(hp); nodo = hp; }
            if (pul.norm) { const c = off.createDynamicsCompressor(); c.threshold.value = -26; c.knee.value = 20; c.ratio.value = 3; c.attack.value = 0.01; c.release.value = 0.3; nodo.connect(c); nodo = c; }
            nodo.connect(off.destination); src.start(0);
            const r = await off.startRendering();
            L = new Float32Array(r.getChannelData(0)); if (R) R = new Float32Array(r.getChannelData(1));
        }
        if (pul.norm) {
            let pk = 0; for (const ch of R ? [L, R] : [L]) for (let i = 0; i < n; i++) { const a = Math.abs(ch[i]); if (a > pk) pk = a; }
            if (pk > 0.001) { const gn = 0.89 / pk; for (const ch of R ? [L, R] : [L]) for (let i = 0; i < n; i++) ch[i] *= gn; }
        }
        const chs = R ? [L, R] : [L];
        return { sampleRate: sr, numberOfChannels: chs.length, length: n, duration: n / sr, getChannelData: c => chs[c] };
    })();
    m.set(k, p); p.catch(() => m.delete(k));
    return p;
}
async function tgElabora(buf, tagli, pul, prog) {
    const src = await tgPulisci(buf, pul, prog);
    return tgRender(src, tagli);
}
// Silenzio iniziale/finale (sotto circa -45 dB)
function tgSilenzi(buf) {
    const sr = buf.sampleRate, n = buf.length, nc = buf.numberOfChannels, soglia = 0.006, fin = Math.floor(sr * 0.02);
    const forte = i => { for (let c = 0; c < nc; c++) { const d = buf.getChannelData(c); for (let j = i; j < Math.min(n, i + fin); j++) if (Math.abs(d[j]) > soglia) return true; } return false; };
    let a = 0; while (a < n && !forte(a)) a += fin;
    let z = n - fin; while (z > a && !forte(z)) z -= fin;
    return { inizio: a / sr, fine: Math.min(n, z + fin) / sr };
}

// ── Catena di modifiche: [{tagli, pulizia}, ...] applicate una dopo l'altra ──
// Il primo passo sta in tagli/pulizia, i successivi in "passi".
function tgCatena(o) {
    if (!o) return [];
    const c = [{ tagli: tgLista(o), pulizia: tgPul(o) }];
    let p = o.passi;
    if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) { p = null; } }
    if (Array.isArray(p)) p.forEach(x => { if (x && typeof x === 'object') c.push({ tagli: tgLista(x), pulizia: tgPul(x) }); });
    return c.filter(l => l.tagli.length || l.pulizia);
}
function tgDividi(c) {
    c = (c || []).filter(l => (l.tagli && l.tagli.length) || l.pulizia);
    return { tagli: c[0] ? c[0].tagli : [], pulizia: c[0] ? (c[0].pulizia || null) : null, passi: c.slice(1).map(l => ({ tagli: l.tagli || [], pulizia: l.pulizia || null })) };
}
const comeBuffer = r => ({ sampleRate: r.sampleRate, numberOfChannels: r.channels.length, length: r.length, duration: r.length / r.sampleRate, getChannelData: c => r.channels[c] });
async function tgElaboraCatena(buf, catena, prog) {
    let src = buf, r = null;
    for (const l of catena) { r = await tgElabora(src, l.tagli || [], l.pulizia, prog); src = comeBuffer(r); }
    if (!r) r = { sampleRate: buf.sampleRate, channels: Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c)), length: buf.length };
    return r;
}
function tgMappaCatena(catena, dur, t) {
    for (const l of catena) { const pi = tgPiano(l.tagli || [], dur); t = tgOrigToOut(pi, t); dur = pi.durata; }
    return t;
}
window.tgCatena = tgCatena; window.tgDividi = tgDividi;

// ── Decodifica e cache ────────────────────────────────────────────
const _dec = new Map();
function tgDecode(url) {
    if (_dec.has(url)) return _dec.get(url);
    const p = fetch(url).then(r => { if (!r.ok) throw new Error('download fallito'); return r.arrayBuffer(); }).then(ab => {
        const C = window.AudioContext || window.webkitAudioContext, ctx = new C();
        return new Promise((res, rej) => ctx.decodeAudioData(ab, b => { try { ctx.close(); } catch (e) {} res(b); }, e => { try { ctx.close(); } catch (x) {} rej(e || new Error('formato non leggibile')); }));
    });
    _dec.set(url, p); p.catch(() => _dec.delete(url));
    while (_dec.size > 2) _dec.delete(_dec.keys().next().value);
    return p;
}
// Audio per trovare i battiti: solo i tagli contano per i tempi (la pulizia non sposta nulla)
window.tgAudioPerBattiti = async function (url, catena) {
    const soloTagli = (catena || []).map(l => ({ tagli: l.tagli || [], pulizia: null })).filter(l => l.tagli.length);
    const r = await tgElaboraCatena(await tgDecode(url), soloTagli);
    const ch = r.channels, n = r.length, mono = new Float32Array(n);
    for (const c of ch) for (let i = 0; i < n; i++) mono[i] += c[i] / ch.length;
    return { mono, sr: r.sampleRate };
};
const _urls = new Map(); // chiave id|tagli -> objectURL
function tgChiave(s) { return s.id + '|' + JSON.stringify(tgCatena(s)); }
async function tgUrlTagliato(s) {
    const k = tgChiave(s);
    if (_urls.has(k)) return _urls.get(k);
    const buf = await tgDecode(s.url);
    const url = URL.createObjectURL(tgWav(await tgElaboraCatena(buf, tgCatena(s))));
    _urls.set(k, url);
    for (const [kk, u] of _urls) if (_urls.size > 3 && kk !== k && audio.src !== u) { URL.revokeObjectURL(u); _urls.delete(kk); }
    return url;
}

// ── Aggancio al player principale ─────────────────────────────────
// Ritorna l'URL da riprodurre subito; se il brano ha tagli lo sostituisce appena pronto
window.tgSorgente = function (s) {
    const catena = tgCatena(s);
    if (!catena.length || !s.url) return s.url;
    const k = tgChiave(s);
    if (_urls.has(k)) return _urls.get(k);
    const piano0 = tgPiano(catena[0].tagli, 36000);
    const primo = piano0.cuts[0];
    const salta = primo && primo.da <= 0.05 ? primo.a : 0;
    if (salta) audio.addEventListener('loadedmetadata', () => { if (audio.src === s.url || audio.currentSrc === s.url) audio.currentTime = salta; }, { once: true });
    tgUrlTagliato(s).then(url => {
        const q = queue[queueIdx]; if (!q || (q !== s && (q.id !== s.id || tgChiave(q) !== k))) return;
        const dur = audio.duration && isFinite(audio.duration) ? audio.duration : 36000;
        const t = tgMappaCatena(catena, dur, audio.currentTime || 0);
        const suonava = !audio.paused;
        audio.src = url;
        audio.addEventListener('loadedmetadata', () => { audio.currentTime = Math.max(0, t); audio.playbackRate = currentSpeed; }, { once: true });
        if (suonava) audio.play().catch(() => {});
    }).catch(e => { console.warn('tagli:', e); toast('Tagli/pulizia non applicati: ' + e.message); });
    return s.url;
};
window.tgApplicaBuffer = async function (buf, s) {
    const c = tgCatena(s);
    return c.length ? tgAudioBuffer(await tgElaboraCatena(buf, c)) : buf;
};
// ── Esporta MP3 (encoder lamejs caricato solo quando serve) ───────
let _lame = null;
function caricaLame() {
    if (window.lamejs) return Promise.resolve();
    if (_lame) return _lame;
    _lame = new Promise((ok, ko) => {
        const sc = document.createElement('script');
        sc.src = 'https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js';
        sc.onload = () => ok(); sc.onerror = () => { _lame = null; ko(new Error('encoder MP3 non disponibile, controlla la connessione')); };
        document.head.appendChild(sc);
    });
    return _lame;
}
async function tgMp3(r, prog) {
    await caricaLame();
    const nc = Math.min(2, r.channels.length), sr = r.sampleRate, n = r.length;
    const enc = new lamejs.Mp3Encoder(nc, sr, 192), parti = [], BL = 1152;
    const i16 = ch => { const o = new Int16Array(n); for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, ch[i])); o[i] = x < 0 ? x * 32768 : x * 32767; } return o; };
    const L = i16(r.channels[0]), R = nc > 1 ? i16(r.channels[1]) : null;
    for (let i = 0, k = 0; i < n; i += BL, k++) {
        const b = R ? enc.encodeBuffer(L.subarray(i, i + BL), R.subarray(i, i + BL)) : enc.encodeBuffer(L.subarray(i, i + BL));
        if (b.length) parti.push(new Uint8Array(b));
        if (k % 400 === 0) { if (prog) prog(i / n); await pausa(); }
    }
    const f = enc.flush(); if (f.length) parti.push(new Uint8Array(f));
    return new Blob(parti, { type: 'audio/mpeg' });
}
// Scarica come MP3 il brano con tagli e pulizia indicati
window.tgScaricaMp3 = async function (s, catena, etichetta) {
    if (!s || !s.url) { toast('Audio non disponibile'); return; }
    const avanz = t => toast(t);
    try {
        avanz('Preparo il brano…');
        const buf = await tgDecode(s.url);
        const r = await tgElaboraCatena(buf, catena || [], f => avanz('Pulisco il brano… ' + Math.round(f * 100) + '%'));
        const blob = await tgMp3(r, f => avanz('Creo l\'MP3… ' + Math.round(f * 100) + '%'));
        const nome = ((s.titolo || 'brano') + (etichetta ? ' - ' + etichetta : '')).replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.mp3';
        const url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        toast('✓ MP3 scaricato (' + (blob.size / 1048576).toFixed(1).replace('.', ',') + ' MB)');
    } catch (e) { console.error(e); toast('Errore MP3: ' + e.message); }
};
window.tgHaTagli = s => tgCatena(s).length > 0;
window.tgPul = tgPul;
window.tgLista = tgLista;

// ── Editor ────────────────────────────────────────────────────────
const E = { song: null, buf: null, peaks: null, zoom: 1, cuts: [], sel: null, cur: 0, fade: 2, sel_cut: -1, ro: false,
    ctx: null, node: null, playMode: null, playT0: 0, playOff: 0, playEnd: 0, playRes: null, raf: 0, dirty: false };
let ov, cv, wrap;

function fmt(t, dec) {
    t = Math.max(0, t || 0);
    const m = Math.floor(t / 60), s = t - m * 60;
    return m + ':' + (dec ? s.toFixed(1).padStart(4, '0') : String(Math.floor(s)).padStart(2, '0'));
}
function esc(x) { return String(x || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function build() {
    ov = document.createElement('div'); ov.className = 'tg-ov'; ov.id = 'tgOverlay';
    ov.innerHTML = `<div class="tg-head"><button class="tg-x" onclick="tgChiudi()">✕</button>
        <div class="tg-tit"><b>Modifica brano</b><span id="tgTitolo"></span></div>
        <button class="tg-info" onclick="tgInfo()" title="Come si taglia">i</button></div>
        <div class="tg-guida" id="tgGuida" style="display:none">
          <div><b>1</b> Scegli la parte da <u>togliere</u>: trascina sulla forma d'onda, scrivi i minuti (es. 2:19 o 2:19.5), premi <i>Inizio qui</i> / <i>Fine qui</i> mentre ascolti, oppure usa i tagli rapidi.</div>
          <div><b>2</b> Scegli la sfumatura (0 = taglio netto).</div>
          <div><b>3</b> Premi <span style="color:#c0392b;font-weight:900">Taglia</span>, ascolta il punto di taglio e poi <span style="color:#18a957;font-weight:900">Salva</span>. L'originale resta sempre intatto.</div>
          <div><b>${tgI('pulisci')}</b> In "Pulizia audio" puoi ridurre il fruscio, togliere il rimbombo, rendere il volume uniforme e togliere i silenzi. Usa "Prima" / "Dopo" per confrontare.</div>
          <div><b>${tgI('mano')}</b> Per regolare un taglio già fatto trascina i suoi bordi rossi sulla forma d'onda, oppure correggi i minuti nella lista "Tagli fatti".</div>
        </div>
        <div class="tg-body" id="tgBody"></div>
        <div class="tg-foot" id="tgFoot"></div>`;
    document.body.appendChild(ov);
}

window.tgApri = async function (songId, opt) {
    const s = (typeof findSong === 'function' ? findSong(songId) : null) || songs.find(x => x.id === songId);
    if (!s || !s.url) { toast('Audio non disponibile'); return; }
    if (!ov) build();
    const shared = (sharedSongs || []).find(x => x.id === songId);
    E.song = s; E.ro = !!(shared && shared._mittente && !shared._coreoMod);
    E.sheet = null;
    let fonte = s;
    if (opt && opt.coreo && typeof coreoData !== 'undefined' && coreoData && coreoData.sheets && coreoData.sheets[coreoSheetIdx]) {
        E.sheet = coreoData.sheets[coreoSheetIdx];
        E.sheetIdx = coreoSheetIdx; E.sheetName = E.sheet.name;
        E.ro = !!coreoReadOnly;
        if (['tagli', 'pulizia', 'passi'].some(k => Object.prototype.hasOwnProperty.call(E.sheet, k))) fonte = E.sheet;
    }
    E.catena = tgCatena(fonte);
    E.sel = null; E.cur = 0; E.sel_cut = -1; E.zoom = 1; E.buf = null; E.orig = null; E.dirty = false; E.prev = [];
    const nomeFoglio = E.sheet ? String(E.sheet.name || '').replace(/^coreo[_\s]*/i, '').trim() || 'Coreografia' : '';
    document.getElementById('tgTitolo').textContent = (s.titolo || '') + (s.artista ? ' — ' + s.artista : '') + (E.sheet ? ' · coreo: ' + nomeFoglio : '');
    document.getElementById('tgFoot').innerHTML = '';
    ov.classList.add('open');
    if (!audio.paused) { audio.pause(); if (typeof updatePlayBtn === 'function') updatePlayBtn(true); }
    if (!E.catena.length || E.ro) { tgInizia(E.catena.length ? 'corr' : 'orig'); return; }
    const n = E.catena.length;
    document.getElementById('tgBody').innerHTML = `<div class="tg-scelta">
        <div class="tg-box-t" style="font-size:16px;margin-bottom:4px">Da dove vuoi partire?</div>
        <div class="tg-hint" style="margin-bottom:12px">Questo brano ha già ${n === 1 ? 'delle modifiche' : n + ' gruppi di modifiche'}. L'originale resta comunque sempre intatto.</div>
        <button class="tg-sc" onclick="tgInizia('mod')"><b>${tgI('play')} Dal brano modificato</b><span>Lavori sul brano già tagliato e pulito, come se fosse un nuovo brano, e aggiungi altre modifiche.</span></button>
        <button class="tg-sc" onclick="tgInizia('corr')"><b>${tgI('matita')} Correggi le modifiche fatte</b><span>Vedi l'originale con i tagli già fatti e puoi spostarli, toglierli o cambiare la pulizia.</span></button>
        <button class="tg-sc" onclick="tgInizia('orig')"><b>${tgI('indietro')} Dall'originale</b><span>Riparti da zero: al salvataggio le modifiche precedenti vengono sostituite.</span></button>
    </div>`;
};
window.tgInizia = async function (modo) {
    const s = E.song;
    document.getElementById('tgBody').innerHTML = `<div class="tg-load">Carico la forma d'onda…</div>`;
    let layer = { tagli: [], pulizia: null };
    if (modo === 'mod') E.prev = E.catena.slice();
    else if (modo === 'corr') { E.prev = E.catena.slice(0, -1); layer = E.catena[E.catena.length - 1] || layer; }
    else E.prev = [];
    E.modo = modo;
    E.pul = Object.assign({ hiss: 0, rumble: false, norm: false }, tgPulNorm(layer.pulizia) || {});
    E.cuts = (layer.tagli || []).map(t => ({ ...t }));
    E.dirty = modo === 'orig' && E.catena.length > 0;
    try {
        E.orig = await tgDecode(s.url);
        E.buf = E.prev.length ? tgAudioBuffer(await tgElaboraCatena(E.orig, E.prev, f => {
            const el = document.querySelector('#tgBody .tg-load'); if (el) el.textContent = 'Preparo il brano modificato… ' + Math.round(f * 100) + '%'; })) : E.orig;
    } catch (e) { document.getElementById('tgBody').innerHTML = `<div class="tg-load">Impossibile leggere l'audio: ${esc(e.message)}</div>`; return; }
    if (E.song !== s) return;
    E.cuts = tgNorm(E.cuts, E.buf.duration);
    layout();
};

window.tgChiudi = function (forza) {
    if (!forza && E.dirty && !E.ro) {
        if (!confirm('Hai modifiche non salvate. Uscire senza salvare?')) return;
    }
    stop(); ov.classList.remove('open'); E.buf = null; E.peaks = null;
};

function layout() {
    const body = document.getElementById('tgBody');
    body.innerHTML = `
      ${E.prev && E.prev.length ? `<div class="tg-hint" style="margin:0 0 6px;color:#1a7f3c">Stai lavorando sul brano già modificato: i tempi qui sotto sono quelli del brano modificato.</div>` : ''}
      <div class="tg-durate" id="tgDurate"></div>
      <div class="tg-wrap" id="tgWrap"><canvas id="tgCv"></canvas></div>
      <div class="tg-legenda">
        <span><i style="background:#18a957"></i>rimane</span>
        <span><i style="background:repeating-linear-gradient(45deg,#f6c3bd 0 3px,#e74c3c 3px 5px)"></i>tolto</span>
        <span><i style="background:#f39c12;height:3px"></i>sfumatura</span>
        <span><i style="background:rgba(52,120,246,.45)"></i>selezione</span>
        <span><i style="background:#111;width:3px"></i>cursore</span>
      </div>
      <div class="tg-box c-blu">
        <div class="tg-box-t">${tgI('cuffie')}Ascolta e posizionati</div>
        <div class="tg-row" style="margin-top:4px">
          <button class="tg-btn tg-sm" id="tgPlayCur" onclick="tgPlayOrig()">${tgI('play')}Ascolta dal cursore</button>
          <button class="tg-btn tg-sm" onclick="tgStop()">${tgI('stop')}Stop</button>
          <span class="tg-lbl">Cursore <b id="tgCurT" style="color:#111">0:00.0</b></span>
          <span style="flex:1"></span>
          <span class="tg-lbl">Zoom</span>
          <button class="tg-btn tg-sm" onclick="tgZoom(-1)">−</button>
          <span class="tg-lbl" id="tgZoomL">1×</span>
          <button class="tg-btn tg-sm" onclick="tgZoom(1)">+</button>
        </div>
        <div class="tg-hint">Tocca la forma d'onda per spostare il cursore. Trascina i bordi rossi di un taglio per spostarlo.</div>
      </div>
      <div class="tg-box c-ros" ${E.ro ? 'style="display:none"' : ''}>
        <div class="tg-box-t">${tgI('forbici')}Cosa vuoi togliere?</div>
        <div class="tg-row" style="margin-top:4px">
          <button class="tg-btn tg-sm" onclick="tgSegna('da')">⟦ Inizio qui</button>
          <button class="tg-btn tg-sm" onclick="tgSegna('a')">Fine qui ⟧</button>
          <span class="tg-lbl">segna inizio e fine della parte da togliere, anche mentre ascolti</span>
        </div>
        <div class="tg-row">
          <button class="tg-btn tg-sm" onclick="tgRapido('inizio')">${tgI('inizio')}Togli dall'inizio al cursore</button>
          <button class="tg-btn tg-sm" onclick="tgRapido('fine')">Togli dal cursore alla fine${tgI('fine')}</button>
        </div>
        <div class="tg-row">
          <span class="tg-lbl">Oppure scrivi i minuti: da</span>
          <input class="tg-time" id="tgInDa" placeholder="2:19" inputmode="decimal">
          <span class="tg-lbl">a</span>
          <input class="tg-time" id="tgInA" placeholder="fine" inputmode="decimal">
          <button class="tg-btn tg-sm" onclick="tgDaInput()">Seleziona</button>
        </div>
      </div>
      <div id="tgSelBox"></div>
      <div class="tg-box c-ara">
        <div class="tg-box-t">${tgI('onda')}Sfumatura dei nuovi tagli</div>
        <div class="tg-row" id="tgFadeRow" style="margin-top:4px"></div>
        <div class="tg-hint">In mezzo: le due parti si sovrappongono sfumando. All'inizio: il brano entra sfumando. Alla fine: esce sfumando. 0 = taglio netto.</div>
      </div>
      <div class="tg-box c-ver" id="tgPulBox"></div>
      <div class="tg-h3">${tgI('lista')}Tagli fatti</div>
      <div id="tgCuts"></div>`;
    const foot = document.getElementById('tgFoot');
    foot.innerHTML = `<button class="tg-btn" id="tgPlayRes" onclick="tgPlayRis(0)">${tgI('play')}Ascolta risultato</button>` +
        `<button class="tg-btn" onclick="tgEsportaEditor()">${tgI('scarica')}Scarica MP3</button>` +
        (E.ro ? '' : `<button class="tg-btn pri" id="tgSalva" onclick="tgSalva()">${tgI('salva')}Salva</button>`);
    wrap = document.getElementById('tgWrap'); cv = document.getElementById('tgCv');
    bindCanvas();
    window.addEventListener('resize', onResize);
    renderFade(); renderSel(); renderCuts(); renderDurate(); renderPul();
    sizeCanvas();
}
function onResize() { if (ov && ov.classList.contains('open') && cv) sizeCanvas(); }

function sizeCanvas() {
    const W = Math.min(30000, Math.max(200, wrap.clientWidth * E.zoom)), H = 150, dpr = Math.min(2, window.devicePixelRatio || 1);
    const scale = W * dpr > 32000 ? 32000 / (W * dpr) : 1;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = Math.floor(W * dpr * scale); cv.height = Math.floor(H * dpr);
    E.W = W; E.H = H; E.px = cv.width / W;
    calcPeaks(cv.width);
    document.getElementById('tgZoomL').textContent = E.zoom + '×';
    draw();
}
function calcPeaks(n) {
    const b = E.buf, d0 = b.getChannelData(0), d1 = b.numberOfChannels > 1 ? b.getChannelData(1) : d0;
    const per = b.length / n, mn = new Float32Array(n), mx = new Float32Array(n);
    const step = Math.max(1, Math.floor(per / 200));
    for (let i = 0; i < n; i++) {
        let lo = 1, hi = -1; const a = Math.floor(i * per), z = Math.min(b.length, Math.floor((i + 1) * per));
        for (let j = a; j < z; j += step) { const v = (d0[j] + d1[j]) / 2; if (v < lo) lo = v; if (v > hi) hi = v; }
        if (lo > hi) { lo = 0; hi = 0; }
        mn[i] = lo; mx[i] = hi;
    }
    E.peaks = { mn, mx, n };
}
const tx = t => t / E.buf.duration * E.W;          // tempo -> px css
const xt = x => Math.max(0, Math.min(E.buf.duration, x / E.W * E.buf.duration));

function draw() {
    if (!E.buf || !cv) return;
    const g = cv.getContext('2d'), k = E.px, dpr = cv.height / E.H, W = cv.width, H = cv.height, mid = H / 2 + 6 * dpr;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    // righello
    g.fillStyle = '#999'; g.font = `${10 * dpr}px sans-serif`;
    const dur = E.buf.duration, pxPerSec = E.W / dur;
    const passo = [1, 2, 5, 10, 15, 30, 60].find(p => p * pxPerSec >= 55) || 120;
    for (let t = 0; t <= dur; t += passo) {
        const x = tx(t) * k; g.fillRect(x, 0, 1, 5 * dpr); g.fillText(fmt(t), x + 2 * dpr, 11 * dpr);
    }
    // forma d'onda
    const amp = (H - 18 * dpr) / 2 - 2;
    const { mn, mx, n } = E.peaks;
    for (let i = 0; i < n; i++) {
        const t = i / n * dur;
        const tagliato = E.cuts.some(c => t >= c.da && t <= c.a);
        g.fillStyle = tagliato ? '#e6b3ad' : '#18a957';
        const y1 = mid - mx[i] * amp, y2 = mid - mn[i] * amp;
        g.fillRect(i, y1, 1, Math.max(1, y2 - y1));
    }
    // tagli: zona rossa tratteggiata + rampe di sfumatura
    E.cuts.forEach((c, i) => {
        const x1 = tx(c.da) * k, x2 = tx(c.a) * k;
        g.fillStyle = i === E.sel_cut ? 'rgba(231,76,60,.30)' : 'rgba(231,76,60,.18)';
        g.fillRect(x1, 14 * dpr, x2 - x1, H - 14 * dpr);
        g.save(); g.beginPath(); g.rect(x1, 14 * dpr, x2 - x1, H - 14 * dpr); g.clip();
        g.strokeStyle = 'rgba(231,76,60,.35)'; g.lineWidth = 1 * dpr;
        for (let x = x1 - H; x < x2; x += 8 * dpr) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 14 * dpr); g.stroke(); }
        g.restore();
        g.fillStyle = '#e74c3c'; g.fillRect(x1 - dpr, 14 * dpr, 2 * dpr, H); g.fillRect(x2 - dpr, 14 * dpr, 2 * dpr, H);
        const h = c.f / 2 * pxPerSec * k, top = 16 * dpr;
        g.strokeStyle = '#f39c12'; g.lineWidth = 2 * dpr; g.beginPath();
        const inizio = c.da <= 0.05, fine = c.a >= dur - 0.05;
        if (!inizio) { const fo = fine ? c.f * pxPerSec * k : h; g.moveTo(x1 - (fine ? fo : h), top); g.lineTo(x1 + (fine ? 0 : h), H - 2); }
        if (!fine) { const fi = inizio ? c.f * pxPerSec * k : h; g.moveTo(x2 - (inizio ? 0 : h), H - 2); g.lineTo(x2 + (inizio ? fi : h), top); }
        g.stroke();
    });
    // selezione
    if (E.sel) {
        const x1 = tx(E.sel.da) * k, x2 = tx(E.sel.a) * k;
        g.fillStyle = 'rgba(52,120,246,.22)'; g.fillRect(x1, 14 * dpr, x2 - x1, H);
        g.fillStyle = '#3478f6'; g.fillRect(x1 - dpr, 14 * dpr, 3 * dpr, H); g.fillRect(x2 - 2 * dpr, 14 * dpr, 3 * dpr, H);
        g.beginPath(); g.arc(x1, H - 8 * dpr, 6 * dpr, 0, 7); g.arc(x2, H - 8 * dpr, 6 * dpr, 0, 7); g.fill();
    }
    // cursore / testina
    const pt = E.playMode ? playPosOrig() : E.cur;
    const ct = document.getElementById('tgCurT'); if (ct) ct.textContent = fmt(pt, 1);
    g.fillStyle = '#111'; g.fillRect(tx(pt) * k - dpr, 12 * dpr, 2 * dpr, H);
}

function bordoTaglio(t, tol) {
    let best = null;
    E.cuts.forEach((c, i) => {
        [['da', c.da], ['a', c.a]].forEach(([lato, v]) => {
            const d = Math.abs(t - v);
            if (d < tol && (!best || d < best.d)) best = { i, lato, d };
        });
    });
    return best;
}
function bindCanvas() {
    let drag = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return e.clientX - r.left; };
    cv.addEventListener('pointerdown', e => {
        if (!E.buf) return;
        const x = pos(e), t = xt(x), tol = 14 * E.buf.duration / E.W;
        cv.setPointerCapture(e.pointerId);
        const bc = bordoTaglio(t, tol);
        if (E.sel && Math.abs(t - E.sel.da) < tol) drag = { tipo: 'da' };
        else if (E.sel && Math.abs(t - E.sel.a) < tol) drag = { tipo: 'a' };
        else if (bc && !E.ro) { drag = { tipo: 'cut', i: bc.i, lato: bc.lato }; stop(); E.sel_cut = bc.i; }
        else drag = { tipo: 'nuova', x0: x, t0: t };
        e.preventDefault();
    });
    cv.addEventListener('pointermove', e => {
        const x = pos(e), t = xt(x);
        if (!drag) {
            if (!E.buf) return;
            const tol = 14 * E.buf.duration / E.W;
            const su = (E.sel && (Math.abs(t - E.sel.da) < tol || Math.abs(t - E.sel.a) < tol)) || (!E.ro && bordoTaglio(t, tol));
            cv.style.cursor = su ? 'ew-resize' : 'crosshair';
            return;
        }
        if (drag.tipo === 'cut') {
            const c = E.cuts[drag.i], dur = E.buf.duration;
            const prev = E.cuts[drag.i - 1], next = E.cuts[drag.i + 1];
            let v = t; const snap = 10 * dur / E.W;
            if (v < snap) v = 0; if (dur - v < snap) v = dur;
            if (drag.lato === 'da') c.da = Math.max(prev ? prev.a + 0.05 : 0, Math.min(v, c.a - 0.05));
            else c.a = Math.min(next ? next.da - 0.05 : dur, Math.max(v, c.da + 0.05));
            E.dirty = true; draw(); renderDurate();
            return;
        }
        if (drag.tipo === 'nuova') {
            if (Math.abs(x - drag.x0) < 5) return;
            E.sel = { da: Math.min(drag.t0, t), a: Math.max(drag.t0, t) }; E.sel_cut = -1;
        } else if (drag.tipo === 'da') { E.sel.da = Math.min(t, E.sel.a - 0.05); }
        else { E.sel.a = Math.max(t, E.sel.da + 0.05); }
        // vicino ai bordi aggancia inizio/fine brano
        if (E.sel) { const snap = 10 * E.buf.duration / E.W; if (E.sel.da < snap) E.sel.da = 0; if (E.buf.duration - E.sel.a < snap) E.sel.a = E.buf.duration; }
        draw(); renderSel();
    });
    const up = e => {
        if (!drag) return;
        const x = pos(e), t = xt(x);
        if (drag.tipo === 'nuova' && Math.abs(x - drag.x0) < 5) {
            const ic = E.cuts.findIndex(c => t >= c.da && t <= c.a);
            E.sel = null; E.sel_cut = ic;
            if (ic < 0) E.cur = t;
            if (E.playMode === 'orig' && ic < 0) tgPlayOrig();
            renderCuts(); renderSel(); draw();
        }
        if (drag.tipo === 'cut') { renderCuts(); renderDurate(); }
        drag = null;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
}

window.tgZoom = function (d) {
    const i = Math.max(0, Math.min(ZOOM.length - 1, ZOOM.indexOf(E.zoom) + d));
    if (ZOOM[i] === E.zoom) return;
    const centro = (wrap.scrollLeft + wrap.clientWidth / 2) / E.W;
    E.zoom = ZOOM[i]; sizeCanvas();
    const fuoco = E.sel ? (E.sel.da + E.sel.a) / 2 / E.buf.duration : (E.playMode ? null : (E.cur > 0 ? E.cur / E.buf.duration : centro));
    wrap.scrollLeft = (fuoco ?? centro) * E.W - wrap.clientWidth / 2;
};

function renderDurate() {
    const el = document.getElementById('tgDurate'); if (!el || !E.buf) return;
    const p = tgPiano(E.cuts, E.buf.duration);
    const base = E.prev && E.prev.length ? `Originale ${fmt(E.orig.duration)} &nbsp;→&nbsp; Brano modificato ${fmt(E.buf.duration)}` : `Originale ${fmt(E.buf.duration)}`;
    el.innerHTML = `${base} &nbsp;→&nbsp; <em>Risultato ${fmt(p.durata)}</em>` +
        (E.cuts.length ? ` <span style="color:#a33">(− ${fmt(E.buf.duration - p.durata)})</span>` : '');
}
function renderFade() {
    const el = document.getElementById('tgFadeRow'); if (!el) return;
    el.innerHTML = SFUMATURE.map(f => `<button class="tg-chip${E.fade === f ? ' on' : ''}" onclick="tgSetFade(${f})">${f === 0 ? '0 · netto' : String(f).replace('.', ',') + ' s'}</button>`).join('');
}
window.tgSetFade = f => { E.fade = f; renderFade(); };

function renderSel() {
    const el = document.getElementById('tgSelBox'); if (!el) return;
    if (!E.sel) { el.innerHTML = ''; return; }
    const s = E.sel, nud = (lato, d, txt) => `<button class="tg-btn tg-sm" onclick="tgNudge('${lato}',${d})">${txt}</button>`;
    el.innerHTML = `<div class="tg-sel">
        <b>Parte da togliere:</b> da <input class="tg-time" value="${fmt(s.da, 1)}" onchange="tgTempo('sel','da',this)"> a <input class="tg-time" value="${fmt(s.a, 1)}" onchange="tgTempo('sel','a',this)"> &nbsp;<span style="color:#777">(${(s.a - s.da).toFixed(1).replace('.', ',')} s)</span><br>
        <span class="tg-nud">Inizio ${nud('da', -0.5, '«')}${nud('da', -0.1, '‹')}${nud('da', 0.1, '›')}${nud('da', 0.5, '»')}</span>
        <span class="tg-nud">Fine ${nud('a', -0.5, '«')}${nud('a', -0.1, '‹')}${nud('a', 0.1, '›')}${nud('a', 0.5, '»')}</span>
        <div class="tg-row">
          <button class="tg-btn tg-sm" onclick="tgPlaySel()">${tgI('play')}Ascolta selezione</button>
          ${E.ro ? '' : `<button class="tg-btn red" onclick="tgTaglia()">${tgI('forbici')}Taglia questa parte</button>`}
          <button class="tg-btn tg-sm" onclick="tgDesel()">Annulla</button>
        </div></div>`;
}
window.tgNudge = (lato, d) => {
    if (!E.sel) return;
    const dur = E.buf.duration;
    if (lato === 'da') E.sel.da = Math.max(0, Math.min(E.sel.a - 0.05, E.sel.da + d));
    else E.sel.a = Math.min(dur, Math.max(E.sel.da + 0.05, E.sel.a + d));
    renderSel(); draw();
};
// "2:19", "2:19.5", "2:19,5", "139.5" -> secondi
function parseTempo(v) {
    v = String(v || '').trim().replace(',', '.');
    if (!v) return null;
    let m = v.match(/^(\d+):(\d{1,2}(?:\.\d+)?)$/);
    if (m) return +m[1] * 60 + +m[2];
    m = v.match(/^(\d+(?:\.\d+)?)$/);
    return m ? +m[1] : null;
}
window.tgInfo = function () { const g = document.getElementById('tgGuida'); g.style.display = g.style.display === 'none' ? '' : 'none'; };
window.tgDaInput = function () {
    const dur = E.buf.duration, iDa = document.getElementById('tgInDa'), iA = document.getElementById('tgInA');
    let da = parseTempo(iDa.value), a = iA.value.trim() === '' || /^fine$/i.test(iA.value.trim()) ? dur : parseTempo(iA.value);
    if (iDa.value.trim() === '' || /^inizio$/i.test(iDa.value.trim())) da = 0;
    iDa.classList.toggle('err', da === null || da > dur); iA.classList.toggle('err', a === null);
    if (da === null || a === null || da > dur) { toast('Scrivi i minuti così: 2:19 oppure 2:19.5'); return; }
    a = Math.min(dur, a);
    if (a - da < 0.05) { toast('La fine deve venire dopo l\'inizio'); return; }
    stop(); E.sel = { da, a }; E.sel_cut = -1; E.cur = da; renderSel(); draw();
    wrap.scrollLeft = tx(da) - wrap.clientWidth / 3;
};
window.tgTempo = function (chi, lato, el) {
    const dur = E.buf.duration, t = parseTempo(el.value);
    const obj = chi === 'sel' ? E.sel : E.cuts[chi];
    if (!obj || t === null || t < 0 || t > dur) { el.classList.add('err'); toast('Scrivi i minuti così: 2:19 oppure 2:19.5'); return; }
    const altro = lato === 'da' ? obj.a : obj.da;
    if (lato === 'da' ? t >= altro - 0.05 : t <= altro + 0.05) { el.classList.add('err'); toast('La fine deve venire dopo l\'inizio'); return; }
    obj[lato] = t;
    if (chi !== 'sel') { E.cuts = tgNorm(E.cuts, dur); E.dirty = true; stop(); renderCuts(); renderDurate(); }
    else renderSel();
    draw();
};
function posAttuale() { return E.playMode ? playPosOrig() : E.cur; }
window.tgSegna = function (lato) {
    const t = posAttuale(), dur = E.buf.duration;
    if (!E.sel) E.sel = lato === 'da' ? { da: t, a: dur } : { da: 0, a: t };
    else if (lato === 'da') E.sel.da = t; else E.sel.a = t;
    if (E.sel.a < E.sel.da) { const x = E.sel.a; E.sel.a = E.sel.da; E.sel.da = x; }
    if (E.sel.a - E.sel.da < 0.05) E.sel.a = Math.min(dur, E.sel.da + 0.05);
    E.sel_cut = -1; renderSel(); draw();
    toast(lato === 'da' ? 'Inizio della parte da togliere: ' + fmt(t, 1) : 'Fine della parte da togliere: ' + fmt(t, 1));
};
window.tgRapido = function (tipo) {
    const t = posAttuale(), dur = E.buf.duration;
    if (tipo === 'inizio' ? t < 0.1 : t > dur - 0.1) { toast('Sposta prima il cursore nel punto in cui tagliare'); return; }
    stop();
    E.sel = tipo === 'inizio' ? { da: 0, a: t } : { da: t, a: dur };
    renderSel(); draw();
};
window.tgDesel = () => { E.sel = null; renderSel(); draw(); };

window.tgTaglia = function () {
    if (!E.sel || E.ro) return;
    const dur = E.buf.duration;
    if (E.sel.a - E.sel.da >= dur - 0.2) { toast('Non puoi togliere tutto il brano'); return; }
    E.cuts = tgNorm([...E.cuts, { da: E.sel.da, a: E.sel.a, f: E.fade }], dur);
    E.sel_cut = E.cuts.findIndex(c => c.da <= E.sel.da + 0.01 && c.a >= E.sel.a - 0.01);
    E.sel = null; E.dirty = true; stop();
    renderSel(); renderCuts(); renderDurate(); draw();
    toast('Taglio aggiunto — ascolta la giunzione');
};

function renderCuts() {
    const el = document.getElementById('tgCuts'); if (!el) return;
    if (!E.cuts.length) { el.innerHTML = `<div class="tg-hint" style="margin:0">Nessun taglio. Il brano si ascolta per intero.</div>`; return; }
    const dur = E.buf.duration;
    el.innerHTML = E.cuts.map((c, i) => {
        const dove = c.da <= 0.05 ? 'inizio' : (c.a >= dur - 0.05 ? 'fine' : 'in mezzo');
        const desc = c.f === 0 ? 'taglio netto' : dove === 'inizio' ? 'il brano parte sfumando' : dove === 'fine' ? 'il brano finisce sfumando' : 'dissolvenza incrociata';
        return `<div class="tg-cut${i === E.sel_cut ? ' on' : ''}" onclick="tgSelCut(${i})">
          <div class="tg-cut-t" onclick="event.stopPropagation()">${tgI('forbici')} da ${E.ro ? fmt(c.da, 1) : `<input class="tg-time" value="${fmt(c.da, 1)}" onchange="tgTempo(${i},'da',this)">`} a ${E.ro ? fmt(c.a, 1) : `<input class="tg-time" value="${fmt(c.a, 1)}" onchange="tgTempo(${i},'a',this)">`} <span style="color:#888;font-weight:700">· ${(c.a - c.da).toFixed(1).replace('.', ',')} s tolti · ${dove}</span></div>
          <div class="tg-row" style="margin-top:6px" onclick="event.stopPropagation()">
            <span class="tg-lbl">Sfumatura</span>
            ${SFUMATURE.map(f => `<button class="tg-chip${Math.abs(c.f - f) < 0.01 ? ' on' : ''}" ${E.ro ? 'disabled' : ''} onclick="tgCutFade(${i},${f})">${f === 0 ? 'netto' : String(f).replace('.', ',')}</button>`).join('')}
            <span class="tg-lbl">s · ${desc}</span>
          </div>
          <div class="tg-row" style="margin-top:6px" onclick="event.stopPropagation()">
            <button class="tg-btn tg-sm" onclick="tgPlayGiunz(${i})">${tgI('cuffie')}Ascolta il punto di taglio</button>
            ${E.ro ? '' : `<button class="tg-btn tg-sm" onclick="tgModCut(${i})">${tgI('matita')}Modifica</button><button class="tg-btn tg-sm" onclick="tgDelCut(${i})">${tgI('cestino')}Togli</button>`}
          </div></div>`;
    }).join('');
}
window.tgSelCut = i => {
    E.sel_cut = i; renderCuts(); draw();
    const c = E.cuts[i]; wrap.scrollLeft = tx((c.da + c.a) / 2) - wrap.clientWidth / 2;
};
window.tgCutFade = (i, f) => { if (E.ro) return; E.cuts[i].f = f; E.dirty = true; stop(); renderCuts(); renderDurate(); draw(); };
window.tgDelCut = i => { E.cuts.splice(i, 1); E.sel_cut = -1; E.dirty = true; stop(); renderCuts(); renderDurate(); draw(); };
window.tgModCut = i => {
    const c = E.cuts.splice(i, 1)[0]; E.sel = { da: c.da, a: c.a }; E.fade = c.f; E.sel_cut = -1; E.dirty = true; stop();
    renderFade(); renderSel(); renderCuts(); renderDurate(); draw();
};

// ── Riproduzione nell'editor ──────────────────────────────────────
function ctx() {
    if (!E.ctx || E.ctx.state === 'closed') { const C = window.AudioContext || window.webkitAudioContext; E.ctx = new C(); }
    if (E.ctx.state === 'suspended') E.ctx.resume();
    return E.ctx;
}
function stop() {
    if (E.node) { try { E.node.onended = null; E.node.stop(); } catch (e) {} E.node = null; }
    if (E.playMode === 'orig') E.cur = playPosOrig();
    E.playMode = null; cancelAnimationFrame(E.raf);
    const b = document.getElementById('tgPlayRes'); if (b) b.innerHTML = tgI('play') + 'Ascolta risultato';
    const c = document.getElementById('tgPlayCur'); if (c) c.innerHTML = tgI('play') + 'Ascolta dal cursore';
    draw();
}
window.tgStop = stop;
function playBuf(buffer, off, durata, mode) {
    stop();
    const c = ctx(), n = c.createBufferSource();
    n.buffer = buffer; n.connect(c.destination);
    n.start(0, Math.max(0, off), durata > 0 ? durata : undefined);
    E.node = n; E.playMode = mode; E.playT0 = c.currentTime; E.playOff = off;
    E.playEnd = durata > 0 ? off + durata : buffer.duration;
    n.onended = () => { if (E.node === n) { E.node = null; const m = E.playMode; E.playMode = null; if (m === 'orig') E.cur = Math.min(E.playEnd, E.buf.duration); stop(); } };
    const loop = () => { draw(); if (E.playMode) E.raf = requestAnimationFrame(loop); };
    E.raf = requestAnimationFrame(loop);
}
function playPosOut() { return E.playOff + (E.ctx ? E.ctx.currentTime - E.playT0 : 0); }
function playPosOrig() {
    if (!E.playMode) return E.cur;
    const t = Math.min(playPosOut(), E.playEnd);
    return E.playMode === 'orig' ? t : tgOutToOrig(E.playRes.piano, t);
}
window.tgPlayOrig = function () {
    if (E.playMode === 'orig') { stop(); return; }
    playBuf(E.buf, E.cur, 0, 'orig');
    const c = document.getElementById('tgPlayCur'); if (c) c.innerHTML = tgI('pausa') + 'Pausa';
};
window.tgPlaySel = function () { if (!E.sel) return; E.cur = E.sel.da; playBuf(E.buf, E.sel.da, E.sel.a - E.sel.da, 'orig'); };
function renderPul() {
    const el = document.getElementById('tgPulBox'); if (!el) return;
    const p = E.pul, dis = E.ro ? 'disabled' : '';
    const ch = (on, txt, fn) => `<button class="tg-chip${on ? ' on' : ''}" ${dis} onclick="${fn}">${txt}</button>`;
    el.innerHTML = `<div class="tg-box-t">${tgI('pulisci')}Pulizia audio <span class="tg-lbl" style="font-weight:700">· vale per tutto il brano, l'originale resta intatto</span></div>
      <div class="tg-row" style="margin-top:6px"><span class="tg-lbl" style="min-width:120px">Fruscio / rumore</span>
        ${['Nessuna', 'Leggera', 'Media', 'Forte'].map((t, i) => ch(p.hiss === i, t, `tgSetPul('hiss',${i})`)).join('')}</div>
      <div class="tg-row"><span class="tg-lbl" style="min-width:120px">Rimbombo / ronzio</span>
        ${ch(!p.rumble, 'No', "tgSetPul('rumble',false)")}${ch(p.rumble, 'Togli bassi sotto 70 Hz', "tgSetPul('rumble',true)")}</div>
      <div class="tg-row"><span class="tg-lbl" style="min-width:120px">Volume</span>
        ${ch(!p.norm, 'Originale', "tgSetPul('norm',false)")}${ch(p.norm, 'Uniforme e più alto', "tgSetPul('norm',true)")}</div>
      <div class="tg-row">
        ${E.ro ? '' : `<button class="tg-btn tg-sm" onclick="tgTogliSilenzi()">${tgI('forbici')}Togli silenzi a inizio e fine</button>`}
        <span style="flex:1"></span>
        <span class="tg-lbl">Confronta dal cursore:</span>
        <button class="tg-btn tg-sm" onclick="tgConfronta(false)">${tgI('play')}Prima</button>
        <button class="tg-btn tg-sm pri" onclick="tgConfronta(true)">${tgI('play')}Dopo</button>
      </div>
      <div class="tg-hint" id="tgPulStato">Per il fruscio dei dischi vecchi di solito basta "Media"; "Forte" può rendere il suono un po' metallico.</div>`;
}
window.tgSetPul = function (k, v) { if (E.ro) return; E.pul[k] = v; E.dirty = true; stop(); renderPul(); };
window.tgTogliSilenzi = function () {
    const dur = E.buf.duration, s = tgSilenzi(E.buf), nuovi = [];
    if (s.inizio > 0.15) nuovi.push({ da: 0, a: Math.max(0, s.inizio - 0.05), f: 0 });
    if (dur - s.fine > 0.15) nuovi.push({ da: Math.min(dur, s.fine + 0.1), a: dur, f: 0 });
    if (!nuovi.length) { toast('Nessun silenzio da togliere'); return; }
    E.cuts = tgNorm([...E.cuts, ...nuovi], dur); E.dirty = true; stop();
    renderCuts(); renderDurate(); draw();
    toast('Silenzi tolti: ' + nuovi.map(c => (c.a - c.da).toFixed(1).replace('.', ',') + ' s').join(' + '));
};
async function pulito() {
    const st = document.getElementById('tgPulStato');
    const r = await tgPulisci(E.buf, E.pul, f => { if (st) st.textContent = 'Pulisco il brano… ' + Math.round(f * 100) + '%'; });
    if (st && tgPulNorm(E.pul)) st.innerHTML = tgI('ok') + ' Pulizia pronta';
    return r;
}
window.tgConfronta = async function (dopo) {
    ctx(); stop();
    const t = E.cur;
    if (!dopo) { playBuf(E.buf, t, 10, 'orig'); return; }
    if (!tgPulNorm(E.pul)) { toast('Scegli prima almeno una pulizia'); return; }
    const p = await pulito();
    playBuf(tgAudioBuffer({ sampleRate: p.sampleRate, channels: Array.from({ length: p.numberOfChannels }, (_, c) => p.getChannelData(c)), length: p.length }), t, 10, 'orig');
};
async function risultato() {
    const k = JSON.stringify(E.cuts) + JSON.stringify(tgPulNorm(E.pul));
    if (!E.playRes || E.playRes.k !== k) { const src = await pulito(); const r = tgRender(src, E.cuts); E.playRes = { k, piano: r.piano, ab: tgAudioBuffer(r) }; }
    return E.playRes;
}
window.tgPlayRis = async function (da) {
    if (E.playMode === 'ris' && !da) { stop(); return; }
    ctx();
    const r = await risultato();
    playBuf(r.ab, da || 0, 0, 'ris');
    const b = document.getElementById('tgPlayRes'); if (b) b.innerHTML = tgI('stop') + 'Ferma';
};
window.tgPlayGiunz = async function (i) {
    ctx();
    const r = await risultato(), c = E.cuts[i], dur = E.buf.duration;
    E.sel_cut = i; renderCuts();
    const tOut = c.da <= 0.05 ? 0 : tgOrigToOut(r.piano, c.da);
    const da = Math.max(0, tOut - 5 - c.f / 2);
    playBuf(r.ab, da, (c.a >= dur - 0.05 ? c.f + 6 : 10 + c.f), 'ris');
};

function catenaEditor() {
    const l = { tagli: E.cuts.map(c => ({ da: +c.da.toFixed(3), a: +c.a.toFixed(3), f: c.f })), pulizia: tgPulNorm(E.pul) };
    return [...(E.prev || []), l].filter(x => x.tagli.length || x.pulizia);
}
window.tgEsportaEditor = function () {
    stop();
    const nome = E.sheet ? String(E.sheet.name || '').replace(/^coreo[_\s]*/i, '').trim() : '';
    tgScaricaMp3(E.song, catenaEditor(), (nome ? nome + ' ' : '') + 'modificato');
};
window.tgSalva = async function () {
    if (E.ro) return;
    const btn = document.getElementById('tgSalva'); btn.disabled = true; btn.textContent = 'SALVO…';
    const st = tgDividi(catenaEditor());
    const lista = st.tagli;
    try {
        if (E.sheet) {
            // tagli della singola coreografia: salvati nel foglio insieme alla coreo
            // coreoData può essere stato sostituito (annulla): ritrova il foglio attuale
            const fogli = (coreoData && coreoData.sheets) || [];
            E.sheet = fogli.find(x => x.name === E.sheetName) || fogli[E.sheetIdx] || E.sheet;
            const prima = E.sheet.tagli, primaP = E.sheet.pulizia, primaS = E.sheet.passi;
            E.sheet.tagli = st.tagli; E.sheet.pulizia = st.pulizia; E.sheet.passi = st.passi;
            const ok = await salvaCoreo();
            if (!ok) { E.sheet.tagli = prima; E.sheet.pulizia = primaP; E.sheet.passi = primaS; throw new Error('salvataggio coreografia non riuscito'); }
            E.dirty = false;
            toast((st.tagli.length || st.pulizia || st.passi.length) ? '✓ Modifiche salvate per questa coreografia' : '✓ Coreografia con brano originale');
            if (window.tgDopoSalvaCoreo) tgDopoSalvaCoreo();
            tgChiudi(true);
        } else {
            const r = await fetch(`/api/run-sql?action=save-tagli&id=${E.song.id}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(st)
            });
            const d = await r.json().catch(() => ({}));
            if (!r.ok || d.ok === false) throw new Error(d.error || r.status);
            E.song.tagli = d.tagli || null; E.song.pulizia = d.pulizia || null; E.song.passi = d.passi || null;
            (sharedSongs || []).forEach(x => { if (x.id === E.song.id) { x.tagli = E.song.tagli; x.pulizia = E.song.pulizia; x.passi = E.song.passi; } });
            E.dirty = false;
            toast(tgCatena(E.song).length ? '✓ Modifiche salvate: il brano si ascolta già modificato' : '✓ Brano ripristinato originale');
            const q = queue[queueIdx];
            if (q && q.id === E.song.id && !q._coreo) { const was = !audio.paused; audio.src = tgSorgente(E.song); if (was) audio.play().catch(() => {}); }
            if (typeof renderSongLists === 'function') renderSongLists();
            tgChiudi(true);
        }
    } catch (e) { toast('Errore: ' + e.message); }
    if (btn) { btn.disabled = false; btn.innerHTML = tgI('salva') + 'Salva'; }
};
})();
