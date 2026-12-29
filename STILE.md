# Stile Listando

Regole grafiche valide per **ogni** pagina dell'app. Le funzioni non c'entrano: qui si parla solo di aspetto.

## Principi
- **Tutto originale Listando.** Niente emoji nell'interfaccia, niente loghi o colori presi da altre app (WhatsApp, YouTube, Instagram, Spotify, iOS…). Si possono nominare le app ("Invia su WhatsApp"), ma con grafica Listando.
- **Tinte piatte.** Niente sfumature (gradient) né ombre vistose. Un colore pieno, bianco, bordo.
- **Card con bordo.** Come le tessere della home: fondo bianco, bordo colorato spesso, angoli molto arrotondati.

## Colori
| Nome | Valore | Uso |
|---|---|---|
| Verde Listando | `#0fba8d` | marchio, conferme, "Salva" generico |
| Verde scuro | `#0a9a74` | testo su verde chiaro, hover |
| Blu | `#3384d4` | azioni secondarie, link, Spesa |
| Giallo | `#feb310` | evidenze, Valigia |
| Arancio | `#f7931e` | avvisi leggeri, Password |
| Rosso | `#e8483f` | eliminare, errori, Debiti |
| Rosa | `#f43f5e` | Viaggi |
| Viola | `#6a5ae0` | accento neutro, info |
| Turchese | `#2bb3c0` | Da fare |
| Verde musica | `#18a957` | Canzoni |
| Testo | `#16181d` · secondario `#6b7280` | |
| Bordo | `#e3e6e8` · fondo pagina `#f6f7f8` · card `#fff` | |

Ogni sezione usa come **accento** il colore della sua tessera in home (bordo delle card, pulsante +, chip attive, icone).

## Forme
- Card: raggio 20px, bordo 2.5–3px (colore sezione o `#e3e6e8`).
- Pulsanti: raggio 14px, testo 800–900. Primario = pieno colore sezione con testo bianco. Secondario = bianco con bordo.
- Chip/filtri: raggio 12px; attiva = fondo tenue del colore + bordo colore.
- Titoli di sezione: MAIUSCOLO, 900, solo il nome (niente simboli).

## Icone
- Disegnate a linea su griglia 24×24, `stroke-width` 2 (2.5 nella home), estremi e angoli arrotondati, `fill: none`, colore `currentColor`.
- Il set è in `/listando-ui.js` (`LI.icona('nome')`). Per un'icona nuova si aggiunge lì, nello stesso stile.
- Le emoji dell'interfaccia rimaste nel codice vengono mostrate automaticamente come icone Listando (il carattere resta nel testo, nascosto, così il funzionamento non cambia).
- Restano emoji solo i simboli **scelti dall'utente** dai selettori (es. simbolo di un viaggio) e le bandiere dei paesi.

## Testi
- Font di sistema; pesi 700–900; etichette piccole in maiuscolo con spaziatura.
- Messaggi verso altre app (WhatsApp ecc.): testo semplice, senza emoji (arrivano rotte).
