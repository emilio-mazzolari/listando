// Beat Battle: catalogo del gioco. Resta solo sul server: i telefoni ricevono domande e brani
// senza soluzioni, che arrivano solo alla rivelazione.
//
// DOMANDE: originali, su fatti musicali verificabili. d = difficoltà 1-3, g = genere, dec = decennio di riferimento.
// CANZONI: titoli di canzoni famose, usati solo come testo (mimica e parole). La musica non passa dall'app:
// nell'ascolto dal vivo la fa partire un giocatore dal proprio telefono o dalla propria cassa.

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

// ─── canzoni famose (solo titoli, per mimica e parole: nessun audio, nessun testo delle canzoni) ───
// [titolo, artista, anno, lingua, parole chiave]
const C = [
    ['Nel blu dipinto di blu', 'Domenico Modugno', 1958, 'it', ['cielo', 'sogno']],
    ['Azzurro', 'Adriano Celentano', 1968, 'it', ['estate', 'cielo']],
    ['Il cielo in una stanza', 'Mina', 1960, 'it', ['cielo', 'amore', 'casa']],
    ['Albachiara', 'Vasco Rossi', 1979, 'it', ['amore']],
    ['Vita spericolata', 'Vasco Rossi', 1983, 'it', ['viaggio', 'strada']],
    ['La canzone del sole', 'Lucio Battisti', 1971, 'it', ['sole', 'mare', 'amore']],
    ['Emozioni', 'Lucio Battisti', 1970, 'it', ['strada', 'cielo']],
    ['Caruso', 'Lucio Dalla', 1986, 'it', ['mare', 'notte', 'amore']],
    ['L\'anno che verrà', 'Lucio Dalla', 1979, 'it', ['tempo']],
    ['Sapore di sale', 'Gino Paoli', 1963, 'it', ['mare', 'estate', 'sole']],
    ['Il ragazzo della via Gluck', 'Adriano Celentano', 1966, 'it', ['città', 'casa', 'strada']],
    ['Felicità', 'Al Bano e Romina Power', 1982, 'it', ['amore']],
    ['L\'italiano', 'Toto Cutugno', 1983, 'it', ['città']],
    ['Una lunga storia d\'amore', 'Gino Paoli', 1984, 'it', ['amore']],
    ['La solitudine', 'Laura Pausini', 1993, 'it', ['amore']],
    ['Certe notti', 'Ligabue', 1995, 'it', ['notte', 'strada']],
    ['Il mare d\'inverno', 'Loredana Bertè', 1983, 'it', ['mare', 'inverno']],
    ['Sere nere', 'Tiziano Ferro', 2003, 'it', ['notte', 'amore']],
    ['Zitti e buoni', 'Måneskin', 2021, 'it', []],
    ['Soldi', 'Mahmood', 2019, 'it', []],
    ['Ti amo', 'Umberto Tozzi', 1977, 'it', ['amore']],
    ['Gloria', 'Umberto Tozzi', 1979, 'it', []],
    ['Bella senz\'anima', 'Riccardo Cocciante', 1974, 'it', ['amore']],
    ['Margherita', 'Riccardo Cocciante', 1976, 'it', ['fiore', 'amore']],
    ['Notte prima degli esami', 'Antonello Venditti', 1984, 'it', ['notte']],
    ['La donna cannone', 'Francesco De Gregori', 1983, 'it', ['cielo', 'amore']],
    ['Il pescatore', 'Fabrizio De André', 1970, 'it', ['mare', 'sole']],
    ['Bocca di rosa', 'Fabrizio De André', 1967, 'it', ['fiore', 'amore']],
    ['Più bella cosa', 'Eros Ramazzotti', 1996, 'it', ['amore']],
    ['Mi sono innamorato di te', 'Luigi Tenco', 1962, 'it', ['amore']],
    ['Senza fine', 'Gino Paoli', 1961, 'it', ['amore', 'tempo']],
    ['Un\'estate al mare', 'Giuni Russo', 1982, 'it', ['estate', 'mare', 'sole']],
    ['Vamos a la playa', 'Righeira', 1983, 'it', ['estate', 'mare', 'sole']],
    ['L\'estate sta finendo', 'Righeira', 1985, 'it', ['estate', 'tempo']],
    ['Sarà perché ti amo', 'Ricchi e Poveri', 1981, 'it', ['amore']],
    ['Cuore', 'Rita Pavone', 1963, 'it', ['cuore', 'amore']],
    ['Il cuore è uno zingaro', 'Nicola Di Bari', 1971, 'it', ['cuore', 'viaggio']],
    ['Sotto questo sole', 'Francesco Baccini e Ladri di Biciclette', 1990, 'it', ['sole', 'estate']],
    ['Mare mare', 'Luca Carboni', 1992, 'it', ['mare', 'estate']],
    ['Ci vuole un fiore', 'Sergio Endrigo', 1974, 'it', ['fiore']],
    ['Il tempo se ne va', 'Adriano Celentano', 1980, 'it', ['tempo']],
    ['Strada facendo', 'Claudio Baglioni', 1981, 'it', ['strada', 'viaggio']],
    ['Questo piccolo grande amore', 'Claudio Baglioni', 1972, 'it', ['amore']],
    ['Città vuota', 'Mina', 1963, 'it', ['città', 'notte']],
    ['Grande grande grande', 'Mina', 1972, 'it', ['amore']],
    ['Vento d\'estate', 'Max Gazzè e Niccolò Fabi', 1998, 'it', ['vento', 'estate']],
    ['Buonanotte fiorellino', 'Francesco De Gregori', 1975, 'it', ['notte', 'fiore']],
    ['Sogna ragazzo sogna', 'Roberto Vecchioni', 1999, 'it', ['sogno']],
    ['Luna', 'Gianni Togni', 1980, 'it', ['luna', 'notte']],
    ['Fuoco nel fuoco', 'Eros Ramazzotti', 2000, 'it', ['fuoco', 'amore']],
    ['La casa in riva al mare', 'Lucio Dalla', 1971, 'it', ['casa', 'mare']],
    ['Ballo ballo', 'Raffaella Carrà', 1980, 'it', ['ballo']],
    ['La pioggia', 'Gigliola Cinquetti', 1969, 'it', ['pioggia']],
    ['Estate', 'Bruno Martino', 1960, 'it', ['estate']],
    ['Inverno', 'Fabrizio De André', 1968, 'it', ['inverno']],
    ['Gli ostacoli del cuore', 'Elisa', 2006, 'it', ['cuore']],
    ['Yesterday', 'The Beatles', 1965, 'en', ['tempo']],
    ['Let It Be', 'The Beatles', 1970, 'en', []],
    ['Here Comes the Sun', 'The Beatles', 1969, 'en', ['sole']],
    ['Hey Jude', 'The Beatles', 1968, 'en', []],
    ['Yellow Submarine', 'The Beatles', 1966, 'en', ['mare']],
    ['Bohemian Rhapsody', 'Queen', 1975, 'en', []],
    ['We Will Rock You', 'Queen', 1977, 'en', []],
    ['Don\'t Stop Me Now', 'Queen', 1978, 'en', []],
    ['Imagine', 'John Lennon', 1971, 'en', ['sogno', 'cielo']],
    ['Billie Jean', 'Michael Jackson', 1983, 'en', ['ballo']],
    ['Thriller', 'Michael Jackson', 1982, 'en', ['notte']],
    ['Like a Virgin', 'Madonna', 1984, 'en', ['amore']],
    ['Dancing Queen', 'ABBA', 1976, 'en', ['ballo']],
    ['Waterloo', 'ABBA', 1974, 'en', ['amore']],
    ['Hotel California', 'Eagles', 1976, 'en', ['notte', 'strada', 'viaggio']],
    ['Stairway to Heaven', 'Led Zeppelin', 1971, 'en', ['cielo']],
    ['Smells Like Teen Spirit', 'Nirvana', 1991, 'en', []],
    ['Purple Rain', 'Prince', 1984, 'en', ['pioggia']],
    ['Wonderwall', 'Oasis', 1995, 'en', []],
    ['Africa', 'Toto', 1982, 'en', ['pioggia', 'viaggio']],
    ['I Will Survive', 'Gloria Gaynor', 1978, 'en', []],
    ['Stayin\' Alive', 'Bee Gees', 1977, 'en', ['ballo', 'città']],
    ['Night Fever', 'Bee Gees', 1977, 'en', ['notte', 'ballo']],
    ['Hallelujah', 'Leonard Cohen', 1984, 'en', []],
    ['Shape of You', 'Ed Sheeran', 2017, 'en', ['amore', 'ballo']],
    ['Rolling in the Deep', 'Adele', 2010, 'en', ['cuore']],
    ['Someone Like You', 'Adele', 2011, 'en', ['amore']],
    ['Despacito', 'Luis Fonsi', 2017, 'es', ['ballo', 'estate']],
    ['Macarena', 'Los del Río', 1993, 'es', ['ballo', 'estate']],
    ['La Bamba', 'Ritchie Valens', 1958, 'es', ['ballo']],
    ['Summer of \'69', 'Bryan Adams', 1984, 'en', ['estate']],
    ['Walking on Sunshine', 'Katrina and the Waves', 1985, 'en', ['sole']],
    ['Singin\' in the Rain', 'Gene Kelly', 1952, 'en', ['pioggia']],
    ['November Rain', 'Guns N\' Roses', 1991, 'en', ['pioggia']],
    ['Blowin\' in the Wind', 'Bob Dylan', 1963, 'en', ['vento']],
    ['Wind of Change', 'Scorpions', 1990, 'en', ['vento']],
    ['Fly Me to the Moon', 'Frank Sinatra', 1964, 'en', ['luna', 'stelle']],
    ['Strangers in the Night', 'Frank Sinatra', 1966, 'en', ['notte', 'amore']],
    ['New York, New York', 'Frank Sinatra', 1980, 'en', ['città']],
    ['Moon River', 'Henry Mancini', 1961, 'en', ['luna']],
    ['Highway to Hell', 'AC/DC', 1979, 'en', ['strada', 'viaggio']],
    ['Hit the Road Jack', 'Ray Charles', 1961, 'en', ['strada', 'viaggio']],
    ['A Sky Full of Stars', 'Coldplay', 2014, 'en', ['stelle', 'cielo']],
    ['Viva la Vida', 'Coldplay', 2008, 'en', []],
    ['Firework', 'Katy Perry', 2010, 'en', ['fuoco']],
    ['Girl on Fire', 'Alicia Keys', 2012, 'en', ['fuoco']],
    ['Last Christmas', 'Wham!', 1984, 'en', ['inverno', 'cuore']],
    ['Dream On', 'Aerosmith', 1973, 'en', ['sogno']],
    ['Sweet Dreams (Are Made of This)', 'Eurythmics', 1983, 'en', ['sogno']],
    ['Heart of Glass', 'Blondie', 1979, 'en', ['cuore']],
    ['Time After Time', 'Cyndi Lauper', 1984, 'en', ['tempo']],
    ['Dancing in the Dark', 'Bruce Springsteen', 1984, 'en', ['ballo', 'notte']],
    ['Sweet Home Alabama', 'Lynyrd Skynyrd', 1974, 'en', ['casa']],
    ['Our House', 'Madness', 1982, 'en', ['casa']],
    ['Beyond the Sea', 'Bobby Darin', 1959, 'en', ['mare']],
    ['Love Me Tender', 'Elvis Presley', 1956, 'en', ['amore']],
    ['Can\'t Help Falling in Love', 'Elvis Presley', 1961, 'en', ['amore']],
    ['Flowers', 'Miley Cyrus', 2023, 'en', ['fiore']]
];
const CANZONI = C.map((x, i) => ({ id: 'c' + (i + 1), titolo: x[0], artista: x[1], anno: x[2], lingua: x[3], parole: x[4] }));
const PAROLE = ['sole', 'notte', 'mare', 'cuore', 'strada', 'sogno', 'estate', 'pioggia', 'città', 'vento', 'luna', 'stelle', 'amore', 'viaggio', 'fuoco', 'casa', 'tempo', 'ballo', 'fiore', 'inverno', 'cielo']
    .filter(p => CANZONI.some(c => c.parole.includes(p)));
// forme della parola accettate in un titolo scritto (anche in inglese)
const FORME = {
    sole: ['sole', 'soli', 'sun', 'sunshine', 'sol'], notte: ['notte', 'notti', 'night', 'nights', 'noche'], mare: ['mare', 'mari', 'sea', 'ocean', 'mar', 'playa'],
    cuore: ['cuore', 'cuori', 'heart', 'hearts', 'corazon'], strada: ['strada', 'strade', 'via', 'road', 'street', 'highway'], sogno: ['sogno', 'sogni', 'sogna', 'sognare', 'dream', 'dreams', 'sueno'],
    estate: ['estate', 'estati', 'summer', 'verano'], pioggia: ['pioggia', 'piove', 'rain', 'lluvia'], città: ['citta', 'city', 'town', 'ciudad'], vento: ['vento', 'venti', 'wind', 'viento'],
    luna: ['luna', 'moon'], stelle: ['stelle', 'stella', 'star', 'stars', 'estrella'], amore: ['amore', 'amori', 'amo', 'love', 'amor'], viaggio: ['viaggio', 'viaggi', 'viaggiare', 'travel', 'journey', 'trip'],
    fuoco: ['fuoco', 'fuochi', 'fire', 'fuego'], casa: ['casa', 'case', 'home', 'house'], tempo: ['tempo', 'time', 'tiempo'], ballo: ['ballo', 'balli', 'ballare', 'balla', 'dance', 'dancing', 'baila', 'bailar'],
    fiore: ['fiore', 'fiori', 'fiorellino', 'flower', 'flowers', 'flor'], inverno: ['inverno', 'winter', 'invierno'], cielo: ['cielo', 'cieli', 'sky', 'heaven']
};
function contieneParola(testo, parola) {
    const parole = String(testo || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
    const forme = FORME[parola] || [parola];
    return parole.some(w => forme.includes(w));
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

module.exports = { GENERI, DECENNI, DOMANDE, CANZONI, PAROLE, simile, norma, contieneParola };
