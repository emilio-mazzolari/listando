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
body.rm-modo .rm-solo-ric{display:none}
.rm-card{background:var(--white);border:2.5px solid #ff6b35;border-radius:22px;margin-bottom:14px;cursor:pointer;overflow:hidden;display:flex;flex-direction:column;transition:transform .15s,box-shadow .15s}
.rm-card:hover{transform:translateY(-3px);box-shadow:0 8px 20px rgba(0,0,0,.08)}
.rm-card.altrui{border-color:#3384d4}
.rm-card.passato{border-color:#c9cdd2}
.rm-card-top{display:flex;align-items:center;gap:14px;padding:16px 18px 12px}
.rm-cal{flex-shrink:0;width:54px;border-radius:14px;background:#ff6b35;color:#fff;text-align:center;overflow:hidden}
.rm-card.altrui .rm-cal{background:#3384d4}.rm-card.passato .rm-cal{background:#aeaeb2}
.rm-cal small{display:block;font-size:10px;font-weight:900;letter-spacing:.08em;padding:4px 0 0}
.rm-cal small i{font-style:normal}
.rm-cal b{display:block;font-size:23px;font-weight:900;line-height:1;padding:2px 0 7px}
.rm-cal.vuota b{font-size:18px;opacity:.8}
.rm-card-top>div:last-child{min-width:0}
.rm-card-t{font-size:17px;font-weight:900;line-height:1.2;margin:0 0 3px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;color:var(--dark)}
.rm-card-q{font-size:12.5px;font-weight:700;color:#888}
.rm-card-c{padding:4px 18px 4px;flex:1;min-height:0;overflow:hidden;border-top:2px solid var(--grey-light);margin:0 18px;padding-left:0;padding-right:0}
.rm-card-port{display:flex;gap:8px;padding:6px 0;border-bottom:1px solid var(--grey-light);font-size:13px;line-height:1.4}
.rm-card-port:last-child{border-bottom:none}
.rm-card-port b{flex-shrink:0;width:78px;font-size:10.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:#ff6b35;padding-top:2px}
.rm-card-port span{font-weight:700;color:#444;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.rm-card-vuota{font-size:13px;font-weight:700;color:#aaa;padding:8px 0}
.rm-card-m{display:flex;gap:6px;flex-wrap:wrap;padding:10px 18px 16px}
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
.rm-dett{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:10px}
.rm-dett .form-input{min-width:0;padding-left:10px;padding-right:8px}
.rm-step{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--grey-light);border-radius:14px;padding:6px;height:52px;box-sizing:border-box}
.rm-step b{flex:1}
.rm-step button{width:40px;height:40px;border-radius:10px;border:none;background:var(--white);color:var(--accent);font-size:20px;font-weight:900;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.1)}
.rm-step b{font-size:20px;min-width:30px;text-align:center}
.rm-osp{border:2px solid var(--grey-light);border-radius:14px;padding:10px;margin-bottom:8px}
.rm-osp-r{display:flex;gap:8px;align-items:center;margin-bottom:6px}
.rm-esig{width:100%;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;border:none;background:var(--grey-light);font-family:inherit;font-size:12.5px;font-weight:700;color:#999;cursor:pointer;text-align:left}
.rm-esig span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rm-esig em{font-style:normal;font-weight:900;color:#3384d4;flex-shrink:0}
.rm-esig.ha{background:#eef5fd;color:#2b5d92}
.rm-esig.open{border-radius:10px 10px 0 0}
.rm-pl{font-size:11px;font-weight:900;color:#888;text-transform:uppercase;letter-spacing:.06em;margin:12px 0 6px}
.rm-tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#fff;border:2px solid var(--grey);border-radius:12px;padding:6px 8px}
.rm-tags span{display:inline-flex;align-items:center;gap:4px;padding:3px 4px 3px 10px;border-radius:12px;font-size:12.5px;font-weight:800}
.rm-tags.si span{background:#e6f6ed;color:#1a8f4e}.rm-tags.no span{background:#fdeeee;color:#c0392b}
.rm-tags span button{border:none;background:none;color:inherit;font-size:15px;line-height:1;cursor:pointer;padding:0 4px;opacity:.7}
.rm-tags input{flex:1;min-width:120px;border:none;outline:none;font-family:inherit;font-size:13px;padding:4px 2px;background:none}
.rm-hint{font-size:12px;color:#888;font-weight:600;line-height:1.45;margin-top:6px}
.rm-hint .rm-i{width:14px;height:14px;color:#1a8f4e}
.rm-piatto-t .rm-si{color:#1a8f4e}
.rm-card-m span.cond{background:#eaf3fc;color:#2b5d92}
.rm-wa{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;padding:9px 12px;border-radius:12px;border:none;background:#0fba8d;color:#fff;font-family:inherit;font-size:13px;font-weight:900;cursor:pointer;white-space:nowrap}
.rm-esig-p{background:#f7f9fc;border-radius:0 0 10px 10px;padding:10px 12px}
.rm-cb{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:4px 12px}
.rm-cb label{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#444;padding:5px 0;cursor:pointer}
.rm-cb input{width:18px;height:18px;accent-color:#3384d4;flex-shrink:0}
.rm-osp-r .form-input{padding:10px 12px}
.rm-xwa{width:34px;height:34px;border-radius:50%;border:none;background:#e6f9ee;color:#1faa53;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center}
.rm-xwa:hover{background:#0fba8d;color:#fff}
.rm-x{width:34px;height:34px;border-radius:50%;border:none;background:#fff0f0;color:#e8483f;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center}
.rm-add{width:100%;padding:11px;border-radius:12px;border:2px dashed var(--grey);background:none;font-family:inherit;font-weight:800;font-size:13px;color:#888;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
.rm-add:hover{border-color:var(--accent);color:var(--accent)}
.rm-avv{background:#fff8ec;border:1.5px solid #ffd9a8;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;color:#8a4b00;line-height:1.6;margin-top:10px}
.rm-port{border:2px solid var(--grey-light);border-radius:16px;margin-bottom:10px;overflow:hidden}
.rm-port-h{display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--grey-light)}
.rm-port-h input{flex:1;border:none;background:none;font-family:inherit;font-size:13px;font-weight:900;text-transform:uppercase;letter-spacing:.06em;outline:none;color:#222;min-width:0}
.rm-mini{width:30px;height:30px;border-radius:9px;border:none;background:var(--white);cursor:pointer;color:#777;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.rm-piatto{display:flex;align-items:center;gap:10px;padding:10px 12px;border-top:1px solid var(--grey-light)}
.rm-piatto img,.rm-ph{width:44px;height:44px;border-radius:10px;object-fit:cover;flex-shrink:0;background:#fff1e8;display:flex;align-items:center;justify-content:center;color:var(--accent)}
.rm-fatto{width:30px;height:30px;border-radius:50%;border:2.5px solid #cfd4d8;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;color:transparent;padding:0;transition:background .15s,border-color .15s}
.rm-fatto:hover{border-color:#0fba8d;color:#0fba8d}
.rm-fatto .rm-i{width:17px;height:17px;stroke-width:3}
.rm-piatto.fatto{background:#e7f8f2}
.rm-piatto.fatto .rm-fatto{background:#0fba8d;border-color:#0fba8d;color:#fff}
.rm-piatto.fatto .rm-piatto-t>span,.rm-piatto.fatto .rm-piatto-t>.rm-nome{text-decoration:line-through;text-decoration-thickness:2px;color:#6b8f82}
.rm-piatto.fatto img,.rm-piatto.fatto .rm-ph{opacity:.55}
.rm-pronti{font-size:12px;font-weight:800;color:#0a9873;white-space:nowrap}
.rm-piatto-t{flex:1;min-width:0;font-size:14px;font-weight:800}
.rm-piatto-t small{display:block;font-size:11.5px;color:#999;font-weight:700;margin-top:2px}
.rm-piatto-t .rm-w{color:#c25e00}
.rm-link{cursor:pointer;text-decoration:underline;text-decoration-color:#ddd;text-underline-offset:3px}
.rm-port-tg{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9px;cursor:pointer;color:#555;flex-shrink:0}
.rm-port-tg:hover{background:#fff}
.rm-port-tg .rm-i{transition:transform .2s}
.rm-port.chiusa .rm-port-tg .rm-i{transform:rotate(-90deg)}
.rm-port-n{font-size:12px;font-weight:800;color:#888;white-space:nowrap}
.rm-port.chiusa .rm-port-corpo{display:none}
.rm-tutte{margin-left:auto;font-size:12px;font-weight:800;color:#0a9873;cursor:pointer;text-transform:none;letter-spacing:0}
.rm-port .rm-add{border:none;border-top:1px dashed var(--grey);border-radius:0;padding:10px}
.rm-ing{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--grey-light);font-size:13.5px;font-weight:700}
.rm-ing span:last-child{color:var(--accent);font-weight:900;white-space:nowrap}
.rm-big{width:100%;padding:14px;border-radius:16px;border:none;background:#3384d4;color:#fff;font-weight:900;font-size:15px;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px}
.rm-del{width:100%;padding:13px;border-radius:16px;border:none;background:#fff0f0;color:#e8483f;font-weight:800;font-size:14px;font-family:inherit;cursor:pointer;margin-top:4px}
.rm-pick{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--grey-light);cursor:pointer}
.rm-pick:hover{background:#fffaf7}
.rm-pick-t{flex:1;font-size:14px;font-weight:800}
.rm-pick-t small{display:block;font-size:11.5px;color:#999;font-weight:700}
.rm-pick-h{font-size:11px;font-weight:900;color:var(--accent);text-transform:uppercase;letter-spacing:.08em;margin:14px 0 4px}
/* telefono: una colonna (dettagli, commensali, portate, spesa, note) */
.rm-lay{display:flex;flex-direction:column}
.rm-col{display:contents}
.rm-o0{order:0}.rm-o1{order:1}.rm-o2{order:2}.rm-o3{order:3}.rm-o4{order:4}.rm-o5{order:5}.rm-o6{order:6}
.rm-testata{display:none}
/* PC: tre colonne che scorrono da sole — a sinistra dettagli e spesa, al centro le portate, a destra i commensali */
@media (min-width:1100px){
  #rmEd{background:#eef0f3}
  .rm-body{max-width:none;padding:18px 22px 0;overflow:hidden}
  .rm-lay{display:grid;grid-template-columns:minmax(290px,340px) minmax(0,1fr) minmax(330px,400px);gap:20px;height:100%}
  .rm-col{display:block;overflow-y:auto;padding:0 4px 40px;scrollbar-width:thin;grid-row:1}
  .rm-col1{grid-column:1}.rm-col2{grid-column:2}.rm-col3{grid-column:3}
  .rm-testata{display:block;background:#ff6b35;color:#fff;border-radius:20px;padding:22px 26px;margin-bottom:16px;}
  .rm-testata h2{font-size:26px;font-weight:900;margin:0 0 4px;letter-spacing:-.01em}
  .rm-testata div{font-size:14px;font-weight:700;opacity:.92}
  .rm-sez{box-shadow:0 2px 10px rgba(0,0,0,.06)}
  .rm-port{border-radius:14px;background:#fff}
  .rm-piatto{padding:12px 14px}
  .rm-piatto img,.rm-ph{width:56px;height:56px;border-radius:12px}
  .rm-piatto-t{font-size:15px}
  .rm-col3 .rm-osp{padding:10px;margin-bottom:8px;background:#fff}
  .rm-col3 .rm-osp-r .form-input{padding:8px 10px;font-size:14px}
  .rm-col3 .rm-x,.rm-col3 .rm-xwa{width:30px;height:30px}
}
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
  no: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  cuore: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.6 1-1.1a5.5 5.5 0 0 0 0-7.7z"/>',
  ok: '<path d="M20 6 9 17l-5-5"/>',
  condividi: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  wa: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A1.5 1.5 0 0 1 4 15.5z"/><path d="M8.5 10.5h.1M12 10.5h.1M15.5 10.5h.1" stroke-width="2.6"/>',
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
// ricette usate in menu condivisi da altri: caricate a parte
const ricAltrui = new Map();
const ricDi = id => ricette.find(x => x.id === id) || ricAltrui.get(id) || null;
async function caricaRicAltrui(lista) {
    const ids = [...new Set(lista.flatMap(m => (m.portate || []).flatMap(p => (p.piatti || []).map(x => x.ricetta_id))).filter(id => id && !ricDi(id)))];
    if (!ids.length) return;
    const { data } = await sb.from('ricette').select('*').in('id', ids);
    (data || []).forEach(x => ricAltrui.set(x.id, x));
}
// parola "a radice": funghi → fung, cipolla → cipoll, così trova anche singolare/plurale
function radice(w) { w = norm(w).trim(); const parti = w.split(' '); let u = parti.pop(); if (u.length > 4) u = u.replace(/(hi|he|i|e|o|a)$/, ''); return [...parti, u].join(' '); }
function gusti(p) {
    const t = norm(nomePiatto(p) + ' , ' + testoPiatto(p));
    const out = { piace: [], nonPiace: [] };
    M.ospiti.forEach(o => {
        ['piace', 'nonPiace'].forEach(k => (o[k] || []).forEach(g => { const rr = radice(g); if (rr.length >= 3 && t.includes(' ' + rr)) out[k].push({ o, g }); }));
    });
    return out;
}
const nomeOsp = o => [o.nome, o.cognome].filter(Boolean).join(' ') || 'commensale';

// testo in minuscolo con solo lettere e spazi: le parole si cercano sempre a inizio parola
const norm = s => ' ' + String(s || '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-zàáèéìíòóùúüç\s]/g, ' ').replace(/\s+/g, ' ') + ' ';
function contiene(testo, regola) {
    let t = norm(testo);
    (regola.no || []).forEach(n => { t = t.split(norm(n).trimEnd()).join(' '); });
    return regola.parole.some(p => t.includes(' ' + p));
}
// si controllano gli ingredienti; il nome del piatto solo se non ci sono ingredienti (piatto scritto a mano)
function testoPiatto(p) {
    const r = p.ricetta_id ? ricDi(p.ricetta_id) : null;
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
    const [miei, cond] = await Promise.all([
        sb.from('ricette_menu').select('*').eq('email_utente', userEmail).order('data', { ascending: false, nullsFirst: false }),
        sb.from('ricette_menu_condivisioni').select('puo_modificare, ricette_menu(*)').eq('email_condiviso', userEmail.toLowerCase())
    ]);
    if (miei.error) console.warn('menu:', miei.error.message);
    menu = miei.data || [];
    (cond.data || []).forEach(c => { const m = c.ricette_menu; if (m && !menu.some(x => x.id === m.id)) { m._altrui = true; m._altruiDa = m.email_utente; m._ro = !c.puo_modificare; menu.push(m); } });
    caricato = true;
    await caricaRicAltrui(menu);
    renderLista();
}

// ── Commutatore Ricette / Menu ──
function montaUi() {
    const hdr = document.querySelector('.page-header .header-row');
    // Ricette e Menu sono due sezioni separate (in home ognuna ha la sua voce): ricette.html e ricette.html?sezione=menu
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
    // nella sezione Menu nascondo l'importazione dai social, che riguarda le ricette
    const imp = hdr.querySelector('.btn-add-hdr[onclick*="apriImportSocial"]'); if (imp) imp.classList.add('rm-solo-ric');
    rmModo(SEZ_MENU);
}
const SEZ_MENU = new URLSearchParams(location.search).get('sezione') === 'menu';
window.rmModo = function (on) {
    document.body.classList.toggle('rm-modo', on);
    const t = document.querySelector('.page-header .header-title');
    if (t) t.textContent = on ? 'MENU' : 'RICETTE';
    document.title = 'Listando - ' + (on ? 'Menu' : 'Ricette');
    const u = new URL(location.href);
    if (on) u.searchParams.set('sezione', 'menu'); else u.searchParams.delete('sezione');
    history.replaceState(history.state, '', u.pathname + u.search);
    if (on && !caricato) carica();
};

function fmtData(d) {
    if (!d) return '';
    try { return new Date(d + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d; }
}
const PASTI = ['Colazione', 'Brunch', 'Pranzo', 'Merenda', 'Aperitivo', 'Cena'];
// "venerdì 1 gennaio 2027 · Cena alle 20:30"
function quando(m, maiusc) {
    const d = m.data ? fmtData(m.data) : '';
    const p = [m.pasto || '', m.orario ? 'alle ' + m.orario : ''].filter(Boolean).join(' ');
    const t = [d, p].filter(Boolean).join(' · ');
    return maiusc ? cap(t) : t;
}
function renderLista() {
    const el = document.getElementById('rmLista'); if (!el) return;
    const nuovo = `<button class="rm-nuovo" onclick="rmNuovo()">${I('piu')} Nuovo menu</button>`;
    if (!menu.length) { el.innerHTML = nuovo + `<div class="rm-vuoto">Nessun menu ancora.<br>Crea il menu di un pranzo o di una cena: commensali, intolleranze e portate prese dalle tue ricette.</div>`; return; }
    // dal più vicino al più lontano nel tempo; quelli senza data in fondo
    const chiave = m => m.data ? m.data + ' ' + (m.orario || '99:99') : '9999';
    const oggi = new Date().toISOString().slice(0, 10);
    const MESI = ['GEN', 'FEB', 'MAR', 'APR', 'MAG', 'GIU', 'LUG', 'AGO', 'SET', 'OTT', 'NOV', 'DIC'];
    el.innerHTML = nuovo + [...menu].sort((a, b) => chiave(a).localeCompare(chiave(b)) || (a.nome || '').localeCompare(b.nome || '', 'it')).map(m => {
        const port = (m.portate || []).filter(p => (p.piatti || []).length);
        const nP = port.reduce((a, p) => a + p.piatti.length, 0);
        const prev = M; M = m; const nW = (m.portate || []).reduce((a, p) => a + (p.piatti || []).filter(x => conflitti(x).length).length, 0); M = prev;
        const d = m.data ? new Date(m.data + 'T12:00') : null;
        const giorno = d ? cap(d.toLocaleDateString('it-IT', { weekday: 'long' })) : '';
        const sotto = [giorno, [m.pasto || '', m.orario ? 'alle ' + m.orario : ''].filter(Boolean).join(' ')].filter(Boolean).join(' · ') || 'Data da decidere';
        const passato = m.data && m.data < oggi;
        return `<div class="rm-card${m._altrui ? ' altrui' : ''}${passato ? ' passato' : ''}" onclick="rmApri(${m.id})">
            <div class="rm-card-top">
                <div class="rm-cal${d ? '' : ' vuota'}"><small><i>${d ? MESI[d.getMonth()] + ' ' + String(d.getFullYear()).slice(2) : 'DATA'}</i></small><b>${d ? d.getDate() : '?'}</b></div>
                <div><div class="rm-card-t">${esc(m.nome || 'Menu')}</div><div class="rm-card-q">${esc(sotto)}</div></div>
            </div>
            <div class="rm-card-c">${port.length ? port.map(p => `<div class="rm-card-port"><b>${esc(p.nome)}</b><span>${p.piatti.map(x => esc(nomePiatto(x))).join(', ')}</span></div>`).join('') : '<div class="rm-card-vuota">Nessun piatto ancora</div>'}</div>
            <div class="rm-card-m">${passato ? '<span>Passato</span>' : ''}<span>${m.persone || 0} persone</span>${(m.ospiti || []).length ? `<span>${m.ospiti.length} commensal${m.ospiti.length === 1 ? 'e' : 'i'}</span>` : ''}<span>${nP} piatti</span>${nW ? `<span class="warn">${nW} da controllare</span>` : ''}${m._altrui ? `<span class="cond">condiviso da ${esc(String(m._altruiDa || '').split('@')[0])}${m._ro ? ' · sola lettura' : ''}</span>` : ''}</div>
        </div>`;
    }).join('');
}
function nomePiatto(p) { const r = p.ricetta_id ? ricDi(p.ricetta_id) : null; return r ? r.titolo : (p.titolo || ''); }

// ── Rubrica dei commensali: le preferenze di ognuno valgono per tutti i menu ──
// si ricava dai menu salvati (il più recente vince) più una copia locale, così non si perde se un menu viene eliminato
let io = null; // nome e cognome dell'utente dal profilo
const chiaveOsp = o => norm([o.nome, o.cognome].filter(Boolean).join(' ')).trim();
const CAMPI_OSP = ['intol', 'note', 'piace', 'nonPiace', 'email', 'tel', 'profilo'];
function rubrica() {
    const out = new Map();
    let loc = []; try { loc = JSON.parse(localStorage.getItem('rm_rubrica') || '[]'); } catch { }
    loc.forEach(o => { const k = chiaveOsp(o); if (k) out.set(k, o); });
    [...menu].sort((a, b) => String(a.updated_at || a.created_at || '').localeCompare(String(b.updated_at || b.created_at || '')))
        .forEach(m => (m.ospiti || []).forEach(o => { const k = chiaveOsp(o); if (k) out.set(k, { ...(out.get(k) || {}), ...o }); }));
    return out;
}
function salvaRubrica(ospiti) {
    const rb = rubrica();
    ospiti.forEach(o => { const k = chiaveOsp(o); if (k) rb.set(k, { ...o }); });
    localStorage.setItem('rm_rubrica', JSON.stringify([...rb.values()].map(o => {
        const c = { nome: o.nome || '', cognome: o.cognome || '' }; CAMPI_OSP.forEach(f => { if (o[f] != null) c[f] = o[f]; }); return c;
    })));
}
const vuoto = v => v == null || v === '' || (Array.isArray(v) && !v.length);
// completa un commensale con quello che si sa già di lui
function completaOsp(o) {
    const n = rubrica().get(chiaveOsp(o)); if (!n) return false;
    let fatto = false;
    CAMPI_OSP.forEach(f => { if (vuoto(o[f]) && !vuoto(n[f])) { o[f] = JSON.parse(JSON.stringify(n[f])); fatto = true; } });
    return fatto;
}
function ioCommensale() {
    if (!io || !(io.nome || io.cognome)) return null;
    const o = { nome: io.nome || '', cognome: io.cognome || '', intol: [], note: '', email: userEmail.toLowerCase() };
    completaOsp(o); o.invito = ''; return o;
}
async function caricaIo() {
    if (io) return io;
    try { const { data } = await sb.from('profili').select('nome,cognome').eq('email_utente', userEmail).maybeSingle(); io = data || {}; } catch { io = {}; }
    return io;
}
caricaIo();

window.rmNuovo = function () {
    const me = ioCommensale();
    M = { id: null, nome: '', data: '', persone: 4, ospiti: me ? [me] : [], portate: PORTATE_BASE.map(n => ({ nome: n, piatti: [] })), note: '' };
    dirty = false; apriEditor();
};
window.rmApri = function (id) {
    const m = menu.find(x => x.id === id); if (!m) return;
    M = JSON.parse(JSON.stringify(m));
    M.ospiti = M.ospiti || []; M.portate = M.portate || []; M.persone = M.persone || 1;
    M._altrui = m._altrui; M._altruiDa = m._altruiDa; M._ro = m._ro;
    dirty = false; apriEditor();
};
function apriEditor() {
    espanso = -1;
    const ed = document.getElementById('rmEd');
    ed.innerHTML = `<div class="rm-head">
        <button class="btn-back" onclick="rmChiudi()"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></button>
        <div class="header-title">${M.id ? 'Menu' : 'Nuovo menu'}${M._altrui ? `<small style="display:block;font-size:11px;color:#3384d4;font-weight:800">di ${esc(String(M._altruiDa || '').split('@')[0])}${M._ro ? ' · sola lettura' : ''}</small>` : ''}</div>
        ${!M._altrui ? `<button class="rm-hbtn" onclick="rmCondividi()" title="Manda il menu (WhatsApp o altro)">${I('condividi')}</button>` : ''}
        <button class="rm-hbtn" onclick="rmStampa()">${I('stampa')}<span>Stampa</span></button>
        ${M._ro ? '' : `<button class="rm-hbtn pri" id="rmSalvaBtn" onclick="rmSalva()">Salva</button>`}</div>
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
    // su PC ogni colonna scorre da sola: si conserva lo scorrimento di ciascuna
    const scroll = [b.scrollTop, ...[...b.querySelectorAll('.rm-col')].map(c => c.scrollTop)];
    b.innerHTML = (M._ro ? '<fieldset disabled style="border:none;margin:0;padding:0;min-width:0;height:100%">' : '') + `
    <div class="rm-lay">
    <div class="rm-col rm-col1">
    <div class="rm-sez rm-o1" style="--c:#ff6b35;--cb:#fff3ec">
        <div class="rm-sez-t">${I('info')}Dettagli</div>
        <div class="form-group"><label class="form-label">Nome del menu</label>
            <input class="form-input" value="${esc(M.nome)}" placeholder="Scrivi il nome del menu" oninput="rmSet('nome',this.value)"></div>
        <div class="rm-dett">
            <div class="form-group"><label class="form-label">Data</label><input class="form-input" type="date" value="${esc(M.data || '')}" onchange="rmSet('data',this.value)"></div>
            <div class="form-group"><label class="form-label">Orario</label><input class="form-input" type="time" value="${esc(M.orario || '')}" onchange="rmSet('orario',this.value);renderEd()"></div>
        </div>
        <div class="form-group"><label class="form-label">Persone</label>
            <div class="rm-step"><button onclick="rmPersone(-1)" aria-label="Meno">−</button><b id="rmPers">${M.persone}</b><button onclick="rmPersone(1)" aria-label="Più">+</button></div></div>
        <div class="form-group" style="margin-bottom:0"><label class="form-label">Pasto</label>
            <div class="rm-chips">${PASTI.map(p => `<button class="rm-chip${M.pasto === p ? ' on' : ''}" onclick="rmPasto('${p}')">${p}</button>`).join('')}</div></div>
    </div>
    <div class="rm-sez rm-o4" style="--c:#8e5cd9;--cb:#f3edfc">
        <div class="rm-sez-t">${I('spesa')}Spesa per ${M.persone} persone</div>
        ${spesaHtml()}
    </div>
    <div class="rm-sez rm-o5" style="--c:#999;--cb:#f2f2f4">
        <div class="rm-sez-t">${I('note')}Note</div>
        <textarea class="form-textarea" style="min-height:90px" placeholder="Orari, chi porta cosa, mise en place…" oninput="rmSet('note',this.value)">${esc(M.note || '')}</textarea>
    </div>
    ${M.id && !M._altrui ? `<button class="rm-del rm-o6" onclick="rmElimina()">Elimina menu</button>` : ''}
    </div>
    <div class="rm-col rm-col3">
    <div class="rm-sez rm-o2" style="--c:#3384d4;--cb:#eaf3fc">
        <div class="rm-sez-t">${I('ospiti')}Commensali<small>${M.ospiti.length ? M.ospiti.length + ' su ' + M.persone : 'facoltativo'}</small></div>
        ${M.ospiti.map((o, i) => `<div class="rm-osp">
            <div class="rm-osp-r"><input class="form-input" value="${esc(o.nome)}" placeholder="Nome" list="rmRubNomi" autocomplete="off" oninput="rmOsp(${i},'nome',this.value)" onchange="rmOspCompleta(${i})" ${M._ro ? 'disabled' : ''}>
            <input class="form-input" value="${esc(o.cognome || '')}" placeholder="Cognome" oninput="rmOsp(${i},'cognome',this.value)" onchange="rmOspCompleta(${i})" ${M._ro ? 'disabled' : ''}>
            ${M._ro || M._altrui || chiaveOsp(o) === chiaveOsp(io || {}) && (io || {}).nome ? '' : `<button class="rm-xwa" title="Invia il menu a ${esc(o.nome || 'questo commensale')} su WhatsApp" onclick="rmWhatsApp(${i})">${I('wa')}</button>`}
            <button class="rm-x" title="Togli" onclick="rmOspDel(${i})">${I('x')}</button></div>
            ${esigenzeHtml(o, i)}
        </div>`).join('')}
        <button class="rm-add" onclick="rmOspAdd()">${I('piu')} Aggiungi commensale</button>
        <datalist id="rmRubNomi">${[...rubrica().values()].filter(o => !M.ospiti.some(x => chiaveOsp(x) === chiaveOsp(o))).map(o => `<option value="${esc([o.nome, o.cognome].filter(Boolean).join(' '))}">`).join('')}</datalist>
        ${io && (io.nome || io.cognome) && !M._ro && !M.ospiti.some(o => chiaveOsp(o) === chiaveOsp(io)) ? `<button class="rm-chip" style="margin-top:8px" onclick="rmOspIo()">${I('piu')} Aggiungi anche me (${esc([io.nome, io.cognome].filter(Boolean).join(' '))})</button>` : ''}
        ${riepilogoIntol()}
    </div>
    </div>
    <div class="rm-col rm-col2">
    <div class="rm-testata rm-o0"><h2>${esc(M.nome || 'Nuovo menu')}</h2><div>${[quando(M, true), M.persone + ' persone', M.ospiti.length ? M.ospiti.length + ' commensali' : ''].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="rm-sez rm-o3" style="--c:#0fba8d;--cb:#e7f8f2">
        <div class="rm-sez-t">${I('portate')}Portate${M.portate.length > 1 ? `<span class="rm-tutte" role="button" onclick="rmPortTutte()">${M.portate.every(p => portChiusa(p)) ? 'Apri tutte' : 'Chiudi tutte'}</span>` : ''}</div>
        ${M.portate.map((p, i) => `<div class="rm-port${portChiusa(p) ? ' chiusa' : ''}">
            <div class="rm-port-h"><span class="rm-port-tg" role="button" tabindex="0" title="${portChiusa(p) ? 'Apri' : 'Chiudi'}" onclick="rmPortApri(${i})">${I('giu')}</span><input value="${esc(p.nome)}" oninput="rmPortNome(${i},this.value)" aria-label="Nome portata">${p.piatti.length && p.piatti.some(x => x.fatto) ? `<span class="rm-pronti">${p.piatti.filter(x => x.fatto).length}/${p.piatti.length} pronti</span>` : ''}${portChiusa(p) ? `<span class="rm-port-n">${p.piatti.length ? p.piatti.length + (p.piatti.length === 1 ? ' piatto' : ' piatti') : 'vuota'}</span>` : ''}
                <button class="rm-mini" title="Su" onclick="rmPortSposta(${i},-1)" ${i ? '' : 'disabled style="opacity:.3"'}>${I('su')}</button>
                <button class="rm-mini" title="Giù" onclick="rmPortSposta(${i},1)" ${i < M.portate.length - 1 ? '' : 'disabled style="opacity:.3"'}>${I('giu')}</button>
                <button class="rm-mini" title="Togli portata" onclick="rmPortDel(${i})">${I('x')}</button></div>
            <div class="rm-port-corpo">${p.piatti.map((x, j) => piattoHtml(x, i, j)).join('')}
            <button class="rm-add" onclick="rmPick(${i})">${I('piu')} Aggiungi piatto</button></div>
        </div>`).join('')}
        <div class="form-label" style="margin-top:12px">Aggiungi portata</div>
        <div class="rm-chips">${PORTATE_EXTRA.map(n => `<button class="rm-chip" onclick="rmPortAdd('${n}')">+ ${n}</button>`).join('')}</div>
    </div>
    </div>
    </div>` + (M._ro ? '</fieldset>' : '');
    b.scrollTop = scroll[0];
    b.querySelectorAll('.rm-col').forEach((c, k) => { c.scrollTop = scroll[k + 1] || 0; });
}
function piattoHtml(x, i, j) {
    const r = x.ricetta_id ? ricDi(x.ricetta_id) : null;
    const img = r && r.media_url && r.media_tipo !== 'video' ? `<img src="${esc(r.media_url)}" loading="lazy" alt="">` : `<div class="rm-ph">${I('piatto')}</div>`;
    const c = conflitti(x);
    const sub = [r ? 'dalle tue ricette' + (r.porzioni ? ' · per ' + r.porzioni : '') : 'piatto scritto a mano'];
    const gu = gusti(x);
    const w = [...c.map(k => `<span class="rm-w">${I('avviso')} contiene ${k.reg.cosa}: ${k.chi.map(o => esc(nomeOsp(o))).join(', ')}</span>`),
        ...gu.nonPiace.map(z => `<span class="rm-w">${I('no')} non piace a ${esc(nomeOsp(z.o))}: ${esc(z.g)}</span>`)].join('<br>');
    return `<div class="rm-piatto${x.fatto ? ' fatto' : ''}">
        <button class="rm-fatto" title="${x.fatto ? 'Pronto: tocca per togliere' : 'Segna come pronto'}" aria-pressed="${x.fatto ? 'true' : 'false'}" onclick="rmFatto(${i},${j})">${I('ok')}</button>${img}
        <div class="rm-piatto-t">${r && ricette.some(z => z.id === r.id) ? `<span class="rm-link" onclick="apriDettaglio(${r.id})">${esc(r.titolo)}</span>` : `<span class="rm-nome">${esc(nomePiatto(x))}</span>`}
            <small>${x.fatto ? '<b style="color:#0a9873">Pronto</b> · ' : ''}${sub.join('')}</small>${w ? `<small>${w}</small>` : ''}</div>
        <button class="rm-mini" title="Su" onclick="rmPiattoSposta(${i},${j},-1)" ${j ? '' : 'disabled style="opacity:.3"'}>${I('su')}</button>
        <button class="rm-x" title="Togli" onclick="rmPiattoDel(${i},${j})">${I('x')}</button></div>`;
}
// Esigenze alimentari: una riga riassuntiva; si apre un elenco di caselle solo quando serve
function esigenzeHtml(o, i) {
    const sel = INTOL.filter(r => (o.intol || []).includes(r.k)).map(r => r.n);
    const riass = [...sel, o.note ? esc(o.note) : '', (o.piace || []).length ? 'Piace: ' + ordinaGusti(o.piace).map(esc).join(', ') : '', (o.nonPiace || []).length ? 'Non piace: ' + ordinaGusti(o.nonPiace).map(esc).join(', ') : '', o.email ? (o.invito === 'modifica' ? 'invitato, può modificare' : o.invito === 'vede' ? 'invitato a vedere' : 'profilo collegato') : ''].filter(Boolean).join(' · ');
    const aperto = espanso === i;
    return `<button class="rm-esig${riass ? ' ha' : ''}${aperto ? ' open' : ''}" onclick="rmEsig(${i})">
            <span>${riass ? riass : 'Nessuna esigenza alimentare'}</span><em>${aperto ? 'Chiudi' : riass ? 'Modifica' : 'Aggiungi'}</em></button>
        ${aperto ? `<div class="rm-esig-p">
            <div class="rm-cb">${INTOL.map(r => `<label><input type="checkbox" ${(o.intol || []).includes(r.k) ? 'checked' : ''} onchange="rmIntol(${i},'${r.k}')">${r.n}</label>`).join('')}</div>
            <input class="form-input" style="margin-top:8px;padding:9px 12px;font-size:13px" value="${esc(o.note || '')}" placeholder="Altre allergie o note" oninput="rmOsp(${i},'note',this.value)" onchange="renderEd()">
            ${tagHtml(o, i, 'piace', 'Piace', 'es. tartufo, salmone')}
            ${tagHtml(o, i, 'nonPiace', 'Non piace', 'es. funghi, cipolla')}
            <div class="rm-pl">Profilo Listando e invito</div>
            <div class="rm-osp-r" style="margin:0">
                <input class="form-input" style="padding:9px 12px;font-size:13px" type="email" value="${esc(o.email || '')}" placeholder="Email (facoltativa)" onchange="rmOspEmail(${i},this.value)" ${M._altrui ? 'disabled' : ''}>
                <select class="form-select" style="padding:9px 8px;font-size:13px;width:auto" onchange="rmOsp(${i},'invito',this.value);renderEd()" ${!o.email || M._altrui ? 'disabled' : ''}>
                    <option value="" ${!o.invito ? 'selected' : ''}>Non invitato</option>
                    <option value="vede" ${o.invito === 'vede' ? 'selected' : ''}>Può vedere</option>
                    <option value="modifica" ${o.invito === 'modifica' ? 'selected' : ''}>Può modificare</option>
                </select></div>
            ${!M._altrui ? `<div class="rm-osp-r" style="margin:8px 0 0">
                <input class="form-input" style="padding:9px 12px;font-size:13px" type="tel" value="${esc(o.tel || '')}" placeholder="Cellulare per WhatsApp (facoltativo)" oninput="rmOsp(${i},'tel',this.value)" ${M._altrui ? 'disabled' : ''}>
                <button class="rm-wa" onclick="rmWhatsApp(${i})" ${M._altrui ? 'disabled' : ''}>${I('wa')}Invita su WhatsApp</button></div>` : ''}
            <div class="rm-hint">${o.profilo ? `${I('ok')} Collegato al profilo Listando di <b>${esc(o.profilo)}</b>.` : o.email ? 'Questa email non ha ancora un profilo Listando: riceverà l\'invito e vedrà il menu quando si registra.' : 'Con l\'email colleghi il commensale al suo profilo Listando e puoi invitarlo a vedere o modificare il menu.'}${o.invito ? ' L\'invito parte quando salvi.' : ''}</div>
        </div>` : ''}`;
}
// gusti sempre con l'iniziale maiuscola, senza doppioni e in ordine alfabetico
function ordinaGusti(a) {
    const visti = new Set();
    return (a || []).map(x => cap(String(x).trim())).filter(x => x && !visti.has(x.toLowerCase()) && visti.add(x.toLowerCase()))
        .sort((x, y) => x.localeCompare(y, 'it', { sensitivity: 'base' }));
}
function tagHtml(o, i, k, tit, ph) {
    const v = o[k] = ordinaGusti(o[k]);
    return `<div class="rm-pl">${tit}</div><div class="rm-tags ${k === 'piace' ? 'si' : 'no'}">${v.map((g, j) => `<span>${esc(g)}<button onclick="rmTagDel(${i},'${k}',${j})" aria-label="Togli">×</button></span>`).join('')}
        <input placeholder="${v.length ? 'aggiungi…' : ph}" onkeydown="if(event.key==='Enter'||event.key===','){event.preventDefault();rmTagAdd(${i},'${k}',this)}" onblur="rmTagAdd(${i},'${k}',this)"></div>`;
}
let espanso = -1;
window.rmTagAdd = (i, k, el) => {
    const v = el.value.split(',').map(x => x.trim()).filter(Boolean); if (!v.length) return;
    const o = M.ospiti[i]; o[k] = ordinaGusti([...(o[k] || []), ...v]);
    el.value = ''; segna(); renderEd();
    const ni = document.querySelector(`#rmBody .rm-tags.${k === 'piace' ? 'si' : 'no'} input`); if (ni) ni.focus();
};
window.rmTagDel = (i, k, j) => { M.ospiti[i][k].splice(j, 1); segna(); renderEd(); };
window.rmOspEmail = async (i, v) => {
    const o = M.ospiti[i]; v = v.trim().toLowerCase();
    o.email = v; o.profilo = ''; if (!v) o.invito = '';
    segna();
    if (v && v.includes('@')) {
        const { data } = await sb.from('profili').select('nome,cognome').eq('email_utente', v).maybeSingle();
        if (data) {
            o.profilo = [data.nome, data.cognome].filter(Boolean).join(' ') || v;
            if (!o.nome && data.nome) o.nome = data.nome;
            if (!o.cognome && data.cognome) o.cognome = data.cognome;
        }
    }
    renderEd();
};
window.rmEsig = i => { espanso = espanso === i ? -1 : i; renderEd(); };
function riepilogoIntol() {
    const righe = INTOL.map(r => ({ r, chi: M.ospiti.filter(o => (o.intol || []).includes(r.k)) })).filter(x => x.chi.length)
        .map(x => `<b>${x.r.n}</b>: ${x.chi.map(o => esc(nomeOsp(o))).join(', ')}`);
    const note = M.ospiti.filter(o => o.note).map(o => `<b>${esc(nomeOsp(o))}</b>: ${esc(o.note)}`);
    const np = M.ospiti.filter(o => (o.nonPiace || []).length).map(o => `<b>${esc(nomeOsp(o))}</b> non ama: ${ordinaGusti(o.nonPiace).map(esc).join(', ')}`);
    const tutte = [...righe, ...note, ...np];
    if (!tutte.length) return '';
    const nW = M.portate.reduce((a, p) => a + p.piatti.filter(x => conflitti(x).length || gusti(x).nonPiace.length).length, 0);
    return `<div class="rm-avv">${I('avviso')} <b>Da tenere a mente</b><br>${tutte.join('<br>')}${nW ? `<br><b>${nW} piatt${nW === 1 ? 'o' : 'i'} da controllare</b> nelle portate.` : ''}</div>`;
}
// ingredienti di tutte le ricette scelte, riscalati sul numero di persone e sommati
function spesaLista() {
    const tot = new Map();
    M.portate.forEach(p => p.piatti.forEach(x => {
        const r = x.ricetta_id ? ricDi(x.ricetta_id) : null;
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
    return l.map(i => `<div class="rm-ing"><span>${esc(i.nome)}</span><span>${esc([i.quantita, window.unitaPer ? unitaPer(i.unita, i.quantita) : i.unita].filter(Boolean).join(' '))}</span></div>`).join('') +
        `<button class="rm-big" onclick="rmSpesa()">${I('spesa')} Aggiungi alla lista spesa</button>`;
}

window.rmSet = (k, v) => { M[k] = v; segna(); if (k === 'nome') { const h = document.querySelector('#rmBody .rm-testata h2'); if (h) h.textContent = v || 'Nuovo menu'; } };
// orario proposto per il pasto scelto, se non ne hai già messo uno
const ORA_PASTO = { Colazione: '08:30', Brunch: '11:30', Pranzo: '13:00', Merenda: '16:30', Aperitivo: '19:00', Cena: '20:30' };
window.rmPasto = p => { const prima = M.pasto; M.pasto = M.pasto === p ? '' : p; if (M.pasto && (!M.orario || M.orario === ORA_PASTO[prima])) M.orario = ORA_PASTO[M.pasto]; segna(); renderEd(); };
window.rmPersone = d => { M.persone = Math.max(1, Math.min(99, M.persone + d)); segna(); renderEd(); };
window.rmOsp = (i, k, v) => { M.ospiti[i][k] = v; segna(); if (k !== 'nome') return; const a = document.querySelector('#rmBody .rm-avv'); if (a) a.outerHTML = riepilogoIntol() || '<span></span>'; };
window.rmOspAdd = () => { espanso = -1; M.ospiti.push({ nome: '', intol: [], note: '' }); if (M.ospiti.length > M.persone) M.persone = M.ospiti.length; segna(); renderEd(); const ins = document.querySelectorAll('#rmBody .rm-osp .rm-osp-r input'); if (ins.length) ins[ins.length - 1].focus(); };
// scelto un nome dalla rubrica ("Sara Ferrari" nel campo nome): divide nome e cognome e riprende le sue preferenze
window.rmOspCompleta = i => {
    const o = M.ospiti[i]; if (!o) return;
    const rb = rubrica();
    const intero = rb.get(norm(o.nome || '').trim());
    if (intero && !o.cognome && (intero.cognome || '')) { o.nome = intero.nome; o.cognome = intero.cognome; }
    if (completaOsp(o)) { segna(); renderEd(); toast('Preferenze di ' + nomeOsp(o) + ' riprese dagli altri menu'); }
    else if (intero) { segna(); renderEd(); }
};
window.rmOspIo = () => { const me = ioCommensale(); if (!me) return; M.ospiti.unshift(me); if (M.ospiti.length > M.persone) M.persone = M.ospiti.length; segna(); renderEd(); };
window.rmOspDel = i => { espanso = -1; M.ospiti.splice(i, 1); segna(); renderEd(); };
window.rmIntol = (i, k) => {
    const o = M.ospiti[i]; o.intol = o.intol || [];
    o.intol = o.intol.includes(k) ? o.intol.filter(x => x !== k) : [...o.intol, k];
    segna(); renderEd();
};
// portate chiuse: ricordate su questo dispositivo, per menu, senza toccare i dati salvati
const chiaveChiuse = () => 'rm_chiuse_' + (M.id || 'nuovo');
const chiuse = () => { try { return JSON.parse(localStorage.getItem(chiaveChiuse()) || '[]'); } catch (e) { return []; } };
const portChiusa = p => chiuse().includes(p.nome);
const salvaChiuse = l => localStorage.setItem(chiaveChiuse(), JSON.stringify([...new Set(l)]));
window.rmPortApri = i => { const n = M.portate[i].nome, l = chiuse(); salvaChiuse(l.includes(n) ? l.filter(x => x !== n) : l.concat(n)); renderEd(); };
window.rmPortTutte = () => { salvaChiuse(M.portate.every(p => portChiusa(p)) ? [] : M.portate.map(p => p.nome)); renderEd(); };
window.rmFatto = (i, j) => { const x = M.portate[i].piatti[j]; x.fatto = !x.fatto; segna(); renderEd(); };
window.rmPortNome = (i, v) => { const vecchio = M.portate[i].nome, l = chiuse(); if (l.includes(vecchio)) salvaChiuse(l.map(x => x === vecchio ? v : x)); M.portate[i].nome = v; segna(); };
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
            ${gusti(prova).nonPiace.map(z => `<small style="color:#c25e00">${I('no')} non piace a ${esc(nomeOsp(z.o))}: ${esc(z.g)}</small>`).join('')}
            ${c.length ? `<small style="color:#c25e00">${I('avviso')} contiene ${c.map(k => k.reg.cosa).join(', ')} (${[...new Set(c.flatMap(k => k.chi.map(o => nomeOsp(o))))].map(esc).join(', ')})</small>` : ''}</div></div>`;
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
        email_utente: userEmail, nome: (M.nome || '').trim() || 'Menu', data: M.data || null, pasto: M.pasto || null, orario: M.orario || null, persone: M.persone,
        ospiti: (salvaRubrica(M.ospiti), M.ospiti).filter(o => (o.nome || '').trim() || (o.cognome || '').trim() || (o.intol || []).length || o.note || o.email || (o.piace || []).length || (o.nonPiace || []).length)
            .map(o => ({ nome: (o.nome || '').trim(), cognome: (o.cognome || '').trim(), intol: o.intol || [], note: o.note || '', piace: ordinaGusti(o.piace), nonPiace: ordinaGusti(o.nonPiace), email: o.email || '', tel: o.tel || '', profilo: o.profilo || '', invito: o.email ? (o.invito || '') : '' })),
        // il titolo resta salvato col piatto: serve a chi vede il menu senza avere la ricetta
        portate: M.portate.map(p => ({ nome: (p.nome || '').trim() || 'Portata', piatti: p.piatti.map(x => x.ricetta_id ? Object.assign({ ricetta_id: x.ricetta_id, titolo: nomePiatto(x) }, x.fatto ? { fatto: true } : {}) : x) })),
        note: M.note || '', link_token: M.link_token || null, updated_at: new Date().toISOString()
    };
    const altrui = M._altrui, ro = M._altruiDa;
    if (altrui) delete row.email_utente;
    try {
        const r = M.id ? await sb.from('ricette_menu').update(row).eq('id', M.id).select().single()
                       : await sb.from('ricette_menu').insert(row).select().single();
        if (r.error) throw r.error;
        const msg = altrui ? '' : await sincronizzaInviti(r.data);
        M = JSON.parse(JSON.stringify(r.data)); M.ospiti = M.ospiti || []; M.portate = M.portate || [];
        if (altrui) { M._altrui = true; M._altruiDa = ro; r.data._altrui = true; r.data._altruiDa = ro; }
        const i = menu.findIndex(x => x.id === r.data.id);
        if (i >= 0) menu[i] = r.data; else menu.unshift(r.data);
        dirty = false; renderLista(); renderEd();
        document.querySelector('#rmEd .header-title').textContent = 'Menu';
        toast(msg || '✓ Menu salvato');
    } catch (e) { toast('Errore nel salvataggio: ' + (e.message || e)); }
    finally { btn.disabled = false; btn.textContent = 'Salva'; }
};
// inviti: chi ha email e "può vedere / modificare" riceve il menu tra i suoi; gli altri vengono tolti
async function sincronizzaInviti(m) {
    const voluti = new Map();
    (m.ospiti || []).forEach(o => { if (o.email && o.invito && o.email !== userEmail.toLowerCase()) voluti.set(o.email, o.invito === 'modifica'); });
    const { data: ora, error } = await sb.from('ricette_menu_condivisioni').select('email_condiviso,puo_modificare').eq('menu_id', m.id);
    if (error) return 'Menu salvato, ma inviti non salvati: ' + error.message;
    const esist = new Map((ora || []).map(x => [x.email_condiviso, x.puo_modificare]));
    const via = [...esist.keys()].filter(e => !voluti.has(e));
    if (via.length) await sb.from('ricette_menu_condivisioni').delete().eq('menu_id', m.id).in('email_condiviso', via);
    const su = [...voluti].filter(([e, mod]) => esist.get(e) !== mod).map(([e, mod]) => ({ menu_id: m.id, email_condiviso: e, puo_modificare: mod }));
    if (su.length) await sb.from('ricette_menu_condivisioni').upsert(su, { onConflict: 'menu_id,email_condiviso' });
    const nuovi = [...voluti.keys()].filter(e => !esist.has(e));
    nuovi.forEach(e => fetch('/api/run-sql?action=notifica-menu', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email_dest: e, email_mitt: userEmail, titolo: m.nome || 'Menu', id: m.id, modifica: voluti.get(e) }) }).catch(() => {}));
    return nuovi.length ? `✓ Menu salvato · invit${nuovi.length === 1 ? 'o inviato' : 'i inviati'} a ${nuovi.join(', ')}` : '';
}
// link pubblico in sola lettura: chi lo riceve vede il menu senza account (la chiave casuale evita che si indovini)
async function linkPubblico() {
    if (!M.link_token) { M.link_token = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); dirty = true; }
    if (!M.id || dirty) { await rmSalva(); if (!M || !M.id || dirty) return null; }
    return location.origin + '/menu-vedi.html?menu=' + M.id + '&k=' + M.link_token;
}
// Invito su WhatsApp: messaggio pronto col link del menu; se ha email e permesso, può anche aprirlo in Listando
window.rmWhatsApp = async function (i) {
    const o = M.ospiti[i];
    // la finestra si apre subito (al tocco), altrimenti dopo il salvataggio il browser la bloccherebbe
    const w = window.open('', '_blank');
    const url = await linkPubblico();
    if (!url) { if (w) w.close(); return; }
    const invito = ['Ti invito', M.pasto ? 'a ' + M.pasto.toLowerCase() : '', quando(M) ? '(' + quando(M) + ')' : ''].filter(Boolean).join(' ');
    const testo = `Ciao${o.nome ? ' ' + o.nome : ''}! ${invito}: ecco il menu «${M.nome || 'Menu'}».\n\n` +
        `${url}` +
        (o.email && o.invito ? `\n\nPuoi anche ${o.invito === 'modifica' ? 'modificarlo' : 'aprirlo'} in Listando entrando con ${o.email}: ${location.origin}/ricette.html?menu=${M.id}` : '');
    let num = String(o.tel || '').replace(/[^\d+]/g, '');
    if (num.startsWith('+')) num = num.slice(1); else if (num.startsWith('00')) num = num.slice(2); else if (/^3\d{8,9}$/.test(num)) num = '39' + num;
    const wa = `https://wa.me/${num}?text=${encodeURIComponent(testo)}`;
    if (w) w.location.href = wa; else location.href = wa;
};
window.rmCondividi = async function () {
    const url = await linkPubblico(); if (!url) return;
    const testo = `${M.nome || 'Menu'}${quando(M) ? ' · ' + quando(M) : ''}`;
    if (navigator.share) { try { await navigator.share({ title: testo, text: testo, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    window.open(`https://wa.me/?text=${encodeURIComponent(testo + '\n' + url)}`, '_blank');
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
        ${quando(M) ? `<div class="d">${esc(quando(M, true))}</div>` : ''}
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
            <div class="rm-pick-t">${esc(c.nome || 'Menu')}<small>${quando(c) ? esc(quando(c, true)) + ' · ' : ''}${c.persone || 0} persone${gia ? ' · già presente' : ''}</small></div></div>`;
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
const menuDaLink = parseInt(new URLSearchParams(location.search).get('menu'));
if (menuDaLink) {
    history.replaceState(null, '', location.pathname);
    carica().then(() => { rmModo(true); if (menu.some(m => m.id === menuDaLink)) rmApri(menuDaLink); else toast('Questo menu non è condiviso con te'); });
}
window.addEventListener('beforeunload', e => { if (dirty && M) { e.preventDefault(); e.returnValue = ''; } });
})();
