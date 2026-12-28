// ── Menu: pranzi e cene composti dalle ricette (commensali, intolleranze, portate, spesa, stampa) ──
(function () {
const css = `
.rm-seg{display:flex;gap:4px;background:var(--grey-light);border-radius:14px;padding:4px;margin-bottom:10px}
.rm-seg button{flex:1;padding:9px;border:none;border-radius:11px;background:none;font-family:inherit;font-size:13px;font-weight:900;color:#888;cursor:pointer;letter-spacing:.04em;text-transform:uppercase}
.rm-seg button.on{background:var(--white);color:var(--accent);box-shadow:0 1px 4px rgba(0,0,0,.08)}
.rm-i{width:18px;height:18px;flex-shrink:0;vertical-align:-4px}
body.rm-modo .search-bar,body.rm-modo #chipsRow,body.rm-modo #recipeGrid{display:none}
#rmLista{display:none;padding:14px 16px 100px}
body.rm-modo #rmLista{display:block}
.rm-card{background:var(--white);border-radius:20px;padding:14px 16px;margin-bottom:12px;box-shadow:0 2px 10px rgba(0,0,0,.07);cursor:pointer;border-left:5px solid var(--accent)}
.rm-card-t{font-size:16px;font-weight:900;margin-bottom:4px}
.rm-card-m{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.rm-card-m span{font-size:11px;font-weight:800;color:#777;background:var(--grey-light);padding:3px 8px;border-radius:8px}
.rm-card-m span.warn{background:#fff3e0;color:#c25e00}
.rm-card-p{font-size:12.5px;color:#666;font-weight:600;line-height:1.5}
.rm-vuoto{text-align:center;padding:40px 20px;color:#aaa;font-weight:700;font-size:15px;line-height:1.5}
.rm-nuovo{width:100%;padding:15px;border-radius:18px;border:2.5px dashed var(--accent);background:var(--accent-bg);color:var(--accent);font-weight:900;font-size:15px;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:14px}
#rmEd{display:none;position:fixed;inset:0;z-index:290;background:var(--bg);flex-direction:column}
#rmEd.open{display:flex}
.rm-head{display:flex;align-items:center;gap:10px;padding:12px 16px;padding-top:max(12px,env(safe-area-inset-top,12px));background:var(--white);border-bottom:2px solid var(--grey-light)}
.rm-head .header-title{font-size:17px}
.rm-hbtn{height:40px;padding:0 12px;border-radius:12px;border:2.5px solid var(--grey);background:var(--white);font-family:inherit;font-weight:900;font-size:13px;cursor:pointer;display:flex;align-items:center;gap:6px;color:#444}
.rm-hbtn.pri{background:var(--accent);border-color:var(--accent);color:#fff}
.rm-body{flex:1;overflow-y:auto;padding:14px 16px 120px;max-width:820px;width:100%;margin:0 auto}
.rm-sez{background:var(--white);border-radius:18px;padding:0 16px 14px;margin-bottom:14px;box-shadow:0 1px 6px rgba(0,0,0,.05);border-left:4px solid var(--c,var(--accent))}
.rm-sez-t{display:flex;align-items:center;gap:8px;margin:0 -16px 12px;padding:10px 16px;border-radius:0 16px 0 0;background:var(--cb,#fff5f0);font-size:12.5px;font-weight:900;text-transform:uppercase;letter-spacing:.06em;color:#222}
.rm-sez-t .rm-i{width:26px;height:26px;padding:5px;border-radius:8px;background:var(--c,var(--accent));color:#fff;box-sizing:border-box}
.rm-sez-t small{margin-left:auto;text-transform:none;letter-spacing:0;font-size:12px;color:#888;font-weight:800}
.rm-chips{display:flex;gap:6px;flex-wrap:wrap}
.rm-chip{padding:6px 11px;border-radius:16px;border:2px solid var(--grey);background:var(--white);font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;color:#666}
.rm-chip.on{border-color:var(--accent);background:var(--accent-bg);color:var(--accent)}
.rm-step{display:inline-flex;align-items:center;gap:12px;background:var(--grey-light);border-radius:14px;padding:6px 10px}
.rm-step button{width:34px;height:34px;border-radius:10px;border:none;background:var(--white);color:var(--accent);font-size:20px;font-weight:900;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.1)}
.rm-step b{font-size:20px;min-width:30px;text-align:center}
.rm-osp{border:2px solid var(--grey-light);border-radius:14px;padding:10px;margin-bottom:8px}
.rm-osp-r{display:flex;gap:8px;align-items:center;margin-bottom:6px}
.rm-esig{width:100%;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;border:none;background:var(--grey-light);font-family:inherit;font-size:12.5px;font-weight:700;color:#999;cursor:pointer;text-align:left}
.rm-esig span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rm-esig em{font-style:normal;font-weight:900;color:#3384d4;flex-shrink:0}
.rm-esig.ha{background:#eef5fd;color:#2b5d92}
.rm-esig.open{border-radius:10px 10px 0 0}
.rm-esig-p{background:#f7f9fc;border-radius:0 0 10px 10px;padding:10px 12px}
.rm-cb{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:4px 12px}
.rm-cb label{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#444;padding:5px 0;cursor:pointer}
.rm-cb input{width:18px;height:18px;accent-color:#3384d4;flex-shrink:0}
.rm-osp-r .form-input{padding:10px 12px}
.rm-x{width:34px;height:34px;border-radius:50%;border:none;background:#fff0f0;color:#ff3b30;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center}
.rm-add{width:100%;padding:11px;border-radius:12px;border:2px dashed var(--grey);background:none;font-family:inherit;font-weight:800;font-size:13px;color:#888;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
.rm-add:hover{border-color:var(--accent);color:var(--accent)}
.rm-avv{background:#fff8ec;border:1.5px solid #ffd9a8;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;color:#8a4b00;line-height:1.6;margin-top:10px}
.rm-port{border:2px solid var(--grey-light);border-radius:16px;margin-bottom:10px;overflow:hidden}
.rm-port-h{display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--grey-light)}
.rm-port-h input{flex:1;border:none;background:none;font-family:inherit;font-size:13px;font-weight:900;text-transform:uppercase;letter-spacing:.06em;outline:none;color:#222;min-width:0}
.rm-mini{width:30px;height:30px;border-radius:9px;border:none;background:var(--white);cursor:pointer;color:#777;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.rm-piatto{display:flex;align-items:center;gap:10px;padding:10px 12px;border-top:1px solid var(--grey-light)}
.rm-piatto img,.rm-ph{width:44px;height:44px;border-radius:10px;object-fit:cover;flex-shrink:0;background:#fff1e8;display:flex;align-items:center;justify-content:center;color:var(--accent)}
.rm-piatto-t{flex:1;min-width:0;font-size:14px;font-weight:800}
.rm-piatto-t small{display:block;font-size:11.5px;color:#999;font-weight:700;margin-top:2px}
.rm-piatto-t .rm-w{color:#c25e00}
.rm-link{cursor:pointer;text-decoration:underline;text-decoration-color:#ddd;text-underline-offset:3px}
.rm-port .rm-add{border:none;border-top:1px dashed var(--grey);border-radius:0;padding:10px}
.rm-ing{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--grey-light);font-size:13.5px;font-weight:700}
.rm-ing span:last-child{color:var(--accent);font-weight:900;white-space:nowrap}
.rm-big{width:100%;padding:14px;border-radius:16px;border:none;background:#3384d4;color:#fff;font-weight:900;font-size:15px;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px}
.rm-del{width:100%;padding:13px;border-radius:16px;border:none;background:#fff0f0;color:#ff3b30;font-weight:800;font-size:14px;font-family:inherit;cursor:pointer;margin-top:4px}
.rm-pick{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--grey-light);cursor:pointer}
.rm-pick:hover{background:#fffaf7}
.rm-pick-t{flex:1;font-size:14px;font-weight:800}
.rm-pick-t small{display:block;font-size:11.5px;color:#999;font-weight:700}
.rm-pick-h{font-size:11px;font-weight:900;color:var(--accent);text-transform:uppercase;letter-spacing:.08em;margin:14px 0 4px}
@media (min-width:900px){.rm-grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}.rm-grid2>.rm-sez{margin-bottom:0}}
#rmStampa{display:none}
@media print{
  body>*:not(#rmStampa){display:none!important}
  #rmStampa{display:block!important;font-family:Georgia,'Times New Roman',serif;color:#222;text-align:center;padding:30px 40px}
  #rmStampa h1{font-size:34px;font-weight:400;letter-spacing:.06em;margin:0 0 6px}
  #rmStampa .d{font-size:14px;color:#777;font-style:italic;margin-bottom:26px}
  #rmStampa .orn{color:#b8925a;font-size:18px;letter-spacing:.6em;margin:18px 0}
  #rmStampa h2{font-size:13px;letter-spacing:.35em;text-transform:uppercase;color:#b8925a;font-weight:400;margin:22px 0 8px}
  #rmStampa p{font-size:18px;margin:4px 0}
  #rmStampa .nota{font-size:12px;color:#888;font-style:italic;margin-top:30px}
}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

const IC = {
  menu: '<path d="M4 3v8a3 3 0 0 0 3 3v7M7 3v6M10 3v8a3 3 0 0 1-3 3"/><path d="M17 21V3c-2 1-3 4-3 8h3"/>',
  info: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  ospiti: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 6 4.8"/>',
  portate: '<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.5"/><path d="M3 3v4M21 3v4"/>',
  spesa: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8a2 2 0 0 0 2-1.6L21 7H6"/>',
  note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  stampa: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  piu: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  su: '<path d="m18 15-6-6-6 6"/>',
  giu: '<path d="m6 9 6 6 6-6"/>',
  avviso: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  piatto: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>',
  matita: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'
};
const I = n => `<svg class="rm-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

// ── Intolleranze e diete: parole che le fanno scattare negli ingredienti ──
const CARNE = ['manzo', 'vitell', 'maiale', 'pollo', 'tacchino', 'agnell', 'caprett', 'conigli', 'salsicc', 'prosciutt', 'pancett', 'guancial', 'speck', 'salame', 'bresaola', 'mortadella', 'carne', 'ragù', 'ragu', 'brodo di carne', 'wurstel', 'würstel', 'cotechino', 'zampone', 'lardo', 'anatra', 'cappone', 'faraona', 'cinghial', 'bistecc', 'filetto di', 'macinat', 'polpett', 'arrosto', 'cotolett', 'scaloppin', 'hamburger', 'gelatina animale', 'strutto'];
const PESCE = ['pesce', 'tonno', 'salmon', 'acciug', 'alici', 'merluzz', 'baccal', 'stoccafiss', 'branzin', 'orata', 'spigola', 'pesce spada', 'sgombr', 'sardin', 'sarde', 'trota', 'rombo', 'colatura', 'bottarga'];
const MARE = ['gamber', 'scamp', 'aragost', 'astice', 'granch', 'vongol', 'cozz', 'calamar', 'seppi', 'totan', 'polpo', 'polpi', 'ostric', 'capesant', 'mazzancoll', 'canocch', 'frutti di mare'];
const LATTE = ['latte', 'burro', 'panna', 'formagg', 'parmigian', 'grana', 'pecorin', 'mozzarell', 'ricotta', 'mascarpone', 'stracchino', 'gorgonzola', 'fontina', 'scamorza', 'yogurt', 'besciamella', 'provola', 'burrata', 'stracciatella', 'caciocavallo', 'emmental', 'asiago', 'taleggio', 'crescenza', 'robiola', 'philadelphia', 'feta', 'brie', 'caprino', 'groviera', 'cheddar', 'montasio', 'provolone'];
const LATTE_NO = ['latte di cocco', 'latte di mandorl', 'latte di soia', 'latte di riso', "latte d'avena", 'latte di avena', 'latte vegetale', 'burro di arachid', 'burro di cacao', 'burro di cocco', 'panna vegetale', 'panna di soia'];
const GLUTINE = ['farina', 'pasta', 'spaghett', 'pane', 'pangrattat', 'grano', 'orzo', 'farro', 'segale', 'couscous', 'cous cous', 'semola', 'biscott', 'sfoglia', 'pan di spagna', 'savoiard', 'lasagn', 'tagliatell', 'gnocchi', 'birra', 'cracker', 'fette biscottate', 'piadin', 'brioche', 'pandoro', 'panettone', 'crostin', 'tortellin', 'ravioli', 'fettuccin', 'penne', 'rigatoni', 'fusilli', 'bucatini', 'pappardell', 'orecchiett', 'maccheron', 'trofie', 'linguine', 'tonnarell', 'focaccia', 'pizza', 'bulgur', 'seitan', 'malto'];
const GLUTINE_NO = ['farina di riso', 'farina di mais', 'farina di mandorl', 'farina di ceci', 'farina di cocco', 'farina di castagn', 'farina di grano saraceno', 'senza glutine', 'gluten free', 'pasta di riso', 'pasta di mais', 'pasta di legumi', 'pane senza', 'pangrattato senza', 'pasta frolla senza', 'pasta di mandorl', 'pasta di pistacch', 'pasta di nocciol', 'pasta di zucchero'];
const UOVA = ['uovo', 'uova', 'tuorl', 'albume', 'albumi', 'maionese', 'frittata'];
const GUSCIO = ['noci', 'noce ', 'nocciol', 'mandorl', 'pistacch', 'pinoli', 'anacard', 'arachid', 'noce pecan', 'noci pecan', 'macadamia', 'pesto', 'gianduia', 'nutella', 'marzapane', 'amaretti', 'torrone', 'croccante'];
const ALCOL = ['vino', 'birra', 'rum', 'brandy', 'cognac', 'grappa', 'liquore', 'marsala', 'limoncello', 'whisky', 'vodka', 'amaretto', 'porto', 'sherry', 'prosecco', 'spumante', 'champagne', 'maraschino', 'alchermes', 'gin '];
const ALCOL_NO = ['aceto di vino', 'aceto balsamico', 'aceto di mele', 'vino analcolico', 'birra analcolica'];
const MIELE = ['miele', 'gelatina', 'colla di pesce'];
const INTOL = [
    { k: 'glutine', n: 'Senza glutine', parole: GLUTINE, no: GLUTINE_NO, cosa: 'glutine' },
    { k: 'lattosio', n: 'Senza lattosio', parole: LATTE, no: LATTE_NO, cosa: 'latticini' },
    { k: 'uova', n: 'Senza uova', parole: UOVA, cosa: 'uova' },
    { k: 'guscio', n: 'Frutta a guscio', parole: GUSCIO, cosa: 'frutta a guscio' },
    { k: 'pesce', n: 'Senza pesce', parole: PESCE, cosa: 'pesce' },
    { k: 'mare', n: 'Crostacei e molluschi', parole: MARE, cosa: 'crostacei o molluschi' },
    { k: 'vegetariano', n: 'Vegetariano', parole: [...CARNE, ...PESCE, ...MARE], cosa: 'carne o pesce' },
    { k: 'vegano', n: 'Vegano', parole: [...CARNE, ...PESCE, ...MARE, ...LATTE, ...UOVA, ...MIELE], no: LATTE_NO, cosa: 'ingredienti animali' },
    { k: 'alcol', n: 'Senza alcol', parole: ALCOL, no: ALCOL_NO, cosa: 'alcol' },
];
const PORTATE_BASE = ['Antipasto', 'Primo', 'Secondo', 'Contorno', 'Dolce'];
const PORTATE_EXTRA = ['Aperitivo', 'Antipasto', 'Primo', 'Secondo', 'Contorno', 'Formaggi', 'Frutta', 'Dolce', 'Vini e bevande', 'Caffè e digestivi'];
const PORT_CAT = { aperitivo: ['Antipasti', 'Bevande'], antipast: ['Antipasti'], primo: ['Primi'], primi: ['Primi'], secondo: ['Secondi'], secondi: ['Secondi'], contorn: ['Contorni'], dolc: ['Dolci'], dessert: ['Dolci'], frutta: ['Dolci'], vin: ['Bevande'], bevand: ['Bevande'], caff: ['Bevande', 'Dolci'], digestiv: ['Bevande'] };

let menu = [], M = null, dirty = false, caricato = false;

// testo in minuscolo con solo lettere e spazi: le parole si cercano sempre a inizio parola
const norm = s => ' ' + String(s || '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-zàáèéìíòóùúüç\s]/g, ' ').replace(/\s+/g, ' ') + ' ';
function contiene(testo, regola) {
    let t = norm(testo);
    (regola.no || []).forEach(n => { t = t.split(norm(n).trimEnd()).join(' '); });
    return regola.parole.some(p => t.includes(' ' + p));
}
// si controllano gli ingredienti; il nome del piatto solo se non ci sono ingredienti (piatto scritto a mano)
function testoPiatto(p) {
    const r = p.ricetta_id ? ricette.find(x => x.id === p.ricetta_id) : null;
    const ings = r && Array.isArray(r.ingredienti) ? r.ingredienti.map(i => i.nome).filter(Boolean) : [];
    return ings.length ? ings.join(' , ') : (r ? r.titolo : p.titolo) || '';
}
// per ogni piatto: quali ospiti non possono mangiarlo e perché
function conflitti(p) {
    const out = [];
    const t = testoPiatto(p);
    const nome = norm(nomePiatto(p));
    INTOL.forEach(reg => {
        if (nome.includes(' senza ' + reg.cosa.split(' ')[0]) || nome.includes(' senza ' + reg.k) || (reg.k === 'vegano' && nome.includes(' vegan')) || (reg.k === 'vegetariano' && / vegan| vegetarian/.test(nome))) return;
        const chi = M.ospiti.filter(o => (o.intol || []).includes(reg.k));
        if (chi.length && contiene(t, reg)) out.push({ reg, chi });
    });
    return out;
}

async function carica() {
    const { data, error } = await sb.from('ricette_menu').select('*').eq('email_utente', userEmail).order('data', { ascending: false, nullsFirst: false });
    if (error) { console.warn('menu:', error.message); menu = []; }
    else menu = data || [];
    caricato = true;
    renderLista();
}

// ── Commutatore Ricette / Menu ──
function montaUi() {
    const hdr = document.querySelector('.page-header .header-row');
    const seg = document.createElement('div');
    seg.className = 'rm-seg'; seg.id = 'rmSeg';
    seg.innerHTML = `<button class="on" onclick="rmModo(false)">Ricette</button><button onclick="rmModo(true)">Menu</button>`;
    hdr.insertAdjacentElement('afterend', seg);
    const lista = document.createElement('div'); lista.id = 'rmLista';
    document.getElementById('recipeGrid').insertAdjacentElement('afterend', lista);
    const ed = document.createElement('div'); ed.id = 'rmEd';
    document.body.appendChild(ed);
    const pr = document.createElement('div'); pr.id = 'rmStampa';
    document.body.appendChild(pr);
    const pk = document.createElement('div'); pk.className = 'modal-overlay'; pk.id = 'rmPicker';
    pk.innerHTML = `<div class="modal-box"><div class="modal-handle"></div><div class="modal-title" id="rmPickT">Scegli un piatto</div>
        <input class="form-input" id="rmPickQ" type="search" placeholder="Cerca tra le tue ricette o scrivi un piatto…" oninput="rmPickRender()">
        <div id="rmPickL"></div>
        <button class="btn-save-modal" style="background:var(--white);color:#aaa;border:2px solid var(--grey)" onclick="rmPickChiudi()">Annulla</button></div>`;
    pk.addEventListener('click', e => { if (e.target === pk) rmPickChiudi(); });
    document.body.appendChild(pk);
    // il "+" in alto crea un menu quando si è nella vista Menu
    const piu = [...hdr.querySelectorAll('.btn-add-hdr')].pop();
    if (piu) { const o = piu.getAttribute('onclick'); piu.setAttribute('onclick', `document.body.classList.contains('rm-modo') ? rmNuovo() : (${o})`); }
    if (sessionStorage.getItem('rm_modo') === '1') rmModo(true);
}
window.rmModo = function (on) {
    document.body.classList.toggle('rm-modo', on);
    document.querySelectorAll('#rmSeg button').forEach((b, i) => b.classList.toggle('on', i === (on ? 1 : 0)));
    sessionStorage.setItem('rm_modo', on ? '1' : '0');
    if (on && !caricato) carica();
};

function fmtData(d) {
    if (!d) return '';
    try { return new Date(d + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d; }
}
function renderLista() {
    const el = document.getElementById('rmLista'); if (!el) return;
    const nuovo = `<button class="rm-nuovo" onclick="rmNuovo()">${I('piu')} Nuovo menu</button>`;
    if (!menu.length) { el.innerHTML = nuovo + `<div class="rm-vuoto">Nessun menu ancora.<br>Crea il menu di un pranzo o di una cena: commensali, intolleranze e portate prese dalle tue ricette.</div>`; return; }
    el.innerHTML = nuovo + menu.map(m => {
        const port = (m.portate || []).filter(p => (p.piatti || []).length);
        const nP = port.reduce((a, p) => a + p.piatti.length, 0);
        const prev = M; M = m; const nW = (m.portate || []).reduce((a, p) => a + (p.piatti || []).filter(x => conflitti(x).length).length, 0); M = prev;
        return `<div class="rm-card" onclick="rmApri(${m.id})">
            <div class="rm-card-t">${esc(m.nome || 'Menu')}</div>
            ${m.data ? `<div class="rm-card-p" style="text-transform:capitalize">${esc(fmtData(m.data))}</div>` : ''}
            ${port.length ? `<div class="rm-card-p">${port.map(p => `<b>${esc(p.nome)}</b>: ${p.piatti.map(x => esc(nomePiatto(x))).join(', ')}`).join(' · ')}</div>` : ''}
            <div class="rm-card-m"><span>${m.persone || 0} persone</span>${(m.ospiti || []).length ? `<span>${m.ospiti.length} commensal${m.ospiti.length === 1 ? 'e' : 'i'}</span>` : ''}<span>${nP} piatti</span>${nW ? `<span class="warn">${nW} da controllare</span>` : ''}</div>
        </div>`;
    }).join('');
}
function nomePiatto(p) { const r = p.ricetta_id ? ricette.find(x => x.id === p.ricetta_id) : null; return r ? r.titolo : (p.titolo || ''); }

window.rmNuovo = function () {
    M = { id: null, nome: '', data: '', persone: 4, ospiti: [], portate: PORTATE_BASE.map(n => ({ nome: n, piatti: [] })), note: '' };
    dirty = false; apriEditor();
};
window.rmApri = function (id) {
    const m = menu.find(x => x.id === id); if (!m) return;
    M = JSON.parse(JSON.stringify(m));
    M.ospiti = M.ospiti || []; M.portate = M.portate || []; M.persone = M.persone || 1;
    dirty = false; apriEditor();
};
function apriEditor() {
    espanso = -1;
    const ed = document.getElementById('rmEd');
    ed.innerHTML = `<div class="rm-head">
        <button class="btn-back" onclick="rmChiudi()"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></button>
        <div class="header-title">${M.id ? 'Menu' : 'Nuovo menu'}</div>
        <button class="rm-hbtn" onclick="rmStampa()">${I('stampa')}<span>Stampa</span></button>
        <button class="rm-hbtn pri" id="rmSalvaBtn" onclick="rmSalva()">Salva</button></div>
        <div class="rm-body" id="rmBody"></div>`;
    ed.classList.add('open');
    renderEd();
}
window.rmChiudi = function () {
    if (dirty && !confirm('Uscire senza salvare le modifiche al menu?')) return;
    document.getElementById('rmEd').classList.remove('open'); M = null;
};
const segna = () => { dirty = true; };

function renderEd() {
    const b = document.getElementById('rmBody'); if (!b || !M) return;
    const scroll = b.scrollTop;
    b.innerHTML = `
    <div class="rm-grid2">
    <div class="rm-sez" style="--c:#ff6b35;--cb:#fff3ec">
        <div class="rm-sez-t">${I('info')}Dettagli</div>
        <div class="form-group"><label class="form-label">Nome del menu</label>
            <input class="form-input" value="${esc(M.nome)}" placeholder="Scrivi il nome del menu" oninput="rmSet('nome',this.value)"></div>
        <div class="form-row">
            <div class="form-group"><label class="form-label">Data</label><input class="form-input" type="date" value="${esc(M.data || '')}" onchange="rmSet('data',this.value)"></div>
            <div class="form-group"><label class="form-label">Persone</label>
                <div class="rm-step"><button onclick="rmPersone(-1)">−</button><b id="rmPers">${M.persone}</b><button onclick="rmPersone(1)">+</button></div></div>
        </div>
    </div>
    <div class="rm-sez" style="--c:#3384d4;--cb:#eaf3fc">
        <div class="rm-sez-t">${I('ospiti')}Commensali<small>${M.ospiti.length ? M.ospiti.length + ' su ' + M.persone : 'facoltativo'}</small></div>
        ${M.ospiti.map((o, i) => `<div class="rm-osp">
            <div class="rm-osp-r"><input class="form-input" value="${esc(o.nome)}" placeholder="Nome del commensale" oninput="rmOsp(${i},'nome',this.value)">
            <button class="rm-x" title="Togli" onclick="rmOspDel(${i})">${I('x')}</button></div>
            ${esigenzeHtml(o, i)}
        </div>`).join('')}
        <button class="rm-add" onclick="rmOspAdd()">${I('piu')} Aggiungi commensale</button>
        ${riepilogoIntol()}
    </div>
    </div>
    <div class="rm-sez" style="--c:#0fba8d;--cb:#e7f8f2">
        <div class="rm-sez-t">${I('portate')}Portate</div>
        ${M.portate.map((p, i) => `<div class="rm-port">
            <div class="rm-port-h"><input value="${esc(p.nome)}" oninput="rmPortNome(${i},this.value)" aria-label="Nome portata">
                <button class="rm-mini" title="Su" onclick="rmPortSposta(${i},-1)" ${i ? '' : 'disabled style="opacity:.3"'}>${I('su')}</button>
                <button class="rm-mini" title="Giù" onclick="rmPortSposta(${i},1)" ${i < M.portate.length - 1 ? '' : 'disabled style="opacity:.3"'}>${I('giu')}</button>
                <button class="rm-mini" title="Togli portata" onclick="rmPortDel(${i})">${I('x')}</button></div>
            ${p.piatti.map((x, j) => piattoHtml(x, i, j)).join('')}
            <button class="rm-add" onclick="rmPick(${i})">${I('piu')} Aggiungi piatto</button>
        </div>`).join('')}
        <div class="form-label" style="margin-top:12px">Aggiungi portata</div>
        <div class="rm-chips">${PORTATE_EXTRA.map(n => `<button class="rm-chip" onclick="rmPortAdd('${n}')">+ ${n}</button>`).join('')}</div>
    </div>
    <div class="rm-grid2">
    <div class="rm-sez" style="--c:#8e5cd9;--cb:#f3edfc">
        <div class="rm-sez-t">${I('spesa')}Spesa per ${M.persone} persone</div>
        ${spesaHtml()}
    </div>
    <div class="rm-sez" style="--c:#999;--cb:#f2f2f4">
        <div class="rm-sez-t">${I('note')}Note</div>
        <textarea class="form-textarea" style="min-height:90px" placeholder="Orari, chi porta cosa, mise en place…" oninput="rmSet('note',this.value)">${esc(M.note || '')}</textarea>
    </div>
    </div>
    ${M.id ? `<button class="rm-del" onclick="rmElimina()">Elimina menu</button>` : ''}`;
    b.scrollTop = scroll;
}
function piattoHtml(x, i, j) {
    const r = x.ricetta_id ? ricette.find(z => z.id === x.ricetta_id) : null;
    const img = r && r.media_url && r.media_tipo !== 'video' ? `<img src="${esc(r.media_url)}" loading="lazy" alt="">` : `<div class="rm-ph">${I('piatto')}</div>`;
    const c = conflitti(x);
    const sub = [r ? 'dalle tue ricette' + (r.porzioni ? ' · per ' + r.porzioni : '') : 'piatto scritto a mano'];
    const w = c.map(k => `<span class="rm-w">${I('avviso')} contiene ${k.reg.cosa}: ${k.chi.map(o => esc(o.nome || 'commensale')).join(', ')}</span>`).join('<br>');
    return `<div class="rm-piatto">${img}
        <div class="rm-piatto-t">${r ? `<span class="rm-link" onclick="apriDettaglio(${r.id})">${esc(r.titolo)}</span>` : esc(x.titolo)}
            <small>${sub.join('')}</small>${w ? `<small>${w}</small>` : ''}</div>
        <button class="rm-mini" title="Su" onclick="rmPiattoSposta(${i},${j},-1)" ${j ? '' : 'disabled style="opacity:.3"'}>${I('su')}</button>
        <button class="rm-x" title="Togli" onclick="rmPiattoDel(${i},${j})">${I('x')}</button></div>`;
}
// Esigenze alimentari: una riga riassuntiva; si apre un elenco di caselle solo quando serve
function esigenzeHtml(o, i) {
    const sel = INTOL.filter(r => (o.intol || []).includes(r.k)).map(r => r.n);
    const riass = [...sel, o.note ? esc(o.note) : ''].filter(Boolean).join(' · ');
    const aperto = espanso === i;
    return `<button class="rm-esig${riass ? ' ha' : ''}${aperto ? ' open' : ''}" onclick="rmEsig(${i})">
            <span>${riass ? riass : 'Nessuna esigenza alimentare'}</span><em>${aperto ? 'Chiudi' : riass ? 'Modifica' : 'Aggiungi'}</em></button>
        ${aperto ? `<div class="rm-esig-p">
            <div class="rm-cb">${INTOL.map(r => `<label><input type="checkbox" ${(o.intol || []).includes(r.k) ? 'checked' : ''} onchange="rmIntol(${i},'${r.k}')">${r.n}</label>`).join('')}</div>
            <input class="form-input" style="margin-top:8px;padding:9px 12px;font-size:13px" value="${esc(o.note || '')}" placeholder="Altre allergie o note (es. niente funghi)" oninput="rmOsp(${i},'note',this.value)" onchange="renderEd()">
        </div>` : ''}`;
}
let espanso = -1;
window.rmEsig = i => { espanso = espanso === i ? -1 : i; renderEd(); };
function riepilogoIntol() {
    const righe = INTOL.map(r => ({ r, chi: M.ospiti.filter(o => (o.intol || []).includes(r.k)) })).filter(x => x.chi.length)
        .map(x => `<b>${x.r.n}</b>: ${x.chi.map(o => esc(o.nome || 'commensale')).join(', ')}`);
    const note = M.ospiti.filter(o => o.note).map(o => `<b>${esc(o.nome || 'commensale')}</b>: ${esc(o.note)}`);
    const tutte = [...righe, ...note];
    if (!tutte.length) return '';
    const nW = M.portate.reduce((a, p) => a + p.piatti.filter(x => conflitti(x).length).length, 0);
    return `<div class="rm-avv">${I('avviso')} <b>Da tenere a mente</b><br>${tutte.join('<br>')}${nW ? `<br><b>${nW} piatt${nW === 1 ? 'o' : 'i'} da controllare</b> nelle portate.` : ''}</div>`;
}
// ingredienti di tutte le ricette scelte, riscalati sul numero di persone e sommati
function spesaLista() {
    const tot = new Map();
    M.portate.forEach(p => p.piatti.forEach(x => {
        const r = x.ricetta_id ? ricette.find(z => z.id === x.ricetta_id) : null;
        if (!r || !Array.isArray(r.ingredienti)) return;
        const f = M.persone / (parseFloat(r.porzioni) || M.persone);
        r.ingredienti.forEach(ing => {
            const nome = cap(String(ing.nome || '').trim()); if (!nome) return;
            const u = String(ing.unita || '').trim();
            const k = nome.toLowerCase() + '|' + u.toLowerCase();
            const q = parseFloat(String(ing.quantita ?? '').replace(',', '.'));
            const e = tot.get(k) || { nome, unita: u, q: 0, libero: false, da: new Set() };
            if (isNaN(q)) e.libero = true; else e.q += q * f;
            e.da.add(r.titolo);
            tot.set(k, e);
        });
    }));
    return [...tot.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'it')).map(e => {
        let qs = '';
        if (e.q) { const v = e.q >= 10 ? Math.round(e.q) : Math.round(e.q * 10) / 10; qs = String(v).replace('.', ','); }
        return { nome: e.nome, quantita: qs, unita: e.q ? e.unita : (e.unita || (e.libero ? 'q.b.' : '')), da: [...e.da] };
    });
}
function spesaHtml() {
    const l = spesaLista();
    if (!l.length) return `<div class="tg-hint" style="font-size:13px;color:#999;font-weight:600">Aggiungi piatti dalle tue ricette: qui compaiono gli ingredienti già calcolati per ${M.persone} persone.</div>`;
    return l.map(i => `<div class="rm-ing"><span>${esc(i.nome)}</span><span>${esc([i.quantita, i.unita].filter(Boolean).join(' '))}</span></div>`).join('') +
        `<button class="rm-big" onclick="rmSpesa()">${I('spesa')} Aggiungi alla lista spesa</button>`;
}

window.rmSet = (k, v) => { M[k] = v; segna(); };
window.rmPersone = d => { M.persone = Math.max(1, Math.min(99, M.persone + d)); segna(); renderEd(); };
window.rmOsp = (i, k, v) => { M.ospiti[i][k] = v; segna(); if (k !== 'nome') return; const a = document.querySelector('#rmBody .rm-avv'); if (a) a.outerHTML = riepilogoIntol() || '<span></span>'; };
window.rmOspAdd = () => { espanso = -1; M.ospiti.push({ nome: '', intol: [], note: '' }); if (M.ospiti.length > M.persone) M.persone = M.ospiti.length; segna(); renderEd(); const ins = document.querySelectorAll('#rmBody .rm-osp .rm-osp-r input'); if (ins.length) ins[ins.length - 1].focus(); };
window.rmOspDel = i => { espanso = -1; M.ospiti.splice(i, 1); segna(); renderEd(); };
window.rmIntol = (i, k) => {
    const o = M.ospiti[i]; o.intol = o.intol || [];
    o.intol = o.intol.includes(k) ? o.intol.filter(x => x !== k) : [...o.intol, k];
    segna(); renderEd();
};
window.rmPortNome = (i, v) => { M.portate[i].nome = v; segna(); };
window.rmPortAdd = n => { M.portate.push({ nome: n, piatti: [] }); segna(); renderEd(); };
window.rmPortDel = i => { const p = M.portate[i]; if (p.piatti.length && !confirm(`Togliere la portata "${p.nome}" con i suoi piatti?`)) return; M.portate.splice(i, 1); segna(); renderEd(); };
window.rmPortSposta = (i, d) => { const j = i + d; if (j < 0 || j >= M.portate.length) return; [M.portate[i], M.portate[j]] = [M.portate[j], M.portate[i]]; segna(); renderEd(); };
window.rmPiattoDel = (i, j) => { M.portate[i].piatti.splice(j, 1); segna(); renderEd(); };
window.rmPiattoSposta = (i, j, d) => { const a = M.portate[i].piatti, k = j + d; if (k < 0 || k >= a.length) return; [a[j], a[k]] = [a[k], a[j]]; segna(); renderEd(); };

// ── Scelta del piatto: prima gli spunti della categoria giusta, poi tutte le altre ricette ──
let pickPort = -1;
window.rmPick = function (i) {
    pickPort = i;
    document.getElementById('rmPickT').textContent = 'Aggiungi a ' + (M.portate[i].nome || 'portata');
    document.getElementById('rmPickQ').value = '';
    document.getElementById('rmPicker').classList.add('open');
    rmPickRender();
    setTimeout(() => document.getElementById('rmPickQ').focus(), 50);
};
window.rmPickChiudi = () => document.getElementById('rmPicker').classList.remove('open');
function catPerPortata(nome) {
    const n = String(nome || '').toLowerCase();
    for (const k in PORT_CAT) if (n.includes(k)) return PORT_CAT[k];
    return [];
}
window.rmPickRender = function () {
    const q = document.getElementById('rmPickQ').value.trim().toLowerCase();
    const cats = catPerPortata(M.portate[pickPort]?.nome);
    const gia = new Set(M.portate.flatMap(p => p.piatti.map(x => x.ricetta_id)).filter(Boolean));
    const trova = r => !q || r.titolo.toLowerCase().includes(q) || (Array.isArray(r.ingredienti) && r.ingredienti.some(i => (i.nome || '').toLowerCase().includes(q)));
    const tutte = ricette.filter(trova);
    const spunti = tutte.filter(r => cats.includes(r.categoria));
    const altre = tutte.filter(r => !cats.includes(r.categoria));
    const riga = r => {
        const prova = { ricetta_id: r.id };
        const c = conflitti(prova);
        const img = r.media_url && r.media_tipo !== 'video' ? `<img src="${esc(r.media_url)}" loading="lazy" alt="" style="width:40px;height:40px;border-radius:10px;object-fit:cover">` : `<div class="rm-ph" style="width:40px;height:40px">${I('piatto')}</div>`;
        return `<div class="rm-pick" onclick="rmPickScegli(${r.id})">${img}<div class="rm-pick-t">${esc(r.titolo)}
            <small>${esc(r.categoria || 'Altro')}${r.porzioni ? ' · per ' + r.porzioni : ''}${gia.has(r.id) ? ' · già nel menu' : ''}</small>
            ${c.length ? `<small style="color:#c25e00">${I('avviso')} contiene ${c.map(k => k.reg.cosa).join(', ')} (${[...new Set(c.flatMap(k => k.chi.map(o => o.nome || 'commensale')))].map(esc).join(', ')})</small>` : ''}</div></div>`;
    };
    const libero = q ? `<div class="rm-pick" onclick="rmPickLibero()"><div class="rm-ph" style="width:40px;height:40px">${I('matita')}</div><div class="rm-pick-t">Aggiungi «${esc(document.getElementById('rmPickQ').value.trim())}»<small>piatto scritto a mano, senza ricetta</small></div></div>` : '';
    let h = libero;
    if (spunti.length) h += `<div class="rm-pick-h">Spunti dalle tue ricette · ${cats.join(' e ')}</div>` + spunti.map(riga).join('');
    if (altre.length) h += `<div class="rm-pick-h">${spunti.length ? 'Altre ricette' : 'Le tue ricette'}</div>` + altre.map(riga).join('');
    if (!h) h = `<div class="rm-vuoto" style="padding:24px 10px">Nessuna ricetta. Scrivi il nome del piatto qui sopra per aggiungerlo a mano.</div>`;
    document.getElementById('rmPickL').innerHTML = h;
};
window.rmPickScegli = id => { M.portate[pickPort].piatti.push({ ricetta_id: id }); segna(); rmPickChiudi(); renderEd(); };
window.rmPickLibero = () => { const t = document.getElementById('rmPickQ').value.trim(); if (!t) return; M.portate[pickPort].piatti.push({ titolo: cap(t) }); segna(); rmPickChiudi(); renderEd(); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'rmPickQ') { const first = document.querySelector('#rmPickL .rm-pick'); if (first) first.click(); } });

// ── Salva / elimina ──
window.rmSalva = async function () {
    const btn = document.getElementById('rmSalvaBtn');
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = 'Salvo…';
    const row = {
        email_utente: userEmail, nome: (M.nome || '').trim() || 'Menu', data: M.data || null, persone: M.persone,
        ospiti: M.ospiti.filter(o => (o.nome || '').trim() || (o.intol || []).length || o.note).map(o => ({ nome: (o.nome || '').trim(), intol: o.intol || [], note: o.note || '' })),
        portate: M.portate.map(p => ({ nome: (p.nome || '').trim() || 'Portata', piatti: p.piatti })),
        note: M.note || '', updated_at: new Date().toISOString()
    };
    try {
        const r = M.id ? await sb.from('ricette_menu').update(row).eq('id', M.id).select().single()
                       : await sb.from('ricette_menu').insert(row).select().single();
        if (r.error) throw r.error;
        M = JSON.parse(JSON.stringify(r.data)); M.ospiti = M.ospiti || []; M.portate = M.portate || [];
        const i = menu.findIndex(x => x.id === r.data.id);
        if (i >= 0) menu[i] = r.data; else menu.unshift(r.data);
        dirty = false; renderLista(); renderEd();
        document.querySelector('#rmEd .header-title').textContent = 'Menu';
        toast('✓ Menu salvato');
    } catch (e) { toast('Errore nel salvataggio: ' + (e.message || e)); }
    finally { btn.disabled = false; btn.textContent = 'Salva'; }
};
window.rmElimina = async function () {
    if (!M.id || !confirm('Eliminare questo menu?')) return;
    const { error } = await sb.from('ricette_menu').delete().eq('id', M.id);
    if (error) { toast('Errore: ' + error.message); return; }
    menu = menu.filter(x => x.id !== M.id);
    dirty = false; rmChiudi(); renderLista(); toast('Menu eliminato');
};

// ── Spesa: usa la finestra "Aggiungi alla lista spesa" della pagina ──
window.rmSpesa = function () {
    const l = spesaLista(); if (!l.length) return;
    window._spesaIngsMenu = l.map(i => ({ nome: i.nome, quantita: i.quantita, unita: i.unita }));
    if (typeof apriSpesaConIngredienti === 'function') apriSpesaConIngredienti(window._spesaIngsMenu);
};

// ── Stampa: cartoncino del menu da mettere in tavola ──
window.rmStampa = function () {
    const port = M.portate.filter(p => p.piatti.length);
    if (!port.length) { toast('Aggiungi almeno un piatto'); return; }
    document.getElementById('rmStampa').innerHTML = `<h1>${esc(M.nome || 'Menu')}</h1>
        ${M.data ? `<div class="d" style="text-transform:capitalize">${esc(fmtData(M.data))}</div>` : ''}
        <div class="orn">• • •</div>
        ${port.map(p => `<h2>${esc(p.nome)}</h2>${p.piatti.map(x => `<p>${esc(nomePiatto(x))}</p>`).join('')}`).join('')}
        <div class="orn">• • •</div>`;
    window.print();
};

// ── Dal dettaglio di una ricetta: aggiungila a un menu (esistente o nuovo) ──
const PORT_DA_CAT = { Antipasti: 'Antipasto', Primi: 'Primo', Secondi: 'Secondo', Contorni: 'Contorno', Dolci: 'Dolce', Bevande: 'Vini e bevande' };
let daRic = null;
function sheetDaRic(titolo, corpo) {
    let el = document.getElementById('rmDaRic');
    if (!el) {
        el = document.createElement('div'); el.className = 'modal-overlay'; el.id = 'rmDaRic';
        el.addEventListener('click', e => { if (e.target === el) el.classList.remove('open'); });
        document.body.appendChild(el);
    }
    el.innerHTML = `<div class="modal-box"><div class="modal-handle"></div><div class="modal-title">${titolo}</div>${corpo}
        <button class="btn-save-modal" style="background:var(--white);color:#aaa;border:2px solid var(--grey)" onclick="document.getElementById('rmDaRic').classList.remove('open')">Annulla</button></div>`;
    el.classList.add('open');
}
window.rmDaRicetta = async function (id) {
    const ric = ricette.find(x => x.id === id); if (!ric) return;
    daRic = ric;
    if (!caricato) { sheetDaRic('Aggiungi a un menu', '<div class="rm-vuoto" style="padding:20px">Carico i menu…</div>'); await carica(); }
    const voci = menu.map(m => {
        const c = (M && M.id === m.id) ? M : m;
        const gia = (c.portate || []).some(p => (p.piatti || []).some(x => x.ricetta_id === id));
        return `<div class="rm-pick" onclick="rmDaRicMenu(${m.id})"><div class="rm-ph" style="width:40px;height:40px">${I('menu')}</div>
            <div class="rm-pick-t">${esc(c.nome || 'Menu')}<small>${c.data ? esc(fmtData(c.data)) + ' · ' : ''}${c.persone || 0} persone${gia ? ' · già presente' : ''}</small></div></div>`;
    }).join('');
    sheetDaRic('Aggiungi «' + esc(ric.titolo) + '» a un menu',
        `<div class="rm-pick" onclick="rmDaRicNuovo()"><div class="rm-ph" style="width:40px;height:40px">${I('piu')}</div><div class="rm-pick-t">Nuovo menu<small>crea un menu che parte da questa ricetta</small></div></div>
        ${voci ? `<div class="rm-pick-h">I tuoi menu</div>${voci}` : ''}`);
};
window.rmDaRicMenu = function (mid) {
    const m = (M && M.id === mid) ? M : menu.find(x => x.id === mid); if (!m || !daRic) return;
    const cat = daRic.categoria;
    const port = m.portate || [];
    const giusta = port.findIndex(p => catPerPortata(p.nome).includes(cat));
    const nuova = PORT_DA_CAT[cat] || 'Altro';
    const righe = port.map((p, i) => `<div class="rm-pick" onclick="rmDaRicPort(${mid},${i})"><div class="rm-ph" style="width:40px;height:40px">${I('portate')}</div>
        <div class="rm-pick-t">${esc(p.nome)}${i === giusta ? ' <span style="color:var(--accent);font-size:11px">· consigliata</span>' : ''}<small>${(p.piatti || []).length ? (p.piatti || []).map(x => esc(nomePiatto(x))).join(', ') : 'ancora vuota'}</small></div></div>`);
    if (giusta > 0) righe.unshift(righe.splice(giusta, 1)[0]);
    sheetDaRic('In quale portata?', righe.join('') +
        (giusta < 0 ? `<div class="rm-pick" onclick="rmDaRicPort(${mid},-1,'${nuova}')"><div class="rm-ph" style="width:40px;height:40px">${I('piu')}</div><div class="rm-pick-t">Nuova portata «${nuova}»</div></div>` : ''));
};
window.rmDaRicPort = async function (mid, i, nuova) {
    const aperto = M && M.id === mid;
    const m = aperto ? M : JSON.parse(JSON.stringify(menu.find(x => x.id === mid)));
    m.portate = m.portate || [];
    if (i < 0) { m.portate.push({ nome: nuova, piatti: [] }); i = m.portate.length - 1; }
    const p = m.portate[i]; p.piatti = p.piatti || [];
    if (p.piatti.some(x => x.ricetta_id === daRic.id)) { toast('È già in ' + p.nome); return; }
    p.piatti.push({ ricetta_id: daRic.id });
    document.getElementById('rmDaRic').classList.remove('open');
    if (aperto) { segna(); renderEd(); toast('✓ Aggiunta a ' + p.nome + ': ricordati di salvare il menu'); return; }
    const { data, error } = await sb.from('ricette_menu').update({ portate: m.portate, updated_at: new Date().toISOString() }).eq('id', mid).select().single();
    if (error) { toast('Errore: ' + error.message); return; }
    const k = menu.findIndex(x => x.id === mid); if (k >= 0) menu[k] = data;
    renderLista();
    toast('✓ Aggiunta a ' + (data.nome || 'Menu') + ' · ' + p.nome);
};
window.rmDaRicNuovo = function () {
    document.getElementById('rmDaRic').classList.remove('open');
    if (M && dirty && !confirm('C\'è un menu aperto con modifiche non salvate. Lasciarlo e crearne uno nuovo?')) return;
    rmNuovo();
    const nome = PORT_DA_CAT[daRic.categoria];
    let i = M.portate.findIndex(p => p.nome === nome);
    if (i < 0) { M.portate.push({ nome: nome || 'Altro', piatti: [] }); i = M.portate.length - 1; }
    M.portate[i].piatti.push({ ricetta_id: daRic.id });
    dirty = true;
    if (typeof chiudiDettaglio === 'function') chiudiDettaglio();
    rmModo(true);
    renderEd();
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montaUi); else montaUi();
if (sessionStorage.getItem('rm_modo') === '1') carica();
window.addEventListener('beforeunload', e => { if (dirty && M) { e.preventDefault(); e.returnValue = ''; } });
})();
