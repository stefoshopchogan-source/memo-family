# Memo Family

App web per la famiglia: orari di lavoro, appuntamenti, memo, lista della spesa, spese fisse (Economia) e Salvadanaio, con una sezione Aggiornamenti. Si entra con un link e una password della famiglia, senza account. Sull'iPhone si aggiunge alla schermata Home da Safari.

## Come è fatta
- `index.html`, `styles.css`, `app.js`: l'app (nessun passaggio di build).
- `config.js`: indirizzo e chiave pubblica (publishable) del progetto Supabase.
- `schema.sql`: tabelle e funzioni del database. Si incolla una volta nel SQL Editor di Supabase.
- Le tabelle sono chiuse (RLS senza regole): l'app usa solo le funzioni, che controllano il token di sessione ottenuto con la password.
- `test/`: server locale che imita Supabase su un Postgres locale e un giro di prova con Playwright.

## Pubblicazione
GitHub Pages dal ramo `main`, cartella principale.

## Pubblicare una modifica
Prima di ogni push: aggiungere la voce in CHANGES (in cima ad app.js) e lanciare `./bump.sh`: cambia la versione dei file così i telefoni scaricano subito quella nuova (l'app controlla version.json e si ricarica da sola).
