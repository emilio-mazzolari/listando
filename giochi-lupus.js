// ═════════════════════ LUPUS ═════════════════════
// Deduzione sociale con ruoli segreti. Il server (api/_lupus.js) decide tutto e manda a ogni telefono
// solo ciò che il suo ruolo può sapere: qui si disegnano le schermate e si inviano le scelte.
// Il tema segue il momento della partita (notte, alba, giorno, vittoria dei lupi) e colora tutta la pagina.
const LP_RUOLI = {
    abitante: { nome: 'Abitante', faz: 'villaggio', obiettivo: 'Scoprire ed eliminare tutti i lupi.', poteri: ['Nessun potere speciale: la tua arma è la parola.', 'Di giorno discuti, accusi, ti difendi e voti.'], istr: 'Ascolta, osserva le contraddizioni e vota con giudizio. Puoi anche mentire sul tuo ruolo.' },
    lupo: { nome: 'Lupo mannaro', faz: 'lupi', obiettivo: 'Restare in numero pari o superiore agli abitanti.', poteri: ['Di notte vedi gli altri lupi e parli con loro in segreto.', 'Insieme scegliete una vittima: senza accordo vince la più votata, a parità decide la sorte.'], istr: 'Di giorno fingiti un abitante: confondi, accusa, difendi i compagni senza farti notare.' },
    veggente: { nome: 'Veggente', faz: 'villaggio', obiettivo: 'Guidare il villaggio verso i lupi.', poteri: ['Ogni notte scegli un giocatore e scopri se è un lupo oppure no, ma non il suo ruolo.'], istr: 'Decidi tu se e quando rivelare le scoperte: i lupi daranno la caccia a chi sa troppo.' },
    guardiano: { nome: 'Guardiano', faz: 'villaggio', obiettivo: 'Proteggere gli innocenti dai lupi.', poteri: ['Ogni notte proteggi un giocatore: se viene attaccato, si salva.', 'Mai la stessa persona per due notti di fila.'], istr: 'Pensa a chi i lupi temono di più. L\'autoprotezione dipende dalle regole della partita.' },
    guaritrice: { nome: 'Guaritrice', faz: 'villaggio', obiettivo: 'Salvare il villaggio con le sue pozioni.', poteri: ['Una cura, una sola volta: salva la vittima dei lupi.', 'Un potere di eliminazione, una sola volta.', 'Al massimo un potere per notte.'], istr: 'Ogni notte, dopo i lupi, scopri chi è stato attaccato e decidi se agire o conservare i poteri.' },
    cacciatore: { nome: 'Cacciatore', faz: 'villaggio', obiettivo: 'Eliminare i lupi, anche all\'ultimo respiro.', poteri: ['Quando vieni eliminato puoi colpire un altro giocatore ancora in gioco.', 'Il colpo è uno solo: se non scegli in tempo, si perde.'], istr: 'Ricorda chi ti sembra più sospetto: potresti dover scegliere in pochi secondi.' },
    cupido: { nome: 'Cupido', faz: 'villaggio', obiettivo: 'Vincere con il villaggio.', poteri: ['La prima notte unisci due giocatori, anche te stesso: diventano innamorati.', 'Se uno degli innamorati viene eliminato, anche l\'altro lo segue.'], istr: 'Se gli innamorati sono di fazioni diverse diventano una coppia indipendente che vince restando sola.' },
    solitario: { nome: 'Lupo Solitario', faz: 'solitario', obiettivo: 'Restare l\'ultimo in gioco.', poteri: ['Non fai parte del branco: i lupi non ti conoscono.', 'Di notte puoi eliminare un giocatore, salvo protezioni, secondo le regole scelte dall\'host.'], istr: 'La Veggente ti vede come un lupo. Lascia che lupi e villaggio si sbranino tra loro.' },
    medium: { nome: 'Medium', faz: 'villaggio', obiettivo: 'Scoprire la verità sugli eliminati.', poteri: ['Una volta per partita, di notte, interroghi un giocatore già eliminato e scopri la sua fazione originale.'], istr: 'La risposta la vedi solo tu. Usala al momento giusto.' },
    sindaco: { nome: 'Sindaco', faz: 'pubblico', obiettivo: 'Si aggiunge al tuo ruolo segreto.', poteri: ['Eletto il primo giorno: il suo voto vale doppio.', 'Quando viene eliminato nomina un successore.'], istr: 'È un ruolo pubblico: tutti sanno chi è il Sindaco, non il suo ruolo segreto.' }
};
const LP_FAZ = { villaggio: ['Villaggio', '#7fae78'], lupi: ['Lupi', '#d0694f'], solitario: ['Indipendente', '#d39a55'], pubblico: ['Ruolo pubblico', '#cfae5f'] };
const LP_TITOLI = { ruolo: 'La carta', notte: 'La notte', notte2: 'La notte', alba: 'L\'alba', elezione: 'Il Sindaco', discussione: 'Il consiglio', voto: 'Il voto', ballDisc: 'Il ballottaggio', ballVoto: 'Il ballottaggio', esito: 'Il verdetto', caccia: 'L\'ultimo colpo', successione: 'Il successore', fine: 'Fine' };
const LP_TEMPI = [['ruolo', 'Lettura del ruolo'], ['notte', 'Notte'], ['alba', 'Risveglio'], ['disc', 'Discussione'], ['voto', 'Votazione'], ['ballDisc', 'Discussione ballottaggio'], ['ballVoto', 'Voto ballottaggio'], ['caccia', 'Potere Cacciatore']];
const LP_PREMI = { bluff: ['Maestro del bluff', 'Lupo vincitore con al massimo un voto ricevuto'], investigatore: ['Grande investigatore', 'Veggente che ha scoperto almeno due lupi'], sopravvissuto: ['Sopravvissuto', 'In gioco fino alla fine'], difensore: ['Difensore del villaggio', 'Ha salvato almeno una vita'], fiuto: ['Fiuto infallibile', 'Ha votato un lupo in almeno due votazioni'], prima: ['Prima vittoria', 'La prima vittoria a Lupus'] };
const LP_DISTR = [[5, 1, 4], [6, 2, 4], [7, 2, 5], [8, 2, 6], [9, 3, 6], [10, 3, 7], [12, 3, 9], [15, 4, 11], [18, 5, 13], [20, 5, 15]];
const LP = { sel: null, sel2: null, carta: false, cartaVista: false, tab: 'villaggio', chat: 'pub', conf: null, overlay: null, schermo: false, assenti: {}, presSync: false, tv: false };

// ─── icone a tratto (griglia 24) ───
const LP_I = {
    luna: '<path d="M15 4a8 8 0 1 0 5 11 6.2 6.2 0 0 1-5-11z"/>',
    porta: '<path d="M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15M4 20h16M14 12h.01"/>',
    casa: '<path d="M4 11l8-6 8 6v9H4zM10 20v-5h4v5"/>',
    libro: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h6"/>',
    carte: '<rect x="4" y="5" width="10" height="15" rx="1.5" transform="rotate(-8 9 12)"/><rect x="10" y="4" width="10" height="15" rx="1.5"/>',
    grafico: '<path d="M4 20h16M7 16v-4M12 16V8M17 16v-7"/>',
    schermo: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    freccia: '<path d="M9 6l6 6-6 6"/>',
    spunta: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    nastro: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L7 21l5-2.5 5 2.5-2-7.5"/>',
    bandiera: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    avanti: '<path d="M5 6l8 6-8 6zM17 6v12"/>',
    piu: '<path d="M12 5v14M5 12h14"/>',
    pausa: '<path d="M9 6v12M15 6v12"/>',
    megafono: '<path d="M4 10v4h3l7 4V6l-7 4zM17 9a4 4 0 0 1 0 6"/>',
    invio: '<path d="M4 12l16-7-6 16-3-6z"/>',
    lente: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M15 15l5 5"/>',
    cuore: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    voce: '<path d="M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v3"/>',
    regole: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    chat: '<path d="M5 5h14v10H10l-5 4z"/>',
    diario: '<path d="M6 4h11a1 1 0 0 1 1 1v15H7a1 1 0 0 1-1-1zM9 8h6M9 12h6M9 16h3"/>',
    villaggio: '<path d="M3 20h18M5 20v-7l4-3 4 3v7M13 20v-9l3-3 3 3v9"/>'
};
const lpIco = (k, cls) => `<svg viewBox="0 0 24 24" class="lp-i ${cls || ''}" aria-hidden="true">${LP_I[k] || ''}</svg>`;
const lpRomano = n => { if (!n) return '0'; const r = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, c] of r) while (n >= v) { s += c; n -= v; } return s; };
// i testi degli eventi arrivano dal server con un'emoji davanti: qui il disegno usa punti colorati
const lpPulisci = t => String(t || '').replace(/^[\p{Extended_Pictographic}\u200d\ufe0f\s]+/u, '');

// ─── tema: segue il momento della partita e copre tutta la pagina ───
function lpTema(p) {
    if (!p || p.phase === 'lobby' || ['ruolo', 'notte', 'notte2'].includes(p.phase)) return 'notte';
    if (p.phase === 'alba') return 'alba';
    if (p.phase === 'fine') return p.finale && ['lupi', 'solitario'].includes(p.finale.fazione) ? 'sangue' : 'alba';
    return 'giorno';
}
function lpDentro() { return !!(X.def && X.def.id === 'lupus' && ['xHome', 'xPlay'].includes(current)); }
function lpSyncBody(t) {
    const on = lpDentro();
    document.body.classList.toggle('lp-body', on);
    if (on) document.body.dataset.lpt = t || (current === 'xPlay' ? lpTema(X.pub) : 'notte');
    else delete document.body.dataset.lpt;
    lpApplicaPref();
}

// ─── preferenze e accessibilità ───
const lpPref = (k, d) => { const v = localStorage.getItem('lp_' + k); return v == null ? d : v; };
function lpRidisegna() { lpApplicaPref(); if (current === 'xPlay') xRender(); else if (current === 'xHome') lpRidisegnaHome(); LP.ovHtml = null; lpOverlayRender(); }
function lpSetPref(k, v) { localStorage.setItem('lp_' + k, v); lpRidisegna(); }
function lpApplicaPref() {
    const on = document.body.classList.contains('lp-body');
    document.body.classList.toggle('lp-contrasto', on && lpPref('contrasto', '0') === '1');
    document.body.classList.toggle('lp-ridotte', on && lpPref('ridotte', '0') === '1');
    document.body.style.setProperty('--lp-zoom', on ? lpPref('testo', '1') : '1');
}
function lpZoom() { const z = [1, 1.15, 1.3, 1.5]; const i = z.indexOf(+lpPref('testo', '1')); lpSetPref('testo', z[(i + 1) % z.length]); }
function lpOptX(k, d) { localStorage.setItem('xg_' + k, xOpt(k, d) ? '0' : '1'); lpRidisegna(); }
function lpA11y() {
    const z = +lpPref('testo', '1');
    const t = (on, lbl, fn) => `<button class="lp-tog${on ? ' on' : ''}" aria-pressed="${on}" onclick="${fn}"><span class="lp-tog-s" aria-hidden="true"></span>${lbl}</button>`;
    return `<div class="lp-a11y" role="group" aria-label="Accessibilità">
        <button class="lp-tog" onclick="lpZoom()" aria-label="Dimensione del testo, ora ${Math.round(z * 100)} per cento"><b class="lp-tog-v">${Math.round(z * 100)}%</b>Dimensione del testo</button>
        ${t(lpPref('contrasto', '0') === '1', 'Contrasto elevato', "lpSetPref('contrasto', lpPref('contrasto','0')==='1'?'0':'1')")}
        ${t(lpPref('ridotte', '0') === '1', 'Animazioni ridotte', "lpSetPref('ridotte', lpPref('ridotte','0')==='1'?'0':'1')")}
        ${t(xOpt('suoni', true), 'Suoni', "lpOptX('suoni',true)")}
        ${t(lpNarratore(), 'Questo telefono fa da narratore (voce)', "localStorage.setItem('xg_voce',lpNarratore()?'0':'1');lpRidisegna()")}
    </div>`;
}

// ─── utilità ───
const lpPl = id => (X.pub && X.pub.players.find(p => p.id === id)) || null;
const lpNome = id => { const p = lpPl(id); return p ? esc(p.name) : '?'; };
function lpAv(id, cls) { const p = lpPl(id) || {}; return `<span class="lp-av ${cls || ''}">${lpMedaglione(p.avatar, p.color, p.name)}</span>`; }
function lpColoreNome(c) { const x = LP_COLORI.find(k => k[0] === c); return x ? x[1] : ''; }
const lpVivi = p => (p.partecipanti || []).filter(id => p.vivi[id]);
const lpIo = () => X.v && X.v.io;
function lpFaz(f) { const x = LP_FAZ[f] || LP_FAZ.villaggio; return `<span class="lp-faz"><i style="background:${x[1]}"></i>${x[0]}</span>`; }

// ─── overlay (carte, conferme, schede): vive fuori da xView e si ridisegna solo se cambia ───
function lpOverlayEl() {
    let o = document.getElementById('lpOverlay');
    if (!o) { o = document.createElement('div'); o.id = 'lpOverlay'; document.body.appendChild(o); }
    return o;
}
function lpApri(tipo, dati) { LP.overlay = { tipo, dati }; lpOverlayRender(); }
function lpChiudi() { LP.overlay = null; LP.conf = null; lpOverlayRender(); }
function lpChiedi(testo, fn, ok) { LP.conf = { testo, fn, ok: ok || 'Conferma' }; lpOverlayRender(); }
function lpConferma() { const c = LP.conf; LP.conf = null; lpOverlayRender(); if (c) c.fn(); }
function lpOverlayRender() {
    const o = lpOverlayEl();
    let h = '';
    if (lpDentro()) {
        if (LP.conf) h = `<div class="lp-ov lp-ov-c" role="dialog" aria-modal="true" aria-label="Conferma"><div class="lp-dialog lp-conf"><div class="lp-conf-t">${LP.conf.testo}</div>
            <div class="lp-conf-b"><button class="lp-btn lp-sec" onclick="LP.conf=null;lpOverlayRender()">Annulla</button><button class="lp-btn" onclick="lpConferma()">${LP.conf.ok}</button></div></div></div>`;
        else if (LP.overlay) {
            const { tipo, dati } = LP.overlay;
            let c = '';
            if (tipo === 'carta') c = lpCartaHtml();
            else if (tipo === 'regole') c = `<h3 class="lp-sheet-t">Come si gioca</h3>${lpRegoleHtml()}`;
            else if (tipo === 'ruoli') c = `<h3 class="lp-sheet-t">Ruoli e poteri</h3><p class="lp-p lp-mu lp-c">Tocca una carta per leggerla.</p>${lpGalleria()}`;
            else if (tipo === 'stat') c = lpStatHtml();
            else if (tipo === 'scheda') c = lpScheda(dati);
            else if (tipo === 'eliminato') c = `<div class="lp-elim"><div class="lp-elim-scena">${lpScena('notte')}</div><h3 class="lp-elim-t">Sei stato eliminato dal villaggio</h3>
                <p class="lp-p">Da ora sei uno spettatore: segui la partita, parla con gli altri eliminati e non svelare nulla a chi è ancora in gioco.</p>
                ${X.v.io ? `<p class="lp-p lp-mu">Il tuo ruolo era <b>${esc(LP_RUOLI[X.v.io.ruolo].nome)}</b>.</p>` : ''}
                <button class="lp-btn" onclick="lpChiudi()">Continua come spettatore</button></div>`;
            h = `<div class="lp-ov" role="dialog" aria-modal="true" onclick="if(event.target===this)lpChiudi()"><div class="lp-sheet"><button class="lp-sheet-x" aria-label="Chiudi" onclick="lpChiudi()"><span></span></button>${c}</div></div>`;
        }
    }
    if (LP.ovHtml !== h) { LP.ovHtml = h; o.innerHTML = h; }
}

// ─── carte ───
function lpCartaFronte(r, piccola) {
    return `<figure class="lp-carta${piccola ? ' mini' : ''}"><div class="lp-carta-arte">${lpArte(r)}</div><figcaption>${esc(LP_RUOLI[r].nome)}</figcaption></figure>`;
}
function lpCoperta(onclick) {
    return `<button class="lp-carta coperta" aria-label="Carta coperta: tocca per vedere il tuo ruolo" onclick="${onclick}"><div class="lp-carta-arte">${lpDorso()}</div></button><p class="lp-p lp-mu lp-c">Controlla che nessuno guardi, poi tocca la carta.</p>`;
}
function lpCartaHtml() {
    const io = lpIo();
    if (!io) return `<p class="lp-p lp-c">Non hai un ruolo in questa partita.</p>`;
    if (!LP.carta) return lpCoperta(`LP.carta=true;LP.cartaVista=true;lpOverlayRender();xRender()`);
    const R = LP_RUOLI[io.ruolo], v = X.v, p = X.pub;
    const extra = [];
    if (v.branco) { const altri = v.branco.filter(x => x !== X.me); extra.push(altri.length ? `Il tuo branco: ${altri.map(x => `<b>${lpNome(x)}</b>${p.vivi[x] ? '' : ' (fuori)'}`).join(', ')}` : 'Sei l\'unico lupo: caccia da solo.'); }
    if (v.amato) extra.push(`Sei innamorato di <b>${lpNome(v.amato)}</b>: se uno di voi esce, esce anche l'altro.`);
    if (v.coppia) extra.push(`Hai unito <b>${lpNome(v.coppia[0])}</b> e <b>${lpNome(v.coppia[1])}</b>.`);
    if (p.sindaco === X.me) extra.push('Sei anche il <b>Sindaco</b>: il tuo voto vale doppio.');
    if (v.poteri) extra.push(`Cura ${v.poteri.cura ? 'disponibile' : 'già usata'} · eliminazione ${v.poteri.veleno ? 'disponibile' : 'già usata'}`);
    if (v.mediumUsato != null) extra.push(`Potere del Medium ${v.mediumUsato ? 'già usato' : 'disponibile'}`);
    if (io.ruolo === 'guardiano' && v.ultimaProt) extra.push(`Stanotte non puoi proteggere ${lpNome(v.ultimaProt)}.`);
    return `<div class="lp-carta-grande">${lpCartaFronte(io.ruolo)}<div class="lp-c">${lpFaz(R.faz)}</div>
        <dl class="lp-dl"><dt>Obiettivo</dt><dd>${esc(R.obiettivo)}</dd>
        <dt>Poteri</dt><dd><ul>${R.poteri.map(x => `<li>${esc(x)}</li>`).join('')}</ul></dd>
        <dt>Come giocarlo</dt><dd>${esc(R.istr)}</dd>
        ${extra.length ? `<dt>Solo per te</dt><dd>${extra.map(x => `<div class="lp-nota">${x}</div>`).join('')}</dd>` : ''}
        ${(v.risposte || []).length ? `<dt>I tuoi segreti</dt><dd>${v.risposte.map(x => `<div class="lp-nota lp-nota-${x.k}">${esc(lpPulisci(x.t))}</div>`).join('')}</dd>` : ''}</dl></div>
        <button class="lp-btn lp-sec" onclick="LP.carta=false;lpOverlayRender();xRender()">Nascondi ruolo</button>`;
}
function lpGalleria() {
    return `<div class="lp-gal">${Object.keys(LP_RUOLI).map(r => { const R = LP_RUOLI[r]; return `<details class="lp-gal-it"><summary>${lpCartaFronte(r, true)}</summary>
        <div class="lp-gal-d">${lpFaz(R.faz)}<p class="lp-p"><b>${esc(R.obiettivo)}</b></p><ul>${R.poteri.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="lp-p lp-mu">${esc(R.istr)}</p></div></details>`; }).join('')}</div>`;
}
const LP_MODI = {
    classica: { t: 'Classica', ico: lpIco('luna'), d: 'Lupi, abitanti e Veggente; altri ruoli in base al numero di giocatori.' },
    sprint: { t: 'Sprint', ico: lpIco('avanti'), d: 'Partita veloce: discussione 45 s, voto 15 s, notte 15 s, pochi ruoli speciali.' },
    caotico: { t: 'Villaggio caotico', ico: lpIco('carte'), d: 'Da 10 a 20 giocatori, tutti i ruoli speciali e il Lupo Solitario.' },
    stanza: { t: 'Stessa stanza', ico: lpIco('casa'), d: 'Tutti nello stesso luogo, ognuno col suo telefono. La voce del narratore esce da un solo telefono, anche quello di un giocatore.' },
    conduttore: { t: 'Conduttore umano', ico: lpIco('voce'), d: 'Chi crea la stanza conduce senza ruolo: fasi, pause, annunci.' },
    custom: { t: 'Personalizzata', ico: lpIco('regole'), d: 'Scegli lupi, ruoli speciali, tempi e regole. L\'app valuta l\'equilibrio.' }
};
function lpRegoleHtml() {
    return `<div class="lp-regole">
        <p class="lp-p">Nel villaggio si nascondono dei <b>lupi mannari</b>. Ognuno riceve in segreto un ruolo: gli <b>abitanti</b> devono scoprire ed eliminare tutti i lupi, i <b>lupi</b> devono restare in numero pari o superiore agli abitanti.</p>
        <h4>La notte</h4><p class="lp-p">Tutti guardano il proprio telefono senza parlare. Agiscono in quest'ordine: Cupido (solo la prima notte), Guardiano, Veggente, Lupi, Lupo Solitario, Guaritrice. La notte dura uguale per tutti, così nessuno capisce chi ha agito.</p>
        <h4>L'alba</h4><p class="lp-p">L'app annuncia chi non è più in gioco. Il primo giorno il villaggio può eleggere il Sindaco, il cui voto vale doppio.</p>
        <h4>Il consiglio</h4><p class="lp-p">Si discute a voce o in chat: si accusa, ci si difende, si può mentire. Puoi segnare i tuoi sospetti in privato.</p>
        <h4>Il voto</h4><p class="lp-p">Segreto e simultaneo, uno a testa, mai a sé stessi, non si cambia. Il più votato esce. In caso di parità si discute ancora e si vota solo tra i pari; se la parità resta, nessuno esce.</p>
        <h4>La vittoria</h4><p class="lp-p">Si controlla dopo ogni eliminazione. Se valgono più condizioni insieme, conta quest'ordine:</p>
        <ol><li><b>Innamorati</b>: coppia di fazioni diverse rimasta sola.</li><li><b>Lupo Solitario</b>: unico superstite.</li><li><b>Lupi</b>: pari o più degli altri, senza indipendenti in gioco.</li><li><b>Villaggio</b>: nessun lupo e nessun indipendente.</li></ol>
        <h4>Gli eliminati</h4><p class="lp-p">Non votano e non parlano col villaggio, ma seguono la partita e hanno una chat tutta loro.</p>
        <h4>Quanti lupi</h4>
        <table class="lp-tab"><thead><tr><th>Giocatori</th><th>Lupi</th><th>Abitanti</th></tr></thead><tbody>${LP_DISTR.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="lp-p lp-mu">Gli abitanti includono i ruoli speciali. Il Lupo Solitario si usa solo da 10 giocatori.</p>
        <h4>Modalità</h4><dl class="lp-dl">${Object.values(LP_MODI).map(m => `<dt>${m.t}</dt><dd>${m.d}</dd>`).join('')}</dl>
    </div>`;
}

// ─── statistiche personali (solo su questo telefono, facoltative) ───
function lpStat() { const z = { partite: 0, vinte: 0, vVillaggio: 0, vLupi: 0, vSpeciale: 0, ruoli: {}, ultime: [], premi: {} }; try { return Object.assign(z, JSON.parse(localStorage.getItem('lp_stats') || '{}')); } catch (e) { return z; } }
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
    return `<h3 class="lp-sheet-t">Le tue statistiche</h3>
        <div class="lp-stat">${[['Partite', s.partite], ['Vittorie', s.vinte], ['Percentuale', s.partite ? Math.round(s.vinte / s.partite * 100) + '%' : '—'], ['Col villaggio', s.vVillaggio], ['Coi lupi', s.vLupi], ['Ruolo speciale', s.vSpeciale]].map(([a, b]) => `<div><b>${b}</b><small>${a}</small></div>`).join('')}</div>
        <p class="lp-p">Ruolo più giocato: <b>${top ? esc(LP_RUOLI[top[0]].nome) + ' (' + top[1] + ')' : '—'}</b></p>
        <h4 class="lp-h4">Riconoscimenti</h4><div class="lp-premi">${Object.entries(s.premi).map(([k, n]) => LP_PREMI[k] ? `<span title="${LP_PREMI[k][1]}">${LP_PREMI[k][0]} <small>×${n}</small></span>` : '').join('') || '<span class="lp-mu">Ancora nessuno</span>'}</div>
        <h4 class="lp-h4">Ultime partite</h4>${s.ultime.map(u => `<div class="lp-riga"><span class="lp-esito-dot${u.v ? ' si' : ''}">${u.v ? 'Vinta' : 'Persa'}</span><span>${esc(LP_RUOLI[u.r] ? LP_RUOLI[u.r].nome : u.r)}</span><span class="lp-mu">${new Date(u.d).toLocaleDateString('it-IT')} · ${u.n} notti</span></div>`).join('') || '<p class="lp-p lp-mu">Nessuna partita salvata</p>'}
        <label class="lp-check"><input type="checkbox" ${lpPref('salva', '1') === '1' ? 'checked' : ''} onchange="localStorage.setItem('lp_salva',this.checked?'1':'0')"> Salva le mie statistiche su questo telefono</label>
        <button class="lp-btn lp-sec" onclick="if(confirm('Cancellare tutte le statistiche?')){localStorage.removeItem('lp_stats');LP.ovHtml=null;lpOverlayRender()}">Azzera statistiche</button>`;
}

// ─── schermata iniziale ───
function lpHome() {
    if (!LP_AVATAR.includes(X.avatar)) X.avatar = lpPref('avatar', LP_AVATAR[Math.floor(Math.random() * LP_AVATAR.length)]);
    if (!LP_COLORI.some(c => c[0] === lpPref('colore', ''))) localStorage.setItem('lp_colore', LP_COLORI[Math.floor(Math.random() * LP_COLORI.length)][0]);
    const col = lpPref('colore');
    localStorage.setItem('lp_avatar', X.avatar);
    const voce = (ico, t, s, fn) => `<button class="lp-voce" onclick="${fn}">${lpIco(ico)}<span><b>${t}</b><small>${s}</small></span>${lpIco('freccia', 'lp-chev')}</button>`;
    const nome = localStorage.getItem('giochi_nome') || '';
    return `<div class="lp-hero">${lpScena('notte')}<div class="lp-hero-t"><h2>Lupus</h2><p>Nel villaggio si nascondono i lupi mannari.</p></div></div>
        <div class="lp-home-in">
        <nav class="lp-menu" aria-label="Menu">
            ${voce('luna', 'Crea partita', 'Una stanza nuova, tu sei l\'host', "document.getElementById('xModi').scrollIntoView({behavior:'smooth',block:'start'})")}
            ${voce('porta', 'Entra in partita', 'Con il codice di 6 lettere', "document.getElementById('xCode').scrollIntoView({behavior:'smooth',block:'center'});document.getElementById('xCode').focus()")}
            ${voce('voce', 'Un telefono al centro', 'Un solo telefono, la voce fa da narratore. Senza rete', 'lpTavApri()')}
            ${voce('casa', 'Gioca nella stessa stanza', 'L\'app fa da narratore', "X.cfg.modo='stanza';xRenderHome();document.getElementById('xModi').scrollIntoView({behavior:'smooth',block:'start'})")}
            ${voce('libro', 'Come si gioca', 'Fasi, voto, vittoria', "lpApri('regole')")}
            ${voce('carte', 'Ruoli e poteri', 'Le dieci carte del villaggio', "lpApri('ruoli')")}
            ${voce('grafico', 'Statistiche', 'Le tue partite su questo telefono', "lpApri('stat')")}
            ${voce('schermo', 'Schermo condiviso', 'Mostra la partita su TV o tablet', 'lpSchermoTv()')}
        </nav>
        <h4 class="lp-h4">Il tuo emblema</h4>
        <div class="lp-avsel" role="radiogroup" aria-label="Scegli l'emblema">${LP_AVATAR.map((a, i) => `<button role="radio" aria-checked="${a === X.avatar}" aria-label="${LP_EMBLEMI_NOMI[i]}" class="${a === X.avatar ? 'on' : ''}" onclick="X.avatar='${a}';localStorage.setItem('lp_avatar','${a}');lpRidisegnaHome()">${lpMedaglione(a, col, nome)}</button>`).join('')}</div>
        <h4 class="lp-h4">Il tuo colore <span class="lp-mu">· ${lpColoreNome(col)}</span></h4>
        <div class="lp-colsel" role="radiogroup" aria-label="Scegli il colore">${LP_COLORI.map(([c, n]) => `<button role="radio" aria-checked="${c === col}" aria-label="${n}" class="${c === col ? 'on' : ''}" style="--c:${c}" onclick="localStorage.setItem('lp_colore','${c}');lpRidisegnaHome()"></button>`).join('')}</div>
        <details class="lp-det"><summary>Accessibilità</summary>${lpA11y()}</details>
        </div>`;
}
function lpRidisegnaHome() { const el = document.getElementById('xSolo'); if (el && X.def && X.def.id === 'lupus') el.innerHTML = lpHome(); }
async function lpSchermoTv() {
    const c = (prompt('Codice della stanza da mostrare (6 lettere)') || '').trim().toUpperCase();
    if (!/^[A-Z]{6}$/.test(c)) { if (c) xErr('Il codice è di 6 lettere'); return; }
    LP.schermo = true;
    await xUnisciti(c, 'Schermo ' + Math.floor(Math.random() * 90 + 10));
    LP.schermo = false;
}

// ─── impostazioni in sala d'attesa ───
function lpSpec(r) { const s = Object.assign({}, X.pub.cfg.speciali); s[r] = !s[r]; xCfg('speciali', s); }
function lpTempo(k, d) { const t = Object.assign({}, X.pub.cfg.tempi); t[k] = Math.max(5, Math.min(600, t[k] + d)); xCfg('tempi', t); }
function lpAnteprima(p) {
    const a = p.anteprima; if (!a) return '';
    const cnt = {}; a.ruoli.forEach(r => { cnt[r] = (cnt[r] || 0) + 1; });
    const g = { villaggio: ['Favorevole al villaggio', '#7fae78'], lupi: ['Favorevole ai lupi', '#d0694f'], equilibrata: ['Equilibrata', '#cfae5f'] }[a.giudizio] || ['', '#cfae5f'];
    const pct = Math.max(4, Math.min(96, 50 + a.peso * 4));
    return `<div class="lp-ante"><h4 class="lp-h4">Il villaggio · ${a.n} giocator${a.n === 1 ? 'e' : 'i'} con ruolo</h4>
        ${a.errori.length ? a.errori.map(e => `<p class="lp-err">${esc(e)}</p>`).join('') : `<div class="lp-comp">${Object.entries(cnt).map(([r, n]) => `<span><i style="background:${LP_FAZ[LP_RUOLI[r].faz][1]}"></i>${n} ${esc(LP_RUOLI[r].nome)}</span>`).join('')}${p.cfg.sindaco ? `<span><i style="background:${LP_FAZ.pubblico[1]}"></i>Sindaco eletto</span>` : ''}</div>
        <div class="lp-bil"><div class="lp-bil-b"><span style="left:${pct}%;background:${g[1]}"></span></div><div class="lp-bil-l"><span>Lupi</span><b style="color:${g[1]}">${g[0]}</b><span>Villaggio</span></div></div>`}
        ${a.avvisi.map(e => `<p class="lp-warn">${esc(e)}</p>`).join('')}</div>`;
}
function lpSi(lbl, k, v) { return xChips(lbl, k, [[true, 'Sì'], [false, 'No']], v); }
function lpCfgHtml(c, p) {
    const custom = c.modo === 'custom';
    return `${lpAnteprima(p)}
        ${custom ? `<h4 class="lp-h4">Ruoli</h4>${xStep('Lupi (0 = automatico)', 'lupi', 0, 6, c.lupi, v => v || 'auto')}
            <div class="chips-wrap">${['veggente', 'guardiano', 'guaritrice', 'cacciatore', 'cupido', 'medium', 'solitario'].map(r => `<button class="chip-cat${c.speciali[r] ? ' on' : ''}" aria-pressed="${!!c.speciali[r]}" onclick="lpSpec('${r}')">${esc(LP_RUOLI[r].nome)}</button>`).join('')}</div>
            <p class="lp-p lp-mu">Gli altri posti diventano Abitanti.</p>` : ''}
        <h4 class="lp-h4">Regole</h4>
        ${c.modo !== 'sprint' ? lpSi('Sindaco eletto il primo giorno', 'sindaco', c.sindaco) : ''}
        ${xChips('Di notte', 'chiamata', [[true, 'Il narratore chiama un ruolo alla volta'], [false, 'Tutti insieme']], c.chiamata !== false)}
        ${lpSi('Rivela il ruolo degli eliminati', 'rivela', c.rivela)}
        ${lpSi('Il Guardiano può proteggersi', 'autoProt', c.autoProt)}
        ${xChips('In caso di parità', 'ballottaggio', [['si', 'Ballottaggio'], ['casuale', 'Ballottaggio, poi sorteggio'], ['no', 'Nessuno esce']], c.ballottaggio)}
        ${lpSi('Mostra chi ha votato chi, dopo lo spoglio', 'votiPalesi', c.votiPalesi)}
        ${['caotico', 'custom'].includes(c.modo) ? xChips('Il Lupo Solitario attacca', 'solitario', [['ogni', 'Ogni notte'], ['alterne', 'Notti alterne']], c.solitario) : ''}
        ${c.modo === 'conduttore' ? xChips('Il conduttore vede i ruoli segreti', 'condVede', [[false, 'No'], [true, 'Sì, d\'accordo con tutti']], c.condVede) : ''}
        ${xChips('Giocatore assente a lungo', 'assenza', [['escludi', 'L\'host può escluderlo'], ['attendi', 'Si aspetta sempre']], c.assenza)}
        ${xStep('Avviso assenza dopo (minuti)', 'assenzaMin', 1, 15, c.assenzaMin)}
        <details class="lp-det"><summary>Durata delle fasi</summary>${LP_TEMPI.map(([k, l]) => `<div class="k-set"><span>${l}</span><div class="stepper"><button aria-label="Meno 5 secondi" onclick="lpTempo('${k}',-5)">−</button><div class="val">${c.tempi[k]} s</div><button aria-label="Più 5 secondi" onclick="lpTempo('${k}',5)">+</button></div></div>`).join('')}</details>`;
}
function lpRiassunto(c, p) {
    return `${lpAnteprima(p)}<p class="lp-p lp-mu">${c.sindaco ? 'Con Sindaco' : 'Senza Sindaco'} · ruoli degli eliminati ${c.rivela ? 'svelati' : 'segreti'} · parità: ${{ si: 'ballottaggio', casuale: 'ballottaggio e sorteggio', no: 'nessuno esce' }[c.ballottaggio]} · discussione ${c.tempi.disc} s, voto ${c.tempi.voto} s, notte ${c.tempi.notte} s</p>`;
}

// ─── testata della partita: momento, giorno, giocatori, timer ad anello ───
const LP_RING = 2 * Math.PI * 21;
function lpRingOff(p) {
    if (!p || !p.T || !p.T.end) return 0;
    const tot = Math.max(1, p.T.end - (p.T.inizio || p.T.end - 60000));
    return LP_RING * (1 - Math.max(0, Math.min(1, (p.T.end - xOra()) / tot)));
}
function lpTesta(p, v) {
    const io = v.io, fine = p.T && p.T.end;
    const notte = ['notte', 'notte2'].includes(p.phase);
    const quando = p.phase === 'ruolo' ? 'Prima della notte' : `${notte ? 'Notte' : 'Giorno'} ${lpRomano(p.ciclo)}`;
    const stato = io ? (io.vivo ? 'In gioco' : 'Spettatore') : v.conduttore ? 'Conduttore' : 'Schermo pubblico';
    return `<header class="lp-head"><div class="lp-head-t">
        <div class="lp-kicker">${quando} · ${lpVivi(p).length} su ${(p.partecipanti || []).length} in gioco</div>
        <h2 class="lp-h">${LP_TITOLI[p.phase] || ''}</h2>
        <div class="lp-stato${io && !io.vivo ? ' fuori' : ''}"><i></i>${stato}</div></div>
        ${fine ? `<div class="lp-ring" role="timer" aria-label="Tempo rimasto"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" class="lp-ring-bg"/><circle id="lpRing" cx="24" cy="24" r="21" class="lp-ring-fg" style="stroke-dasharray:${LP_RING};stroke-dashoffset:${lpRingOff(p)}"/></svg><b id="xTimer">${xSecondi(fine - xOra())}</b></div>` : ''}
    </header>`;
}
function lpScenaTipo(p) {
    if (p.phase === 'fine') return p.finale && ['lupi', 'solitario'].includes(p.finale.fazione) ? 'lupi' : 'vittoria';
    if (['notte', 'notte2', 'ruolo', 'lobby'].includes(p.phase)) return 'notte';
    if (p.phase === 'alba') return 'alba';
    if (['voto', 'ballVoto', 'esito', 'elezione'].includes(p.phase)) return 'voto';
    return 'giorno';
}
function lpScenaBox(p, cls) { return `<div class="lp-scena ${cls || ''}">${lpScena(lpScenaTipo(p))}</div>`; }

// ─── scelte ───
function lpGriglia(ids, scelto, onclick, opz) {
    opz = opz || {};
    if (!ids.length) return `<p class="lp-p lp-mu lp-c">Nessun giocatore disponibile</p>`;
    return `<div class="lp-griglia" role="radiogroup" aria-label="${opz.label || 'Scegli un giocatore'}">${ids.map(id => {
        const on = Array.isArray(scelto) ? scelto.includes(id) : scelto === id;
        const no = opz.disab && opz.disab.includes(id);
        return `<button role="radio" aria-checked="${on}" class="lp-g${on ? ' on' : ''}${no ? ' no' : ''}" ${no ? 'disabled' : ''} onclick="${onclick}('${id}')"><span class="lp-g-av">${lpAv(id)}${X.pub.sindaco === id ? `<i class="lp-badge" aria-label="Sindaco">${lpIco('nastro')}</i>` : ''}</span><span class="lp-g-n">${lpNome(id)}${id === X.me ? ' <small>tu</small>' : ''}</span>${opz.extra ? opz.extra(id) : ''}</button>`;
    }).join('')}</div>`;
}
function lpSel(id) { LP.sel = LP.sel === id ? null : id; xRender(); }
function lpSel2(id) {
    const a = [LP.sel, LP.sel2].filter(Boolean);
    if (a.includes(id)) { if (LP.sel === id) LP.sel = LP.sel2; LP.sel2 = null; }
    else if (!LP.sel) LP.sel = id; else if (!LP.sel2) LP.sel2 = id; else { LP.sel = LP.sel2; LP.sel2 = id; }
    xRender();
}
function lpNotte(azione, dati, testo) {
    lpChiedi(testo, async () => {
        const j = await xOp('notte', Object.assign({ azione }, dati));
        if (j.ok) { xSuona('ok'); xVibra(40); LP.sel = LP.sel2 = null; xRender(); }
    });
}
function lpSelLupo(id) { LP.sel = id; xRender(); xOp('notte', { azione: 'lupi', t: id }); }
const lpPanel = (titolo, sotto, corpo, cls) => `<section class="lp-panel ${cls || ''}"><h3 class="lp-panel-t">${titolo}</h3>${sotto ? `<p class="lp-p lp-mu">${sotto}</p>` : ''}${corpo || ''}</section>`;
function lpAttesa(t, s) { return `<section class="lp-panel lp-attesa"><div class="lp-moon" aria-hidden="true"></div><h3 class="lp-panel-t">${t}</h3>${s ? `<p class="lp-p lp-mu">${s}</p>` : ''}</section>`; }
function lpFatto(t, k, sotto) { return `<section class="lp-panel lp-fatto${k === 'lupo' ? ' lupo' : ''}" role="status"><span class="lp-fatto-i">${lpIco('spunta')}</span><p class="lp-fatto-t">${t}</p><p class="lp-p lp-mu">${sotto || 'La notte finisce allo stesso momento per tutti.'}</p></section>`; }
const lpBtn = (fn, lbl, ok) => `<button class="lp-btn" ${ok ? '' : 'disabled'} onclick="${fn}">${lbl}</button>`;

function lpPannelloNotte(p, v) {
    const base = lpPannelloNotteRuolo(p, v), n = v.notte;
    if (!p.chiama || p.phase !== 'notte') return base;
    const chi = LP_CHIAMA[p.chiama.r] ? LP_CHIAMA[p.chiama.r][3] : '';
    if (!n || !n.chiamato) return `<p class="lp-sussurro">Tieni gli occhi chiusi. ${chi ? `Il narratore sta chiamando ${chi}.` : ''}</p>` + lpAttesa('Il villaggio dorme', 'Si prosegue quando chi è stato chiamato ha finito.');
    return base + (n.ok ? `<p class="lp-ok">Hai dato l'ok: chiudi gli occhi. Si aspetta ${p.chiama.r === 'lupo' ? 'il resto del branco' : 'il prossimo ruolo'}.</p>`
        : `<button class="lp-btn" onclick="xOp('okNotte').then(j=>{if(j&&j.ok){xVibra(40);xRender()}})">${lpIco('spunta')}Fatto, chiudo gli occhi</button>`);
}
function lpPannelloNotteRuolo(p, v) {
    const io = v.io, n = v.notte;
    const sussurro = p.cfg.modo === 'stanza' ? `<p class="lp-sussurro">Silenzio. Non parlate e coprite lo schermo.</p>` : '';
    if (!io || !io.vivo || !n) return sussurro + lpAttesa('Il villaggio dorme', 'Gli spiriti osservano in silenzio.');
    const vivi = lpVivi(p), altri = vivi.filter(x => x !== X.me);
    const h = sussurro;
    switch (n.tipo) {
        case 'cupido':
            if (n.fatto) return h + lpFatto(`Hai unito ${lpNome(n.fatto[0])} e ${lpNome(n.fatto[1])}.`);
            return h + lpPanel('Scegli due innamorati', 'Puoi scegliere anche te stesso. Se uno dei due esce, esce anche l\'altro.',
                lpGriglia(vivi, [LP.sel, LP.sel2], 'lpSel2', { label: 'Scegli due innamorati' }) +
                lpBtn(`lpNotte('cupido',{t:LP.sel,t2:LP.sel2},'Unire <b>'+lpNome(LP.sel)+'</b> e <b>'+lpNome(LP.sel2)+'</b>?')`, 'Unisci', LP.sel && LP.sel2));
        case 'guardiano': {
            if (n.fatto) return h + lpFatto(`Stanotte proteggi ${lpNome(n.fatto)}.`);
            const disab = [n.vietato].concat(n.auto ? [] : [X.me]).filter(Boolean);
            return h + lpPanel('Chi proteggi stanotte?', n.vietato ? `Non puoi proteggere di nuovo ${lpNome(n.vietato)}.` : 'Se i lupi lo attaccano, si salva.',
                lpGriglia(vivi, LP.sel, 'lpSel', { disab, label: 'Chi proteggere' }) +
                lpBtn(`lpNotte('guardiano',{t:LP.sel},'Proteggere <b>'+lpNome(LP.sel)+'</b> stanotte?')`, 'Proteggi', LP.sel && !disab.includes(LP.sel)));
        }
        case 'veggente': {
            if (n.fatto) { const r = (v.risposte || []).slice(-1)[0]; return h + lpFatto(r ? esc(lpPulisci(r.t)) : 'Visione ricevuta.', r && r.k === 'lupo' ? 'lupo' : 'ok'); }
            return h + lpPanel('Chi vuoi scrutare?', 'Scoprirai se è un lupo, non il suo ruolo.',
                lpGriglia(altri, LP.sel, 'lpSel', { label: 'Chi scrutare' }) +
                lpBtn(`lpNotte('veggente',{t:LP.sel},'Scrutare <b>'+lpNome(LP.sel)+'</b>?')`, 'Scruta', LP.sel));
        }
        case 'lupi': {
            const branco = (v.branco || []).filter(x => p.vivi[x]);
            const prede = vivi.filter(x => !(v.branco || []).includes(x));
            const mio = n.voti[X.me];
            const chi = id => { const l = branco.filter(w => n.voti[w] && n.voti[w].t === id); return l.length ? `<span class="lp-lv">${l.map(w => lpNome(w) + (n.voti[w].ok ? ' ✓' : '')).join(', ')}</span>` : ''; };
            return h + lpPanel('Il branco sceglie', `Branco: ${branco.map(lpNome).join(', ')}. Senza accordo vince la vittima più votata; a parità decide la sorte.`,
                (mio && mio.ok ? `<p class="lp-ok">Hai confermato ${lpNome(mio.t)}.</p>` : '') +
                lpGriglia(prede, mio && mio.ok ? mio.t : LP.sel || (mio && mio.t), mio && mio.ok ? 'void' : 'lpSelLupo', { extra: chi, label: 'Scegli la vittima' }) +
                (mio && mio.ok ? '' : lpBtn(`lpNotte('lupi',{t:LP.sel||(X.v.notte.voti[X.me]||{}).t,conferma:true},'Confermare <b>'+lpNome(LP.sel||(X.v.notte.voti[X.me]||{}).t)+'</b>? Non potrai cambiare.')`, 'Conferma la vittima', LP.sel || (mio && mio.t))) +
                lpChatBox(v, 'lupi', true), 'lp-panel-lupi');
        }
        case 'solitario':
            if (n.fatto) return h + lpFatto(`Stanotte colpirai ${lpNome(n.fatto)}.`);
            return h + lpPanel('Chi colpisci stanotte?', 'Il Guardiano può salvarlo.', lpGriglia(altri, LP.sel, 'lpSel') +
                lpBtn(`lpNotte('solitario',{t:LP.sel},'Colpire <b>'+lpNome(LP.sel)+'</b> stanotte?')`, 'Colpisci', LP.sel), 'lp-panel-lupi');
        case 'riposo': return h + lpAttesa('Stanotte riposi', 'In questa partita il Lupo Solitario colpisce a notti alterne.');
        case 'medium': {
            if (n.fatto) { const r = (v.risposte || []).slice(-1)[0]; return h + lpFatto(r ? esc(lpPulisci(r.t)) : 'Lo spirito ha parlato.'); }
            if (n.usato) return h + lpAttesa('Hai già interrogato gli spiriti', 'Il tuo potere è esaurito.');
            const morti = (p.partecipanti || []).filter(x => !p.vivi[x]);
            return h + lpPanel('Interroghi uno spirito?', 'Una sola volta per partita: scopri la fazione originale di un eliminato. Puoi anche aspettare.',
                morti.length ? lpGriglia(morti, LP.sel, 'lpSel') + lpBtn(`lpNotte('medium',{t:LP.sel},'Usare il tuo unico potere su <b>'+lpNome(LP.sel)+'</b>?')`, 'Interroga', LP.sel) : '<p class="lp-p lp-mu lp-c">Nessuno è ancora stato eliminato.</p>');
        }
        case 'attesa': return h + lpAttesa('Prepara le pozioni', 'Tra poco saprai chi hanno attaccato i lupi.');
        case 'guaritrice': {
            if (n.fatto) return h + lpFatto(n.fatto.tipo === 'cura' ? `Hai curato ${lpNome(n.fatto.t)}.` : n.fatto.tipo === 'veleno' ? `Hai scelto di eliminare ${lpNome(n.fatto.t)}.` : 'Hai conservato i tuoi poteri.');
            return h + lpPanel('La Guaritrice decide', `Cura ${n.cura ? 'disponibile' : 'già usata'} · eliminazione ${n.veleno ? 'disponibile' : 'già usata'}. Al massimo un potere per notte.`,
                `<div class="lp-bersaglio">${n.bersaglio ? `${lpAv(n.bersaglio)}<span>I lupi hanno attaccato <b>${lpNome(n.bersaglio)}</b></span>` : '<span>Stanotte nessuno è in pericolo.</span>'}</div>
                ${n.cura && n.bersaglio ? `<button class="lp-btn" onclick="lpChiedi('Usare la tua unica cura per salvare <b>'+lpNome('${n.bersaglio}')+'</b>?',()=>xOp('notte',{azione:'guaritrice',potere:'cura'}))">Usa la cura</button>` : ''}
                ${n.veleno ? `<details class="lp-det"><summary>Usa il potere di eliminazione</summary>${lpGriglia(altri, LP.sel, 'lpSel')}
                    ${lpBtn(`lpChiedi('Eliminare <b>'+lpNome(LP.sel)+'</b>? Il potere si usa una sola volta.',()=>xOp('notte',{azione:'guaritrice',potere:'veleno',t:LP.sel}))`, 'Elimina', LP.sel)}</details>` : ''}
                <button class="lp-btn lp-sec" onclick="xOp('notte',{azione:'guaritrice',potere:'niente'})">Non fare nulla stanotte</button>`);
        }
    }
    return h + lpAttesa('Chiudi gli occhi', 'Stanotte non hai azioni. Aspetta l\'alba senza far trapelare nulla.');
}

function lpProgresso(vi) {
    const pct = vi.votanti ? vi.hanVotato / vi.votanti * 100 : 0;
    return `<div class="lp-prog"><div class="lp-prog-l"><span>Hanno votato <b>${vi.hanVotato || 0}</b> su ${vi.votanti || 0}</span><span class="lp-mu">voti segreti fino allo spoglio</span></div><div class="lp-prog-b"><span style="width:${pct}%"></span></div></div>`;
}
function lpPannelloVoto(p, v) {
    const vi = p.votoInfo || {}, io = v.io;
    const titolo = p.phase === 'elezione' ? 'Chi eleggi Sindaco?' : 'Chi deve lasciare il villaggio?';
    if (!io || !io.vivo) return lpProgresso(vi) + lpAttesa('Osservi la votazione', 'Chi è fuori dal gioco non vota.');
    if (v.mioVoto) return lpProgresso(vi) + lpFatto(`Hai votato ${lpNome(v.mioVoto)}.`, 'ok', 'Il voto non si cambia. Lo spoglio arriva quando votano tutti o scade il tempo.');
    const cand = (vi.candidati || []).filter(x => x !== X.me && p.vivi[x]);
    return lpProgresso(vi) + lpPanel(titolo, p.sindaco === X.me && p.phase !== 'elezione' ? 'Sei il Sindaco: il tuo voto vale doppio.' : p.phase === 'ballVoto' ? 'Si vota solo tra i giocatori in parità.' : 'Il voto è segreto e non si può cambiare.',
        lpGriglia(cand, LP.sel, 'lpSel', { label: titolo }) +
        `<button class="lp-btn" ${LP.sel ? '' : 'disabled'} onclick="lpChiedi('Confermi il voto per <b>'+lpNome(LP.sel)+'</b>? Non potrai cambiarlo.',async()=>{const j=await xOp('vota',{t:LP.sel});if(j.ok){xSuona('ok');xVibra(40);LP.sel=null;xRender();}},'Vota')">Vota</button>`);
}
function lpGrafico(e) {
    const c = e.conteggi || {}, tot = Math.max(1, ...Object.values(c));
    const righe = Object.entries(c).sort((a, b) => b[1] - a[1]);
    if (!righe.length) return '<p class="lp-p lp-mu lp-c">Nessun voto espresso.</p>';
    return `<div class="lp-graf" role="list">${righe.map(([id, n]) => `<div class="lp-gr${id === e.eliminato || id === e.eletto ? ' top' : ''}" role="listitem" aria-label="${lpNome(id)}: ${n} voti">${lpAv(id, 'sm')}<span class="lp-gr-n">${lpNome(id)}</span><div class="lp-gr-b"><span style="width:${n / tot * 100}%"></span></div><b>${n}</b></div>`).join('')}</div>
        ${e.dettaglio ? `<details class="lp-det"><summary>Chi ha votato chi</summary>${e.dettaglio.map(([da, a, w]) => `<div class="lp-riga"><span>${lpNome(da)}</span><span class="lp-mu">→</span><b>${lpNome(a)}</b>${w > 1 ? '<span class="lp-mu">voto doppio</span>' : ''}</div>`).join('')}</details>` : ''}`;
}
function lpPannelloEsito(p) {
    const e = p.esitoVoto || {};
    let t, s = '';
    if (e.tipo === 'elezione') { t = `${lpNome(e.eletto)} è il Sindaco`; s = e.sorteggio ? 'Scelto a sorte tra i più votati.' : 'Il suo voto varrà doppio.'; }
    else if (e.ballottaggio) { t = 'Parità'; s = `${(e.parita || []).map(lpNome).join(' e ')} vanno al ballottaggio.`; }
    else if (e.eliminato) { t = `${lpNome(e.eliminato)} lascia il villaggio`; s = e.ruolo ? `Era ${esc(LP_RUOLI[e.ruolo].nome)}.` : 'Il suo ruolo resta un segreto.'; }
    else { t = 'Nessuno esce'; s = e.parita ? 'La parità persiste.' : 'Nessun voto espresso.'; }
    return `<section class="lp-panel lp-verdetto" role="status"><h3 class="lp-panel-t">${t}</h3><p class="lp-p lp-mu">${s}</p>${(e.uccisi || []).slice(1).map(x => `<p class="lp-p">${lpNome(x)} segue il suo amore.</p>`).join('')}${lpGrafico(e)}</section>`;
}
function lpPannelloAlba(p) {
    const a = p.alba || { morti: [] };
    return `<section class="lp-panel lp-alba" role="status"><h3 class="lp-panel-t">Il villaggio si risveglia</h3>
        ${a.morti.length ? a.morti.map(m => `<div class="lp-caduto">${lpAv(m.id, 'lg')}<div><b>${lpNome(m.id)}</b><span>non è più in gioco${m.ruolo ? ` · era ${esc(LP_RUOLI[m.ruolo].nome)}` : ''}</span></div></div>`).join('') : '<p class="lp-p">La notte è passata senza perdite.</p>'}</section>`;
}
const LP_SOSP = () => 'lp_sosp_' + (X.pub && X.pub.partitaId);
function lpSospetti() { try { return JSON.parse(localStorage.getItem(LP_SOSP()) || '[]'); } catch (e) { return []; } }
function lpSospetta(id) { const s = lpSospetti(); const i = s.indexOf(id); if (i >= 0) s.splice(i, 1); else s.push(id); localStorage.setItem(LP_SOSP(), JSON.stringify(s)); xRender(); LP.ovHtml = null; lpOverlayRender(); }
function lpPannelloDiscussione(p, v) {
    const io = v.io, stanza = p.cfg.modo === 'stanza', ball = p.phase === 'ballDisc';
    const sosp = lpSospetti();
    let h = ball ? lpPanel('Parità', `${((p.esitoVoto || {}).parita || []).map(lpNome).join(' e ')}: ultimi argomenti, poi si vota solo tra loro.`, lpGrafico(p.esitoVoto || {})) : '';
    if (stanza) h += `<p class="lp-sussurro">Discutete a voce: accusate, difendetevi, bluffate. Poi votate in segreto sul telefono.</p>`;
    if (io && io.vivo) {
        h += lpPanel('I tuoi sospetti', 'Li vedi solo tu.', `<div class="lp-sosp">${lpVivi(p).filter(x => x !== X.me).map(id => `<button class="${sosp.includes(id) ? 'on' : ''}" aria-pressed="${sosp.includes(id)}" onclick="lpSospetta('${id}')">${lpAv(id, 'xs')}${lpNome(id)}${sosp.includes(id) ? lpIco('lente') : ''}</button>`).join('')}</div>`);
        if (!ball) h += v.pronto ? `<p class="lp-p lp-mu lp-c">Sei pronto a votare · ${p.prontiVoto} su ${lpVivi(p).length}</p>` : `<button class="lp-btn lp-sec" onclick="xOp('pronto')">Sono pronto a votare <span class="lp-mu">${p.prontiVoto || 0}/${lpVivi(p).length}</span></button>`;
    } else if (io) h += lpAttesa('Sei uno spettatore', 'Segui la discussione senza intervenire. Puoi scrivere nella chat degli spettatori.');
    if (!stanza) h += lpChatBox(v, 'pub', true);
    return h;
}
function lpPannelloCaccia(p, v) {
    const altri = lpVivi(p).filter(x => x !== X.me);
    if (v.spara) return lpPanel('Hai un ultimo colpo', 'Sei stato eliminato, ma puoi colpire un giocatore ancora in gioco. Se il tempo scade, il potere si perde.',
        lpGriglia(altri, LP.sel, 'lpSel') + `<button class="lp-btn" ${LP.sel ? '' : 'disabled'} onclick="lpChiedi('Colpire <b>'+lpNome(LP.sel)+'</b>?',()=>xOp('caccia',{t:LP.sel}))">Colpisci</button>`, 'lp-panel-lupi');
    return lpAttesa(`${lpNome(p.caccia && p.caccia.chi)} prende la mira`, 'Il Cacciatore sceglie il suo ultimo bersaglio.');
}
function lpPannelloSucc(p, v) {
    if (v.nomina) return lpPanel('Nomina il tuo successore', 'Il nuovo Sindaco avrà il voto doppio.', lpGriglia(lpVivi(p), LP.sel, 'lpSel') +
        `<button class="lp-btn" ${LP.sel ? '' : 'disabled'} onclick="lpChiedi('Nominare <b>'+lpNome(LP.sel)+'</b> nuovo Sindaco?',()=>xOp('successore',{t:LP.sel}))">Nomina</button>`);
    return lpAttesa(`${lpNome(p.succ && p.succ.chi)} sceglie il nuovo Sindaco`, '');
}
function lpPannelloRuolo(p, v) {
    const io = v.io;
    if (!io) return lpAttesa('Si distribuiscono le carte', `Hanno letto ${p.letti || 0} su ${(p.partecipanti || []).length}`);
    return `<section class="lp-ruolo">
        ${LP.carta ? lpCartaFronte(io.ruolo) + `<div class="lp-c">${lpFaz(LP_RUOLI[io.ruolo].faz)}</div><button class="lp-link" onclick="lpApri('carta')">Leggi poteri e istruzioni</button>` : lpCoperta('LP.carta=true;LP.cartaVista=true;xRender()')}
        ${io.letto ? `<p class="lp-p lp-mu lp-c">Hai letto · ${p.letti} su ${p.partecipanti.length}</p>` : `<button class="lp-btn" ${LP.cartaVista ? '' : 'disabled'} onclick="LP.carta=false;xOp('letto')">Ho letto il mio ruolo</button>`}
        ${LP.carta ? `<button class="lp-btn lp-sec" onclick="LP.carta=false;xRender()">Nascondi ruolo</button>` : ''}</section>`;
}

// ─── villaggio, chat, diario ───
function lpVillaggio(p, v, grande) {
    const ids = p.partecipanti || [];
    const cerchio = ids.length <= 14;
    const pos = i => { const a = -Math.PI / 2 + i / ids.length * Math.PI * 2; return [50 + Math.cos(a) * 40, 50 + Math.sin(a) * 40]; };
    const tuttiR = v.tuttiRuoli;
    const nodo = (id, i) => {
        const vivo = p.vivi[id], on = X.present[id];
        const st = cerchio ? `style="left:${pos(i)[0]}%;top:${pos(i)[1]}%"` : '';
        const ruolo = !vivo && p.morti[id] && p.morti[id].ruolo ? LP_RUOLI[p.morti[id].ruolo].nome : (tuttiR ? LP_RUOLI[tuttiR[id]].nome : '');
        return `<button class="lp-ab${vivo ? '' : ' morto'}${id === X.me ? ' io' : ''}" ${st} onclick="lpApri('scheda','${id}')" aria-label="${lpNome(id)}, ${vivo ? 'in gioco' : 'eliminato'}, ${on ? 'connesso' : 'non connesso'}${p.sindaco === id ? ', Sindaco' : ''}${ruolo ? ', ' + esc(ruolo) : ''}">
            <span class="lp-ab-av">${lpAv(id)}<i class="lp-conn${on ? ' si' : ''}" aria-hidden="true"></i>${p.sindaco === id ? `<i class="lp-badge">${lpIco('nastro')}</i>` : ''}</span>
            <span class="lp-ab-n">${lpNome(id)}</span>${ruolo ? `<span class="lp-ab-r">${esc(ruolo)}</span>` : ''}</button>`;
    };
    return `<div class="lp-vill${cerchio ? ' cerchio' : ' griglia'}${grande ? ' grande' : ''}">${cerchio ? `<div class="lp-vill-c" aria-hidden="true">${lpScena(lpScenaTipo(p))}</div>` : ''}${ids.map(nodo).join('')}</div>
        <div class="lp-legenda"><span><i class="lp-conn si"></i>connesso</span><span><i class="lp-conn"></i>non connesso</span><span><i class="lp-leg-m"></i>eliminato</span><span>${lpIco('nastro')}Sindaco</span></div>`;
}
function lpScheda(id) {
    const p = X.pub, vivo = p.vivi[id], m = p.morti[id];
    const sosp = lpSospetti().includes(id);
    const pl = lpPl(id) || {};
    return `<div class="lp-scheda">${lpAv(id, 'xl')}<h3 class="lp-sheet-t">${lpNome(id)}</h3>
        <p class="lp-p">${vivo ? 'In gioco' : `Eliminato${m && m.c ? ' nel giorno ' + lpRomano(m.c) : ''}`}${m && m.ruolo ? ` · era <b>${esc(LP_RUOLI[m.ruolo].nome)}</b>` : ''}</p>
        ${p.sindaco === id ? '<p class="lp-p">Sindaco del villaggio</p>' : ''}
        <p class="lp-p lp-mu">${X.present[id] ? 'Connesso ora' : 'Non connesso'}${pl.color ? ' · ' + lpColoreNome(pl.color) : ''}</p>
        ${X.v.amato === id ? '<p class="lp-p">È il tuo innamorato.</p>' : ''}
        ${X.v.branco && X.v.branco.includes(id) && id !== X.me ? '<p class="lp-p">Fa parte del tuo branco.</p>' : ''}
        ${vivo && id !== X.me && lpIo() ? `<button class="lp-btn lp-sec" onclick="lpSospetta('${id}')">${sosp ? 'Togli dai sospetti' : 'Segna come sospetto (privato)'}</button>` : ''}
        ${id !== X.me ? `<button class="lp-btn lp-sec" onclick="lpMuta('${id}')">${lpMutato(id) ? 'Riattiva i suoi messaggi' : 'Silenzia nella mia chat'}</button>` : ''}</div>`;
}
const lpMuti = () => { try { return JSON.parse(localStorage.getItem('lp_muti') || '[]'); } catch (e) { return []; } };
const lpMutato = id => lpMuti().includes(id);
function lpMuta(id) { const m = lpMuti(); const i = m.indexOf(id); if (i >= 0) m.splice(i, 1); else m.push(id); localStorage.setItem('lp_muti', JSON.stringify(m)); xRender(); LP.ovHtml = null; lpOverlayRender(); }
const LP_CANALI = { pub: ['Villaggio', 'chi è in gioco'], lupi: ['Branco', 'solo i lupi, di notte'], spet: ['Spettatori', 'solo gli eliminati'] };
function lpChatBox(v, canale, compatta) {
    const lista = (v.chat && v.chat[canale]) || [];
    const muti = lpMuti();
    const puo = (v.scrivi || []).includes(canale);
    const ultimi = lista.slice(compatta ? -12 : -60);
    return `<section class="lp-chat lp-chat-${canale}" aria-label="Chat ${LP_CANALI[canale][0]}"><div class="lp-chat-h"><b>${LP_CANALI[canale][0]}</b><span class="lp-mu">${LP_CANALI[canale][1]}</span></div>
        <div class="lp-chat-l" aria-live="polite">${ultimi.map(m => muti.includes(m.da) ? `<div class="lp-msg muto">messaggio silenziato</div>` : `<div class="lp-msg${m.da === X.me ? ' mio' : ''}"><span class="lp-msg-n" style="--c:${(lpPl(m.da) || {}).color || '#888'}">${lpNome(m.da)}</span><span class="lp-msg-t">${esc(m.t)}</span>${m.da !== X.me ? `<button class="lp-seg" aria-label="Segnala messaggio offensivo" onclick="lpChiedi('Segnalare questo messaggio come offensivo?',async()=>{const j=await xOp('segnala',{canale:'${canale}',n:${m.n}});if(j.ok){X.msg='Segnalazione inviata, grazie';xRender();}},'Segnala')">${lpIco('bandiera')}</button>` : ''}</div>`).join('') || '<p class="lp-p lp-mu">Nessun messaggio</p>'}</div>
        ${puo ? `<form class="lp-chat-f" onsubmit="event.preventDefault();lpInvia('${canale}',this)"><input class="inp" data-keep="lpchat-${canale}" name="t" maxlength="240" placeholder="Scrivi…" autocomplete="off" aria-label="Messaggio"><button class="lp-btn" aria-label="Invia">${lpIco('invio')}</button></form>` : ''}</section>`;
}
async function lpInvia(canale, f) {
    const t = f.t.value.trim(); if (!t) return;
    f.t.value = '';
    const j = await xOp('chat', { canale, testo: t });
    if (!j.ok) f.t.value = t;
}
function lpEventi(p, filtro) {
    let ultimo = null;
    const ev = (filtro ? p.eventi.filter(filtro) : p.eventi).slice().reverse();
    return `<ol class="lp-diario">${ev.map(e => { const c = e.c !== ultimo ? `<li class="lp-diario-c">${e.c ? 'Giorno ' + lpRomano(e.c) : 'Inizio'}</li>` : ''; ultimo = e.c; return c + `<li class="lp-ev lp-ev-${e.k}">${esc(lpPulisci(e.t))}</li>`; }).join('')}</ol>`;
}
function lpSchede(p, v) {
    const canali = ['pub'].concat(v.chat && v.chat.lupi ? ['lupi'] : []).concat(v.chat && v.chat.spet ? ['spet'] : []);
    if (!canali.includes(LP.chat)) LP.chat = canali[canali.length - 1];
    const tabs = [['villaggio', 'Villaggio', 'villaggio'], ['eventi', 'Diario', 'diario'], ['chat', 'Chat', 'chat'], ['info', 'Regole', 'regole']];
    let corpo = '';
    if (LP.tab === 'villaggio') corpo = lpVillaggio(p, v);
    else if (LP.tab === 'chat') corpo = (canali.length > 1 ? `<div class="lp-seg-c">${canali.map(c => `<button class="${LP.chat === c ? 'on' : ''}" onclick="LP.chat='${c}';xRender()">${LP_CANALI[c][0]}</button>`).join('')}</div>` : '') + lpChatBox(v, LP.chat);
    else if (LP.tab === 'eventi') corpo = lpEventi(p);
    else corpo = `<h4 class="lp-h4">Ruoli in questa partita</h4><div class="lp-comp">${(p.composizione || []).map(c => `<span><i style="background:${LP_FAZ[LP_RUOLI[c.ruolo].faz][1]}"></i>${c.n} ${esc(LP_RUOLI[c.ruolo].nome)}</span>`).join('')}${p.cfg.sindaco ? `<span><i style="background:${LP_FAZ.pubblico[1]}"></i>Sindaco</span>` : ''}</div>
        <div class="lp-btn2"><button class="lp-btn lp-sec" onclick="lpApri('ruoli')">Ruoli e poteri</button><button class="lp-btn lp-sec" onclick="lpApri('regole')">Come si gioca</button></div>
        <h4 class="lp-h4">Accessibilità</h4>${lpA11y()}`;
    return `<nav class="lp-tabs" role="tablist">${tabs.map(([k, l, ic]) => `<button role="tab" aria-selected="${LP.tab === k}" class="${LP.tab === k ? 'on' : ''}" onclick="LP.tab='${k}';xRender()">${lpIco(ic)}${l}</button>`).join('')}</nav><div class="lp-tab-c" role="tabpanel">${corpo}</div>`;
}

// ─── conduttore e host ───
function lpConduttore(p, v) {
    if (!v.conduttore) return '';
    return `<section class="lp-panel lp-cond"><h3 class="lp-panel-t">Conduzione</h3>
        <div class="lp-cond-b"><button onclick="lpChiedi('Chiudere subito questa fase?',()=>xOp('avanza'))">${lpIco('avanti')}Fase successiva</button><button onclick="xOp('prolunga')">${lpIco('piu')}30 secondi</button><button onclick="xOp('pause')">${lpIco('pausa')}Pausa</button><button onclick="LP.tv=!LP.tv;xRender()">${lpIco('schermo')}${LP.tv ? 'Pannello' : 'Schermo pubblico'}</button></div>
        <form class="lp-chat-f" onsubmit="event.preventDefault();const t=this.t.value.trim();if(t){xOp('annuncio',{testo:t});this.t.value=''}"><input class="inp" name="t" data-keep="lpann" maxlength="160" placeholder="Annuncio per tutti…" aria-label="Annuncio pubblico"><button class="lp-btn" aria-label="Pubblica annuncio">${lpIco('megafono')}</button></form>
        ${v.tuttiRuoli ? `<details class="lp-det"><summary>Ruoli segreti (concordato prima della partita)</summary>${p.partecipanti.map(id => `<div class="lp-riga"><span>${lpNome(id)}</span><b>${esc(LP_RUOLI[v.tuttiRuoli[id]].nome)}</b>${(v.innamorati || []).includes(id) ? '<span class="lp-mu">innamorato</span>' : ''}${p.vivi[id] ? '' : '<span class="lp-mu">fuori</span>'}</div>`).join('')}</details>` : '<p class="lp-p lp-mu">Non vedi i ruoli segreti.</p>'}</section>`;
}
// comandi del master (chi ha creato la stanza) quando gioca anche lui: decide i tempi e può accorciare
function lpMaster(p, v) {
    if (v.conduttore || p.hostId !== X.me) return '';
    const notte = p.phase === 'notte' && p.chiama;
    return `<details class="lp-det lp-master"><summary><span class="master-tag" style="margin:0 6px 0 0">MASTER</span>Comandi della partita</summary>
        <div class="lp-cond-b"><button onclick="lpChiedi('${notte ? 'Chiudere il turno di questo ruolo e passare al successivo?' : 'Chiudere subito questa fase?'}',()=>xOp('avanza'))">${lpIco('avanti')}${notte ? 'Prossimo ruolo' : 'Fase successiva'}</button><button onclick="xOp('prolunga')">${lpIco('piu')}30 secondi</button><button onclick="xOp('pause')">${lpIco('pausa')}Pausa</button></div>
        <p class="lp-p lp-mu">Sei il master: decidi i tempi e puoi accorciare una fase che va per le lunghe.</p></details>`;
}
function lpAssenze(p) {
    if (p.hostId !== X.me || !LP.presSync || ['lobby', 'fine'].includes(p.phase)) return '';
    const soglia = p.cfg.assenzaMin * 60000, ora = Date.now();
    const lunghi = lpVivi(p).filter(id => LP.assenti[id] && ora - LP.assenti[id] > soglia && !(lpPl(id) || {}).schermo);
    if (!lunghi.length) return '';
    return `<section class="lp-avviso" role="alert"><b>Assenti da più di ${p.cfg.assenzaMin} minuti</b>
        <div class="lp-avviso-l">${lunghi.map(id => `<span>${lpAv(id, 'xs')}${lpNome(id)}${p.cfg.assenza === 'escludi' ? ` <button onclick="lpChiedi('Escludere <b>${lpNome(id)}</b> dal villaggio per assenza?',()=>xOp('escludi',{who:'${id}'}),'Escludi')">Escludi</button>` : ''}</span>`).join('')}</div>
        <p class="lp-p lp-mu">${p.cfg.assenza === 'escludi' ? 'Puoi aspettare, mettere in pausa o escluderli.' : 'Regola scelta: si aspetta. Puoi mettere in pausa.'}</p></section>`;
}

// ─── vista pubblica (TV, tablet, chi entra a partita iniziata) ───
function lpTv(p, v) {
    let centro = '';
    if (p.phase === 'alba') centro = lpPannelloAlba(p);
    else if (['esito', 'ballDisc'].includes(p.phase)) centro = lpPannelloEsito(p);
    else if (['voto', 'ballVoto', 'elezione'].includes(p.phase)) centro = lpProgresso(p.votoInfo || {});
    else if (['notte', 'notte2'].includes(p.phase)) centro = `<p class="lp-tv-msg">Il villaggio dorme. Non parlate e non mostrate gli schermi.</p>`;
    else if (p.phase === 'discussione') centro = `<p class="lp-tv-msg">Il villaggio discute.</p>`;
    else if (p.phase === 'ruolo') centro = `<p class="lp-tv-msg">Leggete il vostro ruolo in segreto · ${p.letti || 0} su ${p.partecipanti.length}</p>`;
    return `<div class="lp-tv">${lpTesta(p, v)}${lpScenaBox(p, 'alta')}
        ${p.annuncio && Date.now() - p.annuncio.at < 60000 ? `<p class="lp-annuncio">${esc(p.annuncio.t)}</p>` : ''}
        ${centro}${lpVillaggio(p, v, true)}<h4 class="lp-h4">Ultimi eventi</h4>${lpEventi({ eventi: p.eventi.slice(-6) })}
        ${v.conduttore || lpIo() ? `<button class="lp-btn lp-sec" onclick="LP.tv=false;xRender()">Chiudi lo schermo pubblico</button>` : ''}</div>`;
}

// ─── fine partita ───
function lpFinale(p, v) {
    const f = p.finale, host = p.hostId === X.me;
    const vinto = f.vincitori.includes(X.me);
    const vivi = f.ruoli.filter(r => r.vivo), morti = f.ruoli.filter(r => !r.vivo);
    const premi = f.premi.slice();
    if (LP.primaVittoria) premi.push({ id: X.me, k: 'prima' });
    const cl = Object.entries(p.classifica || {}).map(([id, c]) => Object.assign({ id }, c)).sort((a, b) => b.punti - a.punti || b.vittorie - a.vittorie);
    const nomeF = { villaggio: 'il Villaggio', lupi: 'i Lupi', solitario: 'il Lupo Solitario', innamorati: 'gli Innamorati', nessuno: 'nessuno' }[f.fazione];
    const evPrinc = e => ['alba', 'voto', 'caccia', 'amore', 'sindaco', 'assenza', 'fine'].includes(e.k);
    return `<div class="lp-fine">${lpScenaBox(p, 'alta')}
        <section class="lp-vinc" role="status"><div class="lp-kicker">Vincono ${nomeF} · ${f.notti} nott${f.notti === 1 ? 'e' : 'i'}</div><h2 class="lp-vinc-t">${esc(lpPulisci(f.titolo))}</h2>
        ${lpIo() ? `<p class="lp-vinc-io${vinto ? ' si' : ''}">${vinto ? 'Hai vinto' : 'Questa volta hai perso'}</p>` : ''}
        <div class="lp-vinc-l">${f.vincitori.map(id => `<span>${lpAv(id, 'sm')}${lpNome(id)}</span>`).join('') || '<span class="lp-mu">Nessun vincitore</span>'}</div></section>
        <div class="lp-btns">
            ${host ? `<button class="lp-btn" onclick="xOp('rivincita')">Rivincita con nuovi ruoli</button><button class="lp-btn lp-sec" onclick="xOp('torna')">Cambia ruoli</button>` : ''}
            <button class="lp-btn lp-sec" onclick="xOp('torna')">Torna alla stanza</button>
            <button class="lp-btn lp-sec" onclick="xEsci();xApri('lupus')">Nuova partita</button>
            <button class="lp-btn lp-sec" onclick="xEsci();vai('sHub')">Esci</button></div>
        ${premi.length ? `<section class="lp-sez"><h4 class="lp-h4">Riconoscimenti</h4>${premi.map(x => `<div class="lp-premio"><span class="lp-premio-i">✦</span><div><b>${LP_PREMI[x.k][0]}</b> · ${lpNome(x.id)}<small>${LP_PREMI[x.k][1]}</small></div></div>`).join('')}</section>` : ''}
        <section class="lp-sez"><h4 class="lp-h4">Le carte di tutti</h4><div class="lp-ruoli-fine">${f.ruoli.map(r => `<div class="${r.vivo ? '' : 'morto'}${f.vincitori.includes(r.id) ? ' vince' : ''}">${lpCartaFronte(r.ruolo, true)}<span>${lpNome(r.id)}${r.amore ? ` ${lpIco('cuore', 'lp-inl')}` : ''}${r.sindaco ? ` ${lpIco('nastro', 'lp-inl')}` : ''}</span></div>`).join('')}</div></section>
        <section class="lp-sez"><h4 class="lp-h4">Sopravvissuti · ${vivi.length}</h4><p class="lp-p">${vivi.map(r => lpNome(r.id)).join(', ') || '—'}</p>
            <h4 class="lp-h4">Eliminati · ${morti.length}</h4><p class="lp-p">${morti.map(r => `${lpNome(r.id)} <span class="lp-mu">(giorno ${lpRomano(r.morto)})</span>`).join(', ') || '—'}</p></section>
        <section class="lp-sez"><h4 class="lp-h4">Le votazioni</h4>${f.voti.map(x => `<details class="lp-det"><summary>Giorno ${lpRomano(x.c)} · ${{ voto: 'votazione', ballVoto: 'ballottaggio', elezione: 'elezione del Sindaco' }[x.tipo] || x.tipo}</summary>${lpGrafico({ conteggi: x.conteggi, dettaglio: x.dettaglio })}</details>`).join('') || '<p class="lp-p lp-mu">Nessuna votazione</p>'}</section>
        <section class="lp-sez"><h4 class="lp-h4">Il racconto della partita</h4>${lpEventi(p, evPrinc)}</section>
        <section class="lp-sez"><h4 class="lp-h4">Classifica della stanza</h4><table class="lp-tab"><thead><tr><th></th><th>Nome</th><th>Vinte</th><th>Punti</th></tr></thead><tbody>${cl.map((c, i) => `<tr class="${c.id === X.me ? 'mio' : ''}"><td>${i + 1}</td><td>${esc(c.nome)}</td><td>${c.vittorie}/${c.partite}</td><td><b>${c.punti}</b></td></tr>`).join('')}</tbody></table>
            <p class="lp-p lp-mu">3 punti per ogni vittoria e 1 per ogni riconoscimento: conta come giochi, non quanti elimini.</p></section>
        ${lpIo() ? `<button class="lp-btn lp-sec" onclick="lpApri('stat')">Le tue statistiche</button>` : ''}</div>`;
}

// Narratore: la voce esce da un solo telefono, quello scelto come narratore (di solito l'host nella
// modalità Stessa stanza). Gli altri telefoni restano muti; le fasi le sincronizza il server.
function lpNarratore() {
    const v = localStorage.getItem('xg_voce');
    if (v !== null) return v === '1';
    return !!(X.pub && X.pub.hostId === X.me && X.pub.cfg && X.pub.cfg.modo === 'stanza');
}
function lpNarra(testo) { if (testo && lpNarratore() && typeof lpVoce === 'function') lpVoce(testo); }
function lpFrasiOnline() {
    return [LP_NARRA.chiamata1, LP_NARRA.chiamata, ...Object.keys(LP_CHIAMA).flatMap(r => [lpFraseSveglia(r), LP_CHIAMA[r][2]]), LP_NARRA.notte1, LP_NARRA.notte, LP_NARRA.elezione, LP_NARRA.discussione, LP_NARRA.voto, LP_NARRA.ballDisc, LP_NARRA.ballVoto,
        'Il villaggio non manda nessuno al rogo.', 'I lupi hanno conquistato il villaggio.', 'Il villaggio ha sconfitto i lupi.']
        .concat(lptFrasiAlba());
}
// [sveglia, cosa fare, chiude gli occhi, come lo vedono gli altri sullo schermo]
const LP_CHIAMA = {
    cupido: ['Si svegli Cupido.', 'Scegli i due innamorati.', 'Cupido chiude gli occhi.', 'Cupido'],
    guardiano: ['Si svegli il Guardiano.', 'Scegli chi vuoi proteggere stanotte.', 'Il Guardiano chiude gli occhi.', 'il Guardiano'],
    veggente: ['Si svegli la Veggente.', 'Scegli chi vuoi scoprire.', 'La Veggente chiude gli occhi.', 'la Veggente'],
    lupo: ['Si sveglino i Lupi.', 'Riconoscetevi e scegliete la vostra vittima.', 'I Lupi chiudono gli occhi.', 'i Lupi'],
    solitario: ['Si svegli il Lupo Solitario.', 'Scegli la tua vittima.', 'Il Lupo Solitario chiude gli occhi.', 'il Lupo Solitario'],
    medium: ['Si svegli il Medium.', 'Se vuoi, interroga uno spirito.', 'Il Medium chiude gli occhi.', 'il Medium'],
    guaritrice: ['Si svegli la Guaritrice.', 'Guarda chi hanno attaccato i lupi e decidi.', 'La Guaritrice chiude gli occhi.', 'la Guaritrice']
};
const lpFraseSveglia = r => LP_CHIAMA[r][0] + ' ' + LP_CHIAMA[r][1];
// la voce parla una frase dopo l'altra, senza sovrapporsi
function lpNarraDopo(testo) { if (!testo) return; LP.codaVoce = (LP.codaVoce || Promise.resolve()).then(() => lpNarra(testo)).catch(() => {}); }
const LP_NARRA = {
    notte1: 'Cala la notte. Tutti chiudono gli occhi. Il villaggio sprofonda nel sonno. Chi ha un potere guardi il proprio telefono in silenzio.',
    notte: 'Cala la notte. Tutti chiudono gli occhi. Chi ha un potere guardi il proprio telefono in silenzio.',
    chiamata1: 'Cala la notte. Tutti chiudono gli occhi. Il villaggio sprofonda nel sonno.',
    chiamata: 'Cala la notte. Tutti chiudono gli occhi.',
    elezione: 'Il villaggio si riunisce per eleggere il Sindaco.',
    discussione: 'Il villaggio discute. Chi sono i lupi?',
    voto: 'È il momento di votare.', ballDisc: 'Parità! Si va al ballottaggio.', ballVoto: 'Votate al ballottaggio.'
};
xRegistra({
    id: 'lupus', titolo: 'Lupus', icona: 'lupus', colori: ['#d9a35b', '#0d121c'], codeLen: 6,
    intro: 'Nel villaggio si nascondono i lupi mannari. Ruoli segreti, notti di paura, sospetti, bluff e votazioni.',
    regole: 'Da 5 a 20 giocatori.',
    modi: LP_MODI,
    cfgDefault: { modo: 'classica' },
    conVoce: true,
    voceBtn: () => `<button onclick="localStorage.setItem('xg_voce',lpNarratore()?'0':'1');xRender()" aria-pressed="${lpNarratore()}">${lpNarratore() ? '🎙 Narratore qui' : '🔇 Telefono muto'}</button>`,
    pollMs: 2500,
    solo: lpHome,
    extraJoin: () => ({ color: lpPref('colore', '#6b7280'), schermo: LP.schermo }),
    avatarHtml: g => `<span class="lp-av sm">${g.schermo ? `<span class="lp-av-tv">${lpIco('schermo')}</span>` : lpMedaglione(g.avatar, g.color, g.name)}</span>`,
    cfgHtml: lpCfgHtml,
    riassunto: lpRiassunto,
    onPresenze() {
        LP.presSync = true;
        const ora = Date.now();
        for (const id of (X.pub && X.pub.partecipanti) || []) { if (X.present[id]) delete LP.assenti[id]; else if (!LP.assenti[id]) LP.assenti[id] = ora; }
        xRender();
    },
    onApplica(prima, p, v) {
        // notte a chiamata: chi aveva finito chiude gli occhi, il narratore sveglia il ruolo successivo
        const rPrima = prima && prima.phase === 'notte2' ? 'guaritrice' : prima && prima.chiama && prima.chiama.r;
        const rOra = p.phase === 'notte2' && p.cfg.chiamata ? 'guaritrice' : p.chiama && p.chiama.r;
        if (prima && (rPrima || null) !== (rOra || null) && p.cfg.chiamata) {
            if (rPrima && LP_CHIAMA[rPrima]) lpNarraDopo(LP_CHIAMA[rPrima][2]);
            if (rOra && LP_CHIAMA[rOra]) lpNarraDopo(lpFraseSveglia(rOra));
            if (rOra && v.notte && (v.notte.chiamato || v.notte.tipo === 'guaritrice')) { xSuona('bell'); xVibra([80, 60, 80]); }
        }
        if (prima && prima.phase !== p.phase) {
            LP.sel = LP.sel2 = null;
            if (p.phase === 'ruolo') { LP.carta = false; LP.cartaVista = false; LP.primaVittoria = false; }
            if (p.phase === 'notte') { xSuona('bell'); xVibra(60); LP.tab = 'villaggio'; }
            if (p.phase === 'ruolo' && lpNarratore()) lptPrecarica(lpFrasiOnline(), true);
            if (p.phase === 'alba') { xSuona('ok'); lpNarraDopo(lptFrase('alba', ((p.alba && p.alba.morti) || []).map(m => (lpPl(m.id) || {}).name || '?')).v); }
            else if (p.phase === 'notte') lpNarraDopo(p.cfg.chiamata ? (p.ciclo === 1 ? LP_NARRA.chiamata1 : LP_NARRA.chiamata) : (p.ciclo === 1 ? LP_NARRA.notte1 : LP_NARRA.notte));
            else if (LP_NARRA[p.phase]) lpNarraDopo(LP_NARRA[p.phase]);
            if (['voto', 'ballVoto', 'elezione'].includes(p.phase)) { xSuona('via'); xVibra([60, 40, 60]); }
            if (p.phase === 'esito' && p.esitoVoto) lpNarra(p.esitoVoto.eliminato ? lptFrase('rogo', ['?']).v : 'Il villaggio non manda nessuno al rogo.');
            if (p.phase === 'fine') {
                if (lpSalvaStat(p, v)) LP.primaVittoria = true;
                const vinto = v.io && p.finale.vincitori.includes(X.me);
                xSuona(vinto ? 'win' : 'bell'); if (vinto && lpPref('ridotte', '0') !== '1') xCoriandoli();
                lpNarra(p.finale.fazione === 'lupi' ? 'I lupi hanno conquistato il villaggio.' : p.finale.fazione === 'villaggio' ? 'Il villaggio ha sconfitto i lupi.' : '');
            }
        }
        if (v.io && !v.io.vivo && !X.stato.lpEraMorto && p.phase !== 'fine') { X.stato.lpEraMorto = true; lpApri('eliminato'); xVibra([200, 80, 200]); }
        if (v.io && v.io.vivo) X.stato.lpEraMorto = false;
        if (v.spara && (!prima || prima.phase !== 'caccia')) xVibra([100, 50, 100, 50, 200]);
    },
    tick(p) {
        const r = document.getElementById('lpRing');
        if (r) r.style.strokeDashoffset = lpRingOff(p);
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
        lpSyncBody(lpTema(p));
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
            if (v.conduttore && !io) az = lpConduttore(p, v) + (['notte', 'notte2'].includes(p.phase) ? lpAttesa('Il villaggio dorme', 'Le azioni notturne sono segrete anche per te.') : az);
            h = lpTesta(p, v) + lpScenaBox(p) + msg +
                (p.annuncio && Date.now() - p.annuncio.at < 60000 ? `<p class="lp-annuncio" role="status">${esc(p.annuncio.t)}</p>` : '') +
                lpAssenze(p) +
                (io && !io.vivo ? `<p class="lp-sussurro">Sei stato eliminato: segui la partita come spettatore.</p>` : '') +
                `<div class="lp-azione">${az}</div>` + lpMaster(p, v) + lpSchede(p, v) +
                `<button class="lp-link" onclick="LP.tv=true;xRender()">${lpIco('schermo')}Mostra lo schermo pubblico</button>` +
                (io && p.phase !== 'ruolo' ? `<button class="lp-cartabtn" onclick="lpApri('carta')" aria-label="Il tuo ruolo">${lpDorso()}<span>Ruolo</span></button>` : '');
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

// il tema copre la pagina solo dentro Lupus: si riallinea a ogni cambio di schermata
const _lpXApri = xApri;
xApri = function (id) { _lpXApri(id); lpSyncBody('notte'); lpOverlayRender(); };
// vai() è definita più in basso in giochi.html: la si avvolge quando la pagina è pronta
window.addEventListener('DOMContentLoaded', () => {
    const _lpVai = vai;
    vai = function (id) { _lpVai(id); lpSyncBody(); if (!lpDentro()) { LP.overlay = null; LP.conf = null; } lpOverlayRender(); };
});

(function () {
    const f = document.createElement('link');
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap';
    document.head.appendChild(f);
    const css = `
body.lp-body{--lp-serif:'Cormorant Garamond','Iowan Old Style','Palatino Linotype',Georgia,serif;--lp-r:16px;background:var(--lp-bg);color:var(--lp-tx);transition:background-color .8s ease,color .8s ease}
body.lp-body,#lpOverlay{--lp-bg:#0d121c;--lp-sf:rgba(236,228,208,.045);--lp-sf2:rgba(236,228,208,.09);--lp-ln:rgba(236,228,208,.14);--lp-tx:#ece4d0;--lp-mu:#98a1b3;--lp-ac:#d9a35b;--lp-pri:#ece4d0;--lp-pri-tx:#111826;--lp-ko:#d97a62;--lp-ok:#9cc493;--lp-lupi:rgba(208,105,79,.12)}
body.lp-body[data-lpt="alba"],body.lp-body[data-lpt="alba"] #lpOverlay{--lp-bg:#1d1720;--lp-sf:rgba(246,226,204,.05);--lp-sf2:rgba(246,226,204,.1);--lp-ln:rgba(246,226,204,.15);--lp-tx:#f4e6d4;--lp-mu:#b9a493;--lp-ac:#e8a868;--lp-pri:#f4e6d4;--lp-pri-tx:#1d1720;--lp-ko:#e08369;--lp-ok:#a9c995;--lp-lupi:rgba(224,131,105,.12)}
body.lp-body[data-lpt="giorno"],body.lp-body[data-lpt="giorno"] #lpOverlay{--lp-bg:#ece3cf;--lp-sf:rgba(70,48,24,.045);--lp-sf2:rgba(70,48,24,.09);--lp-ln:rgba(70,48,24,.17);--lp-tx:#2b2219;--lp-mu:#7b6a54;--lp-ac:#a8452f;--lp-pri:#2b2219;--lp-pri-tx:#f4ecdb;--lp-ko:#a8452f;--lp-ok:#4f7a46;--lp-lupi:rgba(168,69,47,.07)}
body.lp-body[data-lpt="sangue"],body.lp-body[data-lpt="sangue"] #lpOverlay{--lp-bg:#140a0d;--lp-sf:rgba(240,220,212,.045);--lp-sf2:rgba(240,220,212,.09);--lp-ln:rgba(240,220,212,.14);--lp-tx:#f0dcd4;--lp-mu:#b0918b;--lp-ac:#e0846c;--lp-pri:#f0dcd4;--lp-pri-tx:#140a0d;--lp-ko:#e0846c;--lp-ok:#a9c995;--lp-lupi:rgba(224,132,108,.12)}
body.lp-body.lp-contrasto,body.lp-body.lp-contrasto #lpOverlay{--lp-bg:#000;--lp-sf:#000;--lp-sf2:#1c1c1c;--lp-ln:#fff;--lp-tx:#fff;--lp-mu:#e5e5e5;--lp-ac:#ffd84d;--lp-pri:#ffd84d;--lp-pri-tx:#000;--lp-ko:#ff8a73;--lp-ok:#8dff8a}
body.lp-ridotte *,body.lp-ridotte *::before,body.lp-ridotte *::after{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){body.lp-body *{animation:none!important;transition:none!important}}
body.lp-body .xtheme{zoom:var(--lp-zoom,1)}
#lpOverlay .lp-sheet,#lpOverlay .lp-dialog{zoom:var(--lp-zoom,1)}
body.lp-body .page-header{background:color-mix(in srgb,var(--lp-bg) 88%,transparent);border-bottom:1px solid var(--lp-ln);box-shadow:none;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
body.lp-body .page-header button{background:transparent;border:1px solid var(--lp-ln);color:var(--lp-tx);box-shadow:none}
body.lp-body .page-header svg{stroke:var(--lp-tx)}
body.lp-body #hdrTitle,body.lp-body .header-title{font-family:var(--lp-serif);font-weight:600;font-size:24px;text-transform:none;letter-spacing:.4px;color:var(--lp-tx)}
body.lp-body .wrap{padding-bottom:110px}
body.lp-body #xIntro,body.lp-body #xHome .box:has(#xRules){display:none}
body.lp-body .xtheme .box{background:var(--lp-sf);border:1px solid var(--lp-ln);border-radius:var(--lp-r);box-shadow:none;color:var(--lp-tx);padding:18px}
body.lp-body #xSolo{padding:0;overflow:hidden}
body.lp-body .xtheme .lbl,.lp-h4{font-family:inherit;font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:var(--lp-mu);margin:20px 0 10px}
body.lp-body .xtheme .box>.lbl:first-child,body.lp-body .xtheme .box>.lp-h4:first-child{margin-top:0}
body.lp-body .xtheme .hint{color:var(--lp-mu);font-weight:500}
body.lp-body .xtheme .who{font-family:var(--lp-serif);font-weight:600;color:var(--lp-tx)}
body.lp-body .xtheme .inp{background:transparent;border:1px solid var(--lp-ln);border-radius:12px;color:var(--lp-tx);font-weight:500;padding:13px 14px;box-shadow:none}
body.lp-body .xtheme .inp:focus{border-color:var(--lp-ac);outline:none}
body.lp-body .xtheme .inp::placeholder{color:var(--lp-mu);opacity:.8}
body.lp-body .xtheme #xCode{font-family:var(--lp-serif);font-weight:600!important;letter-spacing:8px!important}
body.lp-body .xtheme .big-btn,.lp-btn{background:var(--lp-pri);color:var(--lp-pri-tx);border:1px solid var(--lp-pri);box-shadow:none;border-radius:14px;font-family:inherit;font-weight:600;letter-spacing:.2px;text-transform:none}
body.lp-body .xtheme .big-btn:disabled{opacity:.35}
body.lp-body .xtheme .big-btn[onclick^="xOp('ready'"]{background:transparent!important;color:var(--lp-tx);border-color:var(--lp-ok)}
body.lp-body .xtheme .big-btn[onclick*="v:true"]{background:var(--lp-ok)!important;border-color:var(--lp-ok);color:var(--lp-bg)}
body.lp-body .xtheme .chip-cat{background:transparent;border:1px solid var(--lp-ln);color:var(--lp-tx);font-weight:500;border-radius:999px;box-shadow:none}
body.lp-body .xtheme .chip-cat.on{background:var(--lp-tx);border-color:var(--lp-tx);color:var(--lp-bg)}
body.lp-body .xtheme .k-modo{background:transparent;border:1px solid var(--lp-ln);color:var(--lp-tx);border-radius:14px;box-shadow:none}
body.lp-body .xtheme .k-modo.on{border-color:var(--lp-ac);background:var(--lp-sf2)}
body.lp-body .xtheme .k-modo b{font-family:var(--lp-serif);font-size:19px;font-weight:600;color:var(--lp-tx)}
body.lp-body .xtheme .k-modo small{color:var(--lp-mu);font-weight:500}
body.lp-body .xtheme .km-ico{color:var(--lp-ac);display:flex;align-items:center}
body.lp-body .xtheme .km-ico .lp-i{width:24px;height:24px}
body.lp-body .xtheme .k-modi-s button{background:transparent;border:1px solid var(--lp-ln);color:var(--lp-tx);font-weight:500;border-radius:12px;padding:10px 4px}
body.lp-body .xtheme .k-modi-s button .lp-i{color:var(--lp-ac);margin-bottom:2px}
body.lp-body .xtheme .k-modi-s button.on{border-color:var(--lp-ac);background:var(--lp-sf2);color:var(--lp-tx)}
body.lp-body .xtheme .k-code{font-family:var(--lp-serif);font-weight:600;letter-spacing:10px;color:var(--lp-tx);background:none}
body.lp-body .xtheme .k-pl{border-color:var(--lp-ln);align-items:center}
body.lp-body .xtheme .k-pl b{color:var(--lp-tx);font-weight:600}
body.lp-body .xtheme .k-pl small{background:transparent;border:1px solid var(--lp-ln);color:var(--lp-mu)}
body.lp-body .xtheme .k-ready{background:transparent;border:1px solid var(--lp-ln);color:var(--lp-mu);font-weight:600;box-shadow:none}
body.lp-body .xtheme .k-ready.si,body.lp-body .xtheme .k-ready.on{background:var(--lp-ok);border-color:var(--lp-ok);color:var(--lp-bg)}
body.lp-body .xtheme .k-on{background:var(--lp-ln)}body.lp-body .xtheme .k-on.si{background:var(--lp-ok);box-shadow:none}
body.lp-body .xtheme .stepper button,body.lp-body .xtheme .stepper .val{background:transparent;border-color:var(--lp-ln);color:var(--lp-tx)}
body.lp-body .xtheme .k-set{border-color:var(--lp-ln)}
body.lp-body .xtheme .k-set span{color:var(--lp-tx);font-weight:500}
body.lp-body .xtheme .k-msg{background:var(--lp-sf2);color:var(--lp-tx);border:1px solid var(--lp-ln);font-weight:600}
body.lp-body .xtheme .link-btn{color:var(--lp-mu)}
body.lp-body .xtheme .k-opz button{background:transparent;border:1px solid var(--lp-ln);color:var(--lp-tx);font-weight:500}
body.lp-body .xtheme .err{color:var(--lp-ko)}
.lp-i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:none}
.lp-p{margin:6px 0;line-height:1.5}.lp-mu{color:var(--lp-mu)}.lp-c{text-align:center}
.lp-err{color:var(--lp-ko);font-weight:600;margin:6px 0}.lp-warn{color:var(--lp-ac);margin:6px 0;font-size:.92em}.lp-ok{color:var(--lp-ok);font-weight:600;margin:8px 0}
.lp-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;padding:12px 18px;margin:14px 0 0;font-size:16px;cursor:pointer;transition:transform .15s,opacity .2s}
.lp-btn:active{transform:scale(.98)}.lp-btn:disabled{opacity:.3;cursor:not-allowed}
.lp-btn.lp-sec{background:transparent;color:var(--lp-tx);border-color:var(--lp-ln)}
.lp-btn2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lp-link{display:flex;align-items:center;justify-content:center;gap:8px;background:none;border:none;color:var(--lp-mu);font:inherit;font-weight:500;padding:12px 0;margin:6px auto 0;cursor:pointer;min-height:44px}
.lp-link:hover{color:var(--lp-tx)}
.lp-det{border-top:1px solid var(--lp-ln);margin-top:12px}
.lp-det summary{cursor:pointer;font-weight:600;padding:12px 0;list-style:none;display:flex;justify-content:space-between;align-items:center;min-height:44px}
.lp-det summary::-webkit-details-marker{display:none}
.lp-det summary::after{content:'';width:7px;height:7px;border-right:1.6px solid var(--lp-mu);border-bottom:1.6px solid var(--lp-mu);transform:rotate(45deg);transition:transform .2s;margin-right:4px}
.lp-det[open] summary::after{transform:rotate(-135deg)}
.lp-hero{position:relative;height:210px;overflow:hidden}
.lp-hero svg{width:100%;height:100%;display:block}
.lp-hero::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,var(--lp-bg) 100%)}
.lp-hero-t{position:absolute;left:20px;right:20px;bottom:16px;z-index:1}
.lp-hero-t h2{font-family:var(--lp-serif);font-weight:600;font-size:58px;line-height:.95;margin:0;letter-spacing:1px}
.lp-hero-t p{margin:6px 0 0;font-family:var(--lp-serif);font-style:italic;font-size:19px;color:var(--lp-mu)}
.lp-home-in{padding:4px 18px 8px}
.lp-menu{display:flex;flex-direction:column;border-top:1px solid var(--lp-ln)}
.lp-voce{display:flex;align-items:center;gap:14px;padding:13px 2px;background:none;border:none;border-bottom:1px solid var(--lp-ln);color:var(--lp-tx);font:inherit;text-align:left;cursor:pointer;min-height:60px}
.lp-voce>.lp-i:first-child{color:var(--lp-ac);width:22px;height:22px}
.lp-voce span{flex:1;display:flex;flex-direction:column}.lp-voce b{font-weight:600;font-size:16px}.lp-voce small{color:var(--lp-mu);font-size:13px;margin-top:2px}
.lp-chev{color:var(--lp-mu);width:16px;height:16px}
.lp-avsel{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}
.lp-avsel button{border:none;padding:0;background:none;aspect-ratio:1;border-radius:50%;cursor:pointer;opacity:.5;transition:opacity .2s,transform .2s}
.lp-avsel button.on{opacity:1;box-shadow:0 0 0 2px var(--lp-bg),0 0 0 3.5px var(--lp-ac);transform:scale(1.06)}
.lp-colsel{display:flex;flex-wrap:wrap;gap:10px}
.lp-colsel button{width:34px;height:34px;border-radius:50%;border:none;background:var(--c);cursor:pointer}
.lp-colsel button.on{box-shadow:0 0 0 2px var(--lp-bg),0 0 0 3.5px var(--lp-tx)}
.lp-home-in .lp-det{margin-top:20px}
.lp-a11y{display:flex;flex-direction:column}
.lp-tog{display:flex;align-items:center;gap:12px;background:none;border:none;border-bottom:1px solid var(--lp-ln);color:var(--lp-tx);font:inherit;padding:12px 0;cursor:pointer;min-height:48px;text-align:left}
.lp-tog:last-child{border-bottom:none}
.lp-tog-s{width:36px;height:20px;border-radius:10px;background:var(--lp-ln);position:relative;flex:none;transition:background .2s}
.lp-tog-s::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:var(--lp-tx);transition:transform .2s}
.lp-tog.on .lp-tog-s{background:var(--lp-ac)}.lp-tog.on .lp-tog-s::after{transform:translateX(16px);background:var(--lp-bg)}
.lp-tog-v{min-width:36px;font-weight:600;color:var(--lp-ac)}
.lp-ritratto{width:100%;height:100%;display:block}
.lp-av{display:inline-flex;width:48px;height:48px;border-radius:50%;flex:none;overflow:hidden;vertical-align:middle}
.lp-av.sm{width:30px;height:30px;margin-right:10px}.lp-av.xs{width:22px;height:22px;margin-right:8px}.lp-av.lg{width:56px;height:56px}.lp-av.xl{width:88px;height:88px;margin:0 auto 4px;display:flex}
.lp-av-tv{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:var(--lp-sf2);color:var(--lp-mu)}
.lp-av-tv .lp-i{width:60%;height:60%}
.lp-comp{display:flex;flex-wrap:wrap;gap:6px 16px}
.lp-comp span,.lp-faz{display:inline-flex;align-items:center;gap:7px;font-weight:500}
.lp-comp i,.lp-faz i{width:8px;height:8px;border-radius:50%;flex:none}
.lp-faz{font-size:11.5px;letter-spacing:1.5px;text-transform:uppercase;color:var(--lp-mu);font-weight:700}
.lp-bil{margin-top:16px}
.lp-bil-b{position:relative;height:3px;border-radius:2px;background:linear-gradient(#d0694f, #d0694f)}
.lp-bil-b span{position:absolute;top:50%;width:14px;height:14px;border-radius:50%;transform:translate(-50%,-50%);border:2px solid var(--lp-bg)}
.lp-bil-l{display:flex;justify-content:space-between;font-size:12px;color:var(--lp-mu);margin-top:9px}.lp-bil-l b{font-weight:600}
.lp-head{display:flex;align-items:flex-end;gap:14px;margin:6px 0 0;position:relative;z-index:1}
.lp-head-t{flex:1;min-width:0}
.lp-kicker{font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:var(--lp-mu)}
.lp-h{font-family:var(--lp-serif);font-weight:600;font-size:40px;line-height:1.02;margin:4px 0 6px}
.lp-stato{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--lp-mu)}
.lp-stato i{width:7px;height:7px;border-radius:50%;background:var(--lp-ok)}.lp-stato.fuori i{background:var(--lp-mu)}
.lp-ring{position:relative;width:66px;height:66px;flex:none;margin-bottom:2px}
.lp-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.lp-ring-bg{fill:none;stroke:var(--lp-ln);stroke-width:2.2}
.lp-ring-fg{fill:none;stroke:var(--lp-ac);stroke-width:2.2;stroke-linecap:round;transition:stroke-dashoffset .3s linear}
.lp-ring #xTimer{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums;font-weight:600;font-size:16px;color:var(--lp-tx);animation:none}
.lp-ring #xTimer.urgent{color:var(--lp-ko)}
.lp-ring:has(.urgent) .lp-ring-fg{stroke:var(--lp-ko)}
.lp-scena{position:relative;margin:-6px -16px 14px;height:128px;overflow:hidden}
.lp-scena.alta{height:200px;margin-top:0}
.lp-scena svg{width:100%;height:100%;display:block}
.lp-scena::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,var(--lp-bg) 0%,transparent 26%,transparent 58%,var(--lp-bg) 100%);pointer-events:none}
.lp-stella{animation:lpBrilla 3s ease-in-out infinite alternate}.lp-stella:nth-child(3n){animation-delay:1.4s}
@keyframes lpBrilla{from{opacity:.25}to{opacity:.95}}
.lp-nebbia{animation:lpNebbia 16s ease-in-out infinite alternate}@keyframes lpNebbia{from{transform:translateX(-30px)}to{transform:translateX(30px)}}
.lp-entra .lp-sc-alba .lp-astro{animation:lpSorge 2.4s cubic-bezier(.2,.7,.2,1) both}@keyframes lpSorge{from{transform:translateY(36px);opacity:.2}to{transform:none;opacity:1}}
.lp-sc-voto .lp-finestre{animation:lpTorcia 1.4s ease-in-out infinite alternate}@keyframes lpTorcia{from{opacity:.6}to{opacity:1}}
.lp-entra{animation:lpIn .5s ease both}@keyframes lpIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.lp-entra.lp-f-notte .lp-scena{animation:lpBuio 1.4s ease both}@keyframes lpBuio{from{filter:brightness(1.8) saturate(.6)}to{filter:none}}
.lp-panel{background:var(--lp-sf);border:1px solid var(--lp-ln);border-radius:var(--lp-r);padding:20px 18px;margin-bottom:14px}
.lp-panel-t{font-family:var(--lp-serif);font-weight:600;font-size:27px;line-height:1.12;margin:0 0 4px}
.lp-panel-lupi{background:var(--lp-lupi);border-color:color-mix(in srgb,var(--lp-ko) 38%,transparent)}
.lp-attesa{text-align:center;padding:34px 18px 30px}
.lp-moon{width:44px;height:44px;margin:0 auto 16px;border-radius:50%;box-shadow:inset -10px 3px 0 0 var(--lp-tx);transform:rotate(-20deg);animation:lpRespiro 4s ease-in-out infinite alternate}
@keyframes lpRespiro{from{opacity:.5}to{opacity:1}}
.lp-fatto{text-align:center}
.lp-fatto-i{display:inline-flex;width:44px;height:44px;border-radius:50%;border:1px solid var(--lp-ok);color:var(--lp-ok);align-items:center;justify-content:center;margin-bottom:8px}
.lp-fatto.lupo .lp-fatto-i{border-color:var(--lp-ko);color:var(--lp-ko)}
.lp-fatto-t{font-family:var(--lp-serif);font-size:24px;font-weight:600;margin:4px 0;line-height:1.25}
.lp-sussurro{text-align:center;font-family:var(--lp-serif);font-style:italic;font-size:19px;color:var(--lp-mu);margin:0 0 14px;padding:0 10px;line-height:1.35}
.lp-annuncio{text-align:center;font-family:var(--lp-serif);font-size:21px;font-style:italic;padding:12px 16px;border-top:1px solid var(--lp-ac);border-bottom:1px solid var(--lp-ac);margin:0 0 14px}
.lp-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:16px 8px;margin:18px 0 4px}
.lp-g{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:4px 2px;background:none;border:none;color:var(--lp-tx);font:inherit;cursor:pointer;min-height:44px}
.lp-g-av{position:relative;display:flex}
.lp-g .lp-av{width:56px;height:56px;transition:transform .2s,box-shadow .2s}
.lp-g.on .lp-av{box-shadow:0 0 0 2px var(--lp-bg),0 0 0 4px var(--lp-ac);transform:scale(1.07)}
.lp-g.on .lp-g-n{color:var(--lp-ac);font-weight:700}
.lp-g.no{opacity:.28;cursor:not-allowed}
.lp-g-n{font-size:13px;font-weight:500;text-align:center;word-break:break-word;line-height:1.2}
.lp-g-n small{color:var(--lp-mu);font-weight:500}
.lp-badge{position:absolute;top:-3px;right:-5px;width:20px;height:20px;border-radius:50%;background:var(--lp-bg);color:#cfae5f;display:flex;align-items:center;justify-content:center}
.lp-badge .lp-i{width:14px;height:14px}
.lp-lv{font-size:11px;color:var(--lp-ko);text-align:center;line-height:1.2}
.lp-bersaglio{display:flex;align-items:center;gap:12px;padding:16px 0 2px}
.lp-prog{margin:0 0 14px}
.lp-prog-l{display:flex;justify-content:space-between;gap:8px;font-size:13px;margin-bottom:8px;flex-wrap:wrap}
.lp-prog-b{height:3px;border-radius:2px;background:var(--lp-ln);overflow:hidden}
.lp-prog-b span{display:block;height:100%;background:var(--lp-ac);transition:width .5s ease}
.lp-graf{display:flex;flex-direction:column;gap:10px;margin:18px 0 4px}
.lp-gr{display:flex;align-items:center}
.lp-gr-n{width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
.lp-gr-b{flex:1;height:5px;border-radius:3px;background:var(--lp-ln);overflow:hidden;margin:0 10px}
.lp-gr-b span{display:block;height:100%;background:var(--lp-mu);border-radius:3px}
.lp-gr.top .lp-gr-b span{background:var(--lp-ac)}.lp-gr.top .lp-gr-n{font-weight:700}
.lp-entra .lp-gr-b span{animation:lpBarra .9s cubic-bezier(.2,.7,.2,1) both}@keyframes lpBarra{from{width:0}}
.lp-verdetto .lp-panel-t,.lp-alba .lp-panel-t{font-size:31px}
.lp-caduto{display:flex;align-items:center;gap:14px;padding:14px 0 4px;border-top:1px solid var(--lp-ln);margin-top:12px}
.lp-caduto .lp-av{filter:grayscale(.85) brightness(.85)}
.lp-caduto b{display:block;font-family:var(--lp-serif);font-size:23px;font-weight:600}.lp-caduto span{color:var(--lp-mu)}
.lp-entra .lp-caduto{animation:lpIn .9s ease .3s both}
.lp-sosp{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.lp-sosp button{display:flex;align-items:center;border-radius:999px;border:1px solid var(--lp-ln);background:transparent;color:var(--lp-tx);font:inherit;font-size:13.5px;padding:4px 12px 4px 4px;min-height:36px;cursor:pointer}
.lp-sosp button.on{border-color:var(--lp-ac);color:var(--lp-ac)}.lp-sosp .lp-i{width:15px;height:15px;margin-left:6px}
.lp-tabs{display:flex;border-bottom:1px solid var(--lp-ln);margin-top:14px}
.lp-tabs button{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:none;border-bottom:2px solid transparent;margin-bottom:-1px;color:var(--lp-mu);font:inherit;font-size:12.5px;font-weight:600;padding:10px 0;cursor:pointer;min-height:56px}
.lp-tabs button.on{color:var(--lp-tx);border-bottom-color:var(--lp-ac)}
.lp-tab-c{padding:18px 0 4px}
.lp:has(.lp-cartabtn) .lp-tabs{margin-right:66px}
.lp-seg-c{display:flex;gap:4px;padding:3px;border-radius:12px;border:1px solid var(--lp-ln);margin-bottom:12px}
.lp-seg-c button{flex:1;border:none;background:none;color:var(--lp-mu);font:inherit;font-weight:600;border-radius:9px;min-height:38px;cursor:pointer}
.lp-seg-c button.on{background:var(--lp-sf2);color:var(--lp-tx)}
.lp-vill{position:relative}
.lp-vill.cerchio{aspect-ratio:1;max-width:400px;margin:0 auto}
.lp-vill.griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:14px 6px}
.lp-vill-c{position:absolute;inset:26%;border-radius:50%;overflow:hidden;opacity:.85}
.lp-vill-c svg{width:100%;height:100%}
.lp-vill-c::after{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 18px 8px var(--lp-bg)}
.lp-ab{display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;color:var(--lp-tx);font:inherit;cursor:pointer;padding:2px;min-width:44px}
.lp-vill.cerchio .lp-ab{position:absolute;transform:translate(-50%,-50%);width:76px}
.lp-ab-av{position:relative;display:flex}
.lp-vill .lp-av{width:44px;height:44px}.lp-vill.grande .lp-av{width:54px;height:54px}
.lp-ab-n{font-size:11.5px;font-weight:600;max-width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lp-ab-r{font-size:10.5px;color:var(--lp-ac);max-width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lp-ab.morto .lp-av{filter:grayscale(1);opacity:.38}.lp-ab.morto .lp-ab-n{color:var(--lp-mu);text-decoration:line-through;text-decoration-thickness:1px}
.lp-ab.io .lp-ab-n{color:var(--lp-ac)}
.lp-conn{position:absolute;bottom:0;right:0;width:11px;height:11px;border-radius:50%;background:var(--lp-mu);border:2px solid var(--lp-bg)}
.lp-conn.si{background:var(--lp-ok)}
.lp-legenda{display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center;font-size:11.5px;color:var(--lp-mu);margin-top:14px}
.lp-legenda span{display:inline-flex;align-items:center;gap:6px}.lp-legenda .lp-conn{position:static;border:none;width:7px;height:7px}
.lp-legenda .lp-i{width:13px;height:13px;color:#cfae5f}.lp-leg-m{width:9px;height:9px;border-radius:50%;background:var(--lp-mu);opacity:.4}
.lp-chat{border-top:1px solid var(--lp-ln);margin-top:16px;padding-top:12px}
.lp-tab-c>.lp-chat:first-child,.lp-seg-c+.lp-chat{border-top:none;margin-top:0;padding-top:0}
.lp-chat-h{display:flex;align-items:baseline;gap:8px;margin-bottom:10px;font-size:13px}.lp-chat-h b{font-weight:700;letter-spacing:1.5px;text-transform:uppercase;font-size:11px}
.lp-chat-l{max-height:240px;overflow:auto;display:flex;flex-direction:column;gap:10px}
.lp-msg{position:relative;padding-right:30px;line-height:1.4;font-size:14.5px;max-width:88%}
.lp-msg-n{display:block;font-size:11.5px;font-weight:700;color:var(--c);filter:brightness(1.3) saturate(.9);margin-bottom:1px}
body.lp-body[data-lpt="giorno"] .lp-msg-n{filter:brightness(.8)}
.lp-msg.mio{align-self:flex-end;text-align:right;padding:0}
.lp-msg.muto{color:var(--lp-mu);font-style:italic}
.lp-seg{position:absolute;right:0;top:0;background:none;border:none;color:var(--lp-mu);cursor:pointer;width:28px;height:28px;opacity:.55;display:flex;align-items:center;justify-content:center}
.lp-seg .lp-i{width:14px;height:14px}
.lp-chat-f{display:flex;gap:8px;margin-top:12px}.lp-chat-f .inp{flex:1;margin:0}.lp-chat-f .lp-btn{width:52px;margin:0;min-height:50px;padding:0;flex:none}
.lp-diario{list-style:none;margin:0 0 0 4px;padding:0 0 0 16px;border-left:1px solid var(--lp-ln);max-height:420px;overflow:auto}
.lp-diario-c{font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:var(--lp-mu);margin:16px 0 4px}
.lp-diario-c:first-child{margin-top:0}
.lp-ev{position:relative;padding:5px 0;line-height:1.45;font-size:14px}
.lp-ev::before{content:'';position:absolute;left:-20.5px;top:12px;width:8px;height:8px;border-radius:50%;background:var(--lp-mu);box-shadow:0 0 0 3px var(--lp-bg)}
.lp-ev-alba::before{background:#e8a868}.lp-ev-voto::before,.lp-ev-caccia::before{background:var(--lp-ko)}.lp-ev-amore::before{background:#d9849a}.lp-ev-fine::before,.lp-ev-sindaco::before{background:#cfae5f}.lp-ev-notte::before{background:#5d6b8f}
.lp-cond-b{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.lp-cond-b button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border-radius:12px;border:1px solid var(--lp-ln);background:transparent;color:var(--lp-tx);font:inherit;font-weight:600;cursor:pointer}
.lp-avviso{border:1px solid var(--lp-ac);border-radius:var(--lp-r);padding:14px 16px;margin-bottom:14px}
.lp-avviso-l{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}.lp-avviso-l span{display:inline-flex;align-items:center;gap:6px}
.lp-avviso button{border:1px solid var(--lp-ac);background:transparent;color:var(--lp-ac);border-radius:8px;font:inherit;font-weight:600;padding:4px 10px;min-height:32px;cursor:pointer}
.lp-tv-msg{text-align:center;font-family:var(--lp-serif);font-style:italic;font-size:25px;margin:0 0 18px}
.lp-tv .lp-h{font-size:48px}
.lp-cartabtn{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:50;width:62px;padding:0;border:none;background:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;color:var(--lp-tx)}
.lp-cartabtn svg{width:44px;height:57px;border-radius:5px;box-shadow:0 8px 22px rgba(0,0,0,.45);transform:rotate(6deg);transition:transform .2s}
.lp-cartabtn:hover svg{transform:rotate(0) translateY(-3px)}
.lp-cartabtn span{font-size:10.5px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;background:var(--lp-bg);padding:1px 6px;border-radius:6px}
.lp-ruolo{text-align:center;padding:6px 0 10px}
.lp-carta{width:200px;max-width:62vw;margin:6px auto 12px;padding:0;border:none;background:none;display:block;color:inherit}
.lp-carta .lp-carta-arte{border-radius:10px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.4)}
.lp-carta .lp-svg,.lp-carta .lp-img{display:block;width:100%;height:auto}
.lp-carta figcaption{text-align:center;font-family:var(--lp-serif);font-weight:600;font-size:28px;margin-top:14px;line-height:1.1}
.lp-carta.coperta{cursor:pointer}
.lp-carta.coperta .lp-carta-arte{transition:transform .25s}
.lp-carta.coperta:hover .lp-carta-arte{transform:translateY(-4px)}
.lp-entra .lp-carta.coperta .lp-carta-arte{animation:lpCala .8s cubic-bezier(.2,.7,.2,1) both}@keyframes lpCala{from{opacity:0;transform:translateY(-14px) rotate(-3deg)}to{opacity:1;transform:none}}
.lp-carta.mini{width:100%;max-width:100px;margin:0 auto}.lp-carta.mini figcaption{font-size:15px;margin-top:6px}.lp-carta.mini .lp-carta-arte{border-radius:6px;box-shadow:0 6px 16px rgba(0,0,0,.3)}
.lp-carta-grande>.lp-carta .lp-carta-arte{animation:lpGira .7s cubic-bezier(.2,.7,.2,1) both}@keyframes lpGira{from{transform:perspective(600px) rotateY(80deg);opacity:.2}to{transform:none;opacity:1}}
.lp-dl{margin:16px 0 0}.lp-dl dt{font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:var(--lp-mu);margin-top:16px}
.lp-dl dd{margin:4px 0 0;line-height:1.5}.lp-dl ul,.lp-gal-d ul,.lp-regole ol{margin:4px 0;padding-left:18px}.lp-dl li,.lp-regole li{margin:3px 0}
.lp-nota{padding:8px 12px;border-left:2px solid var(--lp-ac);background:var(--lp-sf);margin:6px 0;border-radius:0 8px 8px 0}
.lp-nota-lupo{border-color:var(--lp-ko)}.lp-nota-ok{border-color:var(--lp-ok)}.lp-nota-amore{border-color:#d9849a}
#lpOverlay{position:relative;z-index:1000;color:var(--lp-tx);font-size:15px}
.lp-ov{position:fixed;inset:0;background:rgba(5,7,12,.62);display:flex;align-items:flex-end;justify-content:center;animation:lpFade .2s ease;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.lp-ov-c{align-items:center;padding:20px}
@keyframes lpFade{from{opacity:0}}
.lp-sheet{position:relative;width:100%;max-width:560px;max-height:90vh;overflow:auto;background:var(--lp-bg);color:var(--lp-tx);border:1px solid var(--lp-ln);border-bottom:none;border-radius:22px 22px 0 0;padding:28px 20px calc(24px + env(safe-area-inset-bottom,0px));animation:lpSu .3s cubic-bezier(.2,.7,.2,1)}
@keyframes lpSu{from{transform:translateY(40px);opacity:.4}}
.lp-sheet-x{position:absolute;top:6px;left:50%;transform:translateX(-50%);width:80px;height:24px;background:none;border:none;cursor:pointer}
.lp-sheet-x span{display:block;width:40px;height:4px;border-radius:2px;background:var(--lp-ln);margin:0 auto}
.lp-sheet-t{font-family:var(--lp-serif);font-weight:600;font-size:31px;margin:4px 0 12px;text-align:center;line-height:1.1}
.lp-dialog{width:100%;max-width:380px;background:var(--lp-bg);color:var(--lp-tx);border:1px solid var(--lp-ln);border-radius:20px;padding:24px 18px 18px;animation:lpIn .2s ease}
.lp-conf-t{font-family:var(--lp-serif);font-size:24px;line-height:1.3;text-align:center;margin:4px 0 6px}
.lp-conf-b{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lp-regole h4{font-family:var(--lp-serif);font-size:22px;font-weight:600;margin:20px 0 2px}
.lp-tab{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0}
.lp-tab th{font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:var(--lp-mu);font-weight:700;text-align:left;padding:6px 4px;border-bottom:1px solid var(--lp-ln)}
.lp-tab td{padding:8px 4px;border-bottom:1px solid var(--lp-ln)}
.lp-tab tr.mio td{color:var(--lp-ac);font-weight:600}
.lp-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:18px 12px;margin-top:14px}
.lp-gal-it summary{list-style:none;cursor:pointer}.lp-gal-it summary::-webkit-details-marker{display:none}
.lp-gal-it[open]{grid-column:1/-1;display:grid;grid-template-columns:100px 1fr;gap:16px;align-items:start;padding:14px;border:1px solid var(--lp-ln);border-radius:14px}
.lp-gal-d{font-size:14px;line-height:1.45}
.lp-stat{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--lp-ln);border-left:1px solid var(--lp-ln);margin:6px 0 14px}
.lp-stat div{padding:14px 6px;text-align:center;border-right:1px solid var(--lp-ln);border-bottom:1px solid var(--lp-ln)}
.lp-stat b{display:block;font-family:var(--lp-serif);font-size:32px;font-weight:600;line-height:1}.lp-stat small{font-size:11px;color:var(--lp-mu)}
.lp-premi{display:flex;flex-wrap:wrap;gap:8px}.lp-premi span{border:1px solid var(--lp-ln);border-radius:999px;padding:5px 12px;font-size:13px}
.lp-riga{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--lp-ln);font-size:14px}
.lp-esito-dot{font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--lp-mu);min-width:44px}.lp-esito-dot.si{color:var(--lp-ok)}
.lp-check{display:flex;gap:10px;align-items:center;margin-top:16px}
.lp-check input{width:22px;height:22px;accent-color:var(--lp-ac)}
.lp-scheda{text-align:center}
.lp-elim{text-align:center}.lp-elim-scena{margin:-28px -20px 0;height:150px;overflow:hidden;filter:grayscale(.7);-webkit-mask-image:linear-gradient(180deg,#000 45%,transparent);mask-image:linear-gradient(180deg,#000 45%,transparent)}
.lp-elim-scena svg{width:100%;height:100%}
.lp-elim-t{font-family:var(--lp-serif);font-size:33px;font-weight:600;line-height:1.08;margin:0 0 10px}
.lp-fine .lp-scena{margin-top:-6px}
.lp-vinc{text-align:center;margin:-48px 0 22px;position:relative;z-index:1}
.lp-vinc-t{font-family:var(--lp-serif);font-weight:600;font-size:40px;line-height:1.05;margin:8px 0 10px}
.lp-entra .lp-vinc-t{animation:lpIn 1s ease both}
.lp-vinc-io{font-family:var(--lp-serif);font-style:italic;font-size:22px;color:var(--lp-mu);margin:0 0 16px}.lp-vinc-io.si{color:var(--lp-ac)}
.lp-vinc-l{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 16px}.lp-vinc-l span{display:flex;align-items:center;font-weight:600}
.lp-btns{display:grid;grid-template-columns:1fr 1fr;gap:0 8px;margin-bottom:26px}.lp-btns .lp-btn:first-child{grid-column:1/-1}
.lp-sez{border-top:1px solid var(--lp-ln);padding-top:2px;margin-bottom:20px}
.lp-premio{display:flex;gap:12px;padding:8px 0}.lp-premio-i{color:var(--lp-ac);font-size:18px;line-height:1.2}.lp-premio small{display:block;color:var(--lp-mu)}
.lp-ruoli-fine{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:18px 10px}
.lp-ruoli-fine>div{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px;font-weight:600;text-align:center}
.lp-ruoli-fine>div.morto .lp-carta-arte{filter:grayscale(.85) brightness(.7)}
.lp-ruoli-fine>div.vince .lp-carta-arte{box-shadow:0 0 0 1.5px var(--lp-ac),0 8px 22px rgba(0,0,0,.4)}
.lp-inl{width:14px;height:14px;vertical-align:-2px;color:var(--lp-ac)}
`;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

// Le tendine (Durata delle fasi, Accessibilità, Chi ha votato chi…) restano aperte anche quando la
// schermata si ridisegna con l'aggiornamento periodico: si ricorda quali sono aperte, per titolo.
(function () {
    const aperte = new Set();
    let ripristino = false;
    const chiave = d => { const s = d.querySelector(':scope > summary'); return s ? s.textContent.trim().slice(0, 80) : ''; };
    document.addEventListener('toggle', e => {
        const d = e.target;
        if (ripristino || !(d instanceof HTMLDetailsElement) || !d.closest('.xtheme, #lpOverlay, #xSolo')) return;
        const k = chiave(d); if (!k) return;
        if (d.open) aperte.add(k); else aperte.delete(k);
    }, true);
    new MutationObserver(() => {
        if (!aperte.size) return;
        ripristino = true;
        document.querySelectorAll('.xtheme details:not([open]), #lpOverlay details:not([open]), #xSolo details:not([open])').forEach(d => { if (aperte.has(chiave(d))) d.open = true; });
        setTimeout(() => { ripristino = false; }, 0);
    }).observe(document.body, { childList: true, subtree: true });
})();
