// Liste della spesa uguali su tutti i dispositivi.
// I nomi delle liste stavano solo nel telefono (localStorage): ora si salvano anche su Supabase
// (tabella spesa_liste_utente) e a ogni apertura si uniscono quelle locali con quelle salvate.
(function () {
    const LS = 'spesa_liste', LS_ELIM = 'spesa_liste_elim';
    const leggi = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };

    function unisci(a, b, elim) {
        const out = [];
        [...a, ...b].forEach(l => {
            if (!l || !l.id || elim.includes(l.id)) return;
            const g = out.find(x => x.id === l.id);
            if (!g) out.push({ ...l });
            else { if (l.nome && (!g.nome || g.nome === 'Lista')) g.nome = l.nome; if (l.note && !g.note) g.note = l.note; }
        });
        if (!out.some(l => l.id === 'default')) out.unshift({ id: 'default', nome: 'Lista principale' });
        return out;
    }

    async function salvaRemoto(sb, email, liste, elim) {
        try {
            await sb.from('spesa_liste_utente').upsert({ email_utente: email, liste, eliminate: elim, updated_at: new Date().toISOString() }, { onConflict: 'email_utente' });
        } catch (e) { console.warn('liste spesa:', e); }
    }

    window.ListeSpesa = {
        // unisce telefono + database + liste che hanno prodotti ma non un nome; restituisce l'elenco aggiornato
        async sync(sb, email) {
            const locali = leggi(LS);
            let elim = leggi(LS_ELIM);
            let remote = [];
            try {
                const { data } = await sb.from('spesa_liste_utente').select('liste, eliminate').eq('email_utente', email).maybeSingle();
                if (data) { remote = data.liste || []; elim = [...new Set([...elim, ...(data.eliminate || [])])]; }
            } catch (e) { console.warn('liste spesa:', e); }
            let liste = unisci(remote, locali, elim);
            // liste con prodotti salvati ma senza nome su questo dispositivo
            try {
                const { data } = await sb.from('spesa_lista').select('email_utente').like('email_utente', email + '||%').limit(2000);
                [...new Set((data || []).map(r => r.email_utente.split('||')[1]))].forEach(id => {
                    if (id && !elim.includes(id) && !liste.some(l => l.id === id)) liste.push({ id, nome: 'Lista' });
                });
            } catch (e) { }
            localStorage.setItem(LS, JSON.stringify(liste));
            localStorage.setItem(LS_ELIM, JSON.stringify(elim));
            const cambiato = JSON.stringify(remote) !== JSON.stringify(liste);
            if (cambiato) await salvaRemoto(sb, email, liste, elim);
            return liste;
        },
        salva(sb, email, liste) {
            localStorage.setItem(LS, JSON.stringify(liste));
            salvaRemoto(sb, email, liste, leggi(LS_ELIM));
        },
        segnaEliminata(id) {
            const elim = leggi(LS_ELIM); if (!elim.includes(id)) elim.push(id);
            localStorage.setItem(LS_ELIM, JSON.stringify(elim));
        },
    };
})();
