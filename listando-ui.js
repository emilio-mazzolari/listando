/* Listando UI — stile unico dell'app.
   - token di colore e forme (vedi STILE.md)
   - set di icone a linea Listando (LI.icona(nome))
   - le emoji dell'interfaccia vengono mostrate come icone Listando: il carattere resta nel testo
     (nascosto), quindi confronti e salvataggi del codice non cambiano. Si cambia solo l'aspetto. */
(function () {
    if (window.LI) return;

    const P = {
        check: '<path d="M4.5 12.5l4.5 4.5 10.5-10.5"/>',
        checkbox: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8 12.2l2.8 2.8L16.5 9.3"/>',
        box: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/>',
        close: '<path d="M6 6l12 12M18 6 6 18"/>',
        croce: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
        alert: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5"/><path d="M12 17.6v.1"/>',
        idea: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
        chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17h0A1.5 1.5 0 0 1 4 15.5z"/>',
        clip: '<rect x="5" y="4.5" width="14" height="16.5" rx="3"/><path d="M9 4.5h6v3H9z"/><path d="M8.5 12h7M8.5 16h5"/>',
        edit: '<path d="M4 20l4.2-1 10.3-10.3a2.1 2.1 0 0 0-3-3L5.2 16z"/><path d="M13.8 7.2l3 3"/>',
        bug: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M9.5 8a2.5 2.5 0 0 1 5 0"/><path d="M3.5 13H7M17 13h3.5M4.5 8.5 7.3 10M19.5 8.5 16.7 10M4.5 18.5l2.8-1.5M19.5 18.5l-2.8-1.5M12 11v9"/>',
        play: '<path d="M8 5.5v13l10.5-6.5z"/>',
        pausa: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
        stop: '<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
        avanti: '<path d="M5.5 5.5v13l9-6.5z"/><path d="M18.5 5.5v13"/>',
        indietro: '<path d="M18.5 5.5v13l-9-6.5z"/><path d="M5.5 5.5v13"/>',
        star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
        mani: '<path d="M3 11.5l4-4 3 1.5 2-1.5h3.5l5 4.5"/><path d="M7 7.5 3 11.5l7 7a1.6 1.6 0 0 0 2.3-2.2"/><path d="M12.3 16.3a1.6 1.6 0 0 0 2.3-2.3"/><path d="M14.6 14a1.6 1.6 0 0 0 2.3-2.3l-3-3"/><path d="M16.9 11.7l1.6 1.6 2-2"/>',
        cuore: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
        link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
        timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V10M9.5 2.5h5M12 2.5V6"/>',
        orologio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
        sveglia: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M4 5.5 6.5 3M20 5.5 17.5 3"/>',
        clessidra: '<path d="M6.5 3h11M6.5 21h11M7.5 3v3.5a4.5 4.5 0 0 0 9 0V3M7.5 21v-3.5a4.5 4.5 0 0 1 9 0V21"/>',
        aereo: '<path d="M10.5 13.5 4 12l-1-2 7.5-.5L15 4.5a1.8 1.8 0 0 1 2.8 2.3l-3.8 5.2L16 19l-2 .8-3.5-6.3z"/><path d="M6 18l2.5-1"/>',
        persone: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 6.1"/><path d="M17.5 14.5a5.5 5.5 0 0 1 3 5"/>',
        persona: '<circle cx="12" cy="8" r="3.8"/><path d="M5 20.5a7 7 0 0 1 14 0"/>',
        brilli: '<path d="M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
        cartella: '<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.6l2 2.2H18a2.5 2.5 0 0 1 2.5 2.5v7.8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5z"/>',
        festa: '<path d="M4 20.5 8.5 8l7.5 7.5z"/><path d="M13.5 6.5c.5-1.5 2-2.5 3.5-2M17.5 10.5c1.5-.5 3 0 4 1M14.5 3.5v.1M20.5 6.5v.1M19 14.5v.1"/>',
        aggiorna: '<path d="M20 11.5A8 8 0 0 0 5.6 7"/><path d="M4.5 3.5V7.5h4"/><path d="M4 12.5A8 8 0 0 0 18.4 17"/><path d="M19.5 20.5v-4h-4"/>',
        ripeti: '<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11.5V10A4 4 0 0 1 7.5 6h13"/><path d="M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13"/>',
        coppa: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5"/>',
        maschere: '<path d="M4 4.5h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M6.5 8h.1M10.5 8h.1M6.5 11.5a2.5 2.5 0 0 0 4 0"/><path d="M15 9.5h5v5a4.5 4.5 0 0 1-7.6 3.3"/><path d="M16.5 13h.1"/>',
        soldi: '<rect x="2.5" y="6" width="19" height="12" rx="3"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v.1M18 14.5v.1"/>',
        carrello: '<circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17.5" cy="19.5" r="1.4"/><path d="M2.5 3.5h2.8l2.4 11.2a1.8 1.8 0 0 0 1.8 1.4h8.3a1.8 1.8 0 0 0 1.8-1.4L21 7.5H6.2"/>',
        borsa: '<path d="M5 8h14l-1 12.5H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
        cerca: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
        obiettivo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9"/>',
        doc: '<path d="M6.5 3h7.5l4.5 4.5V19a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M13.5 3v5h5M8.5 13h7M8.5 16.5h5"/>',
        auto: '<path d="M4 15.5V12l2-5h12l2 5v3.5"/><path d="M3 15.5h18v2.5h-18z"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/><path d="M5 12h14"/>',
        pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>',
        fulmine: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
        palla: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l3.8 2.8-1.4 4.4H9.6L8.2 10.3z"/><path d="M12 3.5v4M20.2 9.5l-4.4.8M17 19l-2.6-4.3M7 19l2.6-4.3M3.8 9.5l4.4.8"/>',
        campana: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/>',
        silenzio: '<path d="M6 16.5V11a6 6 0 0 1 9.3-5"/><path d="M18 11v5.5l1.5 2H8"/><path d="M10 21h4M4 4l16 16"/>',
        lucchetto: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5"/>',
        sblocca: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 6.8-1.2M12 14.5v2.5"/>',
        casa: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
        nota: '<path d="M9 18V5.5l11-2.5v12.5"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="15.5" r="3"/>',
        calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
        film: '<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M8 4v16M16 4v16M3.5 9h4.5M3.5 15h4.5M16 9h4.5M16 15h4.5"/>',
        mappa: '<path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
        occhio: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
        cestino: '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5"/>',
        appunti: '<path d="M6.5 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
        regalo: '<rect x="3.5" y="8.5" width="17" height="4" rx="1.5"/><path d="M5 12.5V20h14v-7.5M12 8.5V20"/><path d="M12 8.5C10.5 4 6.5 5 7.5 7.5 8 8.5 12 8.5 12 8.5zM12 8.5c1.5-4.5 5.5-3.5 4.5-1-.5 1-4.5 1-4.5 1z"/>',
        annulla: '<path d="M9 14.5 4.5 10 9 5.5"/><path d="M4.5 10H15a5 5 0 0 1 0 10h-3"/>',
        luna: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
        dado: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.1M15.5 8.5h.1M12 12h.1M8.5 15.5h.1M15.5 15.5h.1" stroke-width="2.8"/>',
        punto: '<circle cx="12" cy="12" r="5" fill="currentColor"/>',
        cibo: '<path d="M7 3v8a2.5 2.5 0 0 0 5 0V3M9.5 3v18"/><path d="M17 21V3c-2 1.5-3 4-3 7.5h3"/>',
        libri: '<path d="M4.5 4.5h4v15h-4zM8.5 6h4v13.5h-4z"/><path d="M13.5 6.3l3.8-1 3.3 13.6-3.8.9z"/>',
        libro: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5V20"/>',
        pacco: '<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>',
        esporta: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M4 13.5v4A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5v-4"/>',
        importa: '<path d="M12 3.5V15M7.5 10.5 12 15l4.5-4.5"/><path d="M4 13.5v4A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5v-4"/>',
        corsa: '<circle cx="14.5" cy="4.5" r="2"/><path d="M8 21l3-5.5 3 2.5V22M6 11l3-3.5h4.5l2 3.5 3 1M11 15.5 13 8"/>',
        palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 2-.8 2-1.8 0-1.4-1.3-1.8-1.3-3 0-1 .8-1.7 1.8-1.7h2a4 4 0 0 0 4-4c0-3.6-3.8-6.5-8.5-6.5z"/><path d="M8 11h.1M10 7.5h.1M14.5 7.5h.1" stroke-width="2.6"/>',
        ombrellone: '<path d="M3 11a9 9 0 0 1 18 0z"/><path d="M12 11v9.5M8 20.5h8"/>',
        forbici: '<circle cx="6.5" cy="6.5" r="2.8"/><circle cx="6.5" cy="17.5" r="2.8"/><path d="M8.6 8.4 20 18M8.6 15.6 20 6"/>',
        puntina: '<path d="M9 3.5h6M10 3.5l-.5 6-3 3.5h11l-3-3.5-.5-6M12 13v7.5"/>',
        ciao: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10V6a1.5 1.5 0 0 1 3 0v8a6.5 6.5 0 0 1-12 3.5l-2-4a1.5 1.5 0 0 1 2.6-1.5L8 14"/>',
        foto: '<path d="M4.5 7.5h3l1.5-2.5h6l1.5 2.5h3a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5V9a1.5 1.5 0 0 1 1.5-1.5z"/><circle cx="12" cy="13.5" r="3.5"/>',
        torta: '<path d="M4 20.5h16M5 20.5V13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7.5"/><path d="M5 15.5c2 1.5 4.5 1.5 7 0s5-1.5 7 0M12 11V7.5M12 4.5v.1"/>',
        bandiera: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
        chiave: '<circle cx="8" cy="12" r="4.5"/><path d="M12.5 12H21M17.5 12v3M20.5 12v2.5"/>',
        telefono: '<rect x="6.5" y="2.5" width="11" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
        pianta: '<path d="M12 21v-9"/><path d="M12 12C12 7.5 8.5 5 4.5 5c0 4.5 3.5 7 7.5 7zM12 14.5c0-3.5 3-6 7-6 0 3.5-3 6-7 6z"/>',
        microfono: '<rect x="8.5" y="3" width="7" height="11" rx="3.5"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
        domanda: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 3.5M12 17v.1"/>',
        yoga: '<circle cx="12" cy="5" r="2"/><path d="M12 8v5M5 11.5 12 10l7 1.5M8 20.5l4-4 4 4M5.5 20.5h13"/>',
        etichetta: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.4"/>',
        valigetta: '<rect x="3" y="7.5" width="18" height="12.5" rx="3"/><path d="M8.5 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v2M3 12.5h18"/>',
        tv: '<rect x="3" y="5.5" width="18" height="12.5" rx="3"/><path d="M8.5 21h7M9 2.5l3 3 3-3"/>',
        salute: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/>',
        peso: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
        albero: '<path d="M12 3 6 11h3l-4 6h14l-4-6h3z"/><path d="M12 17v4"/>',
        padella: '<circle cx="9.5" cy="13" r="6"/><path d="M15.2 11.2 21 8.5"/>',
        razzo: '<path d="M14.5 4.5c3-1.5 5-1 5-1s.5 2-1 5L13 14l-3-3z"/><path d="M10 11 6 10.5 4 13l4 1M13 14l.5 4L11 20l-1-4M5 19c0-1.5 1-3 2.5-3"/>',
        graffetta: '<path d="M20 11.5 12.2 19.3a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4l7.4-7.4"/>',
        valigia: '<rect x="5" y="7" width="14" height="13" rx="3"/><path d="M9.5 7V4.5h5V7M9 11v5M15 11v5"/>',
        sole: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
        monte: '<path d="M2.5 19.5 9 8l3.5 5.5L15 10l6.5 9.5z"/><path d="M7.2 11.2 9 12.5l1.5-1"/>',
        tenda: '<path d="M3 20 12 4l9 16z"/><path d="M12 4v16M9 20l3-6 3 6"/>',
        monumento: '<path d="M3.5 9.5 12 4l8.5 5.5M5 9.5h14M6 9.5v8M10 9.5v8M14 9.5v8M18 9.5v8M3.5 20.5h17M4.5 17.5h15"/>',
        mano: '<path d="M7.5 12V6.5a1.5 1.5 0 0 1 3 0V11M10.5 11V4.5a1.5 1.5 0 0 1 3 0V11M13.5 11V5.5a1.5 1.5 0 0 1 3 0V12M16.5 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-12.6 4.2L4 14.5a1.5 1.5 0 0 1 2.3-1.9L7.5 14"/>',
        benzina: '<path d="M4.5 21V5.5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2V21M3 21h13M4.5 10h10M14.5 8.5l3 3V17a1.5 1.5 0 0 0 3 0V9L18 6.5"/>',
        caffe: '<path d="M4.5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.8M8 2.5v3M11.5 2.5v3"/>',
        letto: '<path d="M3 18.5V6M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7.5V14"/><circle cx="7" cy="11" r="2"/>',
        tessera: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><circle cx="8.5" cy="11" r="2.2"/><path d="M5.5 16c.6-1.5 1.7-2.2 3-2.2s2.4.7 3 2.2M14.5 10h4M14.5 13.5h3"/>',
        video: '<rect x="2.5" y="5" width="19" height="14" rx="4.5"/><path d="M10.2 9.3v5.4l4.6-2.7z" fill="currentColor"/>',
        globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
        neve: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4l2.5 2 2.5-2M9.5 20l2.5-2 2.5 2"/>',
        onda: '<path d="M2.5 14c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2M2.5 19c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2"/><path d="M5 9.5C6 6 9.5 4 13 5"/>',
        medaglia: '<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 5.5 3h4L12 9.5M15.5 10.5l3-7.5h-4L12 9.5"/><path d="M12 12.5v5"/>',
        sorriso: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.1M15 9.5h.1" stroke-width="2.4"/>',
        tocco: '<path d="M2.5 9 12 5l9.5 4L12 13z"/><path d="M6.5 11v5c3 2.5 8 2.5 11 0v-5M21.5 9v5"/>',
        segnalibro: '<path d="M6.5 3.5h11V21L12 16.5 6.5 21z"/>',
        strada: '<path d="M8.5 3.5 5 20.5M15.5 3.5 19 20.5M12 4.5v2.5M12 10.5v3M12 17v3"/>',
        robot: '<rect x="4.5" y="8" width="15" height="11.5" rx="3.5"/><path d="M12 8V4.5M9 13h.1M15 13h.1M9.5 16.5h5" stroke-width="2.2"/><circle cx="12" cy="3.8" r=".8"/>',
        fuoco: '<path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4-3.5-5.5-3.5-10C12 6 10 8.5 10 11.5 8.5 11 8 9.5 8 8.5c-1.7 1.5-2.5 3.7-2.5 6A6.5 6.5 0 0 0 12 21z"/>',
        lento: '<path d="M3 16.5h15.5a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2h-1"/><path d="M5 16.5a6.5 6.5 0 0 1 12-3"/><path d="M7 16.5V19M15 16.5V19"/>',
        fiore: '<circle cx="12" cy="9" r="2.3"/><path d="M12 6.7c-1-2.5 1-4 2-2.5.8 1.3-.5 2.5-2 2.5zM14.2 8.4c2.5-1 4 1 2.5 2-1.3.8-2.5-.5-2.5-2zM13.4 11.1c1.3 2.3-.6 4-1.8 2.7M10.6 11.1c-1.3 2.3.6 4 1.8 2.7M9.8 8.4c-2.5-1-4 1-2.5 2 1.3.8 2.5-.5 2.5-2z"/><path d="M12 13.5V21M12 17.5c-2-2-4-2-5-1.5M12 18.5c2-1.5 3.5-1.5 4.5-1"/>',
        cuffie: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4.5" height="6.5" rx="2"/><rect x="16" y="14" width="4.5" height="6.5" rx="2"/>',
        scudo: '<path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
        bus: '<rect x="4.5" y="3.5" width="15" height="15" rx="3.5"/><path d="M4.5 11.5h15M8 18.5v2M16 18.5v2M8 15h.1M16 15h.1" stroke-width="2.2"/>',
        treno: '<rect x="5.5" y="3" width="13" height="14" rx="4"/><path d="M5.5 10.5h13M9 13.8h.1M15 13.8h.1M8 21l2-4M16 21l-2-4" stroke-width="2.2"/>',
        bici: '<circle cx="6" cy="16" r="3.8"/><circle cx="18" cy="16" r="3.8"/><path d="M6 16 9.5 8.5h5.5L18 16M9.5 8.5 12 16l3-7.5M8 5.5h3"/>',
        nave: '<path d="M3 15.5 5 20h14l2-4.5z"/><path d="M5.5 15.5V10h13v5.5M12 10V3.5M8.5 7h7"/>',
        bussola: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5 13.3 13.3 8.5 15.5l2.2-4.8z"/>',
        bicchiere: '<path d="M7 3.5h10l-1 7a4 4 0 0 1-8 0z"/><path d="M12 14.5v6M8.5 20.5h7M7.5 7.5h9"/>',
        stampante: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2.5"/><path d="M7 14h10v6.5H7z"/>',
        pillola: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
        portatile: '<rect x="4.5" y="4.5" width="15" height="10.5" rx="2"/><path d="M2.5 19h19"/>',
        cambio: '<path d="M4 8.5h14.5L15 5M20 15.5H5.5L9 19"/>',
        piu: '<path d="M12 5v14M5 12h14"/>',
        anello: '<circle cx="12" cy="14.5" r="6"/><path d="M9.5 3.5h5l1.5 2.5-4 3-4-3z"/>',
        corona: '<path d="M3.5 7.5l4 4L12 5l4.5 6.5 4-4-1.8 11H5.3z"/>',
        ingranaggio: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
        grafico: '<path d="M3.5 20.5h17M6.5 16.5v-4M11 16.5v-8M15.5 16.5V11M20 16.5V6"/>',
        chiaveinglese: '<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 1 3-5.5l-2.5 2.5.5 2 2 .5"/>',
        busta: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3.5 7 12 13l8.5-6"/>',
        biglietto: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h14a1.5 1.5 0 0 1 1.5 1.5V10a2 2 0 0 0 0 4v2.5A1.5 1.5 0 0 1 19 18H5a1.5 1.5 0 0 1-1.5-1.5V14a2 2 0 0 0 0-4z"/><path d="M14.5 6v12" stroke-dasharray="2 2.2"/>',
        altoparlante: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
        muto: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
        termometro: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
        mescola: '<path d="M16 3.5h4.5V8M3.5 19.5 20.5 3.5M20.5 16v4.5H16M14.5 14.5l6 6M3.5 4.5l5.5 5.5"/>',
        sacco: '<path d="M8.5 6.5 7 3.5h10l-1.5 3"/><path d="M8.5 6.5h7C19 9 20.5 13 20 16.5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4c-.5-3.5 1-7.5 4.5-10z"/><path d="M12 10v7M10 11.5h3a1.3 1.3 0 0 1 0 2.5h-2a1.3 1.3 0 0 0 0 2.5h3"/>',
        banca: '<path d="M3.5 9.5 12 4l8.5 5.5z"/><path d="M5.5 9.5v8M10 9.5v8M14 9.5v8M18.5 9.5v8M3.5 20.5h17"/>',
        carta: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6.5 15h4"/>',
        porta: '<path d="M5.5 21V4.5a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5V21M3.5 21h17"/><path d="M14.5 12.5h.1" stroke-width="2.6"/>',
        ruota: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3.5v6M12 14.5v6M3.5 12h6M14.5 12h6"/>',
        amici: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.5 19a5.5 5.5 0 0 1 11 0M10.5 19a5.5 5.5 0 0 1 11 0"/>',
        pennello: '<path d="M18.5 3.5 11 11"/><path d="M11 11c-2.5-.5-5 1-5.5 3.5-.4 2-1.5 3.5-2.5 4 3.5 1.5 7.5.5 8.5-2.5.5-1.5.3-3.5-.5-5z"/>',
        frecciasu: '<path d="M12 19.5v-15M6 10.5l6-6 6 6"/>',
        frecciagiu: '<path d="M12 4.5v15M6 13.5l6 6 6-6"/>',
        mondo: '<circle cx="12" cy="12" r="9"/><path d="M5 7.5c2 0 3 1.5 3 3s1.5 2 2.5 2 1.5 1.5 1 3c-.3 1-1 2-1 3M14 3.5c-.5 1.5 0 3 1.5 3.5s2.5 0 3.5 1M15.5 20c.5-2 2-3 3.5-3.5"/>',
        scarpa: '<path d="M3 17.5V12l3-1.5 3 1.5 4 .5 6 2.5a2 2 0 0 1 1.5 2v.5z"/><path d="M3 20.5h18"/>',
        scacchi: '<path d="M8 20.5h8M9 20.5l1-6.5M15 20.5l-1-6.5M9.5 14h5M10 14 8.5 9.5h7L14 14M10 9.5V7l2-3 2 3v2.5"/>',
        uccello: '<path d="M3.5 13.5c4 0 6-3 7.5-6.5a3.5 3.5 0 0 1 6.5 1L21 9l-3.5 1.5c-.5 5-4.5 8.5-9.5 8.5H4.5"/><path d="M15 7.5h.1" stroke-width="2.6"/>',
        animale: '<circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M12 11.5c-3 0-5.5 3-5.5 5.5 0 2 1.5 3 3 3 1 0 1.5-.5 2.5-.5s1.5.5 2.5.5c1.5 0 3-1 3-3 0-2.5-2.5-5.5-5.5-5.5z"/>',
        pesce: '<path d="M3 12c3-4.5 8-6 12.5-3.5L20.5 5v14l-5-3.5C11 18 6 16.5 3 12z"/><path d="M8 11h.1" stroke-width="2.6"/>',
        dottore: '<path d="M6.5 3.5v6a4.5 4.5 0 0 0 9 0v-6M6.5 3.5h-1M15.5 3.5h1"/><path d="M11 14v1.5a5 5 0 0 0 10 0V13"/><circle cx="21" cy="11" r="1.5"/>',
        musica2: '<path d="M9 17.5V5l10-2v12.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>'
    };
    const ALIAS = {
        '✅': 'checkbox', '☑': 'checkbox', '✔': 'check', '✔️': 'check', '☐': 'box', '⬜': 'box', '❌': 'croce', '❎': 'croce', '✗': 'close', '✘': 'close',
        '⚠️': 'alert', '⚠': 'alert', '❗': 'alert', '❕': 'alert', '⛔': 'croce', '🚫': 'croce', '🛑': 'croce',
        '💡': 'idea', '💬': 'chat', '💭': 'chat', '🗣': 'chat', '📢': 'altoparlante', '📣': 'altoparlante',
        '📋': 'clip', '📝': 'appunti', '🗒️': 'appunti', '📒': 'appunti', '📓': 'appunti', '📔': 'appunti', '✏️': 'edit', '✍️': 'edit', '✎': 'edit', '🖊️': 'edit', '🖋️': 'edit',
        '🐛': 'bug', '▶️': 'play', '⏯️': 'play', '⏸': 'pausa', '⏸️': 'pausa', '⏹': 'stop', '⏹️': 'stop', '⏭': 'avanti', '⏭️': 'avanti', '⏩': 'avanti', '⏮': 'indietro', '⏮️': 'indietro', '⏪': 'indietro',
        '⭐': 'star', '🌟': 'star', '✨': 'brilli', '💫': 'brilli', '🤝': 'mani', '🙏': 'mani', '🫶': 'cuore', '❤️': 'cuore', '💝': 'cuore', '💛': 'cuore', '💕': 'cuore', '♥️': 'cuore', '💖': 'cuore', '💗': 'cuore', '🧡': 'cuore', '💚': 'cuore', '💙': 'cuore', '💜': 'cuore', '🩷': 'cuore',
        '🔗': 'link', '📎': 'graffetta', '🖇️': 'graffetta', '⏱': 'timer', '⏱️': 'timer', '⏲️': 'timer', '⏰': 'sveglia', '🕰️': 'orologio', '⌚': 'orologio', '⏳': 'clessidra', '⌛': 'clessidra',
        '✈️': 'aereo', '🛫': 'aereo', '🛬': 'aereo', '🛩️': 'aereo', '👥': 'persone', '👪': 'persone', '👫': 'amici', '🧑‍🤝‍🧑': 'amici', '👤': 'persona', '🧑': 'persona', '🧍': 'persona', '🙋': 'persona',
        '📁': 'cartella', '📂': 'cartella', '🗂️': 'cartella', '🗃️': 'cartella', '🗄️': 'cartella', '🎉': 'festa', '🥳': 'festa', '🎊': 'festa', '🎈': 'festa',
        '🔄': 'aggiorna', '↻': 'aggiorna', '↺': 'aggiorna', '🔁': 'ripeti', '🔂': 'ripeti', '🔀': 'mescola', '🏆': 'coppa', '🥇': 'medaglia', '🥈': 'medaglia', '🥉': 'medaglia', '🏅': 'medaglia', '🎖️': 'medaglia', '🎭': 'maschere',
        '💸': 'soldi', '💰': 'sacco', '💵': 'soldi', '💶': 'soldi', '💷': 'soldi', '💴': 'soldi', '💳': 'carta', '💱': 'cambio', '🏦': 'banca', '🏧': 'banca', '🪙': 'soldi',
        '🛒': 'carrello', '🛍️': 'borsa', '🔍': 'cerca', '🔎': 'cerca', '🎯': 'obiettivo', '📄': 'doc', '📃': 'doc', '📑': 'doc', '📜': 'doc', '🧾': 'doc', '📰': 'doc',
        '🚗': 'auto', '🚙': 'auto', '🚘': 'auto', '🚕': 'auto', '🏎️': 'auto', '🛻': 'auto', '📍': 'pin', '📌': 'puntina', '⚡': 'fulmine', '⚽': 'palla', '🏀': 'palla', '🏐': 'palla', '🎾': 'palla', '🏈': 'palla', '⚾': 'palla',
        '🔔': 'campana', '🔕': 'silenzio', '🔒': 'lucchetto', '🔐': 'lucchetto', '🔏': 'lucchetto', '🔓': 'sblocca', '🔑': 'chiave', '🗝️': 'chiave',
        '🏠': 'casa', '🏡': 'casa', '🏘️': 'casa', '🎵': 'nota', '🎶': 'nota', '🎼': 'nota', '♪': 'nota', '♩': 'nota', '🎸': 'musica2', '🎹': 'musica2', '🎷': 'musica2', '🎺': 'musica2', '🎻': 'musica2', '🥁': 'musica2',
        '📅': 'calendario', '📆': 'calendario', '🗓': 'calendario', '🗓️': 'calendario', '🎬': 'film', '🎥': 'video', '📹': 'video', '📺': 'tv', '🎞️': 'film',
        '🗺️': 'mappa', '🗺': 'mappa', '👁': 'occhio', '👁️': 'occhio', '👀': 'occhio', '🗑️': 'cestino', '🗑': 'cestino', '🎁': 'regalo', '↩': 'annulla', '↩️': 'annulla', '🌙': 'luna', '🌛': 'luna', '🌜': 'luna',
        '🎲': 'dado', '🎮': 'dado', '🕹️': 'dado', '🧩': 'dado', '🔴': 'punto', '🟢': 'punto', '🟡': 'punto', '🟠': 'punto', '🔵': 'punto', '🟣': 'punto', '⚫': 'punto', '⚪': 'punto',
        '🍕': 'cibo', '🍽️': 'cibo', '🍴': 'cibo', '🍳': 'padella', '🥘': 'padella', '🍲': 'padella', '📚': 'libri', '📖': 'libro', '📕': 'libro', '📗': 'libro', '📘': 'libro', '📙': 'libro', '🔖': 'segnalibro', '🏷️': 'etichetta',
        '📦': 'pacco', '📤': 'esporta', '📥': 'importa', '⬆️': 'frecciasu', '⬇️': 'frecciagiu', '🔼': 'frecciasu', '🔽': 'frecciagiu', '🏃': 'corsa', '🏃‍♂️': 'corsa', '🏃‍♀️': 'corsa', '🚶': 'corsa',
        '🎨': 'palette', '🖌️': 'pennello', '🖍️': 'pennello', '🏖️': 'ombrellone', '⛱️': 'ombrellone', '✂️': 'forbici', '✂': 'forbici', '👋': 'ciao', '✋': 'mano', '🖐️': 'mano', '🤚': 'mano', '👆': 'mano', '👉': 'mano', '👍': 'mano',
        '📸': 'foto', '📷': 'foto', '🖼️': 'foto', '🖼': 'foto', '🎂': 'torta', '🍰': 'torta', '🧁': 'torta', '🏁': 'bandiera', '🚩': 'bandiera', '📱': 'telefono', '📲': 'telefono', '📳': 'telefono', '☎️': 'telefono', '📞': 'telefono',
        '🌱': 'pianta', '🌿': 'pianta', '🪴': 'pianta', '🍃': 'pianta', '☘️': 'pianta', '🍀': 'pianta', '🌳': 'albero', '🌲': 'albero', '🌴': 'albero', '🎄': 'albero', '🌸': 'fiore', '🌺': 'fiore', '🌼': 'fiore', '🌻': 'fiore', '🌹': 'fiore', '🌷': 'fiore', '💐': 'fiore',
        '🎤': 'microfono', '🎙️': 'microfono', '🎙': 'microfono', '❓': 'domanda', '❔': 'domanda', '🤷': 'domanda', '🤔': 'domanda', '🧘': 'yoga', '🤸': 'yoga',
        '💼': 'valigetta', '🧳': 'valigia', '🎒': 'valigia', '🏥': 'salute', '🩺': 'dottore', '💊': 'pillola', '🩹': 'salute', '💪': 'peso', '🏋️': 'peso', '🏋': 'peso',
        '🚀': 'razzo', '☀️': 'sole', '🌞': 'sole', '🌅': 'sole', '🌄': 'sole', '🏔️': 'monte', '⛰️': 'monte', '🗻': 'monte', '🏕️': 'tenda', '⛺': 'tenda',
        '🏰': 'monumento', '🏛️': 'monumento', '🏯': 'monumento', '⛪': 'monumento', '🏟️': 'monumento', '⛽': 'benzina', '☕': 'caffe', '🍵': 'caffe', '🫖': 'caffe', '🏨': 'letto', '🛏️': 'letto',
        '🪪': 'tessera', '🌍': 'mondo', '🌎': 'mondo', '🌏': 'mondo', '🌐': 'globo', '❄️': 'neve', '☃️': 'neve', '⛷️': 'neve', '🎿': 'neve', '🏂': 'neve', '🏄': 'onda', '🌊': 'onda', '🏊': 'onda', '🤿': 'onda', '🚣': 'onda', '🛶': 'onda',
        '🙂': 'sorriso', '😊': 'sorriso', '😀': 'sorriso', '😃': 'sorriso', '😄': 'sorriso', '😁': 'sorriso', '😉': 'sorriso', '😅': 'sorriso',
        '🎓': 'tocco', '🛣️': 'strada', '🤖': 'robot', '🔥': 'fuoco', '🐢': 'lento', '🎧': 'cuffie', '🛡️': 'scudo', '🚌': 'bus', '🚐': 'bus', '🚂': 'treno', '🚆': 'treno', '🚄': 'treno', '🚅': 'treno', '🚇': 'treno', '🚈': 'treno', '🚉': 'treno',
        '🚲': 'bici', '🚴': 'bici', '🚵': 'bici', '🛳️': 'nave', '⛴️': 'nave', '🚢': 'nave', '⛵': 'nave', '🧭': 'bussola', '🍹': 'bicchiere', '🍸': 'bicchiere', '🍷': 'bicchiere', '🍺': 'bicchiere', '🍻': 'bicchiere', '🥂': 'bicchiere',
        '🖨️': 'stampante', '💻': 'portatile', '🖥️': 'portatile', '➕': 'piu', '💍': 'anello', '👑': 'corona', '⚙️': 'ingranaggio', '📊': 'grafico', '📈': 'grafico', '📉': 'grafico', '🔧': 'chiaveinglese', '🛠️': 'chiaveinglese', '🔨': 'chiaveinglese',
        '✉️': 'busta', '📧': 'busta', '📬': 'busta', '📮': 'busta', '🎫': 'biglietto', '🎟️': 'biglietto', '🔊': 'altoparlante', '🔉': 'altoparlante', '🔇': 'muto', '🌡️': 'termometro', '🚪': 'porta', '🎡': 'ruota', '🎢': 'ruota', '🎠': 'ruota',
        '♟️': 'scacchi', '👟': 'scarpa', '🥾': 'scarpa', '🐦': 'uccello', '🦉': 'uccello', '🦆': 'uccello', '🐶': 'animale', '🐕': 'animale', '🐱': 'animale', '🐈': 'animale', '🐾': 'animale', '🐟': 'pesce', '🐠': 'pesce', '🎣': 'pesce',
        '🏪': 'borsa', '🏬': 'borsa', '🏢': 'banca', '🏙️': 'banca', '🎪': 'tenda', '🌈': 'sole', '💯': 'coppa', '🍿': 'film', '🧪': 'salute', '📡': 'altoparlante', '🗳️': 'clip', '🗳': 'clip', '🧲': 'chiaveinglese'
    };
    const SKIP_SEL = '.emoji-grid,.emoji-full-grid,.emoji-cat-tabs,.emoji-btn,.emoji-opt,[contenteditable="true"],[contenteditable=""],textarea,input,select,option,script,style,svg,.li-e,.no-li';

    function svg(nome, extra) {
        const p = P[nome] || P[ALIAS[nome]];
        if (!p) return '';
        return '<svg class="li-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + p + '</svg>';
    }

    // emoji più lunghe prima (con varianti e sequenze)
    const chiavi = Object.keys(ALIAS).sort((a, b) => b.length - a.length);
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const RE = new RegExp('(' + chiavi.map(esc).join('|') + ')\\uFE0F?', 'g');
    const RE_TEST = new RegExp(chiavi.map(esc).join('|'));

    function converti(nodo) {
        const t = nodo.nodeValue;
        if (!t || !RE_TEST.test(t)) return;
        const el = nodo.parentElement;
        if (!el || el.closest(SKIP_SEL)) return;
        const frag = document.createDocumentFragment();
        let last = 0; RE.lastIndex = 0; let m;
        while ((m = RE.exec(t))) {
            if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
            const span = document.createElement('span');
            span.className = 'li-e';
            span.innerHTML = svg(ALIAS[m[1]]);
            const tx = document.createElement('span');
            tx.className = 'li-e-t'; tx.textContent = m[0];
            span.appendChild(tx);
            frag.appendChild(span);
            last = m.index + m[0].length;
        }
        if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
        nodo.parentNode.replaceChild(frag, nodo);
    }
    function scorri(root) {
        if (!root) return;
        if (root.nodeType === 3) { converti(root); return; }
        if (root.nodeType !== 1 || root.closest?.(SKIP_SEL)) return;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const lista = []; let n;
        while ((n = w.nextNode())) if (RE_TEST.test(n.nodeValue)) lista.push(n);
        lista.forEach(converti);
    }

    const css = `
:root{
  --li-verde:#0fba8d; --li-verde-scuro:#0a9a74; --li-blu:#3384d4; --li-giallo:#feb310; --li-arancio:#f7931e;
  --li-rosso:#e8483f; --li-rosa:#f43f5e; --li-viola:#6a5ae0; --li-turchese:#2bb3c0; --li-musica:#18a957;
  --li-testo:#16181d; --li-testo-2:#6b7280; --li-bordo:#e3e6e8; --li-fondo:#f6f7f8; --li-carta:#fff;
  --li-r-card:20px; --li-r-btn:14px; --li-r-chip:12px; --li-bordo-w:2.5px;
}
.li-e{display:inline-flex;align-items:center;justify-content:center;vertical-align:-0.16em;position:relative;line-height:1;width:1.15em;height:1.15em}
.li-e .li-ico{width:100%;height:100%;display:block}
.li-e-t{position:absolute;width:0;height:0;overflow:hidden;font-size:0;color:transparent;pointer-events:none}
.li-ico{flex-shrink:0}
`;
    function stile() {
        if (document.getElementById('li-ui-css')) return;
        const st = document.createElement('style'); st.id = 'li-ui-css'; st.textContent = css;
        (document.head || document.documentElement).appendChild(st);
    }
    stile();

    let attesa = new Set(), prog = false;
    function pianifica(n) { attesa.add(n); if (!prog) { prog = true; requestAnimationFrame(svuota); } }
    function svuota() { prog = false; const l = [...attesa]; attesa = new Set(); l.forEach(n => { if (n.isConnected) scorri(n); }); }
    function avvia() {
        scorri(document.body);
        new MutationObserver(ms => ms.forEach(m => {
            if (m.type === 'characterData') pianifica(m.target);
            else m.addedNodes.forEach(pianifica);
        })).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.body) avvia(); else document.addEventListener('DOMContentLoaded', avvia);

    window.LI = { icona: svg, icone: Object.keys(P), alias: ALIAS };
})();
