// Mondi Immaginari: catalogo delle carte illustrate, usato sia dal server (temi per l'allenamento)
// sia dall'app (per disegnarle). Ogni carta è una scena originale: ambiente + protagonista + dettaglio.
(function (root) {
    const SCENE = {
        notte: { t: 'sotto un cielo stellato', tag: ['notte', 'sogno', 'silenzio'] },
        mare: { t: 'in riva al mare', tag: ['libertà', 'viaggio', 'estate'] },
        deserto: { t: 'nel deserto', tag: ['solitudine', 'sete', 'caldo'] },
        bosco: { t: 'nel bosco', tag: ['mistero', 'natura', 'avventura'] },
        citta: { t: 'in città', tag: ['folla', 'rumore', 'lavoro'] },
        montagne: { t: 'tra le montagne', tag: ['sfida', 'fatica', 'altezza'] },
        nuvole: { t: 'tra le nuvole', tag: ['leggerezza', 'sogno', 'cielo'] },
        spazio: { t: 'nello spazio', tag: ['infinito', 'scoperta', 'futuro'] },
        abisso: { t: 'negli abissi', tag: ['profondità', 'segreto', 'buio'] },
        tramonto: { t: 'al tramonto', tag: ['nostalgia', 'fine', 'calma'] },
        neve: { t: 'nella neve', tag: ['inverno', 'pace', 'freddo'] },
        giardino: { t: 'in un giardino fiorito', tag: ['primavera', 'gioia', 'crescita'] }
    };
    const SOGG = {
        gatto: ['Un gatto', ['curiosità']], cane: ['Un cane', ['amicizia', 'fedeltà']], rana: ['Una rana', ['trasformazione']], coniglio: ['Un coniglio', ['paura', 'fretta']],
        orso: ['Un orso', ['forza', 'letargo']], pinguino: ['Un pinguino', ['freddo', 'famiglia']], gufo: ['Un gufo', ['saggezza', 'notte']], ciclope: ['Un ciclope', ['diversità']],
        cornuto: ['Un mostriciattolo', ['paura', 'scherzo']], peloso: ['Una palla di pelo', ['tenerezza']], blob: ['Una creatura di gelatina', ['stranezza']], treocchi: ['Un mostro con tre occhi', ['osservare']],
        fragola: ['Una fragola', ['dolcezza']], anguria: ['Una fetta di anguria', ['estate']], ciliegie: ['Due ciliegie', ['coppia', 'amore']], limone: ['Un limone', ['acidità']],
        radio: ['Una vecchia radio', ['ricordi', 'musica']], telefono: ['Un telefono a disco', ['attesa', 'comunicare']], fotocamera: ['Una macchina fotografica', ['ricordi']], sveglia: ['Una sveglia', ['tempo', 'fretta']],
        giradischi: ['Un giradischi', ['musica', 'ricordi']], televisore: ['Un vecchio televisore', ['noia']], macchinascrivere: ['Una macchina da scrivere', ['storia', 'parole']], lanterna: ['Una lanterna', ['luce', 'speranza']],
        pianeta: ['Un pianeta', ['casa', 'mondo']], alieno: ['Un alieno', ['straniero', 'diversità']], razzo: ['Un razzo', ['partenza', 'ambizione']], ufo: ['Un disco volante', ['mistero', 'visita']],
        stella: ['Una stella', ['desiderio', 'fama']], luna: ['Una luna addormentata', ['sonno', 'riposo']], cometa: ['Una cometa', ['desiderio', 'velocità']], gelato: ['Un gelato', ['infanzia', 'dolcezza']],
        cupcake: ['Un cupcake', ['festa', 'compleanno']], uovo: ['Un uovo', ['nascita', 'inizio']], polpo: ['Un polpo', ['abbraccio', 'abilità']], pesce: ['Un pesce', ['libertà']],
        balena: ['Una balena', ['grandezza', 'canto']], medusa: ['Una medusa', ['pericolo', 'leggerezza']], tartaruga: ['Una tartaruga', ['lentezza', 'pazienza']], squalo: ['Uno squalo', ['pericolo']],
        drago: ['Un draghetto', ['coraggio', 'fuoco']], unicorno: ['Un unicorno', ['magia', 'unicità']], fantasma: ['Un fantasmino', ['paura', 'passato']], mago: ['Un mago', ['magia', 'segreto']],
        cavaliere: ['Un cavaliere', ['coraggio', 'difesa']], fata: ['Una fatina', ['magia', 'desiderio']], troll: ['Un troll', ['brontolare']], treno: ['Un trenino', ['viaggio', 'partenza']],
        mongolfiera: ['Una mongolfiera', ['viaggio', 'leggerezza']], nave: ['Una barchetta', ['viaggio', 'avventura']], bicicletta: ['Una bicicletta', ['libertà', 'equilibrio']], sottomarino: ['Un sottomarino', ['profondità', 'esplorare']],
        nuvola: ['Una nuvola con le gambe', ['libertà', 'stranezza']], tazzapioggia: ['Una tazza sotto la pioggia', ['tristezza', 'malinconia']], cactus: ['Un cactus', ['solitudine', 'resistenza']], lampadina: ['Una lampadina con le ali', ['idea', 'genio']],
        orologiomolle: ['Un orologio che si scioglie', ['tempo', 'attesa']], libroali: ['Un libro con le ali', ['fantasia', 'conoscenza']], sedia: ['Una sedia che cammina', ['attesa', 'stranezza']], teiera: ['Una teiera', ['ospitalità', 'calma']],
        ombrellopesce: ['Un ombrello che pesca', ['pazienza', 'stranezza']]
    };
    const ACC = {
        nessuno: ['', []], corona: ['con la corona', ['potere', 'vittoria']], chitarra: ['con la chitarra', ['musica']], cuffie: ['con le cuffie', ['musica']],
        ombrello: ['con l\'ombrello', ['pioggia', 'protezione']], occhiali: ['con gli occhiali', ['studio']], sciarpa: ['con la sciarpa', ['freddo']], palloncino: ['con un palloncino', ['festa', 'leggerezza']],
        bacchetta: ['con la bacchetta magica', ['magia']], fiore: ['con un fiore', ['amore', 'gentilezza']], cilindro: ['col cilindro', ['eleganza']], stelline: ['tra le stelline', ['magia']]
    };
    const EXTRA = {
        nessuno: ['', []], porta: ['e una porta misteriosa', ['scelta', 'passaggio', 'segreto']], chiave: ['e una chiave d\'oro', ['segreto', 'soluzione']], scala: ['e una scala verso l\'alto', ['ambizione', 'salire']],
        occhio: ['e un occhio gigante', ['osservare', 'paura']], cuore: ['e un cuore', ['amore']], clessidra: ['e una clessidra', ['tempo', 'attesa']], palloncini: ['e tanti palloncini', ['festa']],
        specchio: ['e uno specchio', ['identità', 'vanità']], spirale: ['e una spirale', ['confusione', 'vertigine']], gabbia: ['e una gabbia aperta', ['libertà', 'fuga']], filo: ['e un filo rosso', ['legame', 'destino']]
    };
    const GRANDE = { gigante: ['gigante', ['grandezza']], normale: ['', []], minuscolo: ['minuscolo', ['solitudine', 'piccolezza']] };
    const COLORI = ['#ff70a6', '#4cc9f0', '#ffd23f', '#80ed99', '#c77dff', '#ff9f1c', '#ef233c', '#06d6a0', '#f8f9fa', '#9b5de5', '#3a86ff', '#ffafcc'];

    // generatore deterministico: le carte sono sempre le stesse su server e telefoni
    let seme = 20261226;
    const r = n => { seme = (seme * 1103515245 + 12345) % 2147483648; return Math.floor(seme / 65536) % n; };
    const kS = Object.keys(SCENE), kG = Object.keys(SOGG), kA = Object.keys(ACC), kE = Object.keys(EXTRA), kD = Object.keys(GRANDE);
    const CARTE = [];
    const visti = new Set();
    let i = 0;
    while (CARTE.length < 120 && i < 5000) {
        i++;
        const scena = kS[CARTE.length % kS.length];
        const sog = kG[r(kG.length)];
        if (visti.has(scena + sog)) continue;
        visti.add(scena + sog);
        const acc = r(3) === 0 ? 'nessuno' : kA[1 + r(kA.length - 1)];
        const amico = r(3) === 0 ? kG[r(kG.length)] : null;
        const extra = kE[1 + r(kE.length - 1)];
        const dim = kD[r(6) === 0 ? 0 : r(5) === 0 ? 2 : 1];
        const col = COLORI[r(COLORI.length)];
        const n = String(CARTE.length + 1).padStart(3, '0');
        const g = SOGG[sog];
        const nome = [g[0], ACC[acc][0], SCENE[scena].t, EXTRA[extra][0]].filter(Boolean).join(' ');
        const tag = Array.from(new Set([].concat(SCENE[scena].tag, g[1], ACC[acc][1], EXTRA[extra][1], GRANDE[dim][1])));
        CARTE.push({ id: 'm' + n, scena, sog, acc, extra, dim, col, nome, tag, x: 22 + r(30), flip: r(2) === 1, amico, col2: COLORI[r(COLORI.length)], v: r(1000) });
    }
    const out = { CARTE, SCENE, SOGG, ACC, EXTRA };
    if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.MONDI_CARTE = out;
})(typeof window !== 'undefined' ? window : this);
