// Trova il mio telefono: pannello (link Apple/Google + squillo via push) e allarme sui dispositivi con Listando aperta.
(function () {
    const email = localStorage.getItem('userEmail');
    if (!email || window.__trovaInit) return;
    window.__trovaInit = true;

    const SB_URL = 'https://eejdpophfxsrqdvsucye.supabase.co';
    const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVlamRwb3BoZnhzcnFkdnN1Y3llIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2NTMzMDQsImV4cCI6MjA5MzIyOTMwNH0.mpxbwlJyIdZgqKIdutHbLd85JR1P11yiglbYeApi17k';
    const DURATA_MS = 2 * 60 * 1000;
    const INTERVALLO_MS = 7000;

    const css = `
    .tr-ov { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 2000; display: none; align-items: flex-end; justify-content: center; }
    .tr-ov.open { display: flex; }
    .tr-sheet { background: #fff; border-radius: 26px 26px 0 0; width: 100%; max-width: 520px; max-height: 92vh; overflow-y: auto; padding: 20px 20px max(28px, env(safe-area-inset-bottom)); font-family: 'Segoe UI', system-ui, sans-serif; color: #111; box-sizing: border-box; }
    .tr-handle { width: 40px; height: 4px; background: #d8dddc; border-radius: 4px; margin: 0 auto 16px; }
    .tr-title { font-size: 19px; font-weight: 900; margin-bottom: 4px; }
    .tr-sub { font-size: 13px; color: #888; font-weight: 600; margin-bottom: 18px; line-height: 1.4; }
    .tr-label { font-size: 11px; font-weight: 900; color: #888; text-transform: uppercase; letter-spacing: .6px; margin: 4px 0 8px; }
    .tr-link { display: flex; align-items: center; gap: 12px; padding: 13px 14px; border-radius: 16px; border: 2px solid #f0f0f3; text-decoration: none; color: #111; margin-bottom: 8px; }
    .tr-link:active { background: #f7f7f9; }
    .tr-ico { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
    .tr-link b { display: block; font-size: 15px; font-weight: 900; }
    .tr-link small { display: block; font-size: 12px; color: #888; font-weight: 600; margin-top: 2px; }
    .tr-arrow { margin-left: auto; color: #bbb; font-weight: 900; }
    .tr-box { background: #f6f5ff; border-radius: 18px; padding: 14px; margin-top: 14px; }
    .tr-btn { width: 100%; padding: 15px; border-radius: 16px; border: none; background: #5856d6; color: #fff; font-weight: 900; font-size: 15px; cursor: pointer; font-family: inherit; }
    .tr-btn.stop { background: #ff3b30; animation: tr-pulse 1s ease-in-out infinite; }
    .tr-btn:disabled { opacity: .5; }
    .tr-stato { font-size: 13px; font-weight: 700; color: #5856d6; text-align: center; margin-top: 10px; min-height: 18px; }
    .tr-nota { font-size: 12px; color: #888; font-weight: 600; line-height: 1.45; margin-top: 10px; }
    .tr-close { width: 100%; padding: 13px; border-radius: 16px; border: 2px solid #e5e5ea; background: #fff; color: #999; font-weight: 800; font-size: 14px; cursor: pointer; font-family: inherit; margin-top: 14px; }
    .tr-alarm { position: fixed; inset: 0; z-index: 3000; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 24px; background: #ff3b30; color: #fff; font-family: 'Segoe UI', system-ui, sans-serif; text-align: center; padding: 24px; animation: tr-flash .8s steps(2) infinite; }
    .tr-alarm.open { display: flex; }
    .tr-alarm .big { font-size: 80px; animation: tr-shake .3s linear infinite; }
    .tr-alarm h2 { font-size: 26px; font-weight: 900; margin: 0; }
    .tr-alarm button { padding: 18px 40px; border-radius: 20px; border: none; background: #fff; color: #ff3b30; font-size: 20px; font-weight: 900; cursor: pointer; font-family: inherit; }
    @keyframes tr-pulse { 50% { transform: scale(1.02); } }
    @keyframes tr-flash { 50% { background: #c4001d; } }
    @keyframes tr-shake { 0%,100% { transform: rotate(-12deg); } 50% { transform: rotate(12deg); } }
    @media (prefers-color-scheme: dark) {
        .tr-sheet { background: #1c1c1e; color: #fff; }
        .tr-link { border-color: #2c2c2e; color: #fff; }
        .tr-box { background: #26253a; }
        .tr-close { background: #1c1c1e; border-color: #3a3a3c; }
    }`;

    const el = document.createElement('div');
    el.innerHTML = `
    <style>${css}</style>
    <div class="tr-ov" id="trOv">
      <div class="tr-sheet">
        <div class="tr-handle"></div>
        <div class="tr-title">📳 Trova il mio telefono</div>
        <div class="tr-sub">Per ritrovarlo anche in silenzioso e vederlo sulla mappa usa il servizio del tuo telefono.</div>
        <div class="tr-label">Servizi ufficiali</div>
        <a class="tr-link" href="https://www.icloud.com/find" target="_blank" rel="noopener">
          <span class="tr-ico" style="background:#f2f2f7">🍎</span>
          <span><b>iPhone · Dov'è</b><small>icloud.com/find · suona anche in silenzioso</small></span>
          <span class="tr-arrow">↗</span>
        </a>
        <a class="tr-link" href="https://www.google.com/android/find" target="_blank" rel="noopener">
          <span class="tr-ico" style="background:#e8f5e9">🤖</span>
          <span><b>Android · Trova dispositivo</b><small>google.com/android/find · suona anche in silenzioso</small></span>
          <span class="tr-arrow">↗</span>
        </a>
        <div class="tr-box">
          <div class="tr-label" style="margin-top:0">Fai suonare con Listando</div>
          <button class="tr-btn" id="trBtn">📳 Fai suonare i miei dispositivi</button>
          <div class="tr-stato" id="trStato"></div>
          <div class="tr-nota">Invia una notifica ogni 7 secondi per 2 minuti a tutti gli altri dispositivi dove hai attivato le notifiche di Listando. Se Listando è aperta, suona un allarme forte. ⚠️ In modalità silenziosa o Non disturbare la notifica non si sente.</div>
        </div>
        <button class="tr-close" id="trClose">Chiudi</button>
      </div>
    </div>
    <div class="tr-alarm" id="trAlarm">
      <div class="big">📳</div>
      <h2 id="trAlarmTxt">Ti stanno cercando!</h2>
      <button id="trFound">✓ Trovato</button>
    </div>`;
    document.body.appendChild(el);

    const $ = id => document.getElementById(id);
    let sb = null, canale = null, pronto = null;
    let timerSquillo = null, fineSquillo = 0;

    function client() {
        if (!sb && window.supabase) sb = window.supabase.createClient(SB_URL, SB_KEY);
        return sb;
    }

    async function nomeCanale() {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('trova:' + email.toLowerCase()));
        return 'trova-' + Array.from(new Uint8Array(buf)).slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    function collegaCanale() {
        if (pronto) return pronto;
        pronto = (async () => {
            const c = client();
            if (!c) return null;
            canale = c.channel(await nomeCanale(), { config: { broadcast: { self: false } } });
            canale
                .on('broadcast', { event: 'squilla' }, () => avviaAllarme())
                .on('broadcast', { event: 'stop' }, () => fermaAllarme(false))
                .on('broadcast', { event: 'trovato' }, () => { fermaSquillo(); stato('✅ Telefono trovato!'); fermaAllarme(false); })
                .subscribe();
            return canale;
        })();
        return pronto;
    }

    function invia(evento) {
        collegaCanale().then(c => c && c.send({ type: 'broadcast', event: evento, payload: { t: Date.now() } }));
    }

    // ── Allarme locale ─────────────────────────────────────────────
    let audioCtx = null, beepTimer = null;
    function avviaAllarme(testo) {
        $('trAlarmTxt').textContent = testo || 'Ti stanno cercando!';
        $('trAlarm').classList.add('open');
        if (beepTimer) return;
        try {
            audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            audioCtx.resume();
            const beep = () => {
                [0, 0.25, 0.5].forEach((d, i) => {
                    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
                    o.type = 'square';
                    o.frequency.value = i % 2 ? 1760 : 1320;
                    g.gain.value = 1;
                    o.connect(g).connect(audioCtx.destination);
                    o.start(audioCtx.currentTime + d);
                    o.stop(audioCtx.currentTime + d + 0.18);
                });
            };
            beep();
            beepTimer = setInterval(beep, 1000);
        } catch (_) {}
        if (navigator.vibrate) navigator.vibrate(Array(30).fill(400));
    }
    function fermaAllarme(notifica) {
        $('trAlarm').classList.remove('open');
        clearInterval(beepTimer); beepTimer = null;
        if (navigator.vibrate) navigator.vibrate(0);
        if (notifica) invia('trovato');
    }
    $('trFound').onclick = () => fermaAllarme(true);

    // ── Squillo verso gli altri dispositivi ───────────────────────
    function stato(t) { $('trStato').textContent = t; }

    async function mioEndpoint() {
        try {
            const reg = await navigator.serviceWorker?.getRegistration();
            const sub = await reg?.pushManager?.getSubscription();
            return sub?.endpoint || null;
        } catch { return null; }
    }

    async function inviaPush() {
        const c = client();
        const { data: { session } = {} } = c ? await c.auth.getSession() : {};
        const r = await fetch('/api/run-sql?action=trova-telefono', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, token: session?.access_token || null, escludi: await mioEndpoint() }),
        });
        return r.json();
    }

    async function avviaSquillo() {
        const btn = $('trBtn');
        btn.disabled = true;
        stato('Invio in corso…');
        await collegaCanale();
        let primo;
        try { primo = await inviaPush(); } catch (e) { primo = { ok: false, error: 'Errore di connessione' }; }
        btn.disabled = false;
        if (!primo.ok) { stato('⚠️ ' + (primo.error || 'Errore')); return; }
        if (!primo.sent) stato('Nessun altro dispositivo con le notifiche attive: suona solo dove Listando è aperta.');
        else stato(`📳 Sto facendo suonare ${primo.sent} dispositiv${primo.sent === 1 ? 'o' : 'i'}…`);
        invia('squilla');
        fineSquillo = Date.now() + DURATA_MS;
        btn.textContent = '⏹ Ferma';
        btn.classList.add('stop');
        timerSquillo = setInterval(() => {
            if (Date.now() > fineSquillo) { fermaSquillo(); stato('Squillo terminato.'); return; }
            invia('squilla');
            if (primo.sent) inviaPush().catch(() => {});
        }, INTERVALLO_MS);
    }

    function fermaSquillo(notifica) {
        if (!timerSquillo) return;
        clearInterval(timerSquillo); timerSquillo = null;
        const btn = $('trBtn');
        btn.textContent = '📳 Fai suonare i miei dispositivi';
        btn.classList.remove('stop');
        if (notifica) { invia('stop'); stato('Fermato.'); }
    }

    $('trBtn').onclick = () => timerSquillo ? fermaSquillo(true) : avviaSquillo();
    $('trClose').onclick = () => $('trOv').classList.remove('open');
    $('trOv').onclick = e => { if (e.target === $('trOv')) $('trOv').classList.remove('open'); };

    window.apriTrovaTelefono = function () {
        $('trOv').classList.add('open');
        collegaCanale();
    };

    // Ascolto sempre attivo: se Listando è aperta su questo dispositivo, suona
    collegaCanale();

    // Aperta toccando la notifica "Trova il mio telefono": avvisa chi cerca e ferma lo squillo
    const qs = new URLSearchParams(location.search);
    if (qs.get('trova') === '1') {
        history.replaceState(null, '', location.pathname);
        setTimeout(() => invia('trovato'), 1200);
        if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(r => r.getNotifications({ tag: 'trova-telefono' })).then(ns => ns.forEach(n => n.close())).catch(() => {});
    }
})();
