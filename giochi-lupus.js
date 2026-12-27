// ═════════════════════ LUPUS IN FABULA ═════════════════════
// Deduzione sociale con ruoli segreti. Il server (api/_lupus.js) decide tutto e manda a ogni telefono
// solo ciò che il suo ruolo può sapere: qui si disegnano le schermate e si inviano le scelte.
const LP_RUOLI = {
    abitante: { nome: 'Abitante del villaggio', faz: 'villaggio', obiettivo: 'Scoprire ed eliminare tutti i lupi.', poteri: ['Nessun potere speciale: la tua arma è la parola.', 'Di giorno discuti, accusi, ti difendi e voti.'], istr: 'Ascolta, osserva le contraddizioni e vota con giudizio. Puoi anche mentire sul tuo ruolo.' },
    lupo: { nome: 'Lupo mannaro', faz: 'lupi', obiettivo: 'Restare in numero pari o superiore agli abitanti.', poteri: ['Di notte vedi gli altri lupi e chatti con loro in segreto.', 'Insieme scegliete una vittima: senza accordo vince la più votata, a parità decide la sorte.'], istr: 'Di giorno fingiti un abitante: confondi, accusa, difendi i compagni senza farti notare.' },
    veggente: { nome: 'Veggente', faz: 'villaggio', obiettivo: 'Guidare il villaggio verso i lupi.', poteri: ['Ogni notte scegli un giocatore: scopri se è un lupo oppure no (non il ruolo preciso).'], istr: 'Decidi tu se e quando rivelare le scoperte: i lupi daranno la caccia a chi sa troppo.' },
    guardiano: { nome: 'Guardiano', faz: 'villaggio', obiettivo: 'Proteggere gli innocenti dai lupi.', poteri: ['Ogni notte proteggi un giocatore: se viene attaccato, si salva.', 'Mai la stessa persona per due notti di fila.'], istr: 'Pensa a chi i lupi temono di più. L\'autoprotezione dipende dalle regole della partita.' },
    guaritrice: { nome: 'Guaritrice', faz: 'villaggio', obiettivo: 'Salvare il villaggio con le sue pozioni.', poteri: ['Una cura, una sola volta: salva la vittima dei lupi.', 'Un potere di eliminazione, una sola volta.', 'Al massimo un potere per notte.'], istr: 'Ogni notte, dopo i lupi, scopri chi è stato attaccato e decidi se agire o conservare i poteri.' },
    cacciatore: { nome: 'Cacciatore', faz: 'villaggio', obiettivo: 'Eliminare i lupi, anche all\'ultimo respiro.', poteri: ['Quando vieni eliminato puoi colpire un altro giocatore ancora in gioco.', 'Il colpo è uno solo: se non scegli in tempo, si perde.'], istr: 'Ricorda chi ti sembra più sospetto: potresti dover scegliere in pochi secondi.' },
    cupido: { nome: 'Cupido', faz: 'villaggio', obiettivo: 'Vincere con il villaggio.', poteri: ['La prima notte unisci due giocatori (anche te stesso): diventano innamorati.', 'Se uno degli innamorati viene eliminato, anche l\'altro lo segue.'], istr: 'Se gli innamorati sono di fazioni diverse diventano una coppia indipendente che vince restando soli.' },
    solitario: { nome: 'Lupo Solitario', faz: 'solitario', obiettivo: 'Restare l\'ultimo in gioco.', poteri: ['Non fai parte del branco: i lupi non ti conoscono.', 'Di notte puoi eliminare un giocatore (salvo protezioni), secondo le regole scelte dall\'host.'], istr: 'Il Veggente ti vede come un lupo. Lascia che lupi e villaggio si sbranino tra loro.' },
    medium: { nome: 'Medium', faz: 'villaggio', obiettivo: 'Scoprire la verità sugli eliminati.', poteri: ['Una volta per partita, di notte, interroghi un giocatore già eliminato: scopri la sua fazione originale.'], istr: 'La risposta la vedi solo tu. Usala al momento giusto.' },
    sindaco: { nome: 'Sindaco', faz: 'pubblico', obiettivo: 'Si aggiunge al tuo ruolo segreto.', poteri: ['Eletto il primo giorno: il suo voto vale doppio.', 'Quando viene eliminato nomina un successore.'], istr: 'È un ruolo pubblico: tutti sanno chi è il Sindaco, non il suo ruolo segreto.' }
};
const LP_FAZ = { villaggio: ['Villaggio', '#22c55e', '🏘️'], lupi: ['Lupi', '#ef4444', '🐺'], solitario: ['Indipendente', '#f97316', '🌑'], pubblico: ['Ruolo pubblico', '#eab308', '🎗️'] };
const LP_FASI = { ruolo: '🎴 Lettura del ruolo', notte: '🌙 Notte', notte2: '🌙 Notte', alba: '🌅 Risveglio', elezione: '🎗️ Elezione del Sindaco', discussione: '💬 Discussione', voto: '🗳️ Votazione', ballDisc: '⚖️ Ballottaggio', ballVoto: '⚖️ Voto di ballottaggio', esito: '📜 Esito del voto', caccia: '🏹 Il Cacciatore', successione: '🎗️ Successione', fine: '🏁 Fine partita' };
const LP_TEMPI = [['ruolo', 'Lettura del ruolo'], ['notte', 'Notte'], ['alba', 'Risveglio'], ['disc', 'Discussione'], ['voto', 'Votazione'], ['ballDisc', 'Discussione ballottaggio'], ['ballVoto', 'Voto ballottaggio'], ['caccia', 'Potere Cacciatore']];
const LP_PREMI = { bluff: ['🎭', 'Maestro del bluff', 'Lupo vincitore con al massimo un voto ricevuto'], investigatore: ['🔎', 'Grande investigatore', 'Veggente che ha scoperto almeno 2 lupi'], sopravvissuto: ['🛡️', 'Sopravvissuto', 'In gioco fino alla fine'], difensore: ['🏰', 'Difensore del villaggio', 'Ha salvato almeno una vita'], fiuto: ['🐾', 'Fiuto infallibile', 'Ha votato un lupo in almeno 2 votazioni'], prima: ['⭐', 'Prima vittoria', 'La tua prima vittoria a Lupus'] };
const LP_DISTR = [[5, 1, 4], [6, 2, 4], [7, 2, 5], [8, 2, 6], [9, 3, 6], [10, 3, 7], [12, 3, 9], [15, 4, 11], [18, 5, 13], [20, 5, 15]];
const LP = { sel: null, sel2: null, carta: false, cartaVista: false, tab: 'villaggio', chat: 'pub', conf: null, overlay: null, schermo: false, assenti: {}, presSync: false, mortoVisto: true, fase: null, tv: false, salvate: null };

// ─── preferenze e accessibilità ───
const lpPref = (k, d) => { const v = localStorage.getItem('lp_' + k); return v == null ? d : v; };
function lpSetPref(k, v) { localStorage.setItem('lp_' + k, v); lpApplicaPref(); xRender(); lpOverlayRender(); }
function lpApplicaPref() {
    document.querySelectorAll('.xtheme').forEach(el => {
        const mio = el.dataset.gioco === 'lupus';
        el.classList.toggle('lp-contrasto', mio && lpPref('contrasto', '0') === '1');
        el.classList.toggle('lp-ridotte', mio && lpPref('ridotte', '0') === '1');
        el.style.setProperty('--lp-zoom', mio ? lpPref('testo', '1') : '1');
    });
    const o = document.getElementById('lpOverlay');
    if (o) { o.classList.toggle('lp-contrasto', lpPref('contrasto', '0') === '1'); o.classList.toggle('lp-ridotte', lpPref('ridotte', '0') === '1'); o.style.setProperty('--lp-zoom', lpPref('testo', '1')); }
}
function lpZoom() { const z = [1, 1.15, 1.3, 1.5]; const i = z.indexOf(+lpPref('testo', '1')); lpSetPref('testo', z[(i + 1) % z.length]); }
function lpA11y() {
    const z = +lpPref('testo', '1');
    return `<div class="lp-a11y" role="group" aria-label="Accessibilità">
        <button onclick="lpZoom()" aria-label="Ingrandisci il testo, ora ${Math.round(z * 100)}%">A+ <small>${Math.round(z * 100)}%</small></button>
        <button onclick="lpSetPref('contrasto', lpPref('contrasto','0')==='1'?'0':'1')" aria-pressed="${lpPref('contrasto', '0') === '1'}">◐ Contrasto</button>
        <button onclick="lpSetPref('ridotte', lpPref('ridotte','0')==='1'?'0':'1')" aria-pressed="${lpPref('ridotte', '0') === '1'}">🎞 ${lpPref('ridotte', '0') === '1' ? 'Animazioni ridotte' : 'Animazioni'}</button>
        <button onclick="xOptToggle('suoni')" aria-pressed="${xOpt('suoni', true)}">${xOpt('suoni', true) ? '🔊 Suoni' : '🔇 Muto'}</button>
        <button onclick="localStorage.setItem('xg_voce',xOpt('voce',false)?'0':'1');xRender()" aria-pressed="${xOpt('voce', false)}">${xOpt('voce', false) ? '🗣 Narratore' : '🤐 Narratore'}</button>
    </div>`;
}

// ─── utilità ───
const lpPl = id => (X.pub && X.pub.players.find(p => p.id === id)) || null;
const lpNome = id => { const p = lpPl(id); return p ? esc(p.name) : '?'; };
function lpAv(id, cls) {
    const p = lpPl(id) || {};
    return `<span class="lp-av ${cls || ''}" style="--pc:${p.color || '#64748b'}">${LP_AVATAR.includes(p.avatar) ? lpRitratto(p.avatar, p.color) : `<span class="lp-av-e">${esc(p.avatar || '🙂')}</span>`}</span>`;
}
function lpColoreNome(c) { const x = LP_COLORI.find(k => k[0] === c); return x ? x[1] : ''; }
const lpVivi = p => (p.partecipanti || []).filter(id => p.vivi[id]);
const lpIo = () => X.v && X.v.io;
function lpFaz(f) { const x = LP_FAZ[f] || LP_FAZ.villaggio; return `<span class="lp-faz" style="--fc:${x[1]}">${x[2]} ${x[0]}</span>`; }
function lpRuoloPill(r) { return r ? `<span class="lp-rpill lp-r-${r}">${esc(LP_RUOLI[r].nome)}</span>` : ''; }

// ─── overlay (carte, conferme, schede): vive fuori da xView così non sparisce a ogni aggiornamento ───
function lpOverlayEl() {
    let o = document.getElementById('lpOverlay');
    if (!o) { o = document.createElement('div'); o.id = 'lpOverlay'; o.className = 'lp-ov-root'; document.body.appendChild(o); lpApplicaPref(); }
    return o;
}
function lpApri(tipo, dati) { LP.overlay = { tipo, dati }; lpOverlayRender(); }
function lpChiudi() { LP.overlay = null; LP.conf = null; lpOverlayRender(); }
function lpChiedi(testo, fn, ok) { LP.conf = { testo, fn, ok: ok || 'Conferma' }; lpOverlayRender(); }
function lpConferma() { const c = LP.conf; LP.conf = null; lpOverlayRender(); if (c) c.fn(); }
function lpOverlayRender() {
    const o = lpOverlayEl();
    if (!X.def || X.def.id !== 'lupus' || !['xPlay', 'xHome'].includes(current)) { o.innerHTML = ''; return; }
    let h = '';
    if (LP.conf) h = `<div class="lp-ov" role="dialog" aria-modal="true" aria-label="Conferma"><div class="lp-ov-box lp-conf"><div class="lp-conf-t">${LP.conf.testo}</div>
        <div class="lp-conf-b"><button class="lp-btn lp-sec" onclick="LP.conf=null;lpOverlayRender()">Annulla</button><button class="lp-btn" onclick="lpConferma()">${LP.conf.ok}</button></div></div></div>`;
    else if (LP.overlay) {
        const { tipo, dati } = LP.overlay;
        const chiudi = `<button class="lp-btn lp-sec" onclick="lpChiudi()">Chiudi</button>`;
        let c = '';
        if (tipo === 'carta') c = lpCartaHtml() + chiudi;
        else if (tipo === 'regole') c = `<div class="lp-ov-tit">📖 Come si gioca</div>${lpRegoleHtml()}${chiudi}`;
        else if (tipo === 'ruoli') c = `<div class="lp-ov-tit">🎴 Ruoli e poteri</div>${lpGalleria()}${chiudi}`;
        else if (tipo === 'stat') c = lpStatHtml() + chiudi;
        else if (tipo === 'scheda') c = lpScheda(dati) + chiudi;
        else if (tipo === 'eliminato') c = `<div class="lp-elim"><div class="lp-elim-scena">${lpScena('notte')}</div><div class="lp-elim-t">Sei stato eliminato dal villaggio</div>
            <div class="lp-hint">Da ora sei uno spettatore: segui la partita, chatta con gli altri eliminati e non svelare nulla a chi è ancora in gioco.</div>
            ${X.v.io ? `<div class="lp-hint">Il tuo ruolo era <b>${esc(LP_RUOLI[X.v.io.ruolo].nome)}</b>.</div>` : ''}</div><button class="lp-btn" onclick="lpChiudi()">👻 Continua come spettatore</button>`;
        h = `<div class="lp-ov" role="dialog" aria-modal="true" onclick="if(event.target===this)lpChiudi()"><div class="lp-ov-box">${c}</div></div>`;
    }
    // si ridisegna solo se cambia qualcosa: niente scatti né animazioni ripetute a ogni aggiornamento
    if (LP.ovHtml !== h) { LP.ovHtml = h; o.innerHTML = h; }
}

// ─── carta del ruolo ───
function lpCartaFronte(r, piccola) {
    const R = LP_RUOLI[r];
    return `<div class="lp-carta${piccola ? ' mini' : ''}"><div class="lp-carta-arte">${lpArte(r)}</div>
        <div class="lp-carta-nome">${esc(R.nome)}</div>${piccola ? '' : `<div class="lp-carta-faz">${lpFaz(R.faz)}</div>`}</div>`;
}
function lpCartaHtml() {
    const io = lpIo();
    if (!io) return `<div class="lp-hint center">Non hai un ruolo in questa partita.</div>`;
    if (!LP.carta) return `<div class="lp-carta coperta" role="button" tabindex="0" aria-label="Carta coperta: tocca per vedere il tuo ruolo" onclick="LP.carta=true;LP.cartaVista=true;lpOverlayRender();xRender()">${lpDorso()}</div>
        <div class="lp-hint center">Assicurati che nessuno guardi, poi tocca la carta.</div>`;
    const R = LP_RUOLI[io.ruolo], v = X.v, p = X.pub;
    const extra = [];
    if (v.branco) { const altri = v.branco.filter(x => x !== X.me); extra.push(altri.length ? `🐺 Il tuo branco: ${altri.map(x => `<b>${lpNome(x)}</b>${p.vivi[x] ? '' : ' (fuori)'}`).join(', ')}` : '🐺 Sei l\'unico lupo: caccia da solo.'); }
    if (v.amato) extra.push(`💘 Sei innamorato di <b>${lpNome(v.amato)}</b>: se uno di voi esce, esce anche l'altro.`);
    if (v.coppia) extra.push(`💘 Hai unito <b>${lpNome(v.coppia[0])}</b> e <b>${lpNome(v.coppia[1])}</b>.`);
    if (p.sindaco === X.me) extra.push('🎗️ Sei anche il <b>Sindaco</b>: il tuo voto vale doppio.');
    if (v.poteri) extra.push(`🧪 Cura: ${v.poteri.cura ? 'disponibile' : 'usata'} · Eliminazione: ${v.poteri.veleno ? 'disponibile' : 'usata'}`);
    if (v.mediumUsato != null) extra.push(`🕯️ Potere del Medium: ${v.mediumUsato ? 'già usato' : 'disponibile'}`);
    if (io.ruolo === 'guardiano' && v.ultimaProt) extra.push(`🛡️ Stanotte non puoi proteggere ${lpNome(v.ultimaProt)} (protetto la notte scorsa).`);
    return `<div class="lp-carta-grande">${lpCartaFronte(io.ruolo)}
        <div class="lp-carta-info"><div class="lp-lbl">Obiettivo</div><div>${esc(R.obiettivo)}</div>
        <div class="lp-lbl">Poteri</div><ul>${R.poteri.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="lp-lbl">Istruzioni</div><div>${esc(R.istr)}</div>
        ${extra.length ? `<div class="lp-lbl">Solo per te</div>${extra.map(x => `<div class="lp-extra">${x}</div>`).join('')}` : ''}
        ${(v.risposte || []).length ? `<div class="lp-lbl">I tuoi messaggi segreti</div>${v.risposte.map(x => `<div class="lp-extra lp-ris-${x.k}">${esc(x.t)}</div>`).join('')}` : ''}</div></div>
        <button class="lp-btn lp-sec" onclick="LP.carta=false;lpOverlayRender();xRender()">🙈 Nascondi ruolo</button>`;
}
function lpGalleria() {
    return `<div class="lp-gal">${Object.keys(LP_RUOLI).map(r => { const R = LP_RUOLI[r]; return `<details class="lp-gal-it"><summary>${lpCartaFronte(r, true)}</summary>
        <div class="lp-gal-d">${lpFaz(R.faz)}<div><b>Obiettivo:</b> ${esc(R.obiettivo)}</div><ul>${R.poteri.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="lp-hint">${esc(R.istr)}</div></div></details>`; }).join('')}</div>`;
}
function lpRegoleHtml() {
    return `<div class="lp-regole">
        <p>Nel villaggio si nascondono dei <b>lupi mannari</b>. Ognuno riceve in segreto un ruolo: gli <b>abitanti</b> devono scoprire ed eliminare tutti i lupi, i <b>lupi</b> devono restare in numero pari o superiore agli abitanti.</p>
        <p><b>🌙 Notte</b> · tutti guardano il proprio telefono senza parlare. Agiscono in quest'ordine: Cupido (solo la prima notte), Guardiano, Veggente, Lupi, Lupo Solitario, Guaritrice. La notte dura uguale per tutti, così nessuno capisce chi ha agito.</p>
        <p><b>🌅 Risveglio</b> · l'app annuncia chi non è più in gioco. Il primo giorno si elegge il <b>Sindaco</b> (voto doppio).</p>
        <p><b>💬 Discussione</b> · si discute (a voce o in chat), si accusa, ci si difende, si può mentire. Puoi segnare un sospettato in privato.</p>
        <p><b>🗳️ Votazione</b> · voto segreto e simultaneo, uno a testa, mai a sé stessi, non si cambia. Il più votato esce. In caso di parità: 30 s di discussione e ballottaggio tra i pari; se la parità resta, nessuno esce.</p>
        <p><b>🏆 Vittoria</b> · si controlla dopo ogni eliminazione e potere conseguente. Se più condizioni valgono insieme, vale quest'ordine: <b>1. Innamorati</b> (coppia di fazioni diverse rimasta sola) · <b>2. Lupo Solitario</b> (unico superstite) · <b>3. Lupi</b> (pari o più degli altri, senza indipendenti in gioco) · <b>4. Villaggio</b> (nessun lupo e nessun indipendente).</p>
        <p><b>👻 Eliminati</b> · non votano e non parlano col villaggio, ma seguono la partita e hanno una chat tutta loro.</p>
        <div class="lp-lbl">Distribuzione predefinita</div>
        <div class="lp-distr"><span><b>Giocatori</b></span><span><b>Lupi</b></span><span><b>Abitanti</b></span>${LP_DISTR.map(r => r.map(x => `<span>${x}</span>`).join('')).join('')}</div>
        <div class="lp-hint">Gli abitanti includono i ruoli speciali. Il Lupo Solitario si usa solo da 10 giocatori.</div>
        <div class="lp-lbl">Modalità</div>
        <ul>${Object.values(LP_MODI).map(m => `<li><b>${m.ico} ${m.t}</b> · ${m.d}</li>`).join('')}</ul>
    </div>`;
}
const LP_MODI = {
    classica: { t: 'Classica', ico: '🌕', d: 'Lupi, abitanti e Veggente; altri ruoli in base ai giocatori. Ognuno col suo telefono.' },
    sprint: { t: 'Lupus Sprint', ico: '⚡', d: 'Partita veloce: discussione 45 s, voto 15 s, notte 15 s, pochi ruoli speciali.' },
    caotico: { t: 'Villaggio Caotico', ico: '🌪️', d: 'Da 10 a 20 giocatori con tutti i ruoli speciali, Lupo Solitario compreso.' },
    stanza: { t: 'Stessa stanza', ico: '🏡', d: 'Tutti nello stesso luogo: l\'app fa da narratore, si discute a voce, si vota sul telefono.' },
    conduttore: { t: 'Conduttore umano', ico: '🎤', d: 'Chi crea la stanza conduce senza ruolo: avvia le fasi, mette in pausa, prolunga, annuncia.' },
    custom: { t: 'Ruoli personalizzati', ico: '🛠️', d: 'Scegli lupi, ruoli speciali, tempi e regole. L\'app valuta l\'equilibrio.' }
};

// ─── statistiche personali (solo su questo telefono, facoltative) ───
function lpStat() { try { return Object.assign({ partite: 0, vinte: 0, vVillaggio: 0, vLupi: 0, vSpeciale: 0, ruoli: {}, ultime: [], premi: {} }, JSON.parse(localStorage.getItem('lp_stats') || '{}')); } catch (e) { return { partite: 0, vinte: 0, vVillaggio: 0, vLupi: 0, vSpeciale: 0, ruoli: {}, ultime: [], premi: {} }; } }
function lpSalvaStat(p, v) {
    const f = p.finale, io = v.io;
    if (!f || !io || lpPref('salva', '1') !== '1') return null;
    const fatte = JSON.parse(localStorage.getItem('lp_fatte') || '[]');
    if (fatte.includes(p.partitaId)) return null;
    fatte.push(p.partitaId); localStorage.setItem('lp_fatte', JSON.stringify(fatte.slice(-50)));
    const s = lpStat(), vinto = f.vincitori.includes(X.me);
    const prima = vinto && s.vinte === 0;
    s.partite++; s.ruoli[io.ruolo] = (s.ruoli[io.ruolo] || 0) + 1;
    if (vinto) { s.vinte++; if (f.fazione === 'villaggio') s.vVillaggio++; if (f.fazione === 'lupi') s.vLupi++; if (!['abitante', 'lupo'].includes(io.ruolo)) s.vSpeciale++; }
    const miei = f.premi.filter(x => x.id === X.me).map(x => x.k).concat(prima ? ['prima'] : []);
    for (const k of miei) s.premi[k] = (s.premi[k] || 0) + 1;
    s.ultime.unshift({ d: Date.now(), r: io.ruolo, v: vinto, f: f.fazione, n: f.notti, premi: miei });
    s.ultime = s.ultime.slice(0, 10);
    localStorage.setItem('lp_stats', JSON.stringify(s));
    return prima;
}
function lpStatHtml() {
    const s = lpStat();
    const top = Object.entries(s.ruoli).sort((a, b) => b[1] - a[1])[0];
    return `<div class="lp-ov-tit">📊 Le tue statistiche</div>
        <div class="lp-stat">${[['Partite', s.partite], ['Vittorie', s.vinte], ['% vittorie', s.partite ? Math.round(s.vinte / s.partite * 100) + '%' : '—'], ['Col Villaggio', s.vVillaggio], ['Coi Lupi', s.vLupi], ['Con ruolo speciale', s.vSpeciale]].map(([a, b]) => `<div><b>${b}</b><small>${a}</small></div>`).join('')}</div>
        <div class="lp-hint">Ruolo più giocato: <b>${top ? esc(LP_RUOLI[top[0]].nome) + ' (' + top[1] + ')' : '—'}</b></div>
        <div class="lp-lbl">Riconoscimenti</div><div class="lp-premi">${Object.entries(s.premi).map(([k, n]) => LP_PREMI[k] ? `<span title="${LP_PREMI[k][2]}">${LP_PREMI[k][0]} ${LP_PREMI[k][1]} ×${n}</span>` : '').join('') || '<span class="lp-hint">Ancora nessuno</span>'}</div>
        <div class="lp-lbl">Ultime partite</div>${s.ultime.map(u => `<div class="lp-riga"><span>${u.v ? '🏆' : '·'}</span><span>${esc(LP_RUOLI[u.r] ? LP_RUOLI[u.r].nome : u.r)}</span><span class="lp-hint">${new Date(u.d).toLocaleDateString('it-IT')} · ${u.n} notti</span></div>`).join('') || '<div class="lp-hint">Nessuna partita salvata</div>'}
        <label class="lp-check"><input type="checkbox" ${lpPref('salva', '1') === '1' ? 'checked' : ''} onchange="localStorage.setItem('lp_salva',this.checked?'1':'0')"> Salva le mie statistiche su questo telefono</label>
        <button class="lp-btn lp-sec" onclick="if(confirm('Cancellare tutte le statistiche?')){localStorage.removeItem('lp_stats');lpOverlayRender()}">🗑 Azzera statistiche</button>`;
}

// ─── schermata iniziale ───
function lpHome() {
    if (!LP_AVATAR.includes(X.avatar)) X.avatar = lpPref('avatar', LP_AVATAR[Math.floor(Math.random() * LP_AVATAR.length)]);
    const col = lpPref('colore', LP_COLORI[Math.floor(Math.random() * LP_COLORI.length)][0]);
    localStorage.setItem('lp_colore', col); localStorage.setItem('lp_avatar', X.avatar);
    setTimeout(() => { lpApplicaPref(); lpOverlayRender(); }, 0);
    return `<div class="lp-home-scena">${lpScena('notte')}</div>
        <div class="lp-menu">
            <button onclick="document.getElementById('xModi').scrollIntoView({behavior:'smooth'})">✨<b>Crea partita</b></button>
            <button onclick="document.getElementById('xCode').scrollIntoView({behavior:'smooth'});document.getElementById('xCode').focus()">🚪<b>Entra in partita</b></button>
            <button onclick="X.cfg.modo='stanza';xRenderHome();document.getElementById('xModi').scrollIntoView({behavior:'smooth'})">🏡<b>Gioca nella stessa stanza</b></button>
            <button onclick="lpApri('regole')">📖<b>Come si gioca</b></button>
            <button onclick="lpApri('ruoli')">🎴<b>Ruoli e poteri</b></button>
            <button onclick="lpApri('stat')">📊<b>Statistiche</b></button>
        </div>
        <div class="lp-lbl">Il tuo abitante</div>
        <div class="lp-avsel" role="radiogroup" aria-label="Scegli l'avatar">${LP_AVATAR.map((a, i) => `<button role="radio" aria-checked="${a === X.avatar}" aria-label="Ritratto ${i + 1}" class="${a === X.avatar ? 'on' : ''}" onclick="X.avatar='${a}';localStorage.setItem('lp_avatar','${a}');lpRidisegnaHome()">${lpRitratto(a, col)}</button>`).join('')}</div>
        <div class="lp-lbl">Il tuo colore · <span>${lpColoreNome(col)}</span></div>
        <div class="lp-colsel" role="radiogroup" aria-label="Scegli il colore">${LP_COLORI.map(([c, n]) => `<button role="radio" aria-checked="${c === col}" aria-label="${n}" class="${c === col ? 'on' : ''}" style="background:${c}" onclick="localStorage.setItem('lp_colore','${c}');lpRidisegnaHome()">${c === col ? '✓' : ''}</button>`).join('')}</div>
        <button class="lp-link" onclick="lpSchermoTv()">📺 Collega uno schermo condiviso (TV o tablet) a una stanza</button>
        ${lpA11y()}`;
}
function lpRidisegnaHome() { document.getElementById('xSolo').innerHTML = lpHome(); }
async function lpSchermoTv() {
    const c = (prompt('Codice della stanza da mostrare (6 lettere)') || '').trim().toUpperCase();
    if (!/^[A-Z]{6}$/.test(c)) { if (c) xErr('Il codice è di 6 lettere'); return; }
    LP.schermo = true;
    await xUnisciti(c, 'Schermo ' + Math.floor(Math.random() * 90 + 10));
    LP.schermo = false;
}

// ─── impostazioni in sala d'attesa ───
function lpCfgSet(k, v) { xCfg(k, v); }
function lpSpec(r) { const s = Object.assign({}, X.pub.cfg.speciali); s[r] = !s[r]; xCfg('speciali', s); }
function lpTempo(k, d) { const t = Object.assign({}, X.pub.cfg.tempi); t[k] = Math.max(5, Math.min(600, t[k] + d)); xCfg('tempi', t); }
function lpAnteprima(p, completa) {
    const a = p.anteprima; if (!a) return '';
    const cnt = {}; a.ruoli.forEach(r => { cnt[r] = (cnt[r] || 0) + 1; });
    const g = { villaggio: ['⚖️ Favorevole al villaggio', '#22c55e'], lupi: ['⚖️ Favorevole ai lupi', '#ef4444'], equilibrata: ['⚖️ Equilibrata', '#eab308'] }[a.giudizio];
    return `<div class="lp-ante"><div class="lp-lbl">Distribuzione per ${a.n} giocator${a.n === 1 ? 'e' : 'i'} con ruolo</div>
        ${a.errori.length ? a.errori.map(e => `<div class="lp-err">⛔ ${esc(e)}</div>`).join('') : `<div class="lp-ante-r">${Object.entries(cnt).map(([r, n]) => `<span class="lp-r-${r}">${n} × ${esc(LP_RUOLI[r].nome)}</span>`).join('')}${p.cfg.sindaco ? '<span class="lp-r-sindaco">+ Sindaco eletto</span>' : ''}</div>
        <div class="lp-bil" style="--bc:${g[1]}"><b>${g[0]}</b> <small>(punteggio ${a.peso > 0 ? '+' : ''}${a.peso}, indicativo)</small></div>`}
        ${a.avvisi.map(e => `<div class="lp-warn">⚠️ ${esc(e)}</div>`).join('')}
        ${completa ? '' : ''}</div>`;
}
function lpSi(lbl, k, v) { return xChips(lbl, k, [[true, 'Sì'], [false, 'No']], v); }
function lpCfgHtml(c, p) {
    const custom = c.modo === 'custom';
    return `${lpAnteprima(p)}
        ${custom ? `<div class="lp-lbl">Ruoli</div>${xStep('Lupi (0 = automatico)', 'lupi', 0, 6, c.lupi, v => v || 'auto')}
            <div class="chips-wrap">${['veggente', 'guardiano', 'guaritrice', 'cacciatore', 'cupido', 'medium', 'solitario'].map(r => `<button class="chip-cat${c.speciali[r] ? ' on' : ''}" aria-pressed="${!!c.speciali[r]}" onclick="lpSpec('${r}')">${c.speciali[r] ? '✓ ' : ''}${esc(LP_RUOLI[r].nome)}</button>`).join('')}</div>
            <div class="lp-hint">Gli altri posti diventano Abitanti.</div>` : ''}
        <div class="lp-lbl">Regole</div>
        ${c.modo !== 'sprint' ? lpSi('Sindaco eletto il primo giorno', 'sindaco', c.sindaco) : ''}
        ${lpSi('Rivela il ruolo degli eliminati', 'rivela', c.rivela)}
        ${lpSi('Il Guardiano può proteggersi', 'autoProt', c.autoProt)}
        ${xChips('In caso di parità', 'ballottaggio', [['si', '⚖️ Ballottaggio'], ['casuale', '🎲 Ballottaggio poi sorteggio'], ['no', '🚫 Nessuno esce']], c.ballottaggio)}
        ${lpSi('Mostra chi ha votato chi, dopo lo spoglio', 'votiPalesi', c.votiPalesi)}
        ${['caotico', 'custom'].includes(c.modo) ? xChips('Lupo Solitario attacca', 'solitario', [['ogni', 'Ogni notte'], ['alterne', 'Notti alterne']], c.solitario) : ''}
        ${c.modo === 'conduttore' ? xChips('Il conduttore vede i ruoli segreti', 'condVede', [[false, '🙈 No'], [true, '👁 Sì, d\'accordo con tutti']], c.condVede) : ''}
        ${xChips('Giocatore assente a lungo', 'assenza', [['escludi', '🚪 L\'host può escluderlo'], ['attendi', '⏳ Si aspetta sempre']], c.assenza)}
        ${xStep('Avviso assenza dopo (minuti)', 'assenzaMin', 1, 15, c.assenzaMin)}
        <details class="lp-tempi"><summary>⏱ Durata delle fasi</summary>${LP_TEMPI.map(([k, l]) => `<div class="k-set"><span>${l}</span><div class="stepper"><button aria-label="Meno 5 secondi" onclick="lpTempo('${k}',-5)">−</button><div class="val">${c.tempi[k]} s</div><button aria-label="Più 5 secondi" onclick="lpTempo('${k}',5)">+</button></div></div>`).join('')}</details>`;
}
function lpRiassunto(c, p) {
    return `${lpAnteprima(p)}<div class="lp-hint">${c.sindaco ? 'Con Sindaco' : 'Senza Sindaco'} · ruoli eliminati ${c.rivela ? 'svelati' : 'segreti'} · parità: ${{ si: 'ballottaggio', casuale: 'ballottaggio e sorteggio', no: 'nessuno esce' }[c.ballottaggio]} · discussione ${c.tempi.disc} s, voto ${c.tempi.voto} s, notte ${c.tempi.notte} s</div>`;
}

// ─── partita ───
function lpBarra(p, v) {
    const io = v.io, fine = p.T && p.T.end;
    const nVivi = lpVivi(p).length;
    return `<div class="lp-barra">
        <div class="lp-barra-1"><span class="lp-ciclo" aria-label="Ciclo ${p.ciclo}">${p.ciclo ? '☾ ' + p.ciclo : '☾'}</span><span class="lp-fase">${LP_FASI[p.phase] || ''}</span>
        ${fine ? `<span class="lp-timer" role="timer" aria-live="off"><b id="xTimer">${xSecondi(fine - xOra())}</b></span>` : ''}</div>
        <div class="lp-barra-2"><span>👥 ${nVivi}/${(p.partecipanti || []).length} in gioco</span>
        ${io ? `<span class="lp-stato ${io.vivo ? 'vivo' : 'morto'}">${io.vivo ? '● In gioco' : '👻 Spettatore'}</span><button class="lp-mio" onclick="lpApri('carta')" aria-label="Apri il tuo ruolo">🎴 Il mio ruolo</button>` : v.conduttore ? '<span class="lp-stato vivo">🎤 Conduttore</span>' : '<span class="lp-stato">📺 Pubblico</span>'}</div></div>`;
}
function lpScenaTipo(p) {
    if (p.phase === 'fine') return p.finale && ['lupi', 'solitario'].includes(p.finale.fazione) ? 'lupi' : 'vittoria';
    if (['notte', 'notte2', 'ruolo'].includes(p.phase)) return 'notte';
    if (p.phase === 'alba') return 'alba';
    if (['voto', 'ballVoto', 'esito', 'elezione'].includes(p.phase)) return 'voto';
    return 'giorno';
}
function lpScenaBox(p, titolo) {
    const t = lpScenaTipo(p);
    return `<div class="lp-scena lp-scena-${t}">${lpScena(t)}${titolo ? `<div class="lp-scena-t">${titolo}</div>` : ''}</div>`;
}
function lpGriglia(ids, scelto, onclick, opz) {
    opz = opz || {};
    if (!ids.length) return `<div class="lp-hint center">Nessun giocatore disponibile</div>`;
    return `<div class="lp-griglia" role="radiogroup" aria-label="${opz.label || 'Scegli un giocatore'}">${ids.map(id => {
        const on = Array.isArray(scelto) ? scelto.includes(id) : scelto === id;
        return `<button role="radio" aria-checked="${on}" class="lp-g${on ? ' on' : ''}${opz.disab && opz.disab.includes(id) ? ' no' : ''}" ${opz.disab && opz.disab.includes(id) ? 'disabled' : ''} onclick="${onclick}('${id}')">${lpAv(id)}<span>${lpNome(id)}${id === X.me ? ' (tu)' : ''}</span>${X.pub.sindaco === id ? '<i class="lp-badge" aria-label="Sindaco">🎗️</i>' : ''}${opz.extra ? opz.extra(id) : ''}</button>`;
    }).join('')}</div>`;
}
function lpSel(id) { LP.sel = LP.sel === id ? null : id; xRender(); }
function lpSel2(id) {
    const a = [LP.sel, LP.sel2].filter(Boolean);
    if (a.includes(id)) { if (LP.sel === id) LP.sel = LP.sel2; LP.sel2 = null; }
    else if (!LP.sel) LP.sel = id; else if (!LP.sel2) LP.sel2 = id; else { LP.sel = LP.sel2; LP.sel2 = id; }
    xRender();
}
async function lpNotte(azione, dati, testo) {
    lpChiedi(testo, async () => {
        const j = await xOp('notte', Object.assign({ azione }, dati));
        if (j.ok) { xSuona('ok'); xVibra(40); LP.sel = LP.sel2 = null; xRender(); }
    });
}
function lpPannelloNotte(p, v) {
    const io = v.io, n = v.notte;
    const sussurro = p.cfg.modo === 'stanza' ? `<div class="lp-silenzio">🤫 Silenzio: non parlate e coprite lo schermo.</div>` : '';
    if (!io || !io.vivo || !n) return sussurro + lpAttesa('Il villaggio dorme', 'Gli spiriti osservano in silenzio…');
    const vivi = lpVivi(p), altri = vivi.filter(x => x !== X.me);
    const bottone = (fn, lbl, ok) => `<button class="lp-btn" ${ok ? '' : 'disabled'} onclick="${fn}">${lbl}</button>`;
    let h = sussurro;
    switch (n.tipo) {
        case 'cupido':
            if (n.fatto) return h + lpFatto(`💘 Hai unito ${lpNome(n.fatto[0])} e ${lpNome(n.fatto[1])}.`);
            return h + `<div class="lp-az"><div class="lp-az-t">💘 Cupido: scegli due innamorati</div><div class="lp-hint">Puoi scegliere anche te stesso.</div>
                ${lpGriglia(vivi, [LP.sel, LP.sel2], 'lpSel2', { label: 'Scegli due innamorati' })}
                ${bottone(`lpNotte('cupido',{t:LP.sel,t2:LP.sel2},'Unire <b>'+lpNome(LP.sel)+'</b> e <b>'+lpNome(LP.sel2)+'</b>?')`, '💘 Unisci', LP.sel && LP.sel2)}</div>`;
        case 'guardiano': {
            if (n.fatto) return h + lpFatto(`🛡️ Stanotte proteggi ${lpNome(n.fatto)}.`);
            const disab = [n.vietato].concat(n.auto ? [] : [X.me]).filter(Boolean);
            return h + `<div class="lp-az"><div class="lp-az-t">🛡️ Guardiano: chi proteggi stanotte?</div>${n.vietato ? `<div class="lp-hint">Non puoi proteggere di nuovo ${lpNome(n.vietato)}.</div>` : ''}
                ${lpGriglia(vivi, LP.sel, 'lpSel', { disab, label: 'Chi proteggere' })}
                ${bottone(`lpNotte('guardiano',{t:LP.sel},'Proteggere <b>'+lpNome(LP.sel)+'</b> stanotte?')`, '🛡️ Proteggi', LP.sel && !disab.includes(LP.sel))}</div>`;
        }
        case 'veggente': {
            if (n.fatto) { const r = (v.risposte || []).slice(-1)[0]; return h + lpFatto(r ? esc(r.t) : '🔮 Visione ricevuta.', r && r.k === 'lupo' ? 'lupo' : 'ok'); }
            return h + `<div class="lp-az"><div class="lp-az-t">🔮 Veggente: chi vuoi scrutare?</div>
                ${lpGriglia(altri, LP.sel, 'lpSel', { label: 'Chi scrutare' })}
                ${bottone(`lpNotte('veggente',{t:LP.sel},'Scrutare <b>'+lpNome(LP.sel)+'</b>?')`, '🔮 Scruta', LP.sel)}</div>`;
        }
        case 'lupi': {
            const branco = (v.branco || []).filter(x => p.vivi[x]);
            const prede = vivi.filter(x => !(v.branco || []).includes(x));
            const mio = n.voti[X.me];
            const chi = id => { const l = branco.filter(w => n.voti[w] && n.voti[w].t === id); return l.length ? `<i class="lp-lv">${l.map(w => (n.voti[w].ok ? '✔' : '…') + lpNome(w)).join(' ')}</i>` : ''; };
            return h + `<div class="lp-az lp-az-lupi"><div class="lp-az-t">🐺 Il branco sceglie la vittima</div>
                <div class="lp-hint">Branco: ${branco.map(lpNome).join(', ')}. Senza accordo vince la più votata; a parità decide la sorte.</div>
                ${mio && mio.ok ? lpFatto(`Hai confermato: ${lpNome(mio.t)}`) : ''}
                ${lpGriglia(prede, mio && mio.ok ? mio.t : LP.sel || (mio && mio.t), mio && mio.ok ? 'void' : 'lpSelLupo', { extra: chi, label: 'Scegli la vittima' })}
                ${mio && mio.ok ? '' : bottone(`lpNotte('lupi',{t:LP.sel||(X.v.notte.voti[X.me]||{}).t,conferma:true},'Confermare <b>'+lpNome(LP.sel||(X.v.notte.voti[X.me]||{}).t)+'</b> come vittima? Non potrai cambiare.')`, '🐺 Conferma la scelta', LP.sel || (mio && mio.t))}
                ${lpChatBox(v, 'lupi', true)}</div>`;
        }
        case 'solitario':
            if (n.fatto) return h + lpFatto(`🌑 Stanotte colpirai ${lpNome(n.fatto)}.`);
            return h + `<div class="lp-az"><div class="lp-az-t">🌑 Lupo Solitario: chi colpisci?</div>${lpGriglia(altri, LP.sel, 'lpSel')}
                ${bottone(`lpNotte('solitario',{t:LP.sel},'Colpire <b>'+lpNome(LP.sel)+'</b> stanotte?')`, '🌑 Colpisci', LP.sel)}</div>`;
        case 'riposo': return h + lpAttesa('🌑 Stanotte riposi', 'Secondo le regole di questa partita colpisci a notti alterne.');
        case 'medium': {
            if (n.fatto) { const r = (v.risposte || []).slice(-1)[0]; return h + lpFatto(r ? esc(r.t) : '🕯️ Lo spirito ha parlato.'); }
            if (n.usato) return h + lpAttesa('🕯️ Hai già interrogato gli spiriti', 'Il tuo potere è esaurito. Riposa.');
            const morti = (p.partecipanti || []).filter(x => !p.vivi[x]);
            return h + `<div class="lp-az"><div class="lp-az-t">🕯️ Medium: interroghi uno spirito?</div><div class="lp-hint">Una sola volta per partita: scopri la fazione originale di un eliminato. Puoi anche aspettare.</div>
                ${morti.length ? lpGriglia(morti, LP.sel, 'lpSel') + bottone(`lpNotte('medium',{t:LP.sel},'Usare il tuo unico potere su <b>'+lpNome(LP.sel)+'</b>?')`, '🕯️ Interroga', LP.sel) : '<div class="lp-hint center">Nessuno è ancora stato eliminato.</div>'}</div>`;
        }
        case 'attesa': return h + lpAttesa('🧪 Prepara le tue pozioni', 'Tra poco saprai chi hanno attaccato i lupi.');
        case 'guaritrice': {
            if (n.fatto) return h + lpFatto(n.fatto.tipo === 'cura' ? `💧 Hai curato ${lpNome(n.fatto.t)}.` : n.fatto.tipo === 'veleno' ? `☠️ Hai scelto di eliminare ${lpNome(n.fatto.t)}.` : '🌿 Hai conservato i tuoi poteri.');
            return h + `<div class="lp-az"><div class="lp-az-t">🧪 Guaritrice</div>
                <div class="lp-bersaglio">${n.bersaglio ? `${lpAv(n.bersaglio)} I lupi hanno attaccato <b>${lpNome(n.bersaglio)}</b>` : '🌙 Stanotte nessuno è in pericolo.'}</div>
                ${n.cura && n.bersaglio ? `<button class="lp-btn" onclick="lpChiedi('Usare la tua unica cura per salvare <b>'+lpNome('${n.bersaglio}')+'</b>?',()=>xOp('notte',{azione:'guaritrice',potere:'cura'}))">💧 Usa la cura</button>` : ''}
                ${n.veleno ? `<details class="lp-det"><summary>☠️ Usa il potere di eliminazione</summary>${lpGriglia(altri, LP.sel, 'lpSel')}
                    ${bottone(`lpChiedi('Eliminare <b>'+lpNome(LP.sel)+'</b>? Il potere si usa una sola volta.',()=>xOp('notte',{azione:'guaritrice',potere:'veleno',t:LP.sel}))`, '☠️ Elimina', LP.sel)}</details>` : ''}
                <button class="lp-btn lp-sec" onclick="xOp('notte',{azione:'guaritrice',potere:'niente'})">🌿 Non fare nulla stanotte</button>
                <div class="lp-hint">Poteri: cura ${n.cura ? 'disponibile' : 'usata'} · eliminazione ${n.veleno ? 'disponibile' : 'usata'}. Al massimo uno per notte.</div></div>`;
        }
    }
    return h + lpAttesa('😴 Chiudi gli occhi', 'Stanotte non hai azioni. Aspetta l\'alba senza far trapelare nulla.');
}
function lpSelLupo(id) { LP.sel = id; xRender(); xOp('notte', { azione: 'lupi', t: id }); }
function lpAttesa(t, s) { return `<div class="lp-attesa"><div class="lp-luna-anim" aria-hidden="true"></div><div class="lp-az-t">${t}</div><div class="lp-hint">${s}</div></div>`; }
function lpFatto(t, k) { return `<div class="lp-fatto${k === 'lupo' ? ' lupo' : ''}" role="status">${t}<div class="lp-hint">Aspetta che la notte finisca: dura uguale per tutti.</div></div>`; }

function lpPannelloVoto(p, v) {
    const vi = p.votoInfo || {}, io = v.io;
    const titolo = p.phase === 'elezione' ? '🎗️ Chi eleggi Sindaco?' : p.phase === 'ballVoto' ? '⚖️ Ballottaggio: chi deve lasciare il villaggio?' : '🗳️ Chi deve lasciare il villaggio?';
    const stato = `<div class="lp-progress" aria-label="Hanno votato ${vi.hanVotato} su ${vi.votanti}"><div style="width:${vi.votanti ? vi.hanVotato / vi.votanti * 100 : 0}%"></div><span>Hanno votato ${vi.hanVotato || 0}/${vi.votanti || 0} · voti segreti fino allo spoglio</span></div>`;
    if (!io || !io.vivo) return stato + lpAttesa('👻 Osservi la votazione', 'Chi è fuori dal gioco non vota.');
    if (v.mioVoto) return stato + lpFatto(`✔ Hai votato <b>${lpNome(v.mioVoto)}</b>. Il voto non si cambia.`);
    const cand = (vi.candidati || []).filter(x => x !== X.me && p.vivi[x]);
    return `${stato}<div class="lp-az"><div class="lp-az-t">${titolo}</div>${p.sindaco === X.me && p.phase !== 'elezione' ? '<div class="lp-hint">🎗️ Sei il Sindaco: il tuo voto vale doppio.</div>' : ''}
        ${lpGriglia(cand, LP.sel, 'lpSel', { label: titolo })}
        <button class="lp-btn" ${LP.sel ? '' : 'disabled'} onclick="lpChiedi('Confermi il voto per <b>'+lpNome(LP.sel)+'</b>? Non potrai cambiarlo.',async()=>{const j=await xOp('vota',{t:LP.sel});if(j.ok){xSuona('ok');xVibra(40);LP.sel=null;xRender();}})">🗳️ Vota</button></div>`;
}
function lpGrafico(e) {
    const c = e.conteggi || {}, tot = Math.max(1, ...Object.values(c));
    const righe = Object.entries(c).sort((a, b) => b[1] - a[1]);
    if (!righe.length) return '<div class="lp-hint center">Nessun voto espresso.</div>';
    return `<div class="lp-graf" role="list">${righe.map(([id, n]) => `<div class="lp-gr${id === e.eliminato || id === e.eletto ? ' top' : ''}" role="listitem" aria-label="${lpNome(id)}: ${n} voti">${lpAv(id, 'sm')}<span class="lp-gr-n">${lpNome(id)}</span><div class="lp-gr-b"><div style="width:${n / tot * 100}%"></div></div><b>${n}</b></div>`).join('')}</div>
        ${e.dettaglio ? `<details class="lp-det"><summary>Chi ha votato chi</summary>${e.dettaglio.map(([da, a, w]) => `<div class="lp-riga">${lpNome(da)} → <b>${lpNome(a)}</b>${w > 1 ? ' ×2 🎗️' : ''}</div>`).join('')}</details>` : ''}`;
}
function lpPannelloEsito(p) {
    const e = p.esitoVoto || {};
    let t;
    if (e.tipo === 'elezione') t = `🎗️ ${lpNome(e.eletto)} è il nuovo Sindaco${e.sorteggio ? ' (sorteggio tra i più votati)' : ''}`;
    else if (e.ballottaggio) t = `⚖️ Parità tra ${e.parita.map(lpNome).join(' e ')}: ballottaggio!`;
    else if (e.eliminato) t = `${lpNome(e.eliminato)} lascia il villaggio${e.ruolo ? ` · era <b>${esc(LP_RUOLI[e.ruolo].nome)}</b>` : ''}`;
    else t = e.parita ? '⚖️ La parità persiste: nessuno viene eliminato' : 'Nessun voto: nessuno viene eliminato';
    return `<div class="lp-esito" role="status"><div class="lp-az-t">${t}</div>${(e.uccisi || []).slice(1).map(x => `<div class="lp-hint">💔 ${lpNome(x)} segue il suo amore.</div>`).join('')}${lpGrafico(e)}</div>`;
}
function lpPannelloAlba(p) {
    const a = p.alba || { morti: [] };
    return `<div class="lp-alba" role="status"><div class="lp-az-t">Il villaggio si risveglia.</div>
        ${a.morti.length ? a.morti.map(m => `<div class="lp-morto">${lpAv(m.id)}<span><b>${lpNome(m.id)}</b> non è più in gioco${m.ruolo ? ` · era <b>${esc(LP_RUOLI[m.ruolo].nome)}</b>` : ''}</span></div>`).join('') : '<div class="lp-salvi">🌄 Il villaggio ha superato la notte senza perdite.</div>'}</div>`;
}
const LP_SOSP = () => 'lp_sosp_' + (X.pub && X.pub.partitaId);
function lpSospetti() { try { return JSON.parse(localStorage.getItem(LP_SOSP()) || '[]'); } catch (e) { return []; } }
function lpSospetta(id) { const s = lpSospetti(); const i = s.indexOf(id); if (i >= 0) s.splice(i, 1); else s.push(id); localStorage.setItem(LP_SOSP(), JSON.stringify(s)); xRender(); lpOverlayRender(); }
function lpPannelloDiscussione(p, v) {
    const io = v.io, stanza = p.cfg.modo === 'stanza';
    const ball = p.phase === 'ballDisc';
    const sosp = lpSospetti();
    let h = ball ? `<div class="lp-az"><div class="lp-az-t">⚖️ Parità tra ${(p.esitoVoto.parita || []).map(lpNome).join(' e ')}</div><div class="lp-hint">Ultimi argomenti, poi si vota solo tra loro.</div>${lpGrafico(p.esitoVoto)}</div>` : '';
    h += stanza ? `<div class="lp-voce">🗣️ Discutete a voce! Accusate, difendetevi, bluffate. Poi votate in segreto sul telefono.</div>` : '';
    if (io && io.vivo) {
        h += `<div class="lp-az"><div class="lp-lbl">🕵️ I tuoi sospetti (li vedi solo tu)</div>
            <div class="lp-sosp">${lpVivi(p).filter(x => x !== X.me).map(id => `<button class="${sosp.includes(id) ? 'on' : ''}" aria-pressed="${sosp.includes(id)}" onclick="lpSospetta('${id}')">${lpAv(id, 'xs')}${lpNome(id)}${sosp.includes(id) ? ' 🔍' : ''}</button>`).join('')}</div></div>`;
        if (!ball) h += v.pronto ? `<div class="lp-hint center">✋ Sei pronto a votare · ${p.prontiVoto}/${lpVivi(p).length}</div>` : `<button class="lp-btn lp-sec" onclick="xOp('pronto')">✋ Sono pronto a votare <small>(${p.prontiVoto || 0}/${lpVivi(p).length})</small></button>`;
    } else if (io) h += lpAttesa('👻 Sei uno spettatore', 'Puoi seguire la discussione ma non intervenire. Usa la chat degli spettatori.');
    if (!stanza) h += lpChatBox(v, 'pub', true);
    return h;
}
function lpPannelloCaccia(p, v) {
    const altri = lpVivi(p).filter(x => x !== X.me);
    if (v.spara) return `<div class="lp-az lp-az-lupi"><div class="lp-az-t">🏹 Sei stato eliminato, ma hai un ultimo colpo</div><div class="lp-hint">Scegli chi colpire. Se il tempo scade, il potere si perde.</div>
        ${lpGriglia(altri, LP.sel, 'lpSel')}<button class="lp-btn" ${LP.sel ? '' : 'disabled'} onclick="lpChiedi('Colpire <b>'+lpNome(LP.sel)+'</b>?',()=>xOp('caccia',{t:LP.sel}))">🏹 Colpisci</button></div>`;
    return lpAttesa(`🏹 ${lpNome(p.caccia && p.caccia.chi)} prende la mira…`, 'Il Cacciatore sceglie il suo ultimo bersaglio.');
}
function lpPannelloSucc(p, v) {
    if (v.nomina) return `<div class="lp-az"><div class="lp-az-t">🎗️ Nomina il tuo successore</div>${lpGriglia(lpVivi(p), LP.sel, 'lpSel')}
        <button class="lp-btn" ${LP.sel ? '' : 'disabled'} onclick="lpChiedi('Nominare <b>'+lpNome(LP.sel)+'</b> nuovo Sindaco?',()=>xOp('successore',{t:LP.sel}))">🎗️ Nomina</button></div>`;
    return lpAttesa(`🎗️ ${lpNome(p.succ && p.succ.chi)} sceglie il nuovo Sindaco…`, '');
}
function lpPannelloRuolo(p, v) {
    const io = v.io;
    if (!io) return lpAttesa('🎴 Si distribuiscono le carte', `Hanno letto ${p.letti || 0}/${(p.partecipanti || []).length}`);
    return `<div class="lp-az center"><div class="lp-az-t">🎴 La tua carta</div>
        ${LP.carta ? lpCartaHtml() : `<div class="lp-carta coperta" role="button" tabindex="0" aria-label="Carta coperta: tocca per vedere il tuo ruolo" onclick="LP.carta=true;LP.cartaVista=true;xRender()">${lpDorso()}</div><div class="lp-hint">Assicurati che nessuno guardi, poi tocca la carta.</div>`}
        ${io.letto ? `<div class="lp-hint">✔ Hai letto · ${p.letti}/${p.partecipanti.length}</div>` : `<button class="lp-btn" ${LP.cartaVista ? '' : 'disabled'} onclick="LP.carta=false;xOp('letto')">✔ Ho letto il mio ruolo</button>`}</div>`;
}

// ─── villaggio, chat, eventi ───
function lpVillaggio(p, v, grande) {
    const ids = p.partecipanti || [];
    const io = v.io;
    const pos = (i, n) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [50 + Math.cos(a) * 41, 50 + Math.sin(a) * 41]; };
    const cerchio = ids.length <= 14;
    const tuttiR = v.tuttiRuoli;
    const nodo = (id, i) => {
        const vivo = p.vivi[id], on = X.present[id];
        const st = cerchio ? `style="left:${pos(i, ids.length)[0]}%;top:${pos(i, ids.length)[1]}%"` : '';
        const ruolo = !vivo && p.morti[id] && p.morti[id].ruolo ? LP_RUOLI[p.morti[id].ruolo].nome : (tuttiR ? LP_RUOLI[tuttiR[id]].nome : '');
        return `<button class="lp-ab${vivo ? '' : ' morto'}${id === X.me ? ' io' : ''}" ${st} onclick="lpApri('scheda','${id}')" aria-label="${lpNome(id)}, ${vivo ? 'in gioco' : 'eliminato'}, ${on ? 'connesso' : 'non connesso'}${p.sindaco === id ? ', Sindaco' : ''}">
            ${lpAv(id)}<span class="lp-ab-n">${lpNome(id)}</span>
            <span class="lp-ab-s">${vivo ? '' : '✝ fuori'}${p.sindaco === id ? ' 🎗️' : ''}</span>${ruolo && (grande || tuttiR || !vivo) ? `<span class="lp-ab-r">${esc(ruolo)}</span>` : ''}
            <i class="lp-conn${on ? ' si' : ''}" aria-hidden="true"></i></button>`;
    };
    return `<div class="lp-vill${cerchio ? ' cerchio' : ' griglia'}${grande ? ' grande' : ''}">${cerchio ? `<div class="lp-vill-c" aria-hidden="true">${lpScena(lpScenaTipo(p))}</div>` : ''}${ids.map(nodo).join('')}</div>
        <div class="lp-legenda"><span><i class="lp-conn si"></i> connesso</span><span><i class="lp-conn"></i> non connesso</span><span>✝ eliminato</span><span>🎗️ Sindaco</span>${io ? '<span>Il tuo nome è evidenziato</span>' : ''}</div>`;
}
function lpScheda(id) {
    const p = X.pub, vivo = p.vivi[id], m = p.morti[id];
    const sosp = lpSospetti().includes(id);
    return `<div class="lp-scheda">${lpAv(id, 'xl')}<div class="lp-ov-tit">${lpNome(id)}</div>
        <div>${vivo ? '● In gioco' : `✝ Eliminato nel ciclo ${m ? m.c : '?'}`}${m && m.ruolo ? ` · era <b>${esc(LP_RUOLI[m.ruolo].nome)}</b>` : ''}</div>
        ${p.sindaco === id ? '<div>🎗️ Sindaco del villaggio</div>' : ''}
        <div class="lp-hint">${X.present[id] ? 'Connesso ora' : 'Non connesso'} · colore ${lpColoreNome((lpPl(id) || {}).color) || '—'}</div>
        ${X.v.amato === id ? '<div>💘 È il tuo innamorato</div>' : ''}
        ${X.v.branco && X.v.branco.includes(id) && id !== X.me ? '<div>🐺 Fa parte del tuo branco</div>' : ''}
        ${vivo && id !== X.me && lpIo() ? `<button class="lp-btn lp-sec" onclick="lpSospetta('${id}')">${sosp ? '✖ Togli dai sospetti' : '🔍 Segna come sospetto (privato)'}</button>` : ''}
        ${lpMutato(id) ? `<button class="lp-btn lp-sec" onclick="lpMuta('${id}')">🔈 Riattiva i suoi messaggi</button>` : id !== X.me ? `<button class="lp-btn lp-sec" onclick="lpMuta('${id}')">🔇 Silenzia nella mia chat</button>` : ''}</div>`;
}
const lpMuti = () => { try { return JSON.parse(localStorage.getItem('lp_muti') || '[]'); } catch (e) { return []; } };
const lpMutato = id => lpMuti().includes(id);
function lpMuta(id) { const m = lpMuti(); const i = m.indexOf(id); if (i >= 0) m.splice(i, 1); else m.push(id); localStorage.setItem('lp_muti', JSON.stringify(m)); xRender(); lpOverlayRender(); }
const LP_CANALI = { pub: ['💬 Villaggio', 'Chat pubblica dei giocatori in gioco'], lupi: ['🐺 Branco', 'Solo i lupi, di notte'], spet: ['👻 Spettatori', 'Solo gli eliminati'] };
function lpChatBox(v, canale, compatta) {
    const lista = (v.chat && v.chat[canale]) || [];
    const muti = lpMuti();
    const puo = (v.scrivi || []).includes(canale);
    const ultimi = lista.slice(compatta ? -12 : -60);
    return `<div class="lp-chat lp-chat-${canale}" aria-label="${LP_CANALI[canale][0]}"><div class="lp-chat-h">${LP_CANALI[canale][0]} <small>${LP_CANALI[canale][1]}</small></div>
        <div class="lp-chat-l" aria-live="polite">${ultimi.map(m => muti.includes(m.da) ? `<div class="lp-msg muto">🔇 messaggio silenziato</div>` : `<div class="lp-msg${m.da === X.me ? ' mio' : ''}"><b style="color:${(lpPl(m.da) || {}).color || '#cbd5e1'}">${lpNome(m.da)}</b> ${esc(m.t)}${m.da !== X.me ? `<button class="lp-seg" aria-label="Segnala messaggio offensivo" onclick="lpChiedi('Segnalare questo messaggio come offensivo?',async()=>{const j=await xOp('segnala',{canale:'${canale}',n:${m.n}});if(j.ok){X.msg='Segnalazione inviata, grazie';xRender();}})">⚑</button>` : ''}</div>`).join('') || '<div class="lp-hint">Nessun messaggio</div>'}</div>
        ${puo ? `<form class="lp-chat-f" onsubmit="event.preventDefault();lpInvia('${canale}',this)"><input class="inp" data-keep="lpchat-${canale}" name="t" maxlength="240" placeholder="Scrivi…" autocomplete="off" aria-label="Messaggio"><button class="lp-btn" aria-label="Invia">➤</button></form>` : ''}</div>`;
}
async function lpInvia(canale, f) {
    const t = f.t.value.trim(); if (!t) return;
    f.t.value = '';
    const j = await xOp('chat', { canale, testo: t });
    if (!j.ok) f.t.value = t;
    const l = document.querySelector('.lp-chat-' + canale + ' .lp-chat-l'); if (l) l.scrollTop = l.scrollHeight;
}
function lpEventi(p) {
    return `<div class="lp-eventi">${p.eventi.slice().reverse().map(e => `<div class="lp-ev lp-ev-${e.k}">${esc(e.t)}</div>`).join('')}</div>`;
}
function lpSchede(p, v) {
    const canali = ['pub'].concat(v.chat && v.chat.lupi ? ['lupi'] : []).concat(v.chat && v.chat.spet ? ['spet'] : []);
    if (!canali.includes(LP.chat)) LP.chat = canali[canali.length - 1];
    const tabs = [['villaggio', '🏘️ Villaggio'], ['chat', '💬 Chat'], ['eventi', '📜 Storico'], ['info', 'ℹ️ Regole']];
    let corpo = '';
    if (LP.tab === 'villaggio') corpo = lpVillaggio(p, v);
    else if (LP.tab === 'chat') corpo = `<div class="lp-ch-tabs">${canali.map(c => `<button class="${LP.chat === c ? 'on' : ''}" onclick="LP.chat='${c}';xRender()">${LP_CANALI[c][0]}</button>`).join('')}</div>${lpChatBox(v, LP.chat)}`;
    else if (LP.tab === 'eventi') corpo = lpEventi(p);
    else corpo = `<div class="lp-lbl">Ruoli in questa partita</div><div class="lp-ante-r">${(p.composizione || []).map(c => `<span class="lp-r-${c.ruolo}">${c.n} × ${esc(LP_RUOLI[c.ruolo].nome)}</span>`).join('')}${p.cfg.sindaco ? '<span class="lp-r-sindaco">Sindaco</span>' : ''}</div>
        <button class="lp-btn lp-sec" onclick="lpApri('ruoli')">🎴 Ruoli e poteri</button><button class="lp-btn lp-sec" onclick="lpApri('regole')">📖 Come si gioca</button>${lpA11y()}`;
    return `<div class="lp-tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${LP.tab === k}" class="${LP.tab === k ? 'on' : ''}" onclick="LP.tab='${k}';xRender()">${l}</button>`).join('')}</div><div class="lp-tab-c" role="tabpanel">${corpo}</div>`;
}

// ─── conduttore e host ───
function lpConduttore(p, v) {
    if (!v.conduttore) return '';
    return `<div class="lp-cond"><div class="lp-lbl">🎤 Pannello del conduttore</div>
        <div class="lp-cond-b"><button onclick="lpChiedi('Chiudere subito la fase <b>${LP_FASI[p.phase] || ''}</b>?',()=>xOp('avanza'))">⏭ Fase successiva</button><button onclick="xOp('prolunga')">⏳ +30 s</button><button onclick="xOp('pause')">⏸ Pausa</button><button onclick="LP.tv=!LP.tv;xRender()">📺 ${LP.tv ? 'Pannello' : 'Schermo pubblico'}</button></div>
        <form class="lp-chat-f" onsubmit="event.preventDefault();const t=this.t.value.trim();if(t){xOp('annuncio',{testo:t});this.t.value=''}"><input class="inp" name="t" data-keep="lpann" maxlength="160" placeholder="Annuncio pubblico…" aria-label="Annuncio pubblico"><button class="lp-btn">📢</button></form>
        ${v.tuttiRuoli ? `<details class="lp-det"><summary>👁 Ruoli segreti (concordato prima della partita)</summary>${p.partecipanti.map(id => `<div class="lp-riga">${lpNome(id)} · <b>${esc(LP_RUOLI[v.tuttiRuoli[id]].nome)}</b>${(v.innamorati || []).includes(id) ? ' 💘' : ''}${p.vivi[id] ? '' : ' ✝'}</div>`).join('')}</details>` : '<div class="lp-hint">Non vedi i ruoli segreti.</div>'}</div>`;
}
function lpAssenze(p) {
    if (p.hostId !== X.me || !LP.presSync || ['lobby', 'fine'].includes(p.phase)) return '';
    const soglia = p.cfg.assenzaMin * 60000, ora = Date.now();
    const lunghi = lpVivi(p).filter(id => LP.assenti[id] && ora - LP.assenti[id] > soglia && !(lpPl(id) || {}).schermo);
    if (!lunghi.length) return '';
    return `<div class="lp-warn lp-assenti" role="alert">⚠️ Assenti da più di ${p.cfg.assenzaMin} min: ${lunghi.map(id => `<span>${lpNome(id)}${p.cfg.assenza === 'escludi' ? ` <button onclick="lpChiedi('Escludere <b>${lpNome(id)}</b> dal villaggio per assenza? Il ruolo resta segreto se le regole lo prevedono.',()=>xOp('escludi',{who:'${id}'}))">Escludi</button>` : ''}</span>`).join(' ')}
        <div class="lp-hint">${p.cfg.assenza === 'escludi' ? 'Puoi aspettare, mettere in pausa o escluderli.' : 'Regola scelta: si aspetta. Puoi mettere in pausa.'}</div></div>`;
}

// ─── vista pubblica (TV, tablet, chi entra a partita iniziata) ───
function lpTv(p, v) {
    const ev = p.eventi.slice(-6).reverse();
    let centro = '';
    if (p.phase === 'alba') centro = lpPannelloAlba(p);
    else if (['esito', 'ballDisc'].includes(p.phase)) centro = lpPannelloEsito(p);
    else if (['voto', 'ballVoto', 'elezione'].includes(p.phase)) centro = `<div class="lp-progress"><div style="width:${p.votoInfo.votanti ? p.votoInfo.hanVotato / p.votoInfo.votanti * 100 : 0}%"></div><span>Hanno votato ${p.votoInfo.hanVotato}/${p.votoInfo.votanti}</span></div>`;
    else if (['notte', 'notte2'].includes(p.phase)) centro = `<div class="lp-tv-msg">🤫 Il villaggio dorme. Non parlate e non mostrate gli schermi.</div>`;
    else if (p.phase === 'discussione') centro = `<div class="lp-tv-msg">🗣️ Il villaggio discute</div>`;
    else if (p.phase === 'ruolo') centro = `<div class="lp-tv-msg">🎴 Leggete il vostro ruolo in segreto · ${p.letti || 0}/${p.partecipanti.length}</div>`;
    return `<div class="lp-tv">${lpScenaBox(p, LP_FASI[p.phase] || '')}
        ${p.T && p.T.end ? `<div class="lp-tv-timer" role="timer"><b id="xTimer">${xSecondi(p.T.end - xOra())}</b></div>` : ''}
        ${p.annuncio && Date.now() - p.annuncio.at < 60000 ? `<div class="lp-annuncio">📢 ${esc(p.annuncio.t)}</div>` : ''}
        ${centro}${lpVillaggio(p, v, true)}<div class="lp-lbl">Ultimi eventi</div>${ev.map(e => `<div class="lp-ev">${esc(e.t)}</div>`).join('')}
        ${v.conduttore || lpIo() ? `<button class="lp-btn lp-sec" onclick="LP.tv=false;xRender()">✕ Chiudi schermo pubblico</button>` : ''}</div>`;
}

// ─── fine partita ───
function lpFinale(p, v) {
    const f = p.finale, host = p.hostId === X.me;
    const vinto = f.vincitori.includes(X.me);
    const vivi = f.ruoli.filter(r => r.vivo), morti = f.ruoli.filter(r => !r.vivo);
    const premi = f.premi.slice();
    if (LP.primaVittoria) premi.push({ id: X.me, k: 'prima' });
    const cl = Object.entries(p.classifica || {}).map(([id, c]) => Object.assign({ id }, c)).sort((a, b) => b.punti - a.punti || b.vittorie - a.vittorie);
    const nomeF = { villaggio: 'Villaggio', lupi: 'Lupi', solitario: 'Lupo Solitario', innamorati: 'Innamorati', nessuno: 'Nessuno' }[f.fazione];
    const evPrinc = p.eventi.filter(e => ['alba', 'voto', 'caccia', 'amore', 'sindaco', 'assenza', 'fine'].includes(e.k));
    return `<div class="lp-fine lp-fine-${f.fazione}">${lpScenaBox(p, esc(f.titolo))}
        <div class="lp-vinc" role="status"><div class="lp-vinc-f">🏆 Vince: ${nomeF}</div>${lpIo() ? `<div class="lp-vinc-io">${vinto ? '🎉 Hai vinto!' : '😔 Questa volta hai perso'}</div>` : ''}
        <div class="lp-vinc-l">${f.vincitori.map(id => `<span>${lpAv(id, 'sm')}${lpNome(id)}</span>`).join('') || '—'}</div><div class="lp-hint">${f.notti} nott${f.notti === 1 ? 'e' : 'i'} trascorse</div></div>
        <div class="lp-btns">
            ${host ? `<button class="lp-btn" onclick="xOp('rivincita')">🔁 Rivincita (nuovi ruoli)</button><button class="lp-btn lp-sec" onclick="xOp('torna')">🛠️ Cambia ruoli</button>` : ''}
            <button class="lp-btn lp-sec" onclick="xOp('torna')">🏘️ Torna alla stanza</button>
            <button class="lp-btn lp-sec" onclick="xEsci();xApri('lupus')">✨ Nuova partita</button>
            <button class="lp-btn lp-sec" onclick="xEsci();vai('sHub')">🚪 Esci</button></div>
        ${premi.length ? `<div class="lp-box"><div class="lp-lbl">🏅 Riconoscimenti</div>${premi.map(x => `<div class="lp-premio">${LP_PREMI[x.k][0]} <b>${LP_PREMI[x.k][1]}</b> · ${lpNome(x.id)}<small>${LP_PREMI[x.k][2]}</small></div>`).join('')}</div>` : ''}
        <div class="lp-box"><div class="lp-lbl">🎴 Tutti i ruoli</div><div class="lp-ruoli-fine">${f.ruoli.map(r => `<div class="${r.vivo ? '' : 'morto'}${f.vincitori.includes(r.id) ? ' vince' : ''}">${lpCartaFronte(r.ruolo, true)}<span>${lpNome(r.id)}${r.amore ? ' 💘' : ''}${r.sindaco ? ' 🎗️' : ''}</span></div>`).join('')}</div></div>
        <div class="lp-box"><div class="lp-lbl">🛡️ Sopravvissuti (${vivi.length})</div>${vivi.map(r => lpNome(r.id)).join(', ') || '—'}
            <div class="lp-lbl">✝ Eliminati (${morti.length})</div>${morti.map(r => `${lpNome(r.id)} <small>(ciclo ${r.morto})</small>`).join(', ') || '—'}</div>
        <div class="lp-box"><div class="lp-lbl">🗳️ Storico delle votazioni</div>${f.voti.map(x => `<details class="lp-det"><summary>Ciclo ${x.c} · ${{ voto: 'Votazione', ballVoto: 'Ballottaggio', elezione: 'Elezione' }[x.tipo] || x.tipo}</summary>${lpGrafico({ conteggi: x.conteggi, dettaglio: x.dettaglio })}</details>`).join('') || '<div class="lp-hint">Nessuna votazione</div>'}</div>
        <div class="lp-box"><div class="lp-lbl">📜 Eventi principali</div>${evPrinc.map(e => `<div class="lp-ev">${esc(e.t)}</div>`).join('')}</div>
        <div class="lp-box"><div class="lp-lbl">🏆 Classifica della stanza</div>${xTabella([['#', '30px'], ['Nome', '1fr'], ['Vinte', '50px'], ['Punti', '50px']], cl.map((c, i) => ({ mio: c.id === X.me, cells: [XMEDAL[i] || i + 1, esc(c.nome), c.vittorie + '/' + c.partite, '<b>' + c.punti + '</b>'] })))}
            <div class="lp-hint">3 punti per ogni vittoria e 1 per ogni riconoscimento: conta come giochi, non quanti elimini.</div></div>
        ${lpIo() ? `<button class="lp-btn lp-sec" onclick="lpApri('stat')">📊 Le tue statistiche</button>` : ''}</div>`;
}

const LP_NARRA = {
    notte: 'Cala la notte. Il villaggio si addormenta. Chi ha un potere guardi il proprio telefono, in silenzio.',
    elezione: 'Il villaggio si riunisce per eleggere il Sindaco.',
    discussione: 'Il villaggio discute. Chi sono i lupi?',
    voto: 'È il momento di votare.', ballDisc: 'Parità! Si va al ballottaggio.', ballVoto: 'Votate al ballottaggio.'
};
xRegistra({
    id: 'lupus', titolo: 'Lupus in Fabula', icona: 'lupus', colori: ['#6d28d9', '#1e1b4b'], codeLen: 6,
    intro: 'Nel villaggio si nascondono i lupi mannari. Ruoli segreti, notti di paura, sospetti, bluff e votazioni: ognuno col suo telefono, online o nella stessa stanza.',
    regole: `<div class="lp-hint">Da 5 a 20 giocatori. Tocca <b>📖 Come si gioca</b> in alto per le regole complete e <b>🎴 Ruoli e poteri</b> per tutte le carte.</div>`,
    modi: LP_MODI,
    cfgDefault: { modo: 'classica' },
    conVoce: true,
    pollMs: 2500,
    solo: lpHome,
    extraJoin: () => ({ color: lpPref('colore', '#64748b'), schermo: LP.schermo }),
    avatarHtml: g => `<span class="lp-av sm" style="--pc:${g.color || '#64748b'}">${LP_AVATAR.includes(g.avatar) ? lpRitratto(g.avatar, g.color) : esc(g.schermo ? '📺' : g.avatar || '🙂')}</span>`,
    cfgHtml: lpCfgHtml,
    riassunto: lpRiassunto,
    onPresenze() {
        LP.presSync = true;
        const ora = Date.now();
        for (const id of (X.pub && X.pub.partecipanti) || []) { if (X.present[id]) delete LP.assenti[id]; else if (!LP.assenti[id]) LP.assenti[id] = ora; }
        xRender();
    },
    onApplica(prima, p, v) {
        lpApplicaPref();
        if (prima && prima.phase !== p.phase) {
            LP.sel = LP.sel2 = null;
            if (p.phase === 'ruolo') { LP.carta = false; LP.cartaVista = false; LP.primaVittoria = false; LP.mortoVisto = true; }
            if (['notte'].includes(p.phase)) { xSuona('bell'); xVibra(60); LP.tab = 'villaggio'; }
            if (p.phase === 'alba') { xSuona('ok'); xParla((p.eventi.slice(-1)[0] || {}).t || ''); }
            else if (LP_NARRA[p.phase]) xParla(LP_NARRA[p.phase]);
            if (['voto', 'ballVoto', 'elezione'].includes(p.phase)) { xSuona('via'); xVibra([60, 40, 60]); }
            if (p.phase === 'esito' && p.esitoVoto) xParla((p.eventi.slice(-1)[0] || {}).t || '');
            if (p.phase === 'fine') {
                const prima1 = lpSalvaStat(p, v);
                if (prima1) LP.primaVittoria = true;
                const vinto = v.io && p.finale.vincitori.includes(X.me);
                xSuona(vinto ? 'win' : 'bell'); if (vinto && lpPref('ridotte', '0') !== '1') xCoriandoli();
                xParla(p.finale.titolo);
            }
        }
        if (v.io && !v.io.vivo && (!prima || !X.stato.lpEraMorto) && p.phase !== 'fine') { X.stato.lpEraMorto = true; lpApri('eliminato'); xVibra([200, 80, 200]); }
        if (v.io && v.io.vivo) X.stato.lpEraMorto = false;
        if (v.spara && (!prima || prima.phase !== 'caccia')) xVibra([100, 50, 100, 50, 200]);
    },
    tick(p) {
        if (!LP.presSync || ['lobby', 'fine'].includes(p.phase) || p.hostId !== X.me) return;
        const ora = Date.now();
        let cambia = false;
        for (const id of p.partecipanti || []) {
            if (X.present[id]) { if (LP.assenti[id]) { delete LP.assenti[id]; cambia = true; } }
            else if (!LP.assenti[id]) LP.assenti[id] = ora;
            else if (ora - LP.assenti[id] > p.cfg.assenzaMin * 60000 && !LP.avvisati) { LP.avvisati = true; cambia = true; xSuona('no'); }
        }
        if (cambia) xRender();
    },
    render(p, v, msg) {
        const io = v.io;
        let h;
        if (p.phase === 'fine') h = lpFinale(p, v);
        else if ((!io && !v.conduttore) || LP.tv) h = lpTv(p, v);
        else {
            let az = '';
            if (p.phase === 'ruolo') az = lpPannelloRuolo(p, v);
            else if (p.phase === 'notte' || p.phase === 'notte2') az = lpPannelloNotte(p, v);
            else if (p.phase === 'alba') az = lpPannelloAlba(p);
            else if (['voto', 'ballVoto', 'elezione'].includes(p.phase)) az = lpPannelloVoto(p, v);
            else if (['discussione', 'ballDisc'].includes(p.phase)) az = lpPannelloDiscussione(p, v);
            else if (p.phase === 'esito') az = lpPannelloEsito(p);
            else if (p.phase === 'caccia') az = lpPannelloCaccia(p, v);
            else if (p.phase === 'successione') az = lpPannelloSucc(p, v);
            if (v.conduttore && !io) az = lpConduttore(p, v) + (['notte', 'notte2'].includes(p.phase) ? lpAttesa('🌙 Il villaggio dorme', 'Le azioni notturne sono segrete anche per te.') : az);
            const titoli = { ruolo: 'Ricevi il tuo ruolo segreto', notte: `Notte ${p.ciclo}`, notte2: `Notte ${p.ciclo}`, alba: 'L\'alba sul villaggio', discussione: `Giorno ${p.ciclo}`, ballDisc: 'Ballottaggio', voto: 'Il villaggio vota', ballVoto: 'Voto di ballottaggio', elezione: 'Elezione del Sindaco', esito: 'Il verdetto', caccia: 'L\'ultimo colpo', successione: 'Il nuovo Sindaco' };
            h = lpBarra(p, v) + lpScenaBox(p, titoli[p.phase] || '') + msg +
                (p.annuncio && Date.now() - p.annuncio.at < 60000 ? `<div class="lp-annuncio" role="status">📢 ${esc(p.annuncio.t)}</div>` : '') +
                lpAssenze(p) +
                (io && !io.vivo ? `<div class="lp-spett">👻 Sei stato eliminato: segui la partita come spettatore.</div>` : '') +
                `<div class="lp-azione">${az}</div>` + lpSchede(p, v) +
                `<button class="lp-link" onclick="LP.tv=true;xRender()">📺 Mostra lo schermo pubblico</button>`;
        }
        const nuova = LP.ultimaFase !== p.phase + p.ciclo;
        LP.ultimaFase = p.phase + p.ciclo;
        return `<div class="lp lp-f-${p.phase}${nuova ? ' lp-entra' : ''}">${h}</div>`;
    },
    dopoRender() {
        document.querySelectorAll('.lp-chat-l').forEach(l => { l.scrollTop = l.scrollHeight; });
        lpOverlayRender();
    }
});

// le preferenze di accessibilità valgono solo dentro Lupus: si riallineano a ogni apertura di un gioco
const _lpXApri = xApri;
xApri = function (id) { _lpXApri(id); lpApplicaPref(); lpOverlayRender(); };
// lascia l'overlay solo dentro Lupus
document.addEventListener('click', () => setTimeout(() => { if (LP.overlay && (current !== 'xPlay' && current !== 'xHome')) lpChiudi(); }, 0));

(function () {
    const css = `
.xtheme[data-gioco="lupus"]{--lp-bg:#0b1026;--lp-box:rgba(30,27,75,.72);--lp-bd:rgba(212,175,106,.35);--lp-tx:#ede9fe;--lp-mu:#a5b4fc;--lp-oro:#d4af6a;--lp-acc:#8b5cf6;background:radial-gradient(120% 60% at 50% 0%,#2e1065 0%,#0b1026 55%,#05060f 100%);color:var(--lp-tx);min-height:80vh;padding:12px;border-radius:24px;font-size:calc(15px * var(--lp-zoom,1))}
.xtheme[data-gioco="lupus"] .box{background:var(--lp-box);border:1px solid var(--lp-bd);color:var(--lp-tx);box-shadow:0 8px 30px rgba(0,0,0,.35);backdrop-filter:blur(4px)}
.xtheme[data-gioco="lupus"] .lbl,.lp-lbl{color:var(--lp-oro,#d4af6a);font-size:12px;font-weight:900;letter-spacing:.6px;text-transform:uppercase;margin:12px 0 6px}
.xtheme[data-gioco="lupus"] .hint,.lp-hint{color:var(--lp-mu,#a5b4fc);font-size:calc(13.5px * var(--lp-zoom,1));font-weight:600;line-height:1.45}
.xtheme[data-gioco="lupus"] .who{color:#fff;font-family:Georgia,'Times New Roman',serif}
.xtheme[data-gioco="lupus"] .inp{background:rgba(15,23,42,.8);border-color:rgba(165,180,252,.35);color:#fff}
.xtheme[data-gioco="lupus"] .inp::placeholder{color:#8b93c9}
.xtheme[data-gioco="lupus"] .big-btn,.lp-btn{background:linear-gradient(135deg,#7c3aed,#4c1d95);color:#fff;border:1px solid var(--lp-oro,#d4af6a);box-shadow:0 6px 22px rgba(124,58,237,.35)}
.xtheme[data-gioco="lupus"] .chip-cat{background:rgba(15,23,42,.6);border-color:rgba(165,180,252,.3);color:#c7d2fe}
.xtheme[data-gioco="lupus"] .chip-cat.on{background:rgba(139,92,246,.3);border-color:#d4af6a;color:#fff}
.xtheme[data-gioco="lupus"] .k-modo{background:rgba(15,23,42,.55);border-color:rgba(165,180,252,.25);color:#e0e7ff}
.xtheme[data-gioco="lupus"] .k-modo.on{border-color:#d4af6a;background:rgba(124,58,237,.3)}
.xtheme[data-gioco="lupus"] .k-modo small{color:#a5b4fc}
.xtheme[data-gioco="lupus"] .k-modi-s button{background:rgba(15,23,42,.6);color:#e0e7ff;border-color:rgba(165,180,252,.25)}
.xtheme[data-gioco="lupus"] .k-modi-s button.on{border-color:#d4af6a;background:rgba(124,58,237,.35)}
.xtheme[data-gioco="lupus"] .k-code{color:#fde68a;font-family:Georgia,serif;letter-spacing:8px}
.xtheme[data-gioco="lupus"] .k-pl{border-color:rgba(165,180,252,.18);align-items:center}
.xtheme[data-gioco="lupus"] .k-pl-n b{color:#fff}
.xtheme[data-gioco="lupus"] .stepper button,.xtheme[data-gioco="lupus"] .stepper .val{background:rgba(15,23,42,.7);color:#fff;border-color:rgba(165,180,252,.3)}
.xtheme[data-gioco="lupus"] .k-set span{color:#e0e7ff}
.xtheme[data-gioco="lupus"] .k-msg{background:rgba(251,191,36,.15);color:#fde68a}
.xtheme[data-gioco="lupus"] .link-btn{color:#c4b5fd}
.xtheme[data-gioco="lupus"] .ico-big{background:linear-gradient(135deg,#6d28d9,#1e1b4b)!important;border:1px solid #d4af6a}
.xtheme[data-gioco="lupus"] .k-opz button{background:rgba(15,23,42,.6);color:#e0e7ff;border-color:rgba(165,180,252,.3)}
.lp-contrasto{--lp-box:#000!important;--lp-tx:#fff!important;--lp-mu:#fff!important;--lp-bd:#fff!important;--lp-oro:#ffe066!important}
.xtheme.lp-contrasto[data-gioco="lupus"]{background:#000!important}
.lp-contrasto .lp-btn,.lp-contrasto .big-btn{background:#ffe066!important;color:#000!important;border:2px solid #fff!important}
.lp-contrasto .lp-g,.lp-contrasto .lp-ab{border:2px solid #fff!important;background:#000!important}
.lp-ridotte *,.lp-ridotte *::before,.lp-ridotte *::after{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.lp *{animation:none!important}}
.lp-btn{display:block;width:100%;min-height:52px;border-radius:16px;font:inherit;font-weight:900;font-size:calc(16px * var(--lp-zoom,1));padding:12px 16px;margin:10px 0 0;cursor:pointer}
.lp-btn:disabled{opacity:.45;cursor:not-allowed}
.lp-btn.lp-sec{background:rgba(15,23,42,.6);box-shadow:none;border-color:rgba(165,180,252,.35)}
.lp-link{background:none;border:none;color:#c4b5fd;font:inherit;font-weight:800;text-decoration:underline;padding:12px 0;cursor:pointer;display:block;margin:6px auto;min-height:44px}
.lp-home-scena{margin:-20px -20px 12px;border-radius:22px 22px 0 0;overflow:hidden;height:130px}
.lp-home-scena svg{width:100%;height:100%;display:block}
.lp-menu{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lp-menu button{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:74px;border-radius:16px;border:1px solid rgba(212,175,106,.4);background:rgba(15,23,42,.6);color:#ede9fe;font:inherit;font-size:22px;cursor:pointer}
.lp-menu b{font-size:calc(13px * var(--lp-zoom,1))}
.lp-avsel{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}
.lp-avsel button{border:2px solid transparent;border-radius:50%;padding:0;background:none;aspect-ratio:1;cursor:pointer;min-width:36px}
.lp-avsel button.on{border-color:#fde68a;box-shadow:0 0 0 3px rgba(253,230,138,.35)}
.lp-colsel{display:flex;flex-wrap:wrap;gap:8px}
.lp-colsel button{width:40px;height:40px;border-radius:50%;border:2px solid rgba(255,255,255,.3);color:#fff;font-weight:900;cursor:pointer}
.lp-colsel button.on{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.35)}
.lp-ritratto{width:100%;height:100%;display:block}
.lp-av{display:inline-flex;width:46px;height:46px;border-radius:50%;flex:none;box-shadow:0 0 0 2px var(--pc),0 0 12px rgba(0,0,0,.4);overflow:hidden;align-items:center;justify-content:center;background:var(--pc)}
.lp-av.sm{width:30px;height:30px;margin-right:8px;font-size:16px}.lp-av.xs{width:22px;height:22px;margin-right:6px}.lp-av.xl{width:84px;height:84px;margin:0 auto 8px}
.lp-av-e{font-size:24px}
.lp-a11y{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
.lp-a11y button{flex:1 1 auto;min-height:40px;border-radius:12px;border:1px solid rgba(165,180,252,.3);background:rgba(15,23,42,.6);color:#e0e7ff;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer}
.lp-a11y button[aria-pressed="true"]{border-color:#d4af6a;background:rgba(124,58,237,.35)}
.lp-ante{background:rgba(15,23,42,.5);border-radius:14px;padding:10px 12px;margin-bottom:8px}
.lp-ante-r{display:flex;flex-wrap:wrap;gap:6px}
.lp-ante-r span,.lp-rpill{padding:5px 10px;border-radius:999px;font-size:12.5px;font-weight:800;background:rgba(34,197,94,.18);color:#bbf7d0;border:1px solid rgba(34,197,94,.4)}
.lp-ante-r .lp-r-lupo{background:rgba(239,68,68,.18);color:#fecaca;border-color:rgba(239,68,68,.5)}
.lp-ante-r .lp-r-solitario{background:rgba(249,115,22,.2);color:#fed7aa;border-color:rgba(249,115,22,.5)}
.lp-ante-r .lp-r-sindaco{background:rgba(234,179,8,.18);color:#fef08a;border-color:rgba(234,179,8,.5)}
.lp-bil{margin-top:8px;padding:6px 10px;border-left:4px solid var(--bc);background:rgba(0,0,0,.2);border-radius:8px}
.lp-err{color:#fecaca;font-weight:800;margin:4px 0}.lp-warn{color:#fde68a;font-weight:700;margin:4px 0;font-size:13.5px}
.lp-tempi summary,.lp-det summary{cursor:pointer;font-weight:800;padding:10px 0;color:#c4b5fd;min-height:40px}
.lp-entra{animation:fade .3s}
.lp-barra{position:sticky;top:0;z-index:5;margin:-4px -4px 10px;padding:8px 10px;border-radius:16px;background:rgba(10,12,30,.9);border:1px solid var(--lp-bd);backdrop-filter:blur(6px)}
.lp-barra-1{display:flex;align-items:center;gap:8px}
.lp-ciclo{font-family:Georgia,serif;font-weight:900;color:#fde68a;background:rgba(212,175,106,.15);border-radius:10px;padding:3px 8px}
.lp-fase{flex:1;font-weight:900;font-size:calc(15px * var(--lp-zoom,1))}
.lp-timer b{font-variant-numeric:tabular-nums;font-size:calc(22px * var(--lp-zoom,1));font-weight:900;color:#fff;background:rgba(124,58,237,.35);border-radius:10px;padding:2px 10px;display:inline-block;min-width:68px;text-align:center}
.lp-timer b.urgent{background:#dc2626;animation:pop .5s infinite alternate}
.lp-barra-2{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px;font-weight:700;color:#c7d2fe;flex-wrap:wrap}
.lp-stato.vivo{color:#86efac}.lp-stato.morto{color:#fca5a5}
.lp-mio{margin-left:auto;border:1px solid #d4af6a;background:rgba(124,58,237,.35);color:#fff;font:inherit;font-weight:900;border-radius:12px;padding:6px 12px;min-height:40px;cursor:pointer}
.lp-scena{position:relative;border-radius:20px;overflow:hidden;height:150px;margin-bottom:12px;border:1px solid var(--lp-bd);box-shadow:0 10px 30px rgba(0,0,0,.4)}
.lp-scena svg{width:100%;height:100%;display:block}
.lp-scena-t{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-family:Georgia,serif;font-size:calc(22px * var(--lp-zoom,1));font-weight:900;color:#fff;text-shadow:0 2px 12px #000}
.lp-stella{animation:lpBrilla 2.4s ease-in-out infinite alternate}.lp-stella:nth-child(2n){animation-delay:1.1s}
@keyframes lpBrilla{from{opacity:.2}to{opacity:1}}
.lp-nebbia{animation:lpNebbia 14s linear infinite alternate}@keyframes lpNebbia{from{transform:translateX(-30px)}to{transform:translateX(30px)}}
.lp-entra .lp-sc-alba .lp-astro{animation:lpSorge 3s ease-out both}@keyframes lpSorge{from{transform:translateY(40px);opacity:.3}to{transform:none;opacity:1}}
.lp-sc-notte .lp-astro{animation:lpLuna 6s ease-in-out infinite alternate}@keyframes lpLuna{from{opacity:.8}to{opacity:1;transform:translateY(-2px)}}
.lp-sc-voto .lp-finestre{animation:lpBrilla 1s ease-in-out infinite alternate}
.lp-sc-vittoria .lp-astro,.lp-sc-lupi .lp-astro{animation:lpVinci 1.6s ease-in-out infinite alternate;transform-origin:center}@keyframes lpVinci{from{opacity:.7}to{opacity:1}}
.lp-entra.lp-f-notte .lp-azione{animation:lpBuio .8s ease}@keyframes lpBuio{from{filter:brightness(1.6)}to{filter:none}}
.lp-azione{margin-bottom:12px}
.lp-az,.lp-attesa,.lp-fatto,.lp-esito,.lp-alba,.lp-box,.lp-cond{background:var(--lp-box);border:1px solid var(--lp-bd);border-radius:20px;padding:16px;margin-bottom:12px}
.lp-az-t{font-family:Georgia,serif;font-weight:900;font-size:calc(19px * var(--lp-zoom,1));color:#fff;margin-bottom:6px}
.lp-attesa{text-align:center;padding:26px 16px}
.lp-luna-anim{width:58px;height:58px;margin:0 auto 10px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffbeb,#fde68a 60%,#d4af6a);box-shadow:0 0 40px rgba(253,230,138,.5);animation:lpLuna 3s ease-in-out infinite alternate}
.lp-fatto{text-align:center;font-weight:800;font-size:calc(17px * var(--lp-zoom,1));color:#bbf7d0;border-color:rgba(34,197,94,.45)}
.lp-fatto.lupo{color:#fecaca;border-color:rgba(239,68,68,.6)}
.lp-silenzio,.lp-voce,.lp-spett,.lp-annuncio{border-radius:14px;padding:10px 12px;margin-bottom:10px;font-weight:800;text-align:center}
.lp-silenzio{background:rgba(30,27,75,.85);color:#c7d2fe;border:1px dashed #818cf8}
.lp-voce{background:rgba(234,179,8,.15);color:#fef08a;border:1px solid rgba(234,179,8,.4)}
.lp-spett{background:rgba(148,163,184,.15);color:#e2e8f0}
.lp-annuncio{background:linear-gradient(135deg,rgba(212,175,106,.3),rgba(124,58,237,.3));color:#fff;border:1px solid #d4af6a}
.lp-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;margin:10px 0}
.lp-g{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px;border-radius:16px;border:2px solid rgba(165,180,252,.2);background:rgba(15,23,42,.55);color:#ede9fe;font:inherit;font-weight:800;font-size:calc(13px * var(--lp-zoom,1));cursor:pointer;min-height:96px}
.lp-g.on{border-color:#fde68a;background:rgba(124,58,237,.45);transform:scale(1.03);box-shadow:0 0 18px rgba(253,230,138,.35)}
.lp-g.on::after{content:'✓ scelto';position:absolute;top:4px;right:6px;font-size:10px;color:#fde68a}
.lp-g.no{opacity:.35}
.lp-g span{word-break:break-word;text-align:center}
.lp-badge{position:absolute;top:4px;left:6px;font-style:normal}
.lp-lv{font-style:normal;font-size:10.5px;color:#fecaca}
.lp-az-lupi{border-color:rgba(239,68,68,.55);background:linear-gradient(180deg,rgba(69,10,10,.6),rgba(30,27,75,.7))}
.lp-bersaglio{display:flex;align-items:center;gap:10px;font-weight:800;padding:8px 0}
.lp-progress{position:relative;height:30px;border-radius:999px;background:rgba(15,23,42,.7);overflow:hidden;margin-bottom:10px;border:1px solid var(--lp-bd)}
.lp-progress div{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#7c3aed,#d4af6a);transition:width .4s}
.lp-progress span{position:relative;display:block;text-align:center;line-height:30px;font-size:12.5px;font-weight:800;color:#fff}
.lp-graf{display:flex;flex-direction:column;gap:6px;margin:10px 0}
.lp-gr{display:flex;align-items:center;gap:6px;font-weight:800}
.lp-gr-n{width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lp-gr-b{flex:1;height:18px;border-radius:9px;background:rgba(15,23,42,.7);overflow:hidden}
.lp-gr-b div{height:100%;background:linear-gradient(90deg,#6366f1,#a78bfa);border-radius:9px}
.lp-entra .lp-gr-b div{animation:lpBarra .8s ease-out both}
.lp-gr.top .lp-gr-b div{background:linear-gradient(90deg,#dc2626,#f59e0b)}
@keyframes lpBarra{from{width:0!important}}
.lp-morto{display:flex;align-items:center;gap:10px;padding:8px 0;font-size:calc(16px * var(--lp-zoom,1))}
.lp-entra .lp-morto{animation:fade .8s both}.lp-entra .lp-morto:nth-child(3){animation-delay:.6s}
.lp-salvi{font-weight:800;color:#bbf7d0;font-size:16px}
.lp-sosp{display:flex;flex-wrap:wrap;gap:6px}
.lp-sosp button{display:flex;align-items:center;border-radius:999px;border:1px solid rgba(165,180,252,.3);background:rgba(15,23,42,.6);color:#e0e7ff;font:inherit;font-size:13px;font-weight:700;padding:4px 10px 4px 4px;min-height:36px;cursor:pointer}
.lp-sosp button.on{border-color:#f59e0b;background:rgba(245,158,11,.2)}
.lp-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:rgba(10,12,30,.8);border-radius:16px;padding:4px;border:1px solid var(--lp-bd)}
.lp-tabs button,.lp-ch-tabs button{border:none;background:none;color:#a5b4fc;font:inherit;font-weight:800;font-size:calc(12.5px * var(--lp-zoom,1));border-radius:12px;min-height:42px;cursor:pointer}
.lp-tabs button.on,.lp-ch-tabs button.on{background:rgba(124,58,237,.45);color:#fff}
.lp-tab-c{padding:12px 0}
.lp-ch-tabs{display:flex;gap:4px;margin-bottom:8px}.lp-ch-tabs button{flex:1;background:rgba(15,23,42,.6)}
.lp-vill{position:relative}
.lp-vill.cerchio{aspect-ratio:1;max-width:420px;margin:0 auto}
.lp-vill.griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,1fr));gap:8px}
.lp-vill-c{position:absolute;inset:22%;border-radius:50%;overflow:hidden;border:1px solid var(--lp-bd);opacity:.85}
.lp-vill-c svg{width:100%;height:100%}
.lp-ab{display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:none;color:#ede9fe;font:inherit;cursor:pointer;padding:2px;min-width:44px}
.lp-vill.cerchio .lp-ab{position:absolute;transform:translate(-50%,-50%);width:70px}
.lp-vill.cerchio .lp-av{width:40px;height:40px}
.lp-ab-n{font-size:calc(11.5px * var(--lp-zoom,1));font-weight:800;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lp-ab-s{font-size:10.5px;color:#fca5a5;font-weight:800}
.lp-ab-r{font-size:10px;color:#fde68a;font-weight:800;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lp-ab.morto .lp-av{filter:grayscale(1) brightness(.6)}
.lp-ab.io .lp-ab-n{color:#fde68a;text-decoration:underline}
.lp-conn{position:absolute;top:2px;right:12px;width:10px;height:10px;border-radius:50%;background:#64748b;border:2px solid #0b1026}
.lp-conn.si{background:#22c55e}
.lp-legenda{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;font-size:11.5px;color:#a5b4fc;margin-top:8px}
.lp-legenda .lp-conn{position:static;display:inline-block;vertical-align:middle}
.lp-chat{background:rgba(10,12,30,.65);border:1px solid var(--lp-bd);border-radius:16px;padding:10px;margin-top:10px}
.lp-chat-lupi{border-color:rgba(239,68,68,.55)}.lp-chat-spet{border-color:rgba(148,163,184,.55)}
.lp-chat-h{font-weight:900;margin-bottom:6px}.lp-chat-h small{color:#a5b4fc;font-weight:600}
.lp-chat-l{max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px}
.lp-msg{background:rgba(30,27,75,.7);border-radius:12px;padding:6px 10px;font-size:calc(14px * var(--lp-zoom,1));position:relative;padding-right:28px;word-break:break-word}
.lp-msg.mio{background:rgba(124,58,237,.35);align-self:flex-end}
.lp-msg.muto{color:#64748b;font-style:italic}
.lp-seg{position:absolute;right:4px;top:4px;background:none;border:none;color:#64748b;cursor:pointer;font-size:14px;min-width:24px;min-height:24px}
.lp-chat-f{display:flex;gap:6px;margin-top:8px}.lp-chat-f .inp{flex:1}.lp-chat-f .lp-btn{width:56px;margin:0;min-height:48px}
.lp-eventi{display:flex;flex-direction:column;gap:6px;max-height:380px;overflow:auto}
.lp-ev{background:rgba(15,23,42,.6);border-radius:12px;padding:8px 10px;font-size:calc(13.5px * var(--lp-zoom,1));border-left:3px solid #6366f1}
.lp-ev-notte{border-color:#312e81}.lp-ev-alba{border-color:#f59e0b}.lp-ev-voto{border-color:#ef4444}.lp-ev-fine{border-color:#d4af6a}.lp-ev-amore{border-color:#ec4899}
.lp-cond-b{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.lp-cond-b button{min-height:48px;border-radius:12px;border:1px solid #d4af6a;background:rgba(124,58,237,.35);color:#fff;font:inherit;font-weight:800;cursor:pointer}
.lp-assenti{background:rgba(120,53,15,.4);border:1px solid #f59e0b;border-radius:14px;padding:10px}
.lp-assenti button{border:1px solid #fde68a;background:#92400e;color:#fff;border-radius:8px;font:inherit;font-weight:800;padding:4px 8px;min-height:32px;cursor:pointer}
.lp-tv-timer{text-align:center;margin:-4px 0 10px}.lp-tv-timer b{font-size:46px;font-weight:900;font-variant-numeric:tabular-nums;color:#fff}
.lp-tv-msg{text-align:center;font-size:20px;font-weight:900;padding:14px;background:var(--lp-box);border-radius:16px;margin-bottom:12px;border:1px solid var(--lp-bd)}
.lp-tv .lp-scena{height:190px}
.lp-vill.grande.cerchio .lp-av{width:52px;height:52px}
.lp-carta{width:200px;max-width:70vw;margin:10px auto;border-radius:16px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.55),0 0 0 1px #d4af6a;background:#0b1026;position:relative}
.lp-carta.coperta{cursor:pointer}
.lp-carta.coperta:hover{transform:translateY(-3px)}
@keyframes lpGira{from{transform:rotateY(90deg)}to{transform:none}}
.lp-carta .lp-svg,.lp-carta .lp-img{display:block;width:100%;height:auto}
.lp-carta-nome{text-align:center;font-family:Georgia,serif;font-weight:900;font-size:19px;color:#fde68a;padding:8px 6px 2px}
.lp-carta-faz{text-align:center;padding-bottom:10px}
.lp-carta.mini{width:96px;margin:0}.lp-carta.mini .lp-carta-nome{font-size:11.5px;padding:4px 2px 6px}
.lp-ov .lp-carta-grande .lp-carta{animation:lpGira .6s ease}
.lp-entra .lp-carta.coperta{animation:lpGira .6s ease}
.lp-faz{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12.5px;font-weight:900;color:#fff;background:color-mix(in srgb,var(--fc) 30%,transparent);border:1px solid var(--fc)}
.lp-carta-info{text-align:left;font-size:calc(14.5px * var(--lp-zoom,1));line-height:1.5}
.lp-carta-info ul{margin:0;padding-left:18px}
.lp-extra{background:rgba(124,58,237,.2);border-radius:10px;padding:6px 10px;margin:4px 0}
.lp-ris-lupo{background:rgba(239,68,68,.22)}.lp-ris-ok{background:rgba(34,197,94,.18)}.lp-ris-amore{background:rgba(236,72,153,.22)}
.lp-ov-root{position:relative;z-index:1000;font-size:calc(15px * var(--lp-zoom,1))}
.lp-ov{position:fixed;inset:0;background:rgba(3,4,12,.82);display:flex;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(3px);animation:fade .2s}
.lp-ov-box{width:100%;max-width:480px;max-height:92vh;overflow:auto;background:linear-gradient(180deg,#1e1b4b,#0b1026);border:1px solid #d4af6a;border-radius:22px;padding:18px;color:#ede9fe;box-shadow:0 20px 60px rgba(0,0,0,.6)}
.lp-ov-tit{font-family:Georgia,serif;font-size:22px;font-weight:900;color:#fde68a;text-align:center;margin-bottom:10px}
.lp-conf-t{font-size:18px;font-weight:800;text-align:center;margin:8px 0 4px;line-height:1.4}
.lp-conf-b{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lp-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:10px}
.lp-gal-it summary{list-style:none;cursor:pointer}.lp-gal-it summary::-webkit-details-marker{display:none}
.lp-gal-it[open]{grid-column:1/-1;display:flex;gap:10px;align-items:flex-start;background:rgba(15,23,42,.6);border-radius:16px;padding:8px}
.lp-gal-d{font-size:13.5px;line-height:1.45}.lp-gal-d ul{padding-left:16px;margin:6px 0}
.lp-regole p{line-height:1.5;margin:8px 0}.lp-regole ul{padding-left:18px;line-height:1.5}
.lp-distr{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;text-align:center;font-size:13px}
.lp-distr span{background:rgba(15,23,42,.6);padding:4px}
.lp-stat{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}
.lp-stat div{background:rgba(15,23,42,.6);border-radius:12px;padding:8px;text-align:center}
.lp-stat b{display:block;font-size:22px;color:#fde68a}.lp-stat small{font-size:11px;color:#a5b4fc}
.lp-premi{display:flex;flex-wrap:wrap;gap:6px}.lp-premi span{background:rgba(212,175,106,.18);border:1px solid #d4af6a;border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:800}
.lp-riga{display:flex;gap:8px;padding:4px 0;border-bottom:1px solid rgba(165,180,252,.12);font-size:13.5px}
.lp-check{display:flex;gap:8px;align-items:center;margin-top:12px;font-weight:700}
.lp-check input{width:22px;height:22px}
.lp-scheda{text-align:center;display:flex;flex-direction:column;gap:6px}
.lp-elim{text-align:center}.lp-elim-scena{border-radius:16px;overflow:hidden;height:120px;margin-bottom:10px;filter:grayscale(.6)}
.lp-elim-scena svg{width:100%;height:100%}
.lp-elim-t{font-family:Georgia,serif;font-size:26px;font-weight:900;color:#fecaca;margin-bottom:8px;animation:pop .6s}
.lp-fine .lp-scena{height:180px}
.lp-vinc{text-align:center;background:var(--lp-box);border:1px solid #d4af6a;border-radius:20px;padding:16px;margin-bottom:12px}
.lp-entra .lp-vinc{animation:pop .6s}
.lp-vinc-f{font-family:Georgia,serif;font-size:24px;font-weight:900;color:#fde68a}
.lp-vinc-io{font-size:18px;font-weight:900;margin:6px 0}
.lp-vinc-l{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:8px 0}.lp-vinc-l span{display:flex;align-items:center;font-weight:800}
.lp-btns{display:grid;grid-template-columns:1fr 1fr;gap:0 8px;margin-bottom:12px}.lp-btns .lp-btn:first-child:nth-last-child(odd){grid-column:1/-1}
.lp-premio{padding:6px 0;border-bottom:1px solid rgba(165,180,252,.12)}.lp-premio small{display:block;color:#a5b4fc}
.lp-ruoli-fine{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}
.lp-ruoli-fine>div{display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:800;font-size:12.5px;text-align:center}
.lp-ruoli-fine>div.morto .lp-carta{filter:grayscale(.8) brightness(.7)}
.lp-ruoli-fine>div.vince .lp-carta{box-shadow:0 0 0 2px #fde68a,0 0 20px rgba(253,230,138,.5)}
.xtheme[data-gioco="lupus"] .k-tab{color:#ede9fe}
.xtheme[data-gioco="lupus"] .k-tr.mio{background:rgba(124,58,237,.35)}
`;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
