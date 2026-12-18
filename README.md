# VICE LIFE — Emilia-Romagna (PWA)

Web app installabile su iPhone, Android e desktop. Mappa satellitare Esri, missioni geolocalizzate, completamento con rimozione dall'interfaccia.

## Pubblicazione su GitHub Pages
1. In GitHub apri **Settings → Pages** e scegli **GitHub Actions** come sorgente di pubblicazione.
2. Ogni push sul branch `main` pubblica automaticamente l'app. Il primo deploy richiede qualche minuto.
3. Apri `https://enneeellea.github.io/vice-life-pwa/` sul telefono.
4. Android/Chrome: menu ⋮ → **Installa app** / **Aggiungi a schermata Home**.
5. iPhone/Safari: Condividi → **Aggiungi alla schermata Home**.

La mappa satellitare richiede una connessione internet. Il service worker memorizza i file dell'app per il riavvio e l'accesso shell offline; i dati delle missioni sono salvati in locale sul browser.

## Sincronizzazione tra dispositivi (Supabase)
La PWA è predisposta per Supabase ma non è attiva finché non inserisci le tue credenziali:
1. Crea un progetto su https://supabase.com.
2. Nel SQL Editor esegui `supabase-schema.sql`.
3. In Authentication abilita un metodo di accesso (email/password o magic link).
4. Inserisci URL e anon/public key in `config.js`.

**Nota:** questo starter non include ancora la schermata di login/account; la sincronizzazione cloud richiede di completare il flusso di autenticazione prima di usarla. Per ora il salvataggio locale è attivo.

## Note
- Le immagini satellitari sono servite da Esri World Imagery; consulta i relativi termini d'uso e limiti di attribuzione/traffico prima di un uso pubblico intensivo.
- Leaflet è distribuito tramite CDN.
- Per aggiornare la cache dopo modifiche, incrementa `vice-life-shell-v1` in `sw.js`.
