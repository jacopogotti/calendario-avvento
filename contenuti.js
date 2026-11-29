/*
 * contenuti.js
 * ------------
 * Qui dentro ci sono TUTTI i contenuti del calendario: niente fetch, niente JSON esterno,
 * così il sito funziona anche aprendo index.html direttamente dal disco (doppio click).
 *
 * Per personalizzare: sostituisci i campi segnati "TODO: sostituisci" uno per uno.
 * Non serve toccare app.js o index.html per cambiare i contenuti delle caselle.
 */

const CONFIG = {
  // Anno e mese del calendario (mese 12 = dicembre). Fuso orario di riferimento: Europe/Rome.
  anno: 2026,
  mese: 12,

  // Metti a true per aggiungere una 25ª casella (serve anche la voce con giorno:25 in CONTENUTI).
  estendiAl25: false,
};

// Ogni voce deve avere: giorno (1-25), tipo, e i campi richiesti da quel tipo.
// Tipi disponibili: "testo" | "foto" | "audio" | "quiz" | "buono" | "regalo" | "playlist" | "video"
const CONTENUTI = [
  {
    giorno: 1,
    tipo: "testo",
    titolo: "Si comincia",
    messaggio:
      "Amore mio ciao. Un nuovo anno e un nuovo calendario dell'avvento. Quest'anno ho abbassato un po' la qualità, mi sa, ma il budget è sceso purtroppo... Ho deciso di provare a creare qualcosa di bello con gli strumenti che ho. Quindi eccoti qui, un calendario interattivo. Ogni casella si sbloccherà esattamente allo scoccare della mezzanotte. Spero ti piaccia, perché comunque questo calendario porta con sé l'amore che provo per te, Benni mia. Goditi la leggerezza che vuole trasmetterti, ti amo. Buon inizio di avvento ❤",
  },
  {
    giorno: 2,
    tipo: "foto",
    titolo: "Un bacio prima di partire",
    immagine: "media/02-foto.jpg",
    didascalia: "In fila prima di imbarcarciiiii.",
  },
  {
    giorno: 3,
    tipo: "quiz",
    titolo: "Quiz per te amore mio",
    domanda: "Che numero era la stanza del nostro hotel ad Ischia?",
    risposte: [
      { testo: "105", corretta: false },
      { testo: "107", corretta: true },
      { testo: "110", corretta: false },
      { testo: "203", corretta: false },
    ],
    messaggioDopo: "Stanza 107. La prova è qui sotto.",
    immagineDopo: "media/03-quiz-foto.jpg",
  },
  {
    giorno: 4,
    tipo: "testo",
    titolo: "Quattro bigliettini",
    messaggio:
      "Ciao amore mio, in questo giorno troverai quattro bigliettini virtuali, come quelli che mi hai fatto te della Yankee Candle.",
    bigliettini: [
      {
        colore: "verde",
        titolo: "Ti ricordi quando",
        testo:
          "Ti ricordi quando, prima di andare in Calabria, per saltarmi in braccio hai sbattuto contro la portiera e ti sei fatta tutta la vacanza con il livido sul ginocchio.",
      },
      {
        colore: "rosso",
        titolo: "Ti amo perché",
        testo: "Ti amo perché quando ti guardo vedo la persona che mi accompagnerà per il resto della vita.",
      },
      {
        colore: "blu",
        titolo: "Una canzone che mi fa pensare a te",
        testo: "\"Silver Springs\" dei Fleetwood Mac.",
      },
      {
        colore: "giallo",
        titolo: "Un posto in cui ti porterei",
        testo: "A vedere le montagne di Avatar.",
      },
    ],
  },
  {
    giorno: 5,
    tipo: "regalo",
    titolo: "Per i tuoi cappuccini",
    descrizione: "Un bricco per il latte.",
  },
  {
    giorno: 6,
    tipo: "buono",
    titolo: "Una cena per noi due",
    descrizione: "Una cena al ristorante \"La Zanzara\".",
    dettagli: "Niente data fissa: quando vogliamo, andiamo.",
  },
  {
    giorno: 7,
    tipo: "quiz",
    titolo: "Quiz per te amore mio",
    domanda: "Come si chiamava il cinema sotto casa a Parigi?",
    risposte: [
      { testo: "Grand Rex", corretta: true },
      { testo: "Max Linder Panorama", corretta: false },
      { testo: "Le Champo", corretta: false },
      { testo: "UGC Normandie", corretta: false },
    ],
    messaggioDopo: "Il Grand Rex, a due passi da casa.",
  },
  {
    giorno: 8,
    tipo: "foto",
    titolo: "Bennicu in tutte le stagioni",
    immagini: [
      "media/08-collage-1.jpg",
      "media/08-collage-2.jpg",
      "media/08-collage-3.jpg",
      "media/08-collage-4.jpg",
    ],
    didascalia: "La bimba pasticciona di cui sono innamorato.",
  },
  {
    giorno: 9,
    tipo: "playlist",
    titolo: "Una playlist per noi",
    brani: [
      {
        titolo: "Bella giornata",
        artista: "Rareș",
        link: "https://open.spotify.com/intl-it/track/24Rr5KpIo8xjyZkJ75HVTd",
      },
      {
        titolo: "Fottuta canzone",
        artista: "Gazzelle",
        link: "https://open.spotify.com/intl-it/track/0ZwMQ0dWuobq8TY0iRZWvU",
      },
      {
        titolo: "La tua canzone",
        artista: "Coez",
        link: "https://open.spotify.com/intl-it/track/17ctLiAYSfZkL8ksjtSchO",
      },
      {
        titolo: "Splendida follia",
        artista: "MACE (con centomilacarie e Gianna Nannini)",
        link: "https://open.spotify.com/intl-it/track/6DkGeTHNIpVr59pgL2f4aU",
      },
    ],
  },
  {
    giorno: 10,
    tipo: "foto",
    titolo: "Le strade che abbiamo fatto per trovarci",
    immagine: "media/giorno10-mappa.svg",
    didascalia: "La serata più magica di sempre. Ti amo.",
  },
  {
    giorno: 11,
    tipo: "foto",
    titolo: "Per sempre così",
    immagine: "media/11-foto.jpg",
    didascalia: "Forse la prima foto che una persona esterna ci ha scattato insieme.",
  },
  {
    giorno: 12,
    tipo: "video",
    titolo: "Il nostro giorno",
    descrizione: "Oggi è il nostro giorno, Benniuc, un altro 12. Sei il mio cuore per sempre... buon 12.",
    video: "media/12-video.mp4",
  },
  {
    giorno: 13,
    tipo: "foto",
    titolo: "Riflessi",
    immagine: "media/13-foto.jpg",
    didascalia: "Nel nostro ristorante.",
  },
  {
    giorno: 14,
    tipo: "foto",
    titolo: "La sera della laurea",
    immagine: "media/14-foto.jpg",
    didascalia: "Con te stretta addosso, il giorno più bello reso ancora più bello.",
  },
  {
    giorno: 15,
    tipo: "buono",
    titolo: "Una giornata sulla neve",
    descrizione: "Una giornata sulla neve, tutta per noi.",
  },
  {
    giorno: 16,
    tipo: "buono",
    titolo: "Decidi tu",
    descrizione: "Una giornata intera a scelta tua: dove vuoi, come vuoi.",
    dettagli: "Senza nessuna obiezione da parte mia.",
  },
  {
    giorno: 17,
    tipo: "buono",
    titolo: "Un pranzo in campagna",
    immagine: "media/17-mucca.svg",
    descrizione: "Un pranzo in un agriturismo, tra le mucche.",
  },
  {
    giorno: 18,
    tipo: "quiz",
    titolo: "Quiz per te amore mio",
    domanda: "Chi era l'attore del film che stavamo vedendo a Milano, quando è caduta la lampada che TU hai rotto?",
    risposte: [
      { testo: "Russell Crowe", corretta: true },
      { testo: "Liam Neeson", corretta: false },
      { testo: "Hugh Jackman", corretta: false },
      { testo: "Christian Bale", corretta: false },
    ],
    messaggioDopo: "Russell Crowe recitava tranquillo, tu intanto abbattevi l'arredamento.",
  },
  {
    giorno: 19,
    tipo: "foto",
    titolo: "Bellissimi così",
    immagine: "media/19-foto.jpg",
    didascalia: "Prima di andarci a far sgridare dal signore degli agnelli.",
  },
  {
    giorno: 20,
    tipo: "buono",
    titolo: "Colazione fuori",
    descrizione: "Una colazione da Marzapane o da Luna, a tua scelta.",
  },
  {
    giorno: 21,
    tipo: "testo",
    titolo: "Buon compleanno",
    messaggio:
      "Amore miooooo è il tuo compleannooo, TANTI AUGURI BENNICUUU!! Quanto amo il fatto che il tuo compleanno sia durante il calendario dell'avvento. Comunque, ovviamente in questa casella non troverai nessun indizio per la sorpresa di oggi (oggi ci sarà qualcosa di sostanzioso a differenza di quanto fatto fino ad oggi). Sei il mio cuore, non mi dilungo tanto perché staremo insieme e vedrai te di persona. Ti amo immensamente, sei la donna migliore del mondo.",
  },
  {
    giorno: 22,
    tipo: "foto",
    titolo: "Ti amo",
    immagine: "media/22-foto.jpg",
    didascalia:
      "Ricordare quando studiavamo insieme mi sembra un momento così lontano. Ora invece siamo grandi, ma siamo più belli!!",
  },
  {
    giorno: 23,
    tipo: "foto",
    titolo: "Il cielo di quella sera",
    immagine: "media/23-cielo.jpg",
    didascalia: "Le costellazioni sopra Roma, il 23 dicembre 2024 verso le 23:48 — la sera del nostro primo bacio.",
  },
  {
    giorno: 24,
    tipo: "video",
    titolo: "Finiamo così",
    descrizione: "Non posso finire un lavoro come questo, se non con questo video. Ti amo per sempre.",
    video: "media/24-video.mp4",
    // Il messaggio della Vigilia resta solo nella pagina finale (si apre da sola oggi).
    messaggio:
      "Amore mio, anche questo calendario dell'avvento è giunto al termine. Non è stato eclatante come l'anno scorso, ma ci ho messo il cuore. Sei la luce più bella tra tutte queste che si vedono in giro per gli addobbi. Stiamo al secondo Natale e mezzo (quello dopo il primo bacio lo conto a metà) e non posso essere più grato di così. Non vedo l'ora che arrivino i nostri Natali, fatti da noi, su misura per noi. Sei il mio amore immenso, ti amo da morire. Buona vigilia Bennicu, il tuo Jacopino.",
  },

  // Voce per il 25 dicembre: usata solo se CONFIG.estendiAl25 = true.
  {
    giorno: 25,
    tipo: "testo",
    titolo: "TODO: sostituisci - Buon Natale!",
    messaggio: "TODO: sostituisci - Messaggio del giorno di Natale (attivo solo con estendiAl25 = true).",
  },
];
