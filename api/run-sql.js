const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://eejdpophfxsrqdvsucye.supabase.co';
const PROJECT_REF  = 'eejdpophfxsrqdvsucye';

const CASSAFORTE = require('./_cassaforte');
const SRV = require('./_srvgiochi');
const GIOCHI_SRV = { collegamento: () => require('./_collegamento').def, memory: () => require('./_memory').def, mondi: () => require('./_mondi').def, tombola: () => require('./_tombola').def, beat: () => require('./_beat').def, lupus: () => require('./_lupus').def };

const STATEMENTS = [
    CASSAFORTE.SQL,
    SRV.SQL,
    `CREATE TABLE IF NOT EXISTS giochi_stanze (
        code text primary key,
        gioco text not null,
        host_id text not null,
        state jsonb,
        rev int default 0,
        closed boolean default false,
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    ); ALTER TABLE giochi_stanze ENABLE ROW LEVEL SECURITY -- giochi_stanze`,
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
    `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS tagli jsonb -- canzoni_tagli`,
    `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS pulizia jsonb -- canzoni_pulizia`,
    `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS passi jsonb -- canzoni_passi`,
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
    `ALTER TABLE IF EXISTS etichette DISABLE ROW LEVEL SECURITY -- etichette_rls`,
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
    `CREATE TABLE IF NOT EXISTS ricette_menu (
        id bigint generated always as identity primary key,
        email_utente text not null,
        nome text,
        data date,
        persone int default 4,
        ospiti jsonb default '[]'::jsonb,
        portate jsonb default '[]'::jsonb,
        note text,
        created_at timestamptz default now(),
        updated_at timestamptz default now()
    ); ALTER TABLE ricette_menu DISABLE ROW LEVEL SECURITY -- ricette_menu`,
    `ALTER TABLE ricette_menu ADD COLUMN IF NOT EXISTS pasto text; ALTER TABLE ricette_menu ADD COLUMN IF NOT EXISTS orario text -- ricette_menu_pasto`,
    `CREATE TABLE IF NOT EXISTS spesa_liste_utente (
        email_utente text PRIMARY KEY,
        liste jsonb NOT NULL DEFAULT '[]'::jsonb,
        eliminate jsonb NOT NULL DEFAULT '[]'::jsonb,
        updated_at timestamptz DEFAULT now()
    ); ALTER TABLE spesa_liste_utente DISABLE ROW LEVEL SECURITY -- spesa_liste_utente`,
    `ALTER TABLE ricette_menu ADD COLUMN IF NOT EXISTS link_token text -- ricette_menu_link`,
    `ALTER TABLE ricette ADD COLUMN IF NOT EXISTS link_token text -- ricette_link`,
    `CREATE TABLE IF NOT EXISTS ricette_menu_condivisioni (
        id bigint generated always as identity primary key,
        menu_id bigint not null references ricette_menu(id) on delete cascade,
        email_condiviso text not null,
        puo_modificare boolean default false,
        created_at timestamptz default now(),
        unique(menu_id, email_condiviso)
    ); ALTER TABLE ricette_menu_condivisioni DISABLE ROW LEVEL SECURITY -- ricette_menu_condivisioni`,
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
    `ALTER TABLE IF EXISTS coreo_links ADD COLUMN IF NOT EXISTS canzone_id bigint -- coreo_links_v2`,
    `ALTER TABLE IF EXISTS coreo_links ADD COLUMN IF NOT EXISTS modifica_listando boolean DEFAULT false -- coreo_links_v2`,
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
    `ALTER TABLE IF EXISTS sv_ripartizione ADD COLUMN IF NOT EXISTS modo_manuale boolean DEFAULT false`,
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

// ── Import ricette da social / link ─────────────────────────────────────
const UA_BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const UA_BOT = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';

function rilevaPiattaforma(url) {
    const h = (() => { try { return new URL(url).hostname.toLowerCase(); } catch { return ''; } })();
    if (/instagram\.com$/.test(h) || h === 'instagr.am') return 'instagram';
    if (/tiktok\.com$/.test(h)) return 'tiktok';
    if (/youtube\.com$/.test(h) || h === 'youtu.be') return 'youtube';
    if (/facebook\.com$/.test(h) || h === 'fb.watch') return 'facebook';
    if (/pinterest\.[a-z.]+$/.test(h) || h === 'pin.it') return 'pinterest';
    return 'web';
}

function decodeEntities(s) {
    return (s || '')
        .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
        .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
}

function metaTag(html, prop) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']`, 'i');
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, 'i');
    const m = html.match(re1) || html.match(re2);
    return m ? decodeEntities(m[1]) : '';
}

function htmlToText(s) {
    return decodeEntities((s || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, ''))
        .replace(/\n{3,}/g, '\n\n').trim();
}

async function fetchText(url, ua = UA_BROWSER, timeout = 12000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout);
    try {
        const r = await fetch(url, { headers: { 'User-Agent': ua, 'Accept-Language': 'it-IT,it;q=0.9,en;q=0.8', 'Accept': 'text/html,application/json;q=0.9,*/*;q=0.8' }, redirect: 'follow', signal: ctrl.signal });
        return { ok: r.ok, status: r.status, url: r.url, text: await r.text() };
    } catch (e) {
        return { ok: false, status: 0, url, text: '' };
    } finally { clearTimeout(t); }
}

function findRecipeLd(html) {
    const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    const visit = node => {
        if (!node || typeof node !== 'object') return null;
        if (Array.isArray(node)) { for (const n of node) { const f = visit(n); if (f) return f; } return null; }
        const t = node['@type'];
        if (t === 'Recipe' || (Array.isArray(t) && t.includes('Recipe'))) return node;
        if (node['@graph']) return visit(node['@graph']);
        return null;
    };
    while ((m = re.exec(html)) !== null) {
        try { const f = visit(JSON.parse(m[1].trim())); if (f) return f; } catch {}
    }
    return null;
}

function ldToText(ld) {
    const img = Array.isArray(ld.image) ? ld.image[0] : ld.image;
    const steps = [];
    const walk = s => {
        if (!s) return;
        if (typeof s === 'string') steps.push(htmlToText(s));
        else if (Array.isArray(s)) s.forEach(walk);
        else if (s.itemListElement) walk(s.itemListElement);
        else if (s.text) steps.push(htmlToText(s.text));
    };
    walk(ld.recipeInstructions);
    return {
        testo: [
            `Titolo: ${ld.name || ''}`,
            ld.recipeYield ? `Porzioni: ${[].concat(ld.recipeYield).join(' ')}` : '',
            ld.totalTime ? `Tempo totale: ${ld.totalTime}` : (ld.cookTime ? `Tempo cottura: ${ld.cookTime}` : ''),
            ld.recipeCategory ? `Categoria: ${[].concat(ld.recipeCategory).join(', ')}` : '',
            'Ingredienti:', ...[].concat(ld.recipeIngredient || []).map(i => '- ' + htmlToText(i)),
            'Procedimento:', ...steps,
        ].filter(Boolean).join('\n'),
        immagine: typeof img === 'string' ? img : (img?.url || ''),
        titolo: ld.name || '',
    };
}

async function estraiDaUrl(url, piattaforma) {
    const out = { titolo: '', testo: '', immagine: '', autore: '', urlFinale: url };

    if (piattaforma === 'tiktok') {
        const oe = await fetchText(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`);
        try { const j = JSON.parse(oe.text); out.testo = j.title || ''; out.immagine = j.thumbnail_url || ''; out.autore = j.author_name || ''; } catch {}
        if (!out.testo || !out.immagine) {
            const p = await fetchText(url);
            out.urlFinale = p.url || url;
            const m = p.text.match(/<script[^>]+id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
            if (m) try {
                const it = JSON.parse(m[1])?.__DEFAULT_SCOPE__?.['webapp.video-detail']?.itemInfo?.itemStruct;
                if (it) { out.testo = out.testo || it.desc || ''; out.immagine = out.immagine || it.video?.cover || it.video?.originCover || ''; out.autore = out.autore || it.author?.nickname || ''; }
            } catch {}
        }
        return out;
    }

    if (piattaforma === 'youtube') {
        const oe = await fetchText(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);
        try { const j = JSON.parse(oe.text); out.titolo = j.title || ''; out.immagine = j.thumbnail_url || ''; out.autore = j.author_name || ''; } catch {}
        const p = await fetchText(url);
        const m = p.text.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
        if (m) try { out.testo = JSON.parse(`"${m[1]}"`); } catch {}
        if (!out.testo) out.testo = metaTag(p.text, 'og:description');
        out.immagine = out.immagine.replace('hqdefault', 'maxresdefault') || metaTag(p.text, 'og:image');
        return out;
    }

    if (piattaforma === 'instagram') {
        const code = (url.match(/instagram\.com\/(?:[^/]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/) || [])[1];
        const p = await fetchText(url, UA_BOT);
        out.urlFinale = p.url || url;
        const desc = metaTag(p.text, 'og:description') || metaTag(p.text, 'description');
        // og:description: "123 likes, 4 comments - autore on 1 gennaio 2025: "didascalia""
        const cm = desc.match(/:\s*["“]([\s\S]*)["”]\s*\.?\s*$/);
        out.testo = cm ? cm[1] : desc;
        out.titolo = metaTag(p.text, 'og:title');
        out.immagine = metaTag(p.text, 'og:image');
        if (code && (!out.testo || out.testo.length < 60)) {
            const e = await fetchText(`https://www.instagram.com/p/${code}/embed/captioned/`);
            const cap = e.text.match(/<div class="Caption">([\s\S]*?)<div class="CaptionComments">/) || e.text.match(/<div class="Caption">([\s\S]*?)<\/div>/);
            if (cap) {
                const t = htmlToText(cap[1].replace(/<a[^>]+class="CaptionUsername"[^>]*>[\s\S]*?<\/a>/, ''));
                if (t.length > out.testo.length) out.testo = t;
            }
            if (!out.immagine) {
                const im = e.text.match(/<img[^>]+class="EmbeddedMediaImage"[^>]+src="([^"]+)"/);
                if (im) out.immagine = decodeEntities(im[1]);
            }
        }
        return out;
    }

    // facebook, pinterest, blog
    const p = await fetchText(url, piattaforma === 'facebook' ? UA_BOT : UA_BROWSER);
    out.urlFinale = p.url || url;
    const ld = findRecipeLd(p.text);
    if (ld) {
        const r = ldToText(ld);
        out.testo = r.testo; out.immagine = r.immagine; out.titolo = r.titolo;
    }
    out.titolo = out.titolo || metaTag(p.text, 'og:title') || (p.text.match(/<title[^>]*>([^<]*)/i) || [])[1] || '';
    out.immagine = out.immagine || metaTag(p.text, 'og:image');
    if (!out.testo) {
        out.testo = metaTag(p.text, 'og:description') || metaTag(p.text, 'description');
        // Pagine senza JSON-LD: prendo il testo visibile del corpo (troncato)
        const body = (p.text.match(/<article[\s\S]*?<\/article>/i) || p.text.match(/<main[\s\S]*?<\/main>/i) || [''])[0]
            .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<nav[\s\S]*?<\/nav>/gi, '');
        const bt = htmlToText(body);
        if (bt.length > out.testo.length) out.testo = (out.testo + '\n\n' + bt).slice(0, 12000);
    }
    return out;
}

const RICETTA_PROMPT = `Sei un assistente culinario. Dal contenuto fornito (didascalia di un post social, descrizione di un video o pagina web) estrai la ricetta e restituisci SOLO un oggetto JSON in italiano con questa struttura:
{
  "trovata": true|false,           // false se il contenuto non contiene una ricetta
  "titolo": "nome breve della ricetta, senza emoji né hashtag",
  "categoria": "Antipasti"|"Primi"|"Secondi"|"Contorni"|"Dolci"|"Bevande"|"Altro",
  "porzioni": numero intero o null,
  "tempo_min": minuti totali (numero intero) o null,
  "ingredienti": [{"nome": "...", "quantita": "numero come stringa, es. 200 o 0.5, oppure vuoto", "unita": uno tra "", "g", "kg", "ml", "l", "n.", "q.b.", "cucchiai", "cucchiaini", "tazze", "fette", "spicchi", "rametti", "foglie"}],
  "procedura": ["passaggio 1", "passaggio 2", ...],
  "note": "consigli o varianti, oppure stringa vuota"
}
Regole: traduci in italiano se in altra lingua; converti cups/oz/lb/tbsp/tsp in unità metriche o cucchiai/cucchiaini; ignora hashtag, call-to-action e testo promozionale; per ingredienti senza quantità usa unita "q.b." solo se indicato, altrimenti vuoto; se le quantità non sono indicate ma la ricetta è riconoscibile, stima quantità ragionevoli e scrivilo nelle note.`;

async function geminiRicetta(apiKey, testo, youtubeUrl) {
    const parts = [];
    if (youtubeUrl) parts.push({ file_data: { file_uri: youtubeUrl } });
    parts.push({ text: RICETTA_PROMPT + '\n\nCONTENUTO:\n' + (testo || '(solo video)').slice(0, 15000) });
    // Modelli di riserva: il principale va spesso in 503 nei picchi di carico
    const modelli = ['gemini-3.5-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest'];
    let data = null, ultimoErr = '';
    for (const modello of modelli) {
        try {
            const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modello}:generateContent?key=${apiKey}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0.1, maxOutputTokens: 4000, responseMimeType: 'application/json' } }),
                signal: AbortSignal.timeout(youtubeUrl ? 35000 : 18000),
            });
            if (resp.ok) { data = await resp.json(); break; }
            ultimoErr = `${modello} ${resp.status}`;
            if (![429, 500, 503, 404].includes(resp.status)) break;
        } catch (e) { ultimoErr = `${modello} ${e.name}`; }
    }
    if (!data) throw new Error('gemini ' + ultimoErr);
    const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    try { return JSON.parse(text); } catch {
        const m = text.match(/\{[\s\S]*\}/);
        return m ? JSON.parse(m[0]) : null;
    }
}

async function salvaImmagine(imgUrl, email) {
    const key = process.env.SUPABASE_SERVICE_KEY;
    if (!imgUrl || !key || !email) return null;
    try {
        const r = await fetch(imgUrl, { headers: { 'User-Agent': UA_BROWSER }, signal: AbortSignal.timeout(8000) });
        if (!r.ok) return null;
        const ct = (r.headers.get('content-type') || 'image/jpeg').split(';')[0];
        if (!ct.startsWith('image/')) return null;
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length > 8 * 1024 * 1024) return null;
        const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
        const path = `${email}/import_${Date.now()}.${ext}`;
        const sb = createClient(SUPABASE_URL, key);
        const { error } = await sb.storage.from('ricette').upload(path, buf, { contentType: ct });
        if (error) return null;
        const { data: { publicUrl } } = sb.storage.from('ricette').getPublicUrl(path);
        return { url: publicUrl, path, tipo: 'foto' };
    } catch { return null; }
}

async function handleImportaRicetta(req, res) {
    if (req.method !== 'POST') return res.status(405).end();
    const { url: rawUrl, testo: testoUtente, email } = req.body || {};
    const url = (rawUrl || '').trim();
    if (!url && !testoUtente) return res.status(400).json({ ok: false, reason: 'url_o_testo_mancante' });
    if (url && !/^https?:\/\//i.test(url)) return res.status(400).json({ ok: false, reason: 'url_non_valido' });

    const piattaforma = url ? rilevaPiattaforma(url) : 'testo';
    let estratto = { titolo: '', testo: testoUtente || '', immagine: '', autore: '', urlFinale: url };
    const t0 = Date.now();
    if (url) {
        estratto = await estraiDaUrl(url, piattaforma);
        console.log('[importa-ricetta] estrazione', piattaforma, Date.now() - t0, 'ms, testo', (estratto.testo || '').length);
        if (testoUtente) estratto.testo = testoUtente + '\n\n' + estratto.testo;
    }
    const contenuto = [estratto.titolo && `Titolo del post: ${estratto.titolo}`, estratto.autore && `Autore: ${estratto.autore}`, estratto.testo].filter(Boolean).join('\n');

    const apiKey = process.env.GOOGLE_AI_API_KEY;
    let ricetta = null, aiErrore = null;
    if (apiKey && (contenuto.trim().length > 20 || piattaforma === 'youtube')) {
        try {
            // Per YouTube con descrizione povera faccio "guardare" il video a Gemini
            const ytVideo = piattaforma === 'youtube' && (estratto.testo || '').length < 300 ? url : null;
            ricetta = await geminiRicetta(apiKey, contenuto, ytVideo);
            if (ricetta && ricetta.trovata === false && piattaforma === 'youtube' && !ytVideo) {
                ricetta = await geminiRicetta(apiKey, contenuto, url);
            }
        } catch (e) { aiErrore = e.message; }
        console.log('[importa-ricetta] gemini', Date.now() - t0, 'ms', aiErrore || 'ok');
    }

    const media = await salvaImmagine(estratto.immagine, email);
    console.log('[importa-ricetta] fine', Date.now() - t0, 'ms');
    return res.status(200).json({
        ok: true, piattaforma, ricetta, aiErrore,
        testoGrezzo: contenuto.slice(0, 6000),
        autore: estratto.autore || null,
        fonte: url ? (['instagram', 'tiktok'].includes(piattaforma) ? (estratto.urlFinale || url).split('?')[0] : url) : null,
        media,
    });
}

// Stanze dei giochi multi-telefono: restano aperte finché chi le ha create non le chiude
async function handleStanza(req, res) {
    const key = process.env.SUPABASE_SERVICE_KEY;
    if (!key) return res.status(500).json({ ok: false, error: 'Configurazione mancante' });
    const sb = createClient(SUPABASE_URL, key);
    const okCode = c => typeof c === 'string' && /^[A-Z]{4}$/.test(c);

    if (req.method === 'GET') {
        const code = String(req.query?.code || '').toUpperCase();
        if (!okCode(code)) return res.status(400).json({ ok: false, error: 'Codice non valido' });
        const { data, error } = await sb.from('giochi_stanze').select('gioco,host_id,state,rev,closed').eq('code', code).maybeSingle();
        if (error) return res.status(500).json({ ok: false, error: error.message });
        if (!data || (req.query?.gioco && data.gioco !== req.query.gioco)) return res.status(404).json({ ok: false, error: 'Stanza non trovata' });
        return res.json({ ok: true, ...data });
    }
    if (req.method !== 'POST') return res.status(405).end();
    const b = req.body || {};
    const code = String(b.code || '').toUpperCase();
    if (!okCode(code)) return res.status(400).json({ ok: false, error: 'Codice non valido' });
    const by = String(b.by || '').slice(0, 20);
    if (JSON.stringify(b.state || null).length > 200000) return res.status(413).json({ ok: false, error: 'Stato troppo grande' });

    if (b.op === 'create') {
        const { data: ex } = await sb.from('giochi_stanze').select('closed').eq('code', code).maybeSingle();
        if (ex && !ex.closed) return res.status(409).json({ ok: false, error: 'Codice già in uso' });
        const row = { code, gioco: String(b.gioco || '').slice(0, 20), host_id: by, state: b.state, rev: b.state?.rev || 0, closed: false, updated_at: new Date().toISOString(), created_at: new Date().toISOString() };
        const { error } = await sb.from('giochi_stanze').upsert(row);
        return res.status(error ? 500 : 200).json({ ok: !error, error: error?.message });
    }
    const { data: row } = await sb.from('giochi_stanze').select('host_id,closed,rev').eq('code', code).maybeSingle();
    if (!row) return res.status(404).json({ ok: false, error: 'Stanza non trovata' });
    if (row.closed) return res.status(410).json({ ok: false, error: 'Stanza chiusa' });
    if (b.op === 'save') {
        const rev = parseInt(b.state?.rev, 10) || 0;
        if (b.state?.hostId !== row.host_id) return res.status(403).json({ ok: false, error: 'Stato non valido' });
        const { error } = await sb.from('giochi_stanze').update({ state: b.state, rev, updated_at: new Date().toISOString() }).eq('code', code).lt('rev', rev);
        return res.status(error ? 500 : 200).json({ ok: !error, error: error?.message });
    }
    if (b.op === 'close') {
        if (by !== row.host_id) return res.status(403).json({ ok: false, error: 'Solo chi ha creato la stanza può chiuderla' });
        const { error } = await sb.from('giochi_stanze').update({ closed: true, updated_at: new Date().toISOString() }).eq('code', code);
        return res.status(error ? 500 : 200).json({ ok: !error, error: error?.message });
    }
    return res.status(400).json({ ok: false, error: 'Operazione sconosciuta' });
}

async function handleTrovaTelefono(req, res) {
    if (req.method !== 'POST') return res.status(405).end();
    const key = process.env.SUPABASE_SERVICE_KEY;
    if (!key) return res.status(500).json({ ok: false, error: 'config' });
    const { email, token, escludi } = req.body || {};
    if (!email || !token) return res.status(401).json({ ok: false, error: 'Accedi di nuovo a Listando per usare questa funzione' });
    const sb = createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
    // Solo il proprietario dell'account può far suonare i propri dispositivi
    const { data: { user } = {}, error: authErr } = await sb.auth.getUser(token);
    if (authErr || !user?.email || user.email.toLowerCase() !== String(email).toLowerCase())
        return res.status(401).json({ ok: false, error: 'Sessione scaduta: esci e rientra in Listando' });

    const { data: subs, error } = await sb.from('push_subscriptions').select('endpoint,p256dh,auth').ilike('email_utente', email);
    if (error) return res.status(500).json({ ok: false, error: error.message });
    const targets = (subs || []).filter(s => s.endpoint !== escludi);
    if (!targets.length) return res.json({ ok: true, sent: 0 });

    const webpush = require('web-push');
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'https://listando.it',
        process.env.VAPID_PUBLIC_KEY || 'BIyJ8XdT5OaVM9uGh9rgjqMzBNd9q2haLd4k_Ugq7ZvUgZrzmOFmRb8-E0-_vUGHZ1_cGxIz84hakLZJPWgxFQM',
        process.env.VAPID_PRIVATE_KEY);
    const payload = JSON.stringify({
        title: '📳 Trova il mio telefono',
        body: 'Sono qui! Tocca per far smettere di suonare.',
        url: '/index.html?trova=1',
        tag: 'trova-telefono',
        vibrate: [800, 300, 800, 300, 800, 300, 800],
    });
    let sent = 0;
    await Promise.all(targets.map(async s => {
        try {
            await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60, urgency: 'high' });
            sent++;
        } catch (err) {
            if (err.statusCode === 410 || err.statusCode === 404) await sb.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
        }
    }));
    return res.json({ ok: true, sent });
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


// Voce del narratore di Lupus: Gemini TTS con voce maschile profonda. La risposta è un WAV e resta in
// cache sulla CDN per un anno, quindi ogni frase si genera una volta sola.
const LUPUS_TTS_MODELLI = ['gemini-2.5-pro-preview-tts', 'gemini-2.5-flash-preview-tts'];
function pcmInWav(pcm, rate) {
    const h = Buffer.alloc(44);
    h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
    h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
    h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
    return Buffer.concat([h, pcm]);
}
// Ogni frase registrata (voce Charon) si salva per sempre nello storage pubblico di Supabase:
// la quota gratuita di Google si consuma una volta sola per frase.
const LUPUS_VOCE_V = 'v3';
const lupusVoceId = t => { let h = 0x811c9dc5; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const lupusVocePath = t => `${LUPUS_VOCE_V}/${lupusVoceId(t)}.wav`;
const lupusVoceUrl = t => `${SUPABASE_URL}/storage/v1/object/public/lupus-voce/${lupusVocePath(t)}`;
function lupusSb() { return process.env.SUPABASE_SERVICE_KEY ? createClient(SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY) : null; }
async function lupusSalvaVoce(sb, testo, wav) {
    if (!sb) return;
    let { error } = await sb.storage.from('lupus-voce').upload(lupusVocePath(testo), wav, { contentType: 'audio/wav', upsert: true });
    if (error && /not found|bucket/i.test(error.message || '')) {
        await sb.storage.createBucket('lupus-voce', { public: true });
        ({ error } = await sb.storage.from('lupus-voce').upload(lupusVocePath(testo), wav, { contentType: 'audio/wav', upsert: true }));
    }
    if (error) console.error('lupus-voce upload', error.message);
}
async function handleLupusVoce(req, res) {
    const testo = String(req.query.t || '').trim();
    if (!testo || testo.length > 220 || !/^[\p{L}\p{N}\s.,;:!?'’«»"()\-–—…]+$/u.test(testo)) return res.status(400).json({ ok: false, error: 'testo non valido' });
    const VOCI = ['Charon', 'Algenib', 'Gacrux', 'Orus', 'Iapetus', 'Enceladus'];
    const voce = VOCI.includes(req.query.voce) ? req.query.voce : 'Charon';
    if (voce === 'Charon') {
        const c = await fetch(lupusVoceUrl(testo), { method: 'HEAD' }).catch(() => null);
        if (c && c.ok) { res.setHeader('Cache-Control', 'public, max-age=86400'); return res.redirect(302, lupusVoceUrl(testo)); }
    }
    const g = await lupusGenera(testo, voce);
    if (!g.wav) return res.status(g.quota ? 429 : 502).json({ ok: false, error: g.errore });
    if (voce === 'Charon') await lupusSalvaVoce(lupusSb(), testo, g.wav);
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    return res.status(200).send(g.wav);
}
// Cron quotidiano: registra le frasi fisse che mancano finché la quota gratuita del giorno lo permette
async function handleLupusVocePrepara(req, res) {
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers['authorization'] !== `Bearer ${secret}`) return res.status(401).json({ error: 'Non autorizzato' });
    const sb = lupusSb();
    if (!sb) return res.status(500).json({ error: 'Configurazione mancante' });
    const frasi = require('./_lupus-frasi.json');
    const { data } = await sb.storage.from('lupus-voce').list(LUPUS_VOCE_V, { limit: 1000 });
    const ci = new Set((data || []).map(f => f.name));
    const mancanti = frasi.filter(t => !ci.has(lupusVoceId(t) + '.wav'));
    // la quota gratuita ha anche un limite al minuto: dopo un rifiuto si aspetta e si riprova,
    // finché c'è tempo (la funzione ha al massimo 120 s)
    let fatte = 0, errore = null;
    const inizio = Date.now(), pausa = ms => new Promise(r => setTimeout(r, ms));
    for (const t of mancanti) {
        if (Date.now() - inizio > 85000) break;
        let g = await lupusGenera(t, 'Charon');
        if (!g.wav && g.quota && Date.now() - inizio < 70000) { await pausa(25000); g = await lupusGenera(t, 'Charon'); }
        if (!g.wav) { errore = g.errore; break; }
        await lupusSalvaVoce(sb, t, g.wav);
        fatte++;
        await pausa(4000);
    }
    return res.status(200).json({ ok: true, totali: frasi.length, giaPronte: frasi.length - mancanti.length, registrateOra: fatte, mancano: mancanti.length - fatte, errore });
}
async function lupusGenera(testo, voce) {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) return { errore: 'no_api_key' };
    // Indicazioni "di regia": descrivere chi parla e dove rende l'intonazione molto meno da lettura.
    const prompt = `# PROFILO
Un cantastorie italiano di mezza età. Voce maschile bassa, profonda e calda, roca e un po' graffiata, come di chi ha parlato a lungo accanto al fumo del fuoco.

# SCENA
È notte, un gruppo di amici è seduto in cerchio attorno al fuoco e lui racconta, vicino a loro, senza microfono.

# NOTE DI REGIA
Parla come una persona vera che racconta, non come un annunciatore né come chi legge: intonazione naturale e varia, che sale e scende come nel parlato. Ritmo calmo, respiri e brevi pause dove cadono naturalmente. Il tono di fondo è cupo e grave, come chi racconta una storia che fa paura e sa come andrà a finire. Nei momenti di tensione la voce scende ancora, quasi un sussurro roco; nelle frasi tranquille resta comunque scura. Niente enfasi teatrale, niente cantilena. Pronuncia italiana neutra.

# TESTO DA DIRE (solo questo, esattamente così)
${testo}`;
    let ultimo = '';
    for (const modello of LUPUS_TTS_MODELLI) {
        try {
            const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modello}:generateContent?key=${apiKey}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voce } } } } })
            });
            const j = await r.json().catch(() => ({}));
            const part = (((j.candidates || [])[0] || {}).content || {}).parts || [];
            const dati = part.find(p => p.inlineData && p.inlineData.data);
            if (!r.ok || !dati) { ultimo = (j.error && j.error.message) || `HTTP ${r.status}`; continue; }
            const rate = +((dati.inlineData.mimeType || '').match(/rate=(\d+)/) || [])[1] || 24000;
            return { wav: pcmInWav(Buffer.from(dati.inlineData.data, 'base64'), rate) };
        } catch (e) { ultimo = e.message; }
    }
    return { errore: ultimo, quota: /quota|rate/i.test(ultimo) };
}

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.query?.action === 'analizza-documento') return handleAnalizzaDocumento(req, res);
    if (req.query?.action === 'auth-claim') return handleAuthClaim(req, res);
    if (req.query?.action === 'importa-ricetta') return handleImportaRicetta(req, res);
    if (req.query?.action === 'trova-telefono') return handleTrovaTelefono(req, res);
    if (req.query?.action === 'stanza') return handleStanza(req, res);
    if (req.query?.action === 'lupus-voce') return handleLupusVoce(req, res);
    if (req.query?.action === 'lupus-voce-prepara') return handleLupusVocePrepara(req, res);
    if (req.query?.action === 'gioco') {
        const g = GIOCHI_SRV[req.query.g];
        if (!g) return res.status(404).json({ ok: false, error: 'Gioco sconosciuto' });
        if (!process.env.SUPABASE_SERVICE_KEY) return res.status(500).json({ ok: false, error: 'Configurazione mancante' });
        return SRV.handle(req, res, createClient(SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY), g());
    }
    if (req.query?.action === 'cassaforte') {
        if (!process.env.SUPABASE_SERVICE_KEY) return res.status(500).json({ ok: false, error: 'Configurazione mancante' });
        return CASSAFORTE.handleCassaforte(req, res, createClient(SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY));
    }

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

    if (req.query?.action === 'notifica-ricetta') {
        const { email_dest, email_mitt, titolo } = req.body || {};
        if (!email_dest || !email_mitt || !titolo) return res.status(400).json({ error: 'parametri mancanti' });
        const RESEND_KEY = process.env.RESEND_API_KEY;
        if (!RESEND_KEY) return res.status(500).json({ error: 'RESEND_API_KEY non configurata' });
        const h = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const mitt = h(String(email_mitt).split('@')[0]);
        const r = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: 'Listando <onboarding@resend.dev>',
                to: email_dest,
                subject: `${mitt} ti ha mandato la ricetta «${String(titolo).slice(0, 80)}»`,
                html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
                    <h2 style="margin:0 0 16px;color:#ff6b35">Una ricetta per te</h2>
                    <p style="font-size:15px;line-height:1.6;margin:0 0 12px"><strong>${mitt}</strong> ti ha mandato una ricetta. La trovi già tra le tue ricette di Listando:</p>
                    <div style="background:#fff5f0;border-radius:12px;padding:16px;font-size:16px;font-weight:700;color:#111">${h(titolo)}</div>
                    <p style="margin-top:20px"><a href="https://listando.it/ricette.html" style="background:#ff6b35;color:white;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px">Apri le ricette</a></p>
                    <p style="margin-top:24px;font-size:12px;color:#aaa">Listando · listando.it</p>
                </div>`
            })
        });
        if (!r.ok) { const e = await r.text(); return res.status(500).json({ error: e }); }
        return res.status(200).json({ ok: true });
    }
    if (req.query?.action === 'notifica-menu') {
        const { email_dest, email_mitt, titolo, id, modifica } = req.body || {};
        if (!email_dest || !email_mitt || !titolo || !id) return res.status(400).json({ error: 'parametri mancanti' });
        const RESEND_KEY = process.env.RESEND_API_KEY;
        if (!RESEND_KEY) return res.status(500).json({ error: 'RESEND_API_KEY non configurata' });
        const h = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const mitt = h(String(email_mitt).split('@')[0]);
        const link = `https://listando.it/ricette.html?menu=${parseInt(id)}`;
        const r = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: 'Listando <onboarding@resend.dev>',
                to: email_dest,
                subject: `${mitt} ti ha invitato al menu «${String(titolo).slice(0, 80)}»`,
                html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
                    <h2 style="margin:0 0 16px;color:#ff6b35">Sei tra i commensali</h2>
                    <p style="font-size:15px;line-height:1.6;margin:0 0 12px"><strong>${mitt}</strong> ti ha invitato a ${modifica ? 'vedere e modificare' : 'vedere'} il menu:</p>
                    <div style="background:#fff5f0;border-radius:12px;padding:16px;font-size:16px;font-weight:700;color:#111">${h(titolo)}</div>
                    <p style="margin-top:20px;font-size:14px;color:#555">Controlla le tue intolleranze e cosa ti piace: chi organizza le vede accanto ai piatti.</p>
                    <p style="margin-top:16px"><a href="${link}" style="background:#ff6b35;color:white;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px">Apri il menu</a></p>
                    <p style="margin-top:24px;font-size:12px;color:#aaa">Listando · listando.it</p>
                </div>`
            })
        });
        if (!r.ok) { const e = await r.text(); return res.status(500).json({ error: e }); }
        return res.json({ ok: true });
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
                // chi ha Listando (ha fatto l'accesso) può modificare, chi non ce l'ha vede e basta
                modifica_listando: !!body.modifica_listando,
                canzone_id: parseInt(body.canzone_id) || null,
                email_mittente: (body.email || '').slice(0, 300)
            });
            if (error) return res.status(500).json({ error: error.message });
            return res.json({ token });
        }
        if (req.method === 'GET') {
            const { token } = req.query;
            if (!token) return res.status(400).json({ error: 'token mancante' });
            const { data, error } = await sb.from('coreo_links')
                .select('*')
                .eq('token', token).single();
            if (error || !data) return res.status(404).json({ error: 'link non trovato' });
            // link collegato alla canzone: si vede sempre la versione aggiornata della coreografia
            if (data.canzone_id) {
                const { data: c } = await sb.from('canzoni').select('coreo').eq('id', data.canzone_id).single();
                if (c?.coreo?.sheets?.length) data.coreo_snapshot = c.coreo;
            }
            delete data.email_mittente;
            return res.json(data);
        }
        if (req.method === 'PUT') {
            const { token } = req.query;
            if (!token) return res.status(400).json({ error: 'token mancante' });
            const { data: row } = await sb.from('coreo_links').select('*').eq('token', token).single();
            const body = req.body;
            const conListando = row?.modifica_listando && String(body?.email || '').includes('@');
            if (!row?.modificabile && !conListando) return res.status(403).json({ error: 'link in sola lettura' });
            if (!body?.coreo) return res.status(400).json({ error: 'coreo mancante' });
            const { error } = await sb.from('coreo_links').update({ coreo_snapshot: body.coreo }).eq('token', token);
            if (error) return res.status(500).json({ error: error.message });
            // le modifiche arrivano anche nella coreografia di chi l'ha condivisa
            if (row.canzone_id) await sb.from('canzoni').update({ coreo: body.coreo }).eq('id', row.canzone_id);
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
        // Un foglio senza la chiave "tagli" (pagina vecchia) non deve cancellare i tagli già salvati
        try {
            const cur = await fetch(`${SUPABASE_URL}/rest/v1/canzoni?id=eq.${id}&select=coreo`, { headers: { 'apikey': key, 'Authorization': `Bearer ${key}` } }).then(r => r.ok ? r.json() : null);
            const vecchi = (cur && cur[0] && cur[0].coreo && Array.isArray(cur[0].coreo.sheets)) ? cur[0].coreo.sheets : [];
            if (Array.isArray(coreo.sheets)) coreo.sheets.forEach((sh, i) => {
                if (!sh || typeof sh !== 'object') return;
                const v = vecchi.find(x => x && x.name === sh.name) || (vecchi.length === coreo.sheets.length ? vecchi[i] : null);
                if (!v) return;
                if (!Object.prototype.hasOwnProperty.call(sh, 'tagli') && Array.isArray(v.tagli) && v.tagli.length) sh.tagli = v.tagli;
                if (!Object.prototype.hasOwnProperty.call(sh, 'pulizia') && v.pulizia) sh.pulizia = v.pulizia;
                if (!Object.prototype.hasOwnProperty.call(sh, 'passi') && Array.isArray(v.passi) && v.passi.length) sh.passi = v.passi;
            });
        } catch (e) {}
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

    if (req.query?.action === 'save-tagli') {
        const id = parseInt(req.query.id);
        const raw = req.body?.tagli;
        if (!id || isNaN(id) || !Array.isArray(raw)) return res.status(400).json({ error: 'parametri non validi' });
        const num = v => (typeof v === 'number' && isFinite(v)) ? Math.round(v * 1000) / 1000 : null;
        const pulisciTagli = arr => (Array.isArray(arr) ? arr : []).slice(0, 60).map(t => ({ da: num(t?.da), a: num(t?.a), f: num(t?.f) }))
            .filter(t => t.da !== null && t.a !== null && t.da >= 0 && t.a > t.da && t.a < 36000)
            .map(t => ({ da: t.da, a: t.a, f: Math.max(0, Math.min(10, t.f ?? 2)) }));
        const pulisciPul = pb => { const o = (pb && typeof pb === 'object') ? { hiss: Math.max(0, Math.min(3, Math.round(+pb.hiss || 0))), rumble: !!pb.rumble, norm: !!pb.norm } : null; return o && (o.hiss || o.rumble || o.norm) ? o : null; };
        const passi = (Array.isArray(req.body?.passi) ? req.body.passi : []).slice(0, 20)
            .map(x => ({ tagli: pulisciTagli(x?.tagli), pulizia: pulisciPul(x?.pulizia) })).filter(x => x.tagli.length || x.pulizia);
        const passiVal = passi.length ? passi : null;
        const tagli = raw.slice(0, 60).map(t => ({ da: num(t?.da), a: num(t?.a), f: num(t?.f) }))
            .filter(t => t.da !== null && t.a !== null && t.da >= 0 && t.a > t.da && t.a < 36000)
            .map(t => ({ da: t.da, a: t.a, f: Math.max(0, Math.min(10, t.f ?? 2)) }));
        const val = tagli.length ? tagli : null;
        const pb = req.body?.pulizia;
        const pul = (pb && typeof pb === 'object') ? { hiss: Math.max(0, Math.min(3, Math.round(+pb.hiss || 0))), rumble: !!pb.rumble, norm: !!pb.norm } : null;
        const pulVal = pul && (pul.hiss || pul.rumble || pul.norm) ? pul : null;
        const patch = () => fetch(`${SUPABASE_URL}/rest/v1/canzoni?id=eq.${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'apikey': key, 'Authorization': `Bearer ${key}`, 'Prefer': 'return=minimal' },
            body: JSON.stringify({ tagli: val, pulizia: pulVal, passi: passiVal })
        });
        let pr = await patch();
        if (pr.ok) return res.status(200).json({ ok: true, tagli: val, pulizia: pulVal, passi: passiVal });
        await runSql(key, `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS passi jsonb`).catch(() => {});
        await runSql(key, `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS tagli jsonb`).catch(() => {});
        await runSql(key, `ALTER TABLE IF EXISTS canzoni ADD COLUMN IF NOT EXISTS pulizia jsonb`).catch(() => {});
        const j = v => v ? `'${JSON.stringify(v)}'::jsonb` : 'NULL';
        const r = await runSql(key, `UPDATE canzoni SET tagli = ${j(val)}, pulizia = ${j(pulVal)}, passi = ${j(passiVal)} WHERE id = ${id}`);
        await runSql(key, `SELECT pg_notify('pgrst', 'reload schema')`).catch(() => {});
        return res.status(r.ok ? 200 : 500).json({ ...r, tagli: val, pulizia: pulVal, passi: passiVal });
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
