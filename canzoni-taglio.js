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
.tg-durate em{font-style:normal;color:#1db954}
.tg-wrap{position:relative;overflow-x:auto;overflow-y:hidden;border:1.5px solid #e4e4e4;border-radius:12px;background:#fafafa;touch-action:pan-x;-webkit-overflow-scrolling:touch}
.tg-wrap canvas{display:block;touch-action:none;cursor:crosshair}
.tg-load{padding:50px 10px;text-align:center;color:#888;font-weight:800;font-size:13px}
.tg-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px}
.tg-btn{padding:9px 12px;border-radius:10px;border:2px solid #e0e0e0;background:#fff;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit;color:#333}
.tg-btn.pri{background:#1db954;border-color:#1db954;color:#fff}
.tg-btn.red{background:#e74c3c;border-color:#e74c3c;color:#fff}
.tg-btn:disabled{opacity:.4;cursor:default}
.tg-sm{padding:5px 9px;font-size:12px;border-radius:8px}
.tg-lbl{font-size:12px;font-weight:800;color:#777}
.tg-sel{margin-top:10px;padding:10px;border-radius:12px;background:#eef5ff;border:1.5px solid #cfe0ff;font-size:13px;font-weight:700;color:#2b4d80}
.tg-sel .tg-nud{display:inline-flex;align-items:center;gap:3px;margin:4px 8px 0 0}
.tg-chip{padding:5px 9px;border-radius:14px;border:1.5px solid #ddd;background:#fff;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;color:#555}
.tg-chip.on{background:#1db954;border-color:#1db954;color:#fff}
.tg-h3{font-size:13px;font-weight:900;margin:16px 0 6px;color:#333}
.tg-cut{border:1.5px solid #f3c9c4;background:#fff6f5;border-radius:12px;padding:9px 10px;margin-bottom:8px}
.tg-cut.on{border-color:#e74c3c;box-shadow:0 0 0 2px rgba(231,76,60,.18)}
.tg-cut-t{font-size:13px;font-weight:800;color:#a33;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.tg-foot{display:flex;gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1.5px solid #eee;background:#fff}
.tg-foot .tg-btn{flex:1;padding:12px}
.tg-info{width:32px;height:32px;border-radius:50%;border:2px solid #1db954;background:#fff;color:#1db954;font-weight:900;font-style:italic;font-family:Georgia,serif;font-size:16px;cursor:pointer;flex-shrink:0}
.tg-guida{background:#f4fbf6;border-bottom:1.5px solid #cdebd6;padding:10px 14px;font-size:13px;font-weight:600;color:#335;line-height:1.5;margin-bottom:10px}
.tg-guida b{display:inline-flex;width:20px;height:20px;border-radius:50%;background:#1db954;color:#fff;align-items:center;justify-content:center;font-size:11px;margin-right:6px}
.tg-legenda{display:flex;flex-wrap:wrap;gap:12px;margin-top:6px;font-size:11px;font-weight:800;color:#666}
.tg-legenda span{display:inline-flex;align-items:center;gap:5px}
.tg-legenda i{display:inline-block;width:14px;height:10px;border-radius:2px}
.tg-box{margin-top:10px;padding:10px 12px;border:1.5px solid #eee;border-radius:12px}
.tg-box-t{font-size:13px;font-weight:900;color:#333}
.tg-time{width:78px;padding:6px 8px;border-radius:8px;border:2px solid #cfd8e3;font-size:13px;font-weight:800;font-family:inherit;text-align:center}
.tg-time.err{border-color:#e74c3c}
.tg-hint{font-size:12px;color:#888;font-weight:600;margin-top:6px;line-height:1.4}
`;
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
const _urls = new Map(); // chiave id|tagli -> objectURL
function tgChiave(s) { return s.id + '|' + JSON.stringify(tgLista(s)); }
async function tgUrlTagliato(s) {
    const k = tgChiave(s);
    if (_urls.has(k)) return _urls.get(k);
    const buf = await tgDecode(s.url);
    const url = URL.createObjectURL(tgWav(tgRender(buf, tgLista(s))));
    _urls.set(k, url);
    for (const [kk, u] of _urls) if (_urls.size > 3 && kk !== k && audio.src !== u) { URL.revokeObjectURL(u); _urls.delete(kk); }
    return url;
}

// ── Aggancio al player principale ─────────────────────────────────
// Ritorna l'URL da riprodurre subito; se il brano ha tagli lo sostituisce appena pronto
window.tgSorgente = function (s) {
    const tagli = tgLista(s);
    if (!tagli.length || !s.url) return s.url;
    const k = tgChiave(s);
    if (_urls.has(k)) return _urls.get(k);
    const piano0 = tgPiano(tagli, 36000);
    const primo = piano0.cuts[0];
    const salta = primo && primo.da <= 0.05 ? primo.a : 0;
    if (salta) audio.addEventListener('loadedmetadata', () => { if (audio.src === s.url || audio.currentSrc === s.url) audio.currentTime = salta; }, { once: true });
    tgUrlTagliato(s).then(url => {
        const q = queue[queueIdx]; if (!q || (q !== s && (q.id !== s.id || tgChiave(q) !== k))) return;
        const dur = audio.duration && isFinite(audio.duration) ? audio.duration : 36000;
        const t = tgOrigToOut(tgPiano(tagli, dur), audio.currentTime || 0);
        const suonava = !audio.paused;
        audio.src = url;
        audio.addEventListener('loadedmetadata', () => { audio.currentTime = Math.max(0, t); audio.playbackRate = currentSpeed; }, { once: true });
        if (suonava) audio.play().catch(() => {});
    }).catch(e => { console.warn('tagli:', e); toast('Tagli non applicati: ' + e.message); });
    return s.url;
};
window.tgApplicaBuffer = function (buf, s) {
    const tagli = tgLista(s);
    return tagli.length ? tgAudioBuffer(tgRender(buf, tagli)) : buf;
};
window.tgHaTagli = s => tgLista(s).length > 0;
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
        <div class="tg-tit"><b>✂️ Taglia brano</b><span id="tgTitolo"></span></div>
        <button class="tg-info" onclick="tgInfo()" title="Come si taglia">i</button></div>
        <div class="tg-guida" id="tgGuida" style="display:none">
          <div><b>1</b> Scegli la parte da <u>togliere</u>: trascina sulla forma d'onda, scrivi i minuti (es. 2:19 o 2:19.5), premi <i>Inizio qui</i> / <i>Fine qui</i> mentre ascolti, oppure usa i tagli rapidi.</div>
          <div><b>2</b> Scegli la sfumatura (0 = taglio netto).</div>
          <div><b>3</b> Premi <span style="color:#c0392b;font-weight:900">✂️ Taglia</span>, ascolta il punto di taglio e poi <span style="color:#1db954;font-weight:900">💾 Salva</span>. L'originale resta sempre intatto.</div>
          <div><b>✋</b> Per regolare un taglio già fatto trascina i suoi bordi rossi sulla forma d'onda, oppure correggi i minuti nella lista "Tagli fatti".</div>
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
    let iniziali = tgLista(s);
    if (opt && opt.coreo && typeof coreoData !== 'undefined' && coreoData && coreoData.sheets && coreoData.sheets[coreoSheetIdx]) {
        E.sheet = coreoData.sheets[coreoSheetIdx];
        E.sheetIdx = coreoSheetIdx; E.sheetName = E.sheet.name;
        E.ro = !!coreoReadOnly;
        if (Array.isArray(E.sheet.tagli)) iniziali = E.sheet.tagli;
    }
    E.cuts = iniziali.map(t => ({ ...t })); E.sel = null; E.cur = 0; E.sel_cut = -1; E.zoom = 1; E.buf = null; E.dirty = false;
    const nomeFoglio = E.sheet ? String(E.sheet.name || '').replace(/^coreo[_\s]*/i, '').trim() || 'Coreografia' : '';
    document.getElementById('tgTitolo').textContent = (s.titolo || '') + (s.artista ? ' — ' + s.artista : '') + (E.sheet ? ' · coreo: ' + nomeFoglio : '');
    document.getElementById('tgBody').innerHTML = `<div class="tg-load">⏳ Carico la forma d'onda…</div>`;
    document.getElementById('tgFoot').innerHTML = '';
    ov.classList.add('open');
    if (!audio.paused) { audio.pause(); if (typeof updatePlayBtn === 'function') updatePlayBtn(true); }
    try { E.buf = await tgDecode(s.url); }
    catch (e) { document.getElementById('tgBody').innerHTML = `<div class="tg-load">Impossibile leggere l'audio: ${esc(e.message)}</div>`; return; }
    if (E.song !== s) return;
    E.cuts = tgNorm(E.cuts, E.buf.duration);
    layout();
};

window.tgChiudi = function (forza) {
    if (!forza && E.dirty && !E.ro) {
        if (!confirm('Hai tagli non salvati. Uscire senza salvare?')) return;
    }
    stop(); ov.classList.remove('open'); E.buf = null; E.peaks = null;
};

function layout() {
    const body = document.getElementById('tgBody');
    body.innerHTML = `
      <div class="tg-durate" id="tgDurate"></div>
      <div class="tg-wrap" id="tgWrap"><canvas id="tgCv"></canvas></div>
      <div class="tg-legenda">
        <span><i style="background:#1db954"></i>rimane</span>
        <span><i style="background:repeating-linear-gradient(45deg,#f6c3bd 0 3px,#e74c3c 3px 5px)"></i>tolto</span>
        <span><i style="background:#f39c12;height:3px"></i>sfumatura</span>
        <span><i style="background:rgba(52,120,246,.45)"></i>selezione</span>
        <span><i style="background:#111;width:3px"></i>cursore</span>
      </div>
      <div class="tg-box">
        <div class="tg-box-t">🎧 Ascolta e posizionati</div>
        <div class="tg-row" style="margin-top:4px">
          <button class="tg-btn tg-sm" id="tgPlayCur" onclick="tgPlayOrig()">▶ Ascolta dal cursore</button>
          <button class="tg-btn tg-sm" onclick="tgStop()">■ Stop</button>
          <span class="tg-lbl">Cursore <b id="tgCurT" style="color:#111">0:00.0</b></span>
          <span style="flex:1"></span>
          <span class="tg-lbl">Zoom</span>
          <button class="tg-btn tg-sm" onclick="tgZoom(-1)">−</button>
          <span class="tg-lbl" id="tgZoomL">1×</span>
          <button class="tg-btn tg-sm" onclick="tgZoom(1)">+</button>
        </div>
        <div class="tg-hint">Tocca la forma d'onda per spostare il cursore. Trascina i bordi rossi di un taglio per spostarlo.</div>
      </div>
      <div class="tg-box" ${E.ro ? 'style="display:none"' : ''}>
        <div class="tg-box-t">✂️ Cosa vuoi togliere?</div>
        <div class="tg-row" style="margin-top:4px">
          <button class="tg-btn tg-sm" onclick="tgSegna('da')">⟦ Inizio qui</button>
          <button class="tg-btn tg-sm" onclick="tgSegna('a')">Fine qui ⟧</button>
          <span class="tg-lbl">segna inizio e fine della parte da togliere, anche mentre ascolti</span>
        </div>
        <div class="tg-row">
          <button class="tg-btn tg-sm" onclick="tgRapido('inizio')">⏮ Togli dall'inizio al cursore</button>
          <button class="tg-btn tg-sm" onclick="tgRapido('fine')">Togli dal cursore alla fine ⏭</button>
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
      <div class="tg-box">
        <div class="tg-box-t">〰️ Sfumatura dei nuovi tagli</div>
        <div class="tg-row" id="tgFadeRow" style="margin-top:4px"></div>
        <div class="tg-hint">In mezzo: le due parti si sovrappongono sfumando. All'inizio: il brano entra sfumando. Alla fine: esce sfumando. 0 = taglio netto.</div>
      </div>
      <div class="tg-h3">Tagli fatti</div>
      <div id="tgCuts"></div>`;
    const foot = document.getElementById('tgFoot');
    foot.innerHTML = `<button class="tg-btn" id="tgPlayRes" onclick="tgPlayRis(0)">▶ Ascolta risultato</button>` +
        (E.ro ? '' : `<button class="tg-btn pri" id="tgSalva" onclick="tgSalva()">💾 Salva tagli</button>`);
    wrap = document.getElementById('tgWrap'); cv = document.getElementById('tgCv');
    bindCanvas();
    window.addEventListener('resize', onResize);
    renderFade(); renderSel(); renderCuts(); renderDurate();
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
        g.fillStyle = tagliato ? '#e6b3ad' : '#1db954';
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
    el.innerHTML = `Originale ${fmt(E.buf.duration)} &nbsp;→&nbsp; <em>Con i tagli ${fmt(p.durata)}</em>` +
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
          <button class="tg-btn tg-sm" onclick="tgPlaySel()">▶ Ascolta selezione</button>
          ${E.ro ? '' : `<button class="tg-btn red" onclick="tgTaglia()">✂️ Taglia questa parte</button>`}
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
    toast('✂️ Taglio aggiunto — ascolta la giunzione');
};

function renderCuts() {
    const el = document.getElementById('tgCuts'); if (!el) return;
    if (!E.cuts.length) { el.innerHTML = `<div class="tg-hint" style="margin:0">Nessun taglio. Il brano si ascolta per intero.</div>`; return; }
    const dur = E.buf.duration;
    el.innerHTML = E.cuts.map((c, i) => {
        const dove = c.da <= 0.05 ? 'inizio' : (c.a >= dur - 0.05 ? 'fine' : 'in mezzo');
        const desc = c.f === 0 ? 'taglio netto' : dove === 'inizio' ? 'il brano parte sfumando' : dove === 'fine' ? 'il brano finisce sfumando' : 'dissolvenza incrociata';
        return `<div class="tg-cut${i === E.sel_cut ? ' on' : ''}" onclick="tgSelCut(${i})">
          <div class="tg-cut-t" onclick="event.stopPropagation()">✂️ da ${E.ro ? fmt(c.da, 1) : `<input class="tg-time" value="${fmt(c.da, 1)}" onchange="tgTempo(${i},'da',this)">`} a ${E.ro ? fmt(c.a, 1) : `<input class="tg-time" value="${fmt(c.a, 1)}" onchange="tgTempo(${i},'a',this)">`} <span style="color:#888;font-weight:700">· ${(c.a - c.da).toFixed(1).replace('.', ',')} s tolti · ${dove}</span></div>
          <div class="tg-row" style="margin-top:6px" onclick="event.stopPropagation()">
            <span class="tg-lbl">Sfumatura</span>
            ${SFUMATURE.map(f => `<button class="tg-chip${Math.abs(c.f - f) < 0.01 ? ' on' : ''}" ${E.ro ? 'disabled' : ''} onclick="tgCutFade(${i},${f})">${f === 0 ? 'netto' : String(f).replace('.', ',')}</button>`).join('')}
            <span class="tg-lbl">s · ${desc}</span>
          </div>
          <div class="tg-row" style="margin-top:6px" onclick="event.stopPropagation()">
            <button class="tg-btn tg-sm" onclick="tgPlayGiunz(${i})">🎧 Ascolta il punto di taglio</button>
            ${E.ro ? '' : `<button class="tg-btn tg-sm" onclick="tgModCut(${i})">✏️ Modifica</button><button class="tg-btn tg-sm" onclick="tgDelCut(${i})">🗑 Togli</button>`}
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
    const b = document.getElementById('tgPlayRes'); if (b) b.textContent = '▶ Ascolta risultato';
    const c = document.getElementById('tgPlayCur'); if (c) c.textContent = '▶ Ascolta dal cursore';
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
    const c = document.getElementById('tgPlayCur'); if (c) c.textContent = '⏸ Pausa';
};
window.tgPlaySel = function () { if (!E.sel) return; E.cur = E.sel.da; playBuf(E.buf, E.sel.da, E.sel.a - E.sel.da, 'orig'); };
function risultato() {
    const k = JSON.stringify(E.cuts);
    if (!E.playRes || E.playRes.k !== k) { const r = tgRender(E.buf, E.cuts); E.playRes = { k, piano: r.piano, ab: tgAudioBuffer(r) }; }
    return E.playRes;
}
window.tgPlayRis = function (da) {
    if (E.playMode === 'ris' && !da) { stop(); return; }
    const r = risultato();
    playBuf(r.ab, da || 0, 0, 'ris');
    const b = document.getElementById('tgPlayRes'); if (b) b.textContent = '⏸ Ferma';
};
window.tgPlayGiunz = function (i) {
    const r = risultato(), c = E.cuts[i], dur = E.buf.duration;
    E.sel_cut = i; renderCuts();
    const tOut = c.da <= 0.05 ? 0 : tgOrigToOut(r.piano, c.da);
    const da = Math.max(0, tOut - 5 - c.f / 2);
    playBuf(r.ab, da, (c.a >= dur - 0.05 ? c.f + 6 : 10 + c.f), 'ris');
};

window.tgSalva = async function () {
    if (E.ro) return;
    const btn = document.getElementById('tgSalva'); btn.disabled = true; btn.textContent = 'SALVO…';
    const lista = E.cuts.map(c => ({ da: +c.da.toFixed(3), a: +c.a.toFixed(3), f: c.f }));
    try {
        if (E.sheet) {
            // tagli della singola coreografia: salvati nel foglio insieme alla coreo
            // coreoData può essere stato sostituito (annulla): ritrova il foglio attuale
            const fogli = (coreoData && coreoData.sheets) || [];
            E.sheet = fogli.find(x => x.name === E.sheetName) || fogli[E.sheetIdx] || E.sheet;
            const prima = E.sheet.tagli;
            E.sheet.tagli = lista;
            const ok = await salvaCoreo();
            if (!ok) { E.sheet.tagli = prima; throw new Error('salvataggio coreografia non riuscito'); }
            E.dirty = false;
            toast(lista.length ? '✓ Tagli salvati per questa coreografia' : '✓ Coreografia con brano intero');
            if (window.tgDopoSalvaCoreo) tgDopoSalvaCoreo();
            tgChiudi(true);
        } else {
            const r = await fetch(`/api/run-sql?action=save-tagli&id=${E.song.id}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tagli: lista })
            });
            const d = await r.json().catch(() => ({}));
            if (!r.ok || d.ok === false) throw new Error(d.error || r.status);
            E.song.tagli = d.tagli || null;
            (sharedSongs || []).forEach(x => { if (x.id === E.song.id) x.tagli = E.song.tagli; });
            E.dirty = false;
            toast(E.cuts.length ? '✓ Tagli salvati: il brano si ascolta già tagliato' : '✓ Brano ripristinato per intero');
            const q = queue[queueIdx];
            if (q && q.id === E.song.id && !q._coreo) { const was = !audio.paused; audio.src = tgSorgente(E.song); if (was) audio.play().catch(() => {}); }
            if (typeof renderSongLists === 'function') renderSongLists();
            tgChiudi(true);
        }
    } catch (e) { toast('Errore: ' + e.message); }
    if (btn) { btn.disabled = false; btn.textContent = '💾 Salva tagli'; }
};
})();
