# Calendario dell'Avvento

Sito statico (HTML/CSS/JS puri, nessun framework, nessuna dipendenza remota). Funziona anche aprendo
`index.html` direttamente dal disco con un doppio click.

## Struttura

- `index.html` — pagina unica, markup minimo
- `style.css` — tutto lo stile (palette, dark mode, animazioni)
- `app.js` — logica (date, stati, routing, localStorage) — non serve toccarlo per personalizzare i contenuti
- `contenuti.js` — **qui dentro vanno i tuoi contenuti**, più il flag `estendiAl25`
- `manifest.webmanifest` — per "Aggiungi alla schermata Home" su iPad/iPhone
- `media/` — immagini e audio delle caselle, più `media/icone/` con le icone PWA

## Personalizzare i contenuti

Apri `contenuti.js` e sostituisci, una per una, le voci segnate `TODO: sostituisci`. Ogni voce
dell'array `CONTENUTI` corrisponde a un giorno (`giorno: 1` … `24`, più `25` se attivi il flag) e ha un
campo `tipo` tra: `testo`, `foto`, `audio`, `quiz`, `buono`, `regalo`, `playlist`, `video`. I campi
richiesti da ogni tipo sono già tutti presenti nei segnaposto — basta scrivere il contenuto vero al
posto del testo `TODO`.

Per le caselle di tipo `foto`, `audio` e `video`, metti i file corrispondenti in `media/` con lo stesso
nome già indicato nel campo `immagine`/`audio`/`video` (es. `media/02-foto.jpg`). Se il file manca, la
pagina mostra un avviso invece di un'icona rotta.

Per estendere il calendario al 25 dicembre, metti `estendiAl25: true` in cima a `contenuti.js` (la voce
per il giorno 25 è già presente, da personalizzare come le altre).

Il messaggio della pagina finale (visibile dal 24 dicembre) si modifica in `app.js`, nella funzione
`renderizzaFinale` (cerca `TODO: sostituisci` in quella funzione).

## Provare in locale con date diverse

Apri il sito aggiungendo `?data=AAAA-MM-GG` all'URL per simulare una data qualsiasi, ad esempio:

```
index.html?data=2026-12-12
```

Senza il parametro, il sito usa la data reale del dispositivo (fuso Europe/Rome).

## Pubblicare su GitHub Pages

Questa è solo la cartella del progetto: niente è ancora stato messo su git o pubblicato. Quando sei
pronta, segui questi passi (posso eseguire i comandi git/gh con te, uno alla volta, solo quando me lo
confermi):

1. Crea un repository su GitHub (pubblico o privato, va bene uguale per GitHub Pages con un account
   normale se pubblico; con GitHub Pages serve pubblico salvo piano a pagamento).
2. Inizializza git in questa cartella e fai il primo commit.
3. Collega il repository remoto e fai push.
4. Nelle impostazioni del repository su GitHub, vai su "Pages" e scegli come sorgente il branch
   principale (`main`), cartella `/ (root)`.
5. Dopo un minuto GitHub ti darà un URL tipo `https://tuonome.github.io/nome-repo/`.

Fammi sapere quando vuoi iniziare e andiamo passo per passo.

## Messaggio da mandarle insieme al link

Testo pronto (in seconda persona, da copiare così com'è o adattare):

1. Una casella al giorno — tranquilla, ci pensa il sito a tenerle chiuse quelle future 😉
2. Aggiungila alla schermata Home (condividi → Aggiungi alla schermata Home) così la trovi sempre lì come un'app
3. La prima volta che apri una foto/video serve un attimo di connessione, poi resta salvato tutto quello che hai già aperto
4. Aprilo sempre dallo stesso dispositivo (es. solo dal telefono): se lo apri anche da un altro, i progressi (buoni riscattati, quiz risolti, bigliettini aperti) non si sincronizzano tra i due
