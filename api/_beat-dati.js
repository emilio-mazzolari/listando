// Beat Battle: catalogo del gioco. Resta solo sul server: i telefoni ricevono domande e brani
// senza soluzioni, che arrivano solo alla rivelazione.
//
// DOMANDE: originali, su fatti musicali verificabili. d = difficoltà 1-3, g = genere, dec = decennio di riferimento.
// BRANI: composizioni originali create per Beat Battle. Titoli e artisti sono inventati; la melodia
// viene generata dal server in modo deterministico (stesso brano = stessa musica) e suonata sul telefono
// con un sintetizzatore. Nessun audio commerciale.

const GENERI = [['pop', 'Pop'], ['rock', 'Rock'], ['dance', 'Dance ed elettronica'], ['jazz', 'Jazz e swing'], ['cantautori', 'Cantautori e folk'], ['mondo', 'Ritmi dal mondo'], ['classica', 'Classica e lirica']];
const DECENNI = ['50', '60', '70', '80', '90', '00', '10', '20'];

// [domanda, [giusta, sbagliata, sbagliata, sbagliata], spiegazione, d, g, dec, categoria]
const D = [
    ['Quale strumento ha normalmente 88 tasti nella versione standard moderna?', ['Pianoforte', 'Violino', 'Flauto', 'Tromba'], 'Il pianoforte moderno ha 52 tasti bianchi e 36 neri: 88 in tutto.', 1, 'classica', null, 'Strumenti'],
    ['Quante corde ha un violino?', ['4', '5', '6', '7'], 'Il violino ha quattro corde accordate per quinte: sol, re, la, mi.', 1, 'classica', null, 'Strumenti'],
    ['Quante corde ha una chitarra classica standard?', ['6', '4', '7', '12'], 'La chitarra classica ha sei corde: mi, la, re, sol, si, mi.', 1, 'pop', null, 'Strumenti'],
    ['Quale di questi strumenti appartiene alla famiglia degli ottoni?', ['Tromba', 'Clarinetto', 'Oboe', 'Fagotto'], 'Clarinetto, oboe e fagotto sono legni; la tromba è un ottone.', 1, 'classica', null, 'Strumenti'],
    ['Il sassofono è fatto di metallo, ma a quale famiglia di strumenti appartiene?', ['Legni', 'Ottoni', 'Percussioni', 'Archi'], 'Conta come si produce il suono: il sassofono usa un\'ancia, come i legni.', 2, 'jazz', null, 'Strumenti'],
    ['Chi ha inventato il sassofono?', ['Adolphe Sax', 'Antonio Stradivari', 'Bartolomeo Cristofori', 'Theobald Böhm'], 'Il belga Adolphe Sax lo brevettò nel 1846, e lo strumento porta il suo nome.', 2, 'jazz', null, 'Strumenti'],
    ['Chi è considerato l\'inventore del pianoforte?', ['Bartolomeo Cristofori', 'Adolphe Sax', 'Giuseppe Verdi', 'Antonio Vivaldi'], 'Il padovano Bartolomeo Cristofori lo costruì a Firenze intorno al 1700.', 2, 'classica', null, 'Strumenti'],
    ['In quale città lavorava il celebre liutaio Antonio Stradivari?', ['Cremona', 'Venezia', 'Napoli', 'Torino'], 'Cremona è da secoli la capitale della liuteria: lì lavorarono Stradivari, Amati e Guarneri.', 1, 'classica', null, 'Strumenti'],
    ['Quante corde ha il basso elettrico più diffuso?', ['4', '5', '6', '3'], 'Il modello più comune ha quattro corde, accordate come le quattro più gravi della chitarra, un\'ottava sotto.', 2, 'rock', null, 'Strumenti'],
    ['Quale di questi strumenti si suona di solito con l\'archetto?', ['Violoncello', 'Arpa', 'Mandolino', 'Banjo'], 'Il violoncello è un arco; arpa, mandolino e banjo si pizzicano.', 1, 'classica', null, 'Strumenti'],
    ['Come si chiama il grande tamburo intonato dell\'orchestra, a forma di caldaia?', ['Timpano', 'Rullante', 'Gong', 'Tamburello'], 'Il timpano ha un pedale che tende la pelle e cambia la nota.', 2, 'classica', null, 'Strumenti'],
    ['In quale paese è nato il reggae, alla fine degli anni Sessanta?', ['Giamaica', 'Cuba', 'Brasile', 'Nigeria'], 'Il reggae nasce in Giamaica dall\'evoluzione di ska e rocksteady.', 1, 'mondo', '60', 'Generi'],
    ['In quale città è nato il jazz, all\'inizio del Novecento?', ['New Orleans', 'Chicago', 'Parigi', 'Londra'], 'New Orleans, crocevia di culture, è considerata la culla del jazz.', 1, 'jazz', null, 'Generi'],
    ['In quale paese è nata l\'opera lirica, alla fine del Cinquecento?', ['Italia', 'Francia', 'Austria', 'Germania'], 'I primi melodrammi nascono a Firenze intorno al 1600.', 1, 'classica', null, 'Generi'],
    ['La bossa nova è nata in quale paese?', ['Brasile', 'Argentina', 'Portogallo', 'Messico'], 'Nasce a Rio de Janeiro alla fine degli anni Cinquanta, mescolando samba e jazz.', 1, 'mondo', '50', 'Generi'],
    ['Il flamenco è tipico di quale regione?', ['Andalusia', 'Catalogna', 'Provenza', 'Sardegna'], 'Il flamenco è l\'arte musicale e di danza dell\'Andalusia, nel sud della Spagna.', 1, 'mondo', null, 'Generi'],
    ['In quale città nasce l\'hip hop, negli anni Settanta?', ['New York', 'Los Angeles', 'Detroit', 'Atlanta'], 'Nasce nel Bronx, ai party di quartiere dei primi anni Settanta.', 2, 'dance', '70', 'Generi'],
    ['Il grunge degli anni Novanta è legato soprattutto a quale città?', ['Seattle', 'Miami', 'Nashville', 'Boston'], 'Da Seattle venivano molte band simbolo del genere.', 2, 'rock', '90', 'Generi'],
    ['Il fado è la canzone tradizionale di quale paese?', ['Portogallo', 'Grecia', 'Irlanda', 'Spagna'], 'Il fado, malinconico e intenso, è nato a Lisbona ed è patrimonio UNESCO.', 1, 'mondo', null, 'Generi'],
    ['La musica techno ha una delle sue culle in quale città americana?', ['Detroit', 'San Francisco', 'Houston', 'Denver'], 'A metà degli anni Ottanta alcuni produttori di Detroit inventarono la techno.', 3, 'dance', '80', 'Generi'],
    ['Il tango è nato nell\'area del…', ['Río de la Plata', 'Mar dei Caraibi', 'Golfo del Messico', 'Mediterraneo'], 'Il tango nasce tra Buenos Aires e Montevideo, sulle rive del Río de la Plata.', 2, 'mondo', null, 'Generi'],
    ['Chi presentò "Nel blu dipinto di blu" al Festival di Sanremo del 1958?', ['Domenico Modugno', 'Claudio Villa', 'Adriano Celentano', 'Gino Paoli'], 'Modugno la cantò con Johnny Dorelli: vinse il Festival e girò il mondo come "Volare".', 1, 'cantautori', '50', 'Cantanti italiani'],
    ['Luciano Pavarotti era…', ['Un tenore', 'Un baritono', 'Un basso', 'Un controtenore'], 'Il modenese Luciano Pavarotti è stato uno dei tenori più famosi di sempre.', 1, 'classica', null, 'Cantanti italiani'],
    ['Quale cantautore era soprannominato "Faber"?', ['Fabrizio De André', 'Francesco Guccini', 'Lucio Dalla', 'Fabio Concato'], 'Il soprannome glielo diede l\'amico Paolo Villaggio, per la sua passione per le matite Faber-Castell.', 2, 'cantautori', '60', 'Cantanti italiani'],
    ['Con quale paroliere Lucio Battisti scrisse molti dei suoi successi?', ['Mogol', 'Pasquale Panella', 'Franco Battiato', 'Vasco Rossi'], 'Il sodalizio Mogol–Battisti ha dato decine di classici tra gli anni Sessanta e Ottanta.', 2, 'cantautori', '70', 'Cantanti italiani'],
    ['Con quale nome d\'arte è conosciuta Anna Maria Mazzini?', ['Mina', 'Milva', 'Ornella Vanoni', 'Patty Pravo'], 'Mina, "la tigre di Cremona", è una delle voci più celebri della musica italiana.', 2, 'pop', '60', 'Cantanti italiani'],
    ['In quale paese dell\'Appennino modenese è nato Vasco Rossi?', ['Zocca', 'Pavullo', 'Sassuolo', 'Vignola'], 'Vasco è nato a Zocca nel 1952.', 3, 'rock', '80', 'Cantanti italiani'],
    ['Con quale canzone Laura Pausini vinse tra le Nuove Proposte a Sanremo 1993?', ['La solitudine', 'Strani amori', 'Incancellabile', 'Non c\'è'], 'Con "La solitudine" la cantante di Solarolo iniziò una carriera internazionale.', 2, 'pop', '90', 'Cantanti italiani'],
    ['In quale anno i Måneskin hanno vinto l\'Eurovision Song Contest?', ['2021', '2019', '2022', '2018'], 'Hanno vinto nel 2021 a Rotterdam con "Zitti e buoni", dopo la vittoria a Sanremo.', 1, 'rock', '20', 'Cantanti italiani'],
    ['Chi ha vinto l\'Eurovision per l\'Italia nel 1990?', ['Toto Cutugno', 'Gigliola Cinquetti', 'Al Bano', 'Umberto Tozzi'], 'Toto Cutugno vinse con "Insieme: 1992"; la prima vittoria italiana era stata di Gigliola Cinquetti nel 1964.', 2, 'pop', '90', 'Festival'],
    ['Qual è il nome di battesimo di Zucchero?', ['Adelmo', 'Adriano', 'Amedeo', 'Arturo'], 'Il bluesman emiliano si chiama Adelmo Fornaciari.', 3, 'rock', '80', 'Cantanti italiani'],
    ['Con quale canzone Eros Ramazzotti vinse il Festival di Sanremo 1986?', ['Adesso tu', 'Terra promessa', 'Più bella cosa', 'Cose della vita'], '"Adesso tu" gli diede la vittoria tra i Big a soli 22 anni.', 3, 'pop', '80', 'Cantanti italiani'],
    ['Quale compositore italiano ha firmato le musiche dei western di Sergio Leone?', ['Ennio Morricone', 'Nino Rota', 'Nicola Piovani', 'Riz Ortolani'], 'Morricone ha vinto anche un Oscar nel 2016 per la colonna sonora di "The Hateful Eight".', 1, 'classica', '60', 'Cantanti italiani'],
    ['Chi ha composto l\'opera "La traviata"?', ['Giuseppe Verdi', 'Giacomo Puccini', 'Gioachino Rossini', 'Vincenzo Bellini'], 'Verdi la scrisse nel 1853, ispirandosi alla "Signora delle camelie".', 1, 'classica', null, 'Curiosità'],
    ['Chi ha composto la "Tosca"?', ['Giacomo Puccini', 'Giuseppe Verdi', 'Gaetano Donizetti', 'Pietro Mascagni'], 'Puccini la presentò a Roma nel 1900.', 2, 'classica', null, 'Curiosità'],
    ['Chi ha composto "Il barbiere di Siviglia"?', ['Gioachino Rossini', 'Wolfgang Amadeus Mozart', 'Giuseppe Verdi', 'Gaetano Donizetti'], 'Rossini lo scrisse nel 1816, in poche settimane.', 2, 'classica', null, 'Curiosità'],
    ['Chi ha composto "Le quattro stagioni"?', ['Antonio Vivaldi', 'Johann Sebastian Bach', 'Arcangelo Corelli', 'Georg Friedrich Händel'], 'Sono quattro concerti per violino del veneziano Antonio Vivaldi.', 1, 'classica', null, 'Curiosità'],
    ['In quale anno è uscito l\'album "Thriller" di Michael Jackson?', ['1982', '1979', '1987', '1991'], '"Thriller" uscì alla fine del 1982 ed è tra gli album più venduti di sempre.', 2, 'pop', '80', 'Anni degli album'],
    ['Chi era chiamato "il re del rock and roll"?', ['Elvis Presley', 'Chuck Berry', 'Little Richard', 'Buddy Holly'], 'Elvis Presley portò il rock and roll al grande pubblico negli anni Cinquanta.', 1, 'rock', '50', 'Cantanti internazionali'],
    ['Freddie Mercury era il cantante di quale gruppo?', ['Queen', 'The Who', 'Genesis', 'Deep Purple'], 'Freddie Mercury è stato la voce dei Queen dal 1970 al 1991.', 1, 'rock', '70', 'Gruppi'],
    ['Da quale città provenivano i Beatles?', ['Liverpool', 'Londra', 'Manchester', 'Dublino'], 'John, Paul, George e Ringo si formarono a Liverpool.', 1, 'pop', '60', 'Gruppi'],
    ['In quale anno è uscito l\'album "Abbey Road" dei Beatles?', ['1969', '1965', '1972', '1967'], 'Uscì nel 1969 e fu l\'ultimo registrato insieme dal gruppo.', 2, 'pop', '60', 'Anni degli album'],
    ['In quale anno è uscito "The Dark Side of the Moon" dei Pink Floyd?', ['1973', '1969', '1979', '1983'], 'Uscì nel 1973 e rimase per anni nella classifica americana.', 2, 'rock', '70', 'Anni degli album'],
    ['In quale anno è uscito l\'album "Nevermind" dei Nirvana?', ['1991', '1988', '1994', '1997'], 'Uscì nel 1991 e portò il grunge in tutto il mondo.', 2, 'rock', '90', 'Anni degli album'],
    ['Da quale paese provengono gli ABBA?', ['Svezia', 'Norvegia', 'Danimarca', 'Olanda'], 'Gli ABBA sono svedesi e vinsero l\'Eurovision del 1974.', 1, 'pop', '70', 'Gruppi'],
    ['Bob Marley era originario di quale paese?', ['Giamaica', 'Trinidad', 'Barbados', 'Haiti'], 'Bob Marley è il volto più famoso del reggae giamaicano.', 1, 'mondo', '70', 'Cantanti internazionali'],
    ['Quale compositore continuò a scrivere capolavori pur essendo diventato quasi completamente sordo?', ['Ludwig van Beethoven', 'Franz Schubert', 'Frédéric Chopin', 'Johannes Brahms'], 'Beethoven compose la Nona sinfonia quando era ormai quasi sordo.', 1, 'classica', null, 'Curiosità'],
    ['In quale città è nato Wolfgang Amadeus Mozart?', ['Salisburgo', 'Vienna', 'Praga', 'Monaco di Baviera'], 'Mozart nacque a Salisburgo nel 1756.', 1, 'classica', null, 'Curiosità'],
    ['Quale di queste opere è di Johann Sebastian Bach?', ['I Concerti brandeburghesi', 'Il flauto magico', 'La Primavera', 'Il lago dei cigni'], 'Bach dedicò i sei Concerti brandeburghesi al margravio di Brandeburgo nel 1721.', 2, 'classica', null, 'Curiosità'],
    ['In quale anno è uscito l\'album "21" di Adele?', ['2011', '2008', '2015', '2018'], 'Il titolo ricorda l\'età della cantante quando lo scrisse; uscì nel 2011.', 2, 'pop', '10', 'Anni degli album'],
    ['Chi è il cantante dei Rolling Stones?', ['Mick Jagger', 'Keith Richards', 'Roger Daltrey', 'Robert Plant'], 'Mick Jagger è la voce della band dal 1962.', 1, 'rock', '60', 'Gruppi'],
    ['Da quale paese provengono gli U2?', ['Irlanda', 'Scozia', 'Galles', 'Inghilterra'], 'Gli U2 si sono formati a Dublino nel 1976.', 1, 'rock', '80', 'Gruppi'],
    ['Quale artista ha pubblicato l\'album "Purple Rain" nel 1984?', ['Prince', 'Stevie Wonder', 'Lionel Richie', 'George Michael'], '"Purple Rain" era anche la colonna sonora dell\'omonimo film con Prince.', 2, 'pop', '80', 'Cantanti internazionali'],
    ['In quale città si svolge il Festival della canzone italiana?', ['Sanremo', 'Venezia', 'Napoli', 'Milano'], 'Il Festival si tiene a Sanremo, in Liguria, dal 1951.', 1, 'pop', null, 'Festival'],
    ['In quale anno si è svolta la prima edizione del Festival di Sanremo?', ['1951', '1946', '1958', '1964'], 'La prima edizione, nel 1951, fu vinta da Nilla Pizzi con "Grazie dei fiori".', 2, 'pop', '50', 'Festival'],
    ['In quale anno si è svolto il festival di Woodstock?', ['1969', '1967', '1971', '1965'], 'I tre giorni di "pace e musica" si tennero nell\'agosto del 1969.', 1, 'rock', '60', 'Festival'],
    ['In quale città si tenne la prima edizione dell\'Eurovision Song Contest, nel 1956?', ['Lugano', 'Londra', 'Parigi', 'Sanremo'], 'La prima edizione si svolse a Lugano, in Svizzera.', 3, 'pop', '50', 'Festival'],
    ['In quale città si svolge soprattutto Umbria Jazz?', ['Perugia', 'Terni', 'Assisi', 'Spoleto'], 'Dal 1973 Umbria Jazz porta ogni estate i grandi del jazz a Perugia.', 2, 'jazz', '70', 'Festival'],
    ['Il "Concertone" del Primo Maggio a Roma si tiene tradizionalmente in piazza…', ['San Giovanni in Laterano', 'del Popolo', 'Navona', 'di Spagna'], 'Dal 1990 il concerto si svolge di solito davanti alla basilica di San Giovanni.', 2, 'pop', '90', 'Festival'],
    ['In quale città si tiene la celebre stagione lirica all\'Arena?', ['Verona', 'Roma', 'Pola', 'Nîmes'], 'Il festival lirico dell\'Arena di Verona si tiene dal 1913.', 1, 'classica', null, 'Festival'],
    ['In quale città si trova il Teatro alla Scala?', ['Milano', 'Torino', 'Venezia', 'Genova'], 'La Scala fu inaugurata a Milano nel 1778.', 1, 'classica', null, 'Festival'],
    ['Quante sono le note della scala musicale (do, re, mi…)?', ['7', '8', '5', '12'], 'Do, re, mi, fa, sol, la, si: sette note, poi si ricomincia all\'ottava.', 1, 'classica', null, 'Curiosità'],
    ['Quale monaco diede il nome alle note (ut, re, mi…)?', ['Guido d\'Arezzo', 'Francesco d\'Assisi', 'Tommaso d\'Aquino', 'Benedetto da Norcia'], 'Guido d\'Arezzo prese le sillabe da un inno a san Giovanni; "ut" divenne poi "do".', 2, 'classica', null, 'Curiosità'],
    ['Quante linee ha il pentagramma?', ['5', '4', '6', '7'], 'Lo dice il nome: penta significa cinque.', 1, 'classica', null, 'Curiosità'],
    ['Che cosa indicano parole come "Andante", "Allegro" e "Presto"?', ['La velocità', 'Il volume', 'Lo strumento', 'La tonalità'], 'Sono indicazioni di tempo, cioè di quanto veloce suonare.', 1, 'classica', null, 'Curiosità'],
    ['Su uno spartito, che cosa indica la lettera "f"?', ['Forte', 'Fine', 'Flauto', 'Falsetto'], '"f" sta per forte; "p" per piano, cioè a basso volume.', 2, 'classica', null, 'Curiosità'],
    ['Quanti semitoni ci sono in un\'ottava?', ['12', '7', '8', '10'], 'Contando tasti bianchi e neri del pianoforte, un\'ottava ne ha 12.', 2, 'classica', null, 'Curiosità'],
    ['Che cosa significa la sigla BPM?', ['Battiti per minuto', 'Bassi per mixer', 'Brani per mese', 'Base per musica'], 'I BPM misurano il tempo: un brano dance va spesso intorno ai 120-128.', 1, 'dance', null, 'Curiosità'],
    ['Chi ha composto la musica dell\'inno nazionale italiano?', ['Michele Novaro', 'Goffredo Mameli', 'Giuseppe Verdi', 'Giacomo Puccini'], 'Goffredo Mameli scrisse il testo, Michele Novaro la musica, nel 1847.', 3, 'classica', null, 'Curiosità'],
    ['In quale anno arrivano nei negozi i primi CD musicali?', ['1982', '1975', '1990', '1969'], 'Il Compact Disc, sviluppato da Philips e Sony, debuttò nel 1982.', 2, 'pop', '80', 'Curiosità'],
    ['A quanti giri al minuto gira un disco LP?', ['33', '45', '78', '16'], 'L\'LP gira a 33 giri e un terzo; i singoli a 45.', 2, 'pop', '60', 'Curiosità'],
    ['Quale strumento suonava di solito Jimi Hendrix?', ['La chitarra elettrica', 'La batteria', 'Il basso', 'Le tastiere'], 'Hendrix è considerato uno dei più grandi chitarristi rock.', 1, 'rock', '60', 'Cantanti internazionali'],
    ['Il "Trillo del diavolo" è una sonata per quale strumento?', ['Violino', 'Pianoforte', 'Flauto', 'Organo'], 'È una celebre sonata per violino di Giuseppe Tartini.', 3, 'classica', null, 'Strumenti'],
    ['Quale cantante è soprannominata "la regina del pop"?', ['Madonna', 'Whitney Houston', 'Cher', 'Tina Turner'], 'Madonna è chiamata "Queen of Pop" fin dagli anni Ottanta.', 1, 'pop', '80', 'Cantanti internazionali'],
    ['Louis Armstrong era famoso come cantante e come suonatore di…', ['Tromba', 'Sassofono', 'Pianoforte', 'Contrabbasso'], 'Il suo soprannome era "Satchmo" ed era un trombettista straordinario.', 1, 'jazz', '50', 'Cantanti internazionali']
];
const DOMANDE = D.map((x, i) => ({ id: 'q' + (i + 1), q: x[0], opts: x[1], spieg: x[2], d: x[3], g: x[4], dec: x[5], cat: x[6] }));

// ─── brani originali ───
// [id, titolo, artista, genere, stile del decennio, lingua, difficoltà, parole chiave, varianti accettate]
const B = [
    ['b01', 'Onde di Settembre', 'I Fari Spenti', 'pop', '80', 'it', 1, ['mare', 'estate', 'onde'], []],
    ['b02', 'Lampioni in Fila', 'Nina Vela', 'cantautori', '70', 'it', 2, ['notte', 'città', 'strada'], ['lampioni']],
    ['b03', 'Girasole Elettrico', 'Orchestra Nebbiolina', 'dance', '90', 'it', 1, ['sole', 'estate', 'fiore'], ['girasole']],
    ['b04', 'Treno per Domani', 'I Passi Lenti', 'rock', '70', 'it', 1, ['viaggio', 'strada', 'sogno'], []],
    ['b05', 'Pioggia sul Tetto', 'Duo Ciliegia', 'jazz', '50', 'it', 2, ['pioggia', 'casa'], []],
    ['b06', 'Cuore a Pedali', 'Mister Ottobre', 'pop', '60', 'it', 1, ['cuore', 'strada', 'amore'], []],
    ['b07', 'Vento di Ponente', 'Le Vele Rosse', 'cantautori', '70', 'it', 2, ['vento', 'mare'], []],
    ['b08', 'Notte Fosforescente', 'DJ Pistacchio', 'dance', '00', 'it', 1, ['notte', 'città', 'ballo'], []],
    ['b09', 'Sabbia nelle Tasche', 'I Gabbiani Elettrici', 'mondo', '80', 'it', 2, ['estate', 'mare', 'sole'], []],
    ['b10', 'Tetti di Rame', 'Nina Vela', 'cantautori', '80', 'it', 3, ['città', 'sole', 'casa'], []],
    ['b11', 'Midnight Bicycle', 'Lemon Satellites', 'pop', '80', 'en', 2, ['notte', 'strada', 'viaggio'], ['bicicletta di mezzanotte']],
    ['b12', 'Sogno di Cartone', 'Banda Merlino', 'pop', '60', 'it', 2, ['sogno', 'casa'], []],
    ['b13', 'Temporale d\'Agosto', 'I Passi Lenti', 'rock', '90', 'it', 2, ['pioggia', 'estate', 'vento'], ['temporale di agosto']],
    ['b14', 'Giostre al Chiaro di Luna', 'Orchestra Nebbiolina', 'jazz', '50', 'it', 2, ['luna', 'notte', 'sogno', 'città'], ['giostre al chiaro di luna']],
    ['b15', 'Stelle a Colazione', 'Duo Ciliegia', 'pop', '00', 'it', 1, ['stelle', 'notte', 'sogno'], []],
    ['b16', 'Neve sul Lungomare', 'Le Vele Rosse', 'cantautori', '80', 'it', 3, ['neve', 'mare', 'inverno'], []],
    ['b17', 'Fuoco di Bambù', 'Mister Ottobre', 'mondo', '90', 'it', 2, ['fuoco', 'amore', 'ballo'], ['fuoco di bambu']],
    ['b18', 'La Casa sull\'Albero', 'Banda Merlino', 'cantautori', '70', 'it', 1, ['casa', 'sogno'], ['casa sull albero']],
    ['b19', 'Valzer del Lampionaio', 'Orchestra Nebbiolina', 'classica', '50', 'it', 3, ['notte', 'strada', 'ballo'], []],
    ['b20', 'Rally di Mezzanotte', 'DJ Pistacchio', 'dance', '10', 'it', 2, ['notte', 'strada', 'viaggio'], []],
    ['b21', 'Cielo in Bicicletta', 'Nina Vela', 'pop', '10', 'it', 1, ['sole', 'strada', 'vento'], []],
    ['b22', 'Amore in Ritardo', 'I Fari Spenti', 'pop', '90', 'it', 1, ['amore', 'cuore', 'tempo'], []],
    ['b23', 'Orologio di Sabbia', 'Le Vele Rosse', 'rock', '80', 'it', 3, ['tempo', 'mare'], ['orologio']],
    ['b24', 'Fiori di Gesso', 'Duo Ciliegia', 'jazz', '60', 'it', 3, ['fiore', 'amore'], []],
    ['b25', 'Summer Postcard', 'Lemon Satellites', 'rock', '60', 'en', 2, ['estate', 'mare', 'sole'], ['cartolina d estate']],
    ['b26', 'Danza della Pioggia Gentile', 'I Gabbiani Elettrici', 'mondo', '80', 'it', 3, ['pioggia', 'ballo'], ['danza della pioggia']],
    ['b27', 'Polvere di Luna Blu', 'Mister Ottobre', 'jazz', '50', 'it', 2, ['luna', 'notte', 'sogno'], ['polvere di luna']],
    ['b28', 'Strade di Neon', 'DJ Pistacchio', 'dance', '80', 'it', 2, ['città', 'notte', 'strada'], []],
    ['b29', 'Il Mio Vento', 'Banda Merlino', 'cantautori', '00', 'it', 2, ['vento', 'casa'], ['mio vento']],
    ['b30', 'Ultimo Ballo d\'Estate', 'I Fari Spenti', 'dance', '00', 'it', 1, ['ballo', 'estate', 'notte'], ['ultimo ballo']],
    ['b31', 'Scintille sul Mare', 'I Gabbiani Elettrici', 'mondo', '10', 'it', 2, ['fuoco', 'mare', 'estate'], []],
    ['b32', 'Tempo di Ciliegie', 'Duo Ciliegia', 'jazz', '60', 'it', 1, ['tempo', 'estate', 'fiore'], []],
    ['b33', 'Inverno a Vapore', 'I Passi Lenti', 'rock', '10', 'it', 3, ['inverno', 'neve', 'viaggio', 'casa'], []],
    ['b34', 'Notturno per Gatti', 'Orchestra Nebbiolina', 'classica', '20', 'it', 2, ['notte', 'luna', 'casa'], ['notturno']],
    ['b35', 'Cuori di Carta Velina', 'Nina Vela', 'cantautori', '20', 'it', 3, ['cuore', 'amore', 'vento'], ['cuori di carta']],
    ['b36', 'Marea Alta', 'Lemon Satellites', 'dance', '20', 'it', 2, ['mare', 'notte', 'ballo'], []]
];
const PROVENIENZA = 'Composizione originale creata per Beat Battle (Listando): melodia e arrangiamento generati dal programma. Uso libero nell\'app.';
const BRANI = B.map(x => ({ id: x[0], titolo: x[1], artista: x[2], genere: x[3], dec: x[4], lingua: x[5], d: x[6], parole: x[7], varianti: x[8], anno: 2026, provenienza: PROVENIENZA, estratti: [3, 6, 10] }));
const ARTISTI = [...new Set(BRANI.map(b => b.artista))];

const PAROLE = ['sole', 'notte', 'mare', 'cuore', 'strada', 'sogno', 'estate', 'pioggia', 'città', 'vento', 'luna', 'stelle', 'amore', 'viaggio', 'fuoco', 'neve', 'casa', 'tempo', 'ballo', 'fiore', 'inverno']
    .filter(p => BRANI.filter(b => b.parole.includes(p)).length >= 1 && BRANI.filter(b => !b.parole.includes(p)).length >= 3);

// ─── generatore di musica ───
// Ogni genere ha tempo, scala, giro di accordi, strumenti e ritmo; il seme del brano decide la melodia.
const STILI = {
    pop: { bpm: [100, 120], scala: [0, 2, 4, 5, 7, 9, 11], giri: [[0, 4, 5, 3], [0, 5, 3, 4], [5, 3, 0, 4]], misura: 4, lead: 'square', basso: 'ottave', batt: 'pop', acc: 'pad' },
    rock: { bpm: [120, 145], scala: [0, 2, 3, 5, 7, 8, 10], giri: [[0, 6, 5, 6], [0, 3, 4, 3], [0, 5, 6, 4]], misura: 4, lead: 'sawtooth', basso: 'otto', batt: 'rock', acc: 'power' },
    dance: { bpm: [122, 128], scala: [0, 2, 3, 5, 7, 8, 10], giri: [[0, 5, 2, 6], [0, 3, 5, 6], [5, 3, 0, 6]], misura: 4, lead: 'square', basso: 'contro', batt: 'dance', acc: 'stab' },
    jazz: { bpm: [96, 132], scala: [0, 2, 4, 5, 7, 9, 10], giri: [[1, 4, 0, 5], [0, 5, 1, 4], [3, 2, 1, 0]], misura: 4, lead: 'sine', basso: 'walking', batt: 'swing', acc: 'jazz', swing: true },
    cantautori: { bpm: [84, 104], scala: [0, 2, 4, 5, 7, 9, 11], giri: [[0, 3, 4, 0], [0, 5, 3, 4], [5, 4, 3, 4]], misura: 4, lead: 'triangle', basso: 'tonica', batt: 'leggera', acc: 'arpeggio' },
    mondo: { bpm: [76, 96], scala: [0, 2, 4, 5, 7, 9, 10], giri: [[0, 3, 4, 3], [0, 4, 3, 4], [5, 3, 0, 4]], misura: 4, lead: 'triangle', basso: 'reggae', batt: 'reggae', acc: 'levare' },
    classica: { bpm: [138, 168], scala: [0, 2, 4, 5, 7, 9, 11], giri: [[0, 4, 4, 0], [0, 3, 4, 0], [5, 1, 4, 0]], misura: 3, lead: 'triangle', basso: 'valzer', batt: 'nessuna', acc: 'valzer' }
};
// generatore pseudo-casuale con seme (deterministico)
function semeDi(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seme) { let s = seme || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) / 16777216; }; }

// ritmi di due battute: durate in ottavi (somma = 2 × misura × 2)
const RITMI4 = [[2, 2, 1, 1, 2, 2, 2, 2, 2], [1, 1, 2, 1, 1, 2, 2, 1, 1, 4], [3, 1, 2, 2, 3, 1, 4], [2, 1, 1, 2, 2, 2, 1, 1, 4], [1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 4], [2, 2, 2, 2, 1, 1, 1, 1, 4], [4, 2, 2, 3, 1, 4], [1, 2, 1, 2, 2, 1, 2, 1, 4]];
const RITMI3 = [[2, 2, 2, 4, 2], [4, 1, 1, 2, 2, 2], [2, 1, 1, 2, 4, 2], [3, 1, 2, 6]];

function componi(brano) {
    const st = STILI[brano.genere];
    const r = rng(semeDi(brano.id + brano.titolo));
    const pick = a => a[Math.floor(r() * a.length)];
    const bpm = Math.round(st.bpm[0] + r() * (st.bpm[1] - st.bpm[0]));
    const radice = 55 + Math.floor(r() * 9); // tonalità tra sol e mi♭ della quarta ottava
    const giro = pick(st.giri);
    const sc = st.scala;
    const ott = 60 / bpm / 2; // durata di un ottavo
    const misura = st.misura;
    const nota = grado => { const o = Math.floor(grado / 7); return radice + 12 * o + sc[((grado % 7) + 7) % 7]; };
    const accordo = g => [nota(g), nota(g + 2), nota(g + 4)];
    // motivo: due battute; la melodia cammina sui gradi, con salti piccoli e finale su una nota dell'accordo
    const motivo = (base) => {
        const ritmo = pick(misura === 3 ? RITMI3 : RITMI4);
        const note = []; let g = base;
        ritmo.forEach((d, i) => {
            if (i > 0) { const passo = pick([-2, -1, -1, 0, 1, 1, 2, 3, -3]); g = Math.max(base - 4, Math.min(base + 6, g + passo)); }
            note.push([g, d, r() < .1 && i > 0 && i < ritmo.length - 1]);
        });
        return note;
    };
    const A = motivo(giro[0] + 7 * 0 + 2), B = motivo(giro[2] + 4);
    const varia = (m, fin) => m.map((x, i) => i === m.length - 1 ? [fin, x[1], false] : x);
    const frasi = [A, varia(A, giro[0] + 0), B, varia(A, giro[0])];
    const m = [], bs = [], c = [], d = [];
    const battuta = misura * 2 * ott; // in secondi
    let t = 0, bat = 0;
    const totBattute = Math.max(8, Math.ceil(15 / battuta / 2) * 2);
    for (let k = 0; bat < totBattute; k++) {
        const frase = frasi[k % 4];
        let tt = t;
        for (const [g, dur, pausa] of frase) {
            const sw = st.swing && Math.round(tt / ott) % 2 === 0 && dur === 1 ? ott * .33 : 0;
            if (!pausa) m.push([+tt.toFixed(3), nota(g + 7), +(dur * ott * .92 + sw).toFixed(3)]);
            tt += dur * ott;
        }
        for (let b = 0; b < 2; b++) {
            const tb = t + b * battuta, gr = giro[(bat + b) % giro.length];
            const acc = accordo(gr);
            const fond = acc[0] - 24;
            // basso
            if (st.basso === 'ottave') for (let i = 0; i < misura * 2; i++) bs.push([+(tb + i * ott).toFixed(3), i % 2 ? fond + 12 : fond, +(ott * .9).toFixed(3)]);
            else if (st.basso === 'otto') for (let i = 0; i < misura * 2; i++) bs.push([+(tb + i * ott).toFixed(3), fond, +(ott * .85).toFixed(3)]);
            else if (st.basso === 'contro') for (let i = 0; i < misura; i++) bs.push([+(tb + i * 2 * ott + ott).toFixed(3), fond + 12, +(ott * .8).toFixed(3)]);
            else if (st.basso === 'walking') for (let i = 0; i < misura; i++) bs.push([+(tb + i * 2 * ott).toFixed(3), [acc[0], acc[1], acc[2], acc[1] + 1][i] - 24, +(ott * 1.8).toFixed(3)]);
            else if (st.basso === 'tonica') { bs.push([+tb.toFixed(3), fond, +(ott * 3.6).toFixed(3)]); bs.push([+(tb + 4 * ott).toFixed(3), acc[2] - 24, +(ott * 3.6).toFixed(3)]); }
            else if (st.basso === 'reggae') { bs.push([+tb.toFixed(3), fond, +(ott * 1.5).toFixed(3)]); bs.push([+(tb + 3 * ott).toFixed(3), fond + 7, +(ott).toFixed(3)]); bs.push([+(tb + 5 * ott).toFixed(3), fond + 12, +(ott * 1.5).toFixed(3)]); }
            else if (st.basso === 'valzer') bs.push([+tb.toFixed(3), fond, +(ott * 1.8).toFixed(3)]);
            // accordi
            if (st.acc === 'pad') c.push([+tb.toFixed(3), acc, +(battuta * .95).toFixed(3)]);
            else if (st.acc === 'power') c.push([+tb.toFixed(3), [acc[0] - 12, acc[0] - 5], +(battuta * .95).toFixed(3)]);
            else if (st.acc === 'stab') for (let i = 0; i < misura; i++) c.push([+(tb + i * 2 * ott + ott).toFixed(3), acc, +(ott * .5).toFixed(3)]);
            else if (st.acc === 'jazz') { c.push([+tb.toFixed(3), [acc[0], acc[1], acc[2], acc[0] + 10], +(ott * 1.5).toFixed(3)]); c.push([+(tb + 5 * ott).toFixed(3), [acc[0], acc[1], acc[2], acc[0] + 10], +(ott * 1).toFixed(3)]); }
            else if (st.acc === 'arpeggio') for (let i = 0; i < misura * 2; i++) c.push([+(tb + i * ott).toFixed(3), [[acc[0], acc[1], acc[2], acc[1]][i % 4] - 12], +(ott * 1.6).toFixed(3)]);
            else if (st.acc === 'levare') for (let i = 0; i < misura; i++) c.push([+(tb + i * 2 * ott + ott).toFixed(3), acc, +(ott * .4).toFixed(3)]);
            else if (st.acc === 'valzer') for (let i = 1; i < 3; i++) c.push([+(tb + i * 2 * ott).toFixed(3), acc, +(ott * .8).toFixed(3)]);
            // batteria: k cassa, s rullante, h charleston
            for (let i = 0; i < misura * 2; i++) {
                const ti = +(tb + i * ott).toFixed(3);
                const bt = st.batt;
                if (bt === 'pop') { if (i === 0 || i === 4 || i === 5) d.push([ti, 'k']); if (i === 2 || i === 6) d.push([ti, 's']); d.push([ti, 'h']); }
                else if (bt === 'rock') { if (i === 0 || i === 3 || i === 4) d.push([ti, 'k']); if (i === 2 || i === 6) d.push([ti, 's']); d.push([ti, 'h']); }
                else if (bt === 'dance') { if (i % 2 === 0) d.push([ti, 'k']); else d.push([ti, 'h']); if (i === 2 || i === 6) d.push([ti, 's']); }
                else if (bt === 'swing') { if (i % 2 === 0) d.push([ti, 'h']); if (i === 2 || i === 6) d.push([ti, 'h']); if (i === 0) d.push([ti, 'k']); }
                else if (bt === 'leggera') { if (i === 0) d.push([ti, 'k']); if (i === 4) d.push([ti, 's']); if (i % 2 === 0) d.push([ti, 'h']); }
                else if (bt === 'reggae') { if (i === 4) { d.push([ti, 'k']); d.push([ti, 's']); } if (i % 2 === 1) d.push([ti, 'h']); }
            }
        }
        t += 2 * battuta; bat += 2;
    }
    return { bpm, gen: brano.genere, dur: +t.toFixed(2), m, b: bs, c, d };
}
// estratto: solo gli eventi che partono entro "sec" secondi
function estratto(arr, sec) {
    const f = a => a.filter(x => x[0] < sec);
    return { bpm: arr.bpm, gen: arr.gen, dur: Math.min(sec, arr.dur), m: f(arr.m), b: f(arr.b), c: f(arr.c), d: f(arr.d) };
}
const _cache = {};
function musica(id, sec) {
    const br = BRANI.find(b => b.id === id); if (!br) return null;
    const a = _cache[id] || (_cache[id] = componi(br));
    return sec ? estratto(a, sec) : a;
}

// confronto tolleranto delle risposte scritte: maiuscole, accenti, spazi, articoli, un errore di battitura
function norma(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ')
        .replace(/\b(il|lo|la|i|gli|le|l|un|una|the|a|di|del|della|dei|d)\b/g, ' ').replace(/\s+/g, '').trim();
}
function distanza(a, b) {
    const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
        const cur = [i];
        for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = cur;
    }
    return prev[n];
}
function simile(scritto, giusti) {
    const s = norma(scritto); if (s.length < 2) return false;
    return giusti.some(g => { const x = norma(g); if (!x) return false; if (s === x) return true; const tol = x.length > 10 ? 2 : x.length > 4 ? 1 : 0; return distanza(s, x) <= tol; });
}

module.exports = { GENERI, DECENNI, DOMANDE, BRANI, ARTISTI, PAROLE, STILI, musica, simile, norma, componi };
