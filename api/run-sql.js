const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://eejdpophfxsrqdvsucye.supabase.co';
const PROJECT_REF  = 'eejdpophfxsrqdvsucye';

const STATEMENTS = [
    `CREATE TABLE IF NOT EXISTS note (
        id bigint generated always as identity primary key,
        email_utente text not null,
        titolo text,
        contenuto text,
        colore text default '#fff9c4',
        pinned boolean default false,
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    )`,
    `CREATE TABLE IF NOT EXISTS hobby (
        id bigint generated always as identity primary key,
        email_utente text not null,
        nome text not null,
        emoji text default '🎸',
        colore text default '#F97316',
        descrizione text,
        ore_totali numeric default 0,
        created_at timestamptz default now()
    )`,
    `CREATE TABLE IF NOT EXISTS hobby_sessioni (
        id bigint generated always as identity primary key,
        email_utente text not null,
        hobby_id bigint not null references hobby(id) on delete cascade,
        data date not null,
        durata_min int not null,
        note text,
        created_at timestamptz default now()
    )`,
    `ALTER TABLE canzoni_playlist ADD COLUMN IF NOT EXISTS parent_id bigint REFERENCES canzoni_playlist(id) ON DELETE SET NULL`,
    `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS note text -- canzoni_note`,
    `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS bpm int -- canzoni_bpm`,
    `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS album text -- canzoni_album`,
    `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS coreo jsonb -- canzoni_coreo`,
    `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS youtube_url text -- canzoni_youtube`,
    `CREATE TABLE IF NOT EXISTS vendita_annunci (
        id bigint generated always as identity primary key,
        email_utente text not null,
        titolo text not null,
        descrizione text,
        prezzo numeric(10,2),
        categoria text,
        condizione text default 'buono',
        visibilita text default 'pubblico',
        stato text default 'attivo',
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    )`,
    `CREATE TABLE IF NOT EXISTS vendita_foto (
        id bigint generated always as identity primary key,
        annuncio_id bigint not null references vendita_annunci(id) on delete cascade,
        url text not null,
        ordine int default 0
    )`,
    `CREATE TABLE IF NOT EXISTS vendita_accesso (
        id bigint generated always as identity primary key,
        annuncio_id bigint not null references vendita_annunci(id) on delete cascade,
        email_utente text not null,
        unique(annuncio_id, email_utente)
    )`,
    `CREATE TABLE IF NOT EXISTS vendita_chat (
        id bigint generated always as identity primary key,
        annuncio_id bigint not null references vendita_annunci(id) on delete cascade,
        email_mittente text not null,
        email_venditore text not null,
        messaggio text not null,
        letto boolean default false,
        created_at timestamptz default now()
    )`,
    `ALTER PUBLICATION supabase_realtime ADD TABLE IF NOT EXISTS vendita_chat`,
    `CREATE TABLE IF NOT EXISTS note_condivisioni (
        id bigint generated always as identity primary key,
        note_id bigint not null references note(id) on delete cascade,
        email_condiviso text not null,
        unique(note_id, email_condiviso)
    )`,
    `ALTER TABLE IF EXISTS note_condivisioni DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS vendita_annunci DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS vendita_foto DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS vendita_accesso DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS vendita_chat DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS valigie DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS cose_valigia DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS documenti_valigia DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS catalogo_valigia DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS categorie_valigia DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS sv_viaggi DISABLE ROW LEVEL SECURITY`,
    // sv_spese: RLS ATTIVO (vedi supabase/migrations/20261018_sv_spese_visibilita.sql) — non disattivarlo qui
    `ALTER TABLE IF EXISTS sv_partecipanti DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS sv_inviti DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS sv_risparmi DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS sv_risparmi_snapshot DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS sv_risparmi_doc DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS sv_utenze DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS foto DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS foto_album DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS note DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS hobby DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS hobby_sessioni DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS todo DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS spesa_lista DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS spesa_prodotti DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS debiti_crediti DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS desideri DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS film DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS libri DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS luoghi DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS ricette DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS canzoni DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS canzoni_playlist DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS canzoni_condivisioni (
        id bigint generated always as identity primary key,
        canzone_id bigint not null references canzoni(id) on delete cascade,
        email_mittente text not null,
        email_destinatario text not null,
        includi_coreo boolean default false,
        coreo_modificabile boolean default false,
        created_at timestamptz default now(),
        unique(canzone_id, email_destinatario)
    ) -- canzoni_condivisioni_create`,
    `ALTER TABLE IF EXISTS canzoni_condivisioni DISABLE ROW LEVEL SECURITY -- canzoni_condivisioni_rls`,
    `ALTER TABLE IF EXISTS canzoni_condivisioni ADD COLUMN IF NOT EXISTS includi_coreo boolean DEFAULT false -- cond_coreo_cols`,
    `ALTER TABLE IF EXISTS canzoni_condivisioni ADD COLUMN IF NOT EXISTS coreo_modificabile boolean DEFAULT false -- cond_coreo_cols`,
    `CREATE TABLE IF NOT EXISTS coreo_links (
        id bigint generated always as identity primary key,
        token text unique not null,
        coreo_snapshot jsonb,
        canzone_titolo text,
        canzone_artista text,
        canzone_bpm int,
        modificabile boolean default false,
        email_mittente text,
        created_at timestamptz default now()
    ) -- coreo_links_table`,
    `ALTER TABLE IF EXISTS coreo_links DISABLE ROW LEVEL SECURITY -- coreo_links_table`,
    `CREATE TABLE IF NOT EXISTS canzoni_pl_condivisioni (
        id bigint generated always as identity primary key,
        playlist_id bigint not null references canzoni_playlist(id) on delete cascade,
        email_mittente text not null,
        email_destinatario text not null,
        created_at timestamptz default now(),
        unique(playlist_id, email_destinatario)
    )`,
    `ALTER TABLE IF EXISTS canzoni_pl_condivisioni DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS canzoni_in_playlist (
        id bigint generated always as identity primary key,
        canzone_id bigint not null references canzoni(id) on delete cascade,
        playlist_id bigint not null references canzoni_playlist(id) on delete cascade,
        email_utente text not null,
        created_at timestamptz default now(),
        unique(canzone_id, playlist_id)
    )`,
    `ALTER TABLE IF EXISTS canzoni_in_playlist DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS documenti_condivisioni (
        id bigint generated always as identity primary key,
        documento_id bigint not null references documenti(id) on delete cascade,
        email_mittente text not null,
        email_destinatario text not null,
        created_at timestamptz default now(),
        unique(documento_id, email_destinatario)
    )`,
    `ALTER TABLE IF EXISTS documenti_condivisioni DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS password_vault (
        id bigint generated always as identity primary key,
        email_utente text not null,
        categoria text,
        titolo text,
        username text,
        password_enc text,
        url text,
        note text,
        campi_extra jsonb default '[]',
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS password_vault DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS push_subscriptions DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS profili DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS app_feedback (
        id bigint generated always as identity primary key,
        email_utente text not null,
        tipo text not null default 'suggerimento',
        testo text not null,
        created_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS app_feedback DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS faccende (
        id bigint generated always as identity primary key,
        email_utente text not null,
        titolo text not null,
        descrizione text,
        categoria text not null default 'Altro',
        frequenza text not null default 'una_tantum',
        intervallo_giorni int,
        prossima_data date,
        responsabile text,
        archiviata boolean default false,
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    )`,
    `CREATE TABLE IF NOT EXISTS faccende_esecuzioni (
        id bigint generated always as identity primary key,
        faccenda_id bigint not null references faccende(id) on delete cascade,
        email_utente text not null,
        completata_il date not null default current_date,
        note text,
        created_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS faccende DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS faccende_esecuzioni DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS faccende_condivisioni (
        id bigint generated always as identity primary key,
        faccenda_id bigint not null references faccende(id) on delete cascade,
        email_proprietario text not null,
        email_condiviso text not null,
        created_at timestamptz default now(),
        unique(faccenda_id, email_condiviso)
    )`,
    `ALTER TABLE IF EXISTS faccende_condivisioni DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS valigie ADD COLUMN IF NOT EXISTS data_viaggio date`,
    `ALTER TABLE profili ADD COLUMN IF NOT EXISTS iban text`,
    `ALTER TABLE profili ADD COLUMN IF NOT EXISTS paypal text`,
    `ALTER TABLE profili ADD COLUMN IF NOT EXISTS satispay text`,
    `ALTER TABLE profili ADD COLUMN IF NOT EXISTS home_colori jsonb`,
    `ALTER TABLE app_feedback ADD COLUMN IF NOT EXISTS risposta text`,
    `ALTER TABLE sv_viaggi ADD COLUMN IF NOT EXISTS settl_algo text`,
    `ALTER TABLE sv_viaggi ADD COLUMN IF NOT EXISTS notif_saldi_at timestamptz`,
    `ALTER TABLE vendita_annunci ADD COLUMN IF NOT EXISTS consegna text default 'ritiro'`,
    `ALTER TABLE vendita_annunci ADD COLUMN IF NOT EXISTS luogo text`,
    `ALTER TABLE vendita_annunci ADD COLUMN IF NOT EXISTS sped_peso numeric(6,2)`,
    `ALTER TABLE vendita_annunci ADD COLUMN IF NOT EXISTS sped_dimensioni text`,
    `CREATE TABLE IF NOT EXISTS lista_regali (
        id bigint generated always as identity primary key,
        created_at timestamptz default now(),
        email_utente text not null,
        nome text not null,
        destinatario text,
        prezzo numeric,
        link text,
        note text,
        comprato boolean default false
    )`,
    `ALTER TABLE IF EXISTS lista_regali DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS abbonamenti (
        id bigint generated always as identity primary key,
        created_at timestamptz default now(),
        email_utente text not null,
        icona text,
        nome text not null,
        costo numeric,
        frequenza text default 'mensile',
        categoria text default 'Altro',
        data_rinnovo date,
        note text,
        attivo boolean default true
    )`,
    `ALTER TABLE IF EXISTS abbonamenti DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS scadenze (
        id bigint generated always as identity primary key,
        created_at timestamptz default now(),
        email_utente text not null,
        titolo text not null,
        categoria text default 'Altro',
        data_scadenza date not null,
        note text,
        gestita boolean default false
    )`,
    `ALTER TABLE IF EXISTS scadenze DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS tessere_fedelta (
        id bigint generated always as identity primary key,
        created_at timestamptz default now(),
        email_utente text not null,
        nome text not null,
        codice text not null,
        tipo text default 'auto',
        colore text default '#f59e0b',
        note text
    )`,
    `ALTER TABLE IF EXISTS tessere_fedelta DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS tessere_fedelta ADD COLUMN IF NOT EXISTS logo_dominio text`,
    `ALTER TABLE IF EXISTS tessere_fedelta ADD COLUMN IF NOT EXISTS logo_custom text`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow upload vendita-foto') THEN
            CREATE POLICY "allow upload vendita-foto" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'vendita-foto');
        END IF;
    END $$`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow select vendita-foto') THEN
            CREATE POLICY "allow select vendita-foto" ON storage.objects FOR SELECT USING (bucket_id = 'vendita-foto');
        END IF;
    END $$`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow delete vendita-foto') THEN
            CREATE POLICY "allow delete vendita-foto" ON storage.objects FOR DELETE USING (bucket_id = 'vendita-foto');
        END IF;
    END $$`,
    `INSERT INTO storage.buckets (id, name, public) VALUES ('piante-foto', 'piante-foto', true) ON CONFLICT DO NOTHING`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow upload piante-foto') THEN
            CREATE POLICY "allow upload piante-foto" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'piante-foto');
        END IF;
    END $$`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow select piante-foto') THEN
            CREATE POLICY "allow select piante-foto" ON storage.objects FOR SELECT USING (bucket_id = 'piante-foto');
        END IF;
    END $$`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow delete piante-foto') THEN
            CREATE POLICY "allow delete piante-foto" ON storage.objects FOR DELETE USING (bucket_id = 'piante-foto');
        END IF;
    END $$`,
    `CREATE TABLE IF NOT EXISTS piante (
        id bigint generated always as identity primary key,
        email_utente text not null,
        nome text not null,
        specie text,
        foto_url text,
        descrizione text,
        annaffiatura text,
        luce text,
        temperatura text,
        fertilizzante text,
        note text,
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS piante DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS piante_scambi (
        id bigint generated always as identity primary key,
        email_utente text not null,
        tipo text default 'talea',
        titolo text not null,
        descrizione text,
        foto_url text,
        cerca text,
        zona text,
        stato text default 'disponibile',
        created_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS piante_scambi DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS piante_post (
        id bigint generated always as identity primary key,
        email_utente text not null,
        tipo text default 'domanda',
        titolo text not null,
        contenuto text,
        foto_url text,
        created_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS piante_post DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS piante_commenti (
        id bigint generated always as identity primary key,
        post_id bigint not null references piante_post(id) on delete cascade,
        email_utente text not null,
        testo text not null,
        created_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS piante_commenti DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS sport_discipline (
        id bigint generated always as identity primary key,
        email_utente text not null,
        nome text not null,
        emoji text default '🏃',
        colore text default '#3b82f6',
        created_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS sport_discipline DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS sport_elementi (
        id bigint generated always as identity primary key,
        email_utente text not null,
        disciplina_id bigint not null references sport_discipline(id) on delete cascade,
        tipo text not null default 'nota',
        titolo text not null,
        descrizione text,
        url text,
        difficolta text,
        data date,
        durata_min int,
        scadenza date,
        completato boolean default false,
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS sport_elementi DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS documenti (
        id bigint generated always as identity primary key,
        email_utente text not null,
        nome text not null,
        tipo text not null default 'altro',
        numero text,
        intestatario text,
        ente_rilascio text,
        data_rilascio date,
        data_scadenza date,
        note text,
        created_at timestamptz default now()
    )`,
    `ALTER TABLE IF EXISTS documenti DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS documenti_foto (
        id bigint generated always as identity primary key,
        documento_id bigint not null references documenti(id) on delete cascade,
        url text not null,
        ordine int default 0
    )`,
    `ALTER TABLE IF EXISTS documenti_foto DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS vendita_coeditori (
        id bigint generated always as identity primary key,
        annuncio_id bigint not null references vendita_annunci(id) on delete cascade,
        email_utente text not null,
        created_at timestamptz default now(),
        unique(annuncio_id, email_utente)
    )`,
    `ALTER TABLE IF EXISTS vendita_coeditori DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS sv_documenti_viaggio (
        id bigint generated always as identity primary key,
        viaggio_id bigint not null references sv_viaggi(id) on delete cascade,
        documento_id bigint not null references documenti(id) on delete cascade,
        email_utente text not null,
        visibile_partecipanti boolean default false,
        created_at timestamptz default now(),
        unique(viaggio_id, documento_id)
    )`,
    `ALTER TABLE IF EXISTS sv_documenti_viaggio DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS auth_state_tokens (
        state text primary key,
        access_token text not null,
        refresh_token text not null,
        expires_at timestamptz not null
    )`,
    `ALTER TABLE IF EXISTS auth_state_tokens DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS sv_ripartizione (
        id bigint generated always as identity primary key,
        viaggio_id bigint not null,
        budget_item_id bigint not null,
        persone jsonb not null default '[]',
        risultati jsonb default '[]',
        costo numeric,
        tassa numeric,
        check_in date,
        check_out date,
        created_at timestamptz not null default now()
    )`,
    `CREATE UNIQUE INDEX IF NOT EXISTS sv_ripartizione_budget_uniq ON sv_ripartizione(budget_item_id)`,
    `ALTER TABLE IF EXISTS sv_ripartizione DISABLE ROW LEVEL SECURITY`,
    `ALTER TABLE IF EXISTS sv_ripartizione ADD COLUMN IF NOT EXISTS check_in date`,
    `ALTER TABLE IF EXISTS sv_ripartizione ADD COLUMN IF NOT EXISTS check_out date`,
    `ALTER TABLE IF EXISTS sv_budget ADD COLUMN IF NOT EXISTS indirizzo_alloggio text`,
    `ALTER TABLE IF EXISTS sv_budget ADD COLUMN IF NOT EXISTS alloggio_dettagli jsonb`,
    `ALTER TABLE IF EXISTS sv_viaggi ADD COLUMN IF NOT EXISTS poi_viaggio jsonb`,
    `INSERT INTO storage.buckets (id, name, public) VALUES ('documenti-foto', 'documenti-foto', true) ON CONFLICT DO NOTHING`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow upload documenti-foto') THEN
            CREATE POLICY "allow upload documenti-foto" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'documenti-foto');
        END IF;
    END $$`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow select documenti-foto') THEN
            CREATE POLICY "allow select documenti-foto" ON storage.objects FOR SELECT USING (bucket_id = 'documenti-foto');
        END IF;
    END $$`,
    `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='objects' AND schemaname='storage' AND policyname='allow delete documenti-foto') THEN
            CREATE POLICY "allow delete documenti-foto" ON storage.objects FOR DELETE USING (bucket_id = 'documenti-foto');
        END IF;
    END $$`,
];

async function runSql(serviceKey, sql) {
    // 0. Connessione diretta Postgres via DATABASE_URL (metodo più affidabile)
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl) {
        try {
            const { Client } = require('pg');
            const client = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
            await client.connect();
            await client.query(sql);
            await client.end();
            return { ok: true, status: 200, body: 'pg direct OK' };
        } catch (pgErr) {
            return { ok: false, status: 500, body: pgErr.message };
        }
    }

    const headers = {
        'Content-Type': 'application/json',
        'apikey': serviceKey,
        'Authorization': `Bearer ${serviceKey}`
    };

    // 1. Try rpc/exec (custom SQL executor function in the DB)
    const rpcResp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: sql })
    });
    if (rpcResp.ok) {
        return { ok: true, status: rpcResp.status, body: 'rpc/exec OK' };
    }

    // 2. Try rpc/exec_sql (alternative name)
    const rpcResp2 = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ sql_query: sql })
    });
    if (rpcResp2.ok) {
        return { ok: true, status: rpcResp2.status, body: 'rpc/exec_sql OK' };
    }

    // 3. Try Management API with service key as PAT
    const mgmtResp = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${serviceKey}` },
        body: JSON.stringify({ query: sql })
    });
    if (mgmtResp.ok) {
        const body = await mgmtResp.text();
        return { ok: true, status: mgmtResp.status, body: body.slice(0, 300) };
    }

    // 4. Try /pg/query
    const pgResp = await fetch(`${SUPABASE_URL}/pg/query`, {
        method: 'POST', headers,
        body: JSON.stringify({ query: sql })
    });
    const text = await pgResp.text();
    return { ok: pgResp.ok, status: pgResp.status, body: text.slice(0, 300) };
}

async function handleAnalizzaDocumento(req, res) {
    if (req.method !== 'POST') return res.status(405).end();
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) return res.status(200).json({ ok: false, reason: 'no_api_key' });
    const { imageBase64, mimeType = 'image/jpeg' } = req.body || {};
    if (!imageBase64) return res.status(400).json({ error: 'imageBase64 required' });
    const prompt = `Sei un assistente che analizza documenti italiani. Guarda questa immagine e restituisci un oggetto JSON con questi campi (usa null se non visibile):\n{\n  "tipo": uno tra: carta_identita | passaporto | patente | tessera_sanitaria | codice_fiscale | cert_nascita | cert_matrimonio | diploma | rogito | libretto_auto | contratto_lavoro | altro,\n  "numero": "numero/codice del documento",\n  "intestatario": "Nome Cognome dell'intestatario",\n  "data_rilascio": "YYYY-MM-DD",\n  "data_scadenza": "YYYY-MM-DD",\n  "ente_rilascio": "Ente o Comune emittente"\n}\nRispondi SOLO con JSON, senza testo aggiuntivo.`;
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;
        const resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: mimeType, data: imageBase64 } }, { text: prompt }] }], generationConfig: { maxOutputTokens: 400, temperature: 0 } })
        });
        if (!resp.ok) { const e = await resp.text(); return res.status(200).json({ ok: false, reason: 'api_error', detail: e.slice(0, 200) }); }
        const data = await resp.json();
        const text = (data.candidates?.[0]?.content?.parts?.[0]?.text || '{}').trim();
        let parsed = {};
        try { parsed = JSON.parse(text); } catch { const m = text.match(/\{[\s\S]*\}/); if (m) try { parsed = JSON.parse(m[0]); } catch {} }
        return res.status(200).json({ ok: true, data: parsed });
    } catch (err) {
        return res.status(200).json({ ok: false, reason: 'exception', detail: err.message });
    }
}

async function handleAuthClaim(req, res) {
    const state = (req.query?.state || '').trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(state))
        return res.status(400).json({ ok: false, reason: 'invalid_state' });
    const key = process.env.SUPABASE_SERVICE_KEY;
    if (!key) return res.status(500).json({ ok: false, reason: 'no_key' });
    const fetchR = await fetch(`${SUPABASE_URL}/rest/v1/auth_state_tokens?state=eq.${encodeURIComponent(state)}&select=access_token,refresh_token,expires_at`, {
        headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
    });
    const rows = await fetchR.json();
    if (!rows.length) return res.json({ ok: false, reason: 'not_found' });
    const { access_token, refresh_token, expires_at } = rows[0];
    if (new Date(expires_at) < new Date()) return res.json({ ok: false, reason: 'expired' });
    await fetch(`${SUPABASE_URL}/rest/v1/auth_state_tokens?state=eq.${encodeURIComponent(state)}`, {
        method: 'DELETE',
        headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
    });
    return res.json({ ok: true, access_token, refresh_token });
}

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.query?.action === 'analizza-documento') return handleAnalizzaDocumento(req, res);
    if (req.query?.action === 'auth-claim') return handleAuthClaim(req, res);

    if (req.query?.action === 'get-shared-songs') {
        const email = req.query.email;
        if (!email) return res.status(400).json({ error: 'email mancante' });
        const KEY = process.env.SUPABASE_SERVICE_KEY;
        if (!KEY) return res.status(500).json({ error: 'config error' });
        const sb = createClient(SUPABASE_URL, KEY);
        const { data: condDiv, error: e1 } = await sb.from('canzoni_condivisioni')
            .select('id, canzone_id, email_mittente, includi_coreo, coreo_modificabile')
            .eq('email_destinatario', email);
        if (e1) return res.status(500).json({ error: e1.message, detail: 'canzoni_condivisioni' });
        if (!condDiv?.length) return res.json({ songs: [] });
        const ids = condDiv.map(c => c.canzone_id);
        const { data: canzoniData, error: e2 } = await sb.from('canzoni').select('*').in('id', ids);
        if (e2) return res.status(500).json({ error: e2.message, detail: 'canzoni' });
        const songs = condDiv.map(c => {
            const song = (canzoniData || []).find(s => s.id === c.canzone_id);
            if (!song) return null;
            return { ...song, _mittente: c.email_mittente, _condDiv_id: c.id,
                _includiCoreo: !!c.includi_coreo, _coreoMod: !!c.coreo_modificabile };
        }).filter(Boolean);
        return res.json({ songs });
    }

    if (req.query?.action === 'notifica-condivisione') {
        const { email_dest, email_mitt, titolo, includi_coreo } = req.body || {};
        if (!email_dest || !email_mitt || !titolo) return res.status(400).json({ error: 'parametri mancanti' });
        const RESEND_KEY = process.env.RESEND_API_KEY;
        if (!RESEND_KEY) return res.status(500).json({ error: 'RESEND_API_KEY non configurata' });
        const coreoNote = includi_coreo ? '<p style="margin:8px 0 0;font-size:14px;color:#1db954">📋 Include anche la coreografia</p>' : '';
        const mittShort = email_mitt.split('@')[0];
        const r = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: 'Listando <onboarding@resend.dev>',
                to: email_dest,
                subject: `${mittShort} ha condiviso una canzone con te su Listando`,
                html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
                    <h2 style="margin:0 0 16px;color:#1db954">🎵 Nuova canzone condivisa</h2>
                    <p style="font-size:15px;line-height:1.6;margin:0 0 12px"><strong>${mittShort}</strong> ha condiviso con te:</p>
                    <div style="background:#f0fdf4;border-radius:12px;padding:16px;font-size:16px;font-weight:700;color:#111">${titolo.replace(/</g,'&lt;')}</div>
                    ${coreoNote}
                    <p style="margin-top:20px;font-size:14px;color:#555">Aprì Listando per ascoltarla.</p>
                    <p style="margin-top:16px"><a href="https://listando.it/canzoni.html" style="background:#1db954;color:white;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px">Apri Listando</a></p>
                    <p style="margin-top:24px;font-size:12px;color:#aaa">Listando · listando.it</p>
                </div>`
            })
        });
        if (!r.ok) { const e = await r.text(); return res.status(500).json({ error: e }); }
        return res.json({ ok: true });
    }

    const key = process.env.SUPABASE_SERVICE_KEY;
    if (!key) return res.status(500).json({ error: 'SUPABASE_SERVICE_KEY non configurata' });

    // ── coreo-share: GET/POST/PUT ?coreo=share ──────────────────────────────
    if (req.query?.coreo === 'share') {
        const sb = createClient(SUPABASE_URL, key);
        if (req.method === 'POST') {
            const body = req.body;
            if (!body?.coreo) return res.status(400).json({ error: 'coreo mancante' });
            const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
            let token = ''; for (let i = 0; i < 14; i++) token += chars[Math.floor(Math.random() * chars.length)];
            const { error } = await sb.from('coreo_links').insert({
                token, coreo_snapshot: body.coreo,
                canzone_titolo: (body.titolo || '').slice(0, 300),
                canzone_artista: (body.artista || '').slice(0, 300),
                canzone_bpm: body.bpm || null,
                modificabile: !!body.modificabile,
                email_mittente: (body.email || '').slice(0, 300)
            });
            if (error) return res.status(500).json({ error: error.message });
            return res.json({ token });
        }
        if (req.method === 'GET') {
            const { token } = req.query;
            if (!token) return res.status(400).json({ error: 'token mancante' });
            const { data, error } = await sb.from('coreo_links')
                .select('token,coreo_snapshot,canzone_titolo,canzone_artista,canzone_bpm,modificabile')
                .eq('token', token).single();
            if (error || !data) return res.status(404).json({ error: 'link non trovato' });
            return res.json(data);
        }
        if (req.method === 'PUT') {
            const { token } = req.query;
            if (!token) return res.status(400).json({ error: 'token mancante' });
            const { data: row } = await sb.from('coreo_links').select('modificabile').eq('token', token).single();
            if (!row?.modificabile) return res.status(403).json({ error: 'link in sola lettura' });
            const body = req.body;
            if (!body?.coreo) return res.status(400).json({ error: 'coreo mancante' });
            const { error } = await sb.from('coreo_links').update({ coreo_snapshot: body.coreo }).eq('token', token);
            if (error) return res.status(500).json({ error: error.message });
            return res.json({ ok: true });
        }
        return res.status(405).end();
    }

    if (req.query?.action === 'save-bpm') {
        const id = parseInt(req.query.id);
        const bpm = parseInt(req.query.bpm);
        if (!id || isNaN(id) || !bpm || isNaN(bpm) || bpm < 20 || bpm > 400)
            return res.status(400).json({ error: 'parametri non validi' });
        // PostgREST PATCH — più affidabile di SQL string embedding
        const patchResp = await fetch(`${SUPABASE_URL}/rest/v1/canzoni?id=eq.${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'apikey': key, 'Authorization': `Bearer ${key}`, 'Prefer': 'return=minimal' },
            body: JSON.stringify({ bpm })
        });
        if (patchResp.ok) return res.status(200).json({ ok: true });
        // Fallback runSql
        await runSql(key, `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS bpm int`).catch(() => {});
        const r = await runSql(key, `UPDATE canzoni SET bpm = ${bpm} WHERE id = ${id}`);
        await runSql(key, `SELECT pg_notify('pgrst', 'reload schema')`).catch(() => {});
        return res.status(r.ok ? 200 : 500).json(r);
    }

    if (req.query?.action === 'save-coreo') {
        const id = parseInt(req.query.id);
        const coreo = req.body?.coreo;
        if (!id || isNaN(id) || !coreo || typeof coreo !== 'object')
            return res.status(400).json({ error: 'parametri non validi' });
        // PostgREST PATCH — gestisce JSON nativo, nessun rischio di SQL injection/escaping
        const patchResp = await fetch(`${SUPABASE_URL}/rest/v1/canzoni?id=eq.${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'apikey': key, 'Authorization': `Bearer ${key}`, 'Prefer': 'return=minimal' },
            body: JSON.stringify({ coreo })
        });
        if (patchResp.ok) return res.status(200).json({ ok: true });
        const patchErr = await patchResp.text().catch(() => '');
        // Fallback runSql
        await runSql(key, `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS coreo jsonb`).catch(() => {});
        const json = JSON.stringify(coreo).replace(/'/g, "''");
        const r = await runSql(key, `UPDATE canzoni SET coreo = '${json}'::jsonb WHERE id = ${id}`);
        await runSql(key, `SELECT pg_notify('pgrst', 'reload schema')`).catch(() => {});
        if (!r.ok) return res.status(500).json({ ...r, patchErr: patchErr.slice(0, 200) });
        return res.status(200).json(r);
    }

    if (req.query?.action === 'save-youtube') {
        const id = parseInt(req.query.id);
        const url = (req.query.url || '').trim().slice(0, 500);
        if (!id || isNaN(id)) return res.status(400).json({ error: 'id non valido' });
        await runSql(key, `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS youtube_url text`).catch(() => {});
        const escaped = url.replace(/'/g, "''");
        const val = url ? `'${escaped}'` : 'NULL';
        const r = await runSql(key, `UPDATE canzoni SET youtube_url = ${val} WHERE id = ${id}`);
        return res.status(r.ok ? 200 : 500).json(r);
    }

    if (req.query?.action === 'save-album') {
        const id = parseInt(req.query.id);
        const album = (req.query.album || '').trim().slice(0, 200);
        if (!id || isNaN(id)) return res.status(400).json({ error: 'id non valido' });
        await runSql(key, `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS album text`).catch(() => {});
        const escaped = album.replace(/'/g, "''");
        const r = await runSql(key, `UPDATE canzoni SET album = '${escaped}' WHERE id = ${id}`);
        await runSql(key, `SELECT pg_notify('pgrst', 'reload schema')`).catch(() => {});
        return res.status(r.ok ? 200 : 500).json(r);
    }

    // ?solo=testo esegue soltanto le istruzioni che contengono quel testo
    const solo = req.query?.solo;
    const daEseguire = solo ? STATEMENTS.filter(sql => sql.includes(solo)) : STATEMENTS;
    if (solo && !daEseguire.length) return res.status(400).json({ error: `Nessuna istruzione contiene "${solo}"` });

    const results = [];
    for (const sql of daEseguire) {
        const label = sql.trim().split('\n')[0].slice(0, 60);
        const r = await runSql(key, sql);
        results.push({ sql: label, ok: r.ok, status: r.status, body: r.body });
    }

    // Forza reload schema cache PostgREST dopo ogni migrazione
    await runSql(key, `SELECT pg_notify('pgrst', 'reload schema')`).catch(() => {});

    const allOk = results.every(r => r.ok);
    return res.status(200).json({ allOk, results });
};
