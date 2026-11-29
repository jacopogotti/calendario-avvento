/*
 * app.js
 * ------
 * Logica del calendario dell'Avvento. Nessuna dipendenza esterna, nessun build tool:
 * pensato per funzionare anche aprendo index.html direttamente dal disco.
 */

(function () {
  "use strict";

  const FUSO_ORARIO = "Europe/Rome";
  const CHIAVE_APERTE = "avvento:caselle-aperte";
  const CHIAVE_BUONI = "avvento:buoni-riscattati";
  const CHIAVE_QUIZ = "avvento:stato-quiz";
  const CHIAVE_BIGLIETTINI = "avvento:stato-bigliettini";

  const app = document.getElementById("app");

  /** @returns {number} Numero totale di caselle (24 oppure 25 se CONFIG.estendiAl25). */
  function numeroCaselle() {
    return CONFIG.estendiAl25 ? 25 : 24;
  }

  /**
   * Legge il parametro ?data=YYYY-MM-DD dall'URL per simulare una data di test.
   * Se assente o non valido, ritorna null (si usa allora la data reale del dispositivo).
   * @returns {{anno:number, mese:number, giorno:number}|null}
   */
  function leggiDataDiTest() {
    const parametri = new URLSearchParams(window.location.search);
    const valore = parametri.get("data");
    if (!valore) return null;

    const corrispondenza = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valore.trim());
    if (!corrispondenza) return null;

    const anno = Number(corrispondenza[1]);
    const mese = Number(corrispondenza[2]);
    const giorno = Number(corrispondenza[3]);

    const dataProva = new Date(Date.UTC(anno, mese - 1, giorno));
    const valida =
      dataProva.getUTCFullYear() === anno &&
      dataProva.getUTCMonth() === mese - 1 &&
      dataProva.getUTCDate() === giorno;

    return valida ? { anno, mese, giorno } : null;
  }

  /**
   * Data "di oggi" nel fuso Europe/Rome, indipendentemente dal fuso del dispositivo.
   * @returns {{anno:number, mese:number, giorno:number}}
   */
  function dataOggiReale() {
    const parti = new Intl.DateTimeFormat("en-CA", {
      timeZone: FUSO_ORARIO,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .format(new Date())
      .split("-");
    return { anno: Number(parti[0]), mese: Number(parti[1]), giorno: Number(parti[2]) };
  }

  /** @returns {{anno:number, mese:number, giorno:number}} La data effettiva (test se presente, altrimenti reale). */
  function dataEffettiva() {
    return leggiDataDiTest() || dataOggiReale();
  }

  /** @param {{anno:number, mese:number, giorno:number}} d */
  function chiaveISO(d) {
    return `${d.anno}-${String(d.mese).padStart(2, "0")}-${String(d.giorno).padStart(2, "0")}`;
  }

  /** Differenza in giorni (b - a), confrontando solo le date (niente ore/fuso). */
  function differenzaGiorni(a, b) {
    const utcA = Date.UTC(a.anno, a.mese - 1, a.giorno);
    const utcB = Date.UTC(b.anno, b.mese - 1, b.giorno);
    return Math.round((utcB - utcA) / 86400000);
  }

  function dataInizioCalendario() {
    return { anno: CONFIG.anno, mese: CONFIG.mese, giorno: 1 };
  }

  /**
   * Istante UTC (ms) per una data/ora a Roma. Valido solo per il mese di dicembre:
   * a dicembre Roma è sempre in CET (UTC+1), senza transizioni DST da gestire.
   */
  function istanteUTCMs(anno, mese, giorno, ora, minuto, secondo) {
    const offsetOreCET = 1;
    return Date.UTC(anno, mese - 1, giorno, ora - offsetOreCET, minuto, secondo);
  }

  function dataUltimoGiorno() {
    return { anno: CONFIG.anno, mese: CONFIG.mese, giorno: numeroCaselle() };
  }

  /**
   * Stato di una casella rispetto a oggi: "futura" | "oggi" | "passata".
   * @param {number} giorno
   * @param {{anno:number, mese:number, giorno:number}} oggi
   */
  function statoCasella(giorno, oggi) {
    const data = { anno: CONFIG.anno, mese: CONFIG.mese, giorno };
    const diff = differenzaGiorni(data, oggi);
    if (diff < 0) return "futura";
    if (diff === 0) return "oggi";
    return "passata";
  }

  // --- Storage (con try/catch: localStorage può non essere disponibile) ---

  /** @returns {Record<string, boolean>} */
  function leggiCaselleAperte() {
    try {
      const grezzo = localStorage.getItem(CHIAVE_APERTE);
      return grezzo ? JSON.parse(grezzo) : {};
    } catch (errore) {
      return {};
    }
  }

  function segnaCasellaAperta(giorno) {
    try {
      const attuali = leggiCaselleAperte();
      const aggiornate = { ...attuali, [giorno]: true };
      localStorage.setItem(CHIAVE_APERTE, JSON.stringify(aggiornate));
    } catch (errore) {
      // Niente persistenza disponibile: il sito resta comunque utilizzabile nella sessione corrente.
    }
  }

  /** @returns {Record<string, boolean>} */
  function leggiBuoniRiscattati() {
    try {
      const grezzo = localStorage.getItem(CHIAVE_BUONI);
      return grezzo ? JSON.parse(grezzo) : {};
    } catch (errore) {
      return {};
    }
  }

  function segnaBuonoRiscattato(giorno) {
    try {
      const attuali = leggiBuoniRiscattati();
      const aggiornate = { ...attuali, [giorno]: true };
      localStorage.setItem(CHIAVE_BUONI, JSON.stringify(aggiornate));
    } catch (errore) {
      // Niente persistenza disponibile.
    }
  }

  /** @returns {Record<string, {risolto: boolean, sbagliate: number[]}>} */
  function leggiStatoQuiz() {
    try {
      const grezzo = localStorage.getItem(CHIAVE_QUIZ);
      return grezzo ? JSON.parse(grezzo) : {};
    } catch (errore) {
      return {};
    }
  }

  function salvaStatoQuiz(giorno, stato) {
    try {
      const attuali = leggiStatoQuiz();
      const aggiornate = { ...attuali, [giorno]: stato };
      localStorage.setItem(CHIAVE_QUIZ, JSON.stringify(aggiornate));
    } catch (errore) {
      // Niente persistenza disponibile.
    }
  }

  /** @returns {Record<string, number[]>} */
  function leggiStatoBigliettini() {
    try {
      const grezzo = localStorage.getItem(CHIAVE_BIGLIETTINI);
      return grezzo ? JSON.parse(grezzo) : {};
    } catch (errore) {
      return {};
    }
  }

  function salvaStatoBigliettini(giorno, indiciAperti) {
    try {
      const attuali = leggiStatoBigliettini();
      const aggiornate = { ...attuali, [giorno]: indiciAperti };
      localStorage.setItem(CHIAVE_BIGLIETTINI, JSON.stringify(aggiornate));
    } catch (errore) {
      // Niente persistenza disponibile.
    }
  }

  function contenutoDelGiorno(giorno) {
    return CONTENUTI.find((voce) => voce.giorno === giorno) || null;
  }

  // --- Router (hash-based: #/, #/giorno/N, #/finale) ---

  function navigaA(hash) {
    window.location.hash = hash;
  }

  function instradaERendi() {
    const oggi = dataEffettiva();
    const hash = window.location.hash || "#/";

    if (hash === "#/info") {
      renderizzaInfo();
      return;
    }

    if (differenzaGiorni(dataInizioCalendario(), oggi) < 0) {
      renderizzaAttesa(oggi);
      return;
    }

    const matchGiorno = /^#\/giorno\/(\d+)$/.exec(hash);

    if (hash === "#/finale") {
      if (differenzaGiorni(dataUltimoGiorno(), oggi) >= 0) {
        renderizzaFinale(oggi);
      } else {
        navigaA("#/");
      }
      return;
    }

    if (matchGiorno) {
      const giorno = Number(matchGiorno[1]);
      const valido = giorno >= 1 && giorno <= numeroCaselle();
      const stato = valido ? statoCasella(giorno, oggi) : "futura";
      if (valido && stato !== "futura") {
        renderizzaScheda(giorno, oggi);
      } else {
        navigaA("#/");
      }
      return;
    }

    renderizzaGriglia(oggi);
  }

  // --- Vista: info ("Come funziona") ---

  function renderizzaInfo() {
    fermaTimerAttesa();
    fermaTimerGriglia();

    app.innerHTML = `
      <div class="vista-info">
        <button class="pulsante-indietro" type="button" id="torna-alla-griglia-da-info">← Torna al calendario</button>
        <h1 class="vista-info__titolo">Come funziona</h1>
        <ul class="vista-info__lista">
          <li>Una casella al giorno — niente scorciatoie, ci penso io a tenere chiuse quelle future 😉</li>
          <li>Aggiungimi alla schermata Home (condividi → Aggiungi alla schermata Home), così mi trovi sempre qui come un'app</li>
          <li>La prima volta che apri una foto o un video ti serve un attimo di connessione, poi resta tutto salvato</li>
          <li>Usa sempre lo stesso dispositivo per aprirmi: se mi apri anche da un altro, i progressi (buoni riscattati, quiz risolti, bigliettini aperti) non si sincronizzano tra i due</li>
        </ul>
      </div>
    `;

    document.getElementById("torna-alla-griglia-da-info").addEventListener("click", () => navigaA("#/"));
  }

  // --- Vista: attesa (prima del 1° dicembre) ---

  let idTimerAttesa = null;
  let idTimerGriglia = null;

  function renderizzaAttesa(oggi) {
    fermaTimerAttesa();
    fermaTimerGriglia();

    app.innerHTML = `
      <section class="vista-attesa" aria-live="polite">
        <p class="vista-attesa__fiocco" aria-hidden="true">❄</p>
        <h1 class="vista-attesa__titolo">Il calendario sta per iniziare</h1>
        <p class="vista-attesa__sottotitolo">Si apre il 1° dicembre ${CONFIG.anno}</p>
        <div class="conto-alla-rovescia" id="conto-alla-rovescia"></div>
        <a class="link-info" href="#/info">Come funziona ⓘ</a>
      </section>
    `;

    const dataDiTest = leggiDataDiTest();

    function unitaHTML(valore, etichetta) {
      return `
        <div class="conto-alla-rovescia__unita">
          <span class="conto-alla-rovescia__valore">${valore}</span>
          <span class="conto-alla-rovescia__etichetta">${etichetta}</span>
        </div>
      `;
    }

    function aggiorna() {
      const contenitore = document.getElementById("conto-alla-rovescia");
      if (!contenitore) return;

      if (dataDiTest) {
        // Con data di test simulata non ha senso un ticking al secondo: mostriamo solo i giorni.
        const giorniRimanenti = Math.max(0, differenzaGiorni(dataDiTest, dataInizioCalendario()));
        contenitore.innerHTML = unitaHTML(giorniRimanenti, giorniRimanenti === 1 ? "giorno" : "giorni");
        return;
      }

      const msRimanenti = istanteUTCMs(CONFIG.anno, CONFIG.mese, 1, 0, 0, 0) - Date.now();
      if (msRimanenti <= 0) {
        instradaERendi();
        return;
      }

      const totaleSecondi = Math.floor(msRimanenti / 1000);
      const giorni = Math.floor(totaleSecondi / 86400);
      const ore = Math.floor((totaleSecondi % 86400) / 3600);
      const minuti = Math.floor((totaleSecondi % 3600) / 60);
      const secondi = totaleSecondi % 60;

      contenitore.innerHTML =
        unitaHTML(giorni, giorni === 1 ? "giorno" : "giorni") +
        unitaHTML(String(ore).padStart(2, "0"), "ore") +
        unitaHTML(String(minuti).padStart(2, "0"), "min") +
        unitaHTML(String(secondi).padStart(2, "0"), "sec");
    }

    aggiorna();
    idTimerAttesa = window.setInterval(aggiorna, 1000);
  }

  function fermaTimerAttesa() {
    if (idTimerAttesa !== null) {
      window.clearInterval(idTimerAttesa);
      idTimerAttesa = null;
    }
  }

  function fermaTimerGriglia() {
    if (idTimerGriglia !== null) {
      window.clearInterval(idTimerGriglia);
      idTimerGriglia = null;
    }
  }

  // --- Vista: griglia ---

  function renderizzaGriglia(oggi) {
    fermaTimerAttesa();
    fermaTimerGriglia();

    const caselleAperte = leggiCaselleAperte();
    const totale = numeroCaselle();
    const mostraLinkFinale = differenzaGiorni(dataUltimoGiorno(), oggi) >= 0;
    const mostraContoAllaRovescia = !leggiDataDiTest() && oggi.giorno < totale;

    const celle = [];
    for (let giorno = 1; giorno <= totale; giorno++) {
      const stato = statoCasella(giorno, oggi);
      const aperta = Boolean(caselleAperte[giorno]);
      celle.push(renderizzaCellaHTML(giorno, stato, aperta));
    }

    app.innerHTML = `
      <header class="intestazione">
        <h1 class="intestazione__titolo">Calendario dell'Avvento</h1>
        <p class="intestazione__sottotitolo">${CONFIG.anno}</p>
        ${mostraContoAllaRovescia ? `<p class="intestazione__conto" id="conto-prossima-casella"></p>` : ""}
      </header>
      <div class="griglia" role="list">${celle.join("")}</div>
      <footer class="piede-pagina">
        ${
          mostraLinkFinale
            ? `<button class="pulsante-finale" id="vai-a-finale" type="button">Apri il messaggio finale ✦</button>`
            : ""
        }
        <a class="link-info" href="#/info">Come funziona ⓘ</a>
      </footer>
    `;

    if (mostraContoAllaRovescia) {
      const elementoConto = document.getElementById("conto-prossima-casella");

      const aggiornaConto = () => {
        const prossimoGiorno = oggi.giorno + 1;
        const msRimanenti = istanteUTCMs(CONFIG.anno, CONFIG.mese, prossimoGiorno, 0, 0, 0) - Date.now();

        if (msRimanenti <= 0) {
          instradaERendi();
          return;
        }

        const totaleSecondi = Math.floor(msRimanenti / 1000);
        const ore = Math.floor(totaleSecondi / 3600);
        const minuti = Math.floor((totaleSecondi % 3600) / 60);
        const secondi = totaleSecondi % 60;
        const tempo = `${String(ore).padStart(2, "0")}:${String(minuti).padStart(2, "0")}:${String(secondi).padStart(2, "0")}`;

        if (elementoConto) {
          elementoConto.textContent = `Prossima casella tra ${tempo}`;
        }
      };

      aggiornaConto();
      idTimerGriglia = window.setInterval(aggiornaConto, 1000);
    }

    app.querySelectorAll("[data-giorno]").forEach((cella) => {
      cella.addEventListener("click", () => gestisciClickCella(cella, oggi));
    });

    const pulsanteFinale = document.getElementById("vai-a-finale");
    if (pulsanteFinale) {
      pulsanteFinale.addEventListener("click", () => navigaA("#/finale"));
    }
  }

  function renderizzaCellaHTML(giorno, stato, aperta) {
    const etichettaStato = stato === "oggi" ? "Oggi" : stato === "passata" ? (aperta ? "Aperta" : "Da aprire") : "Chiusa";
    return `
      <button
        class="casella casella--${stato}"
        type="button"
        data-giorno="${giorno}"
        data-stato="${stato}"
        aria-label="Giorno ${giorno}, ${etichettaStato}"
        role="listitem"
      >
        <span class="casella__numero">${giorno}</span>
        <span class="casella__stato">${etichettaStato}</span>
      </button>
    `;
  }

  function gestisciClickCella(cella, oggi) {
    const giorno = Number(cella.dataset.giorno);
    const stato = cella.dataset.stato;

    if (stato === "futura") {
      const giorniMancanti = differenzaGiorni(oggi, { anno: CONFIG.anno, mese: CONFIG.mese, giorno });
      mostraMessaggioAttesa(cella, giorniMancanti);
      return;
    }

    navigaA(`#/giorno/${giorno}`);
  }

  function mostraMessaggioAttesa(cella, giorniMancanti) {
    cella.classList.remove("casella--scuoti");
    // Forza il reflow per poter ri-applicare l'animazione a click ripetuti.
    void cella.offsetWidth;
    cella.classList.add("casella--scuoti");

    const testoOriginale = cella.querySelector(".casella__stato").textContent;
    cella.querySelector(".casella__stato").textContent =
      giorniMancanti === 1 ? "Eh no, furbetta! Manca 1 giorno" : `Eh no, furbetta! Mancano ${giorniMancanti} giorni`;

    window.setTimeout(() => {
      cella.classList.remove("casella--scuoti");
    }, 500);

    window.setTimeout(() => {
      const etichetta = cella.querySelector(".casella__stato");
      if (etichetta) etichetta.textContent = testoOriginale;
    }, 2200);
  }

  // --- Vista: scheda di una casella ---

  function renderizzaScheda(giorno, oggi) {
    fermaTimerAttesa();
    fermaTimerGriglia();
    segnaCasellaAperta(giorno);

    const contenuto = contenutoDelGiorno(giorno);

    app.innerHTML = `
      <div class="scheda scheda--in-ingresso">
        <button class="pulsante-indietro" type="button" id="torna-alla-griglia">← Torna al calendario</button>
        <article class="scheda__contenuto">
          <p class="scheda__numero">Giorno ${giorno}</p>
          ${contenuto ? renderizzaContenutoHTML(contenuto) : renderizzaContenutoMancanteHTML()}
        </article>
      </div>
    `;

    document.getElementById("torna-alla-griglia").addEventListener("click", () => navigaA("#/"));

    collegaInterazioniContenuto(contenuto);
  }

  function renderizzaContenutoMancanteHTML() {
    return `
      <h2 class="scheda__titolo">Contenuto non trovato</h2>
      <p class="scheda__testo">Non è stata trovata nessuna voce per questo giorno in contenuti.js.</p>
    `;
  }

  function renderizzaContenutoHTML(contenuto) {
    switch (contenuto.tipo) {
      case "testo":
        return renderizzaTestoHTML(contenuto);
      case "foto":
        return renderizzaFotoHTML(contenuto);
      case "audio":
        return renderizzaAudioHTML(contenuto);
      case "quiz":
        return renderizzaQuizHTML(contenuto);
      case "buono":
        return renderizzaBuonoHTML(contenuto);
      case "regalo":
        return renderizzaRegaloHTML(contenuto);
      case "playlist":
        return renderizzaPlaylistHTML(contenuto);
      case "video":
        return renderizzaVideoHTML(contenuto);
      default:
        return `<p class="scheda__testo">Tipo di contenuto non riconosciuto: "${escapeHTML(contenuto.tipo)}".</p>`;
    }
  }

  function escapeHTML(testo) {
    const div = document.createElement("div");
    div.textContent = String(testo ?? "");
    return div.innerHTML;
  }

  function renderizzaTestoHTML(c) {
    const bigliettini =
      Array.isArray(c.bigliettini) && c.bigliettini.length > 0
        ? `<div class="bigliettini">${c.bigliettini
            .map(
              (b, indice) => `
                <div
                  class="bigliettino bigliettino--${escapeHTML(b.colore)}"
                  data-ruolo="bigliettino"
                  data-indice="${indice}"
                  role="button"
                  tabindex="0"
                  aria-expanded="false"
                >
                  <div class="bigliettino__interno">
                    <div class="bigliettino__fronte">
                      <h3 class="bigliettino__titolo">${escapeHTML(b.titolo)}</h3>
                    </div>
                    <div class="bigliettino__retro">
                      <p class="bigliettino__testo">${escapeHTML(b.testo)}</p>
                    </div>
                  </div>
                </div>`
            )
            .join("")}</div>`
        : "";

    return `
      <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
      <p class="scheda__testo">${escapeHTML(c.messaggio)}</p>
      ${bigliettini}
    `;
  }

  function renderizzaFotoHTML(c) {
    if (Array.isArray(c.immagini) && c.immagini.length > 0) {
      const immagini = c.immagini
        .map(
          (src, indice) => `
            <div class="collage__voce">
              <img class="collage__immagine" src="${escapeHTML(src)}" alt="" data-ruolo="collage-immagine" data-percorso="${escapeHTML(src)}" />
              <a class="collage__scarica" href="${escapeHTML(src)}" download aria-label="Scarica questa foto">⬇</a>
            </div>`
        )
        .join("");
      return `
        <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
        <div class="collage">${immagini}</div>
        <p class="scheda__didascalia scheda__didascalia--collage">${escapeHTML(c.didascalia)}</p>
      `;
    }

    return `
      <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
      <figure class="scheda__figura">
        <img
          class="scheda__immagine"
          src="${escapeHTML(c.immagine)}"
          alt="${escapeHTML(c.didascalia || c.titolo)}"
          data-ruolo="immagine-contenuto"
        />
        <figcaption class="scheda__didascalia">${escapeHTML(c.didascalia)}</figcaption>
      </figure>
      <a class="pulsante-scarica" href="${escapeHTML(c.immagine)}" download>Scarica foto</a>
    `;
  }

  function renderizzaAudioHTML(c) {
    return `
      <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
      <p class="scheda__testo">${escapeHTML(c.descrizione)}</p>
      <audio
        class="scheda__audio"
        controls
        preload="none"
        src="${escapeHTML(c.audio)}"
        data-ruolo="audio-contenuto"
      ></audio>
      <p class="scheda__avviso" data-ruolo="avviso-audio" hidden>File audio non trovato. Aggiungilo in "${escapeHTML(c.audio)}".</p>
    `;
  }

  function renderizzaQuizHTML(c) {
    const risposte = (c.risposte || [])
      .map(
        (r, indice) =>
          `<button class="quiz__risposta" type="button" data-indice="${indice}">${escapeHTML(r.testo)}</button>`
      )
      .join("");
    return `
      <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
      <p class="scheda__testo quiz__domanda">${escapeHTML(c.domanda)}</p>
      <div class="quiz__risposte">${risposte}</div>
      <p class="scheda__testo quiz__esito" data-ruolo="quiz-esito" hidden></p>
      ${
        c.immagineDopo
          ? `<div class="quiz__dimostrazione" data-ruolo="quiz-dimostrazione" hidden>
              <img class="quiz__immagine-dimostrazione" src="${escapeHTML(c.immagineDopo)}" alt="" data-ruolo="quiz-immagine" />
            </div>`
          : ""
      }
    `;
  }

  function renderizzaBuonoHTML(c) {
    return `
      <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
      ${
        c.immagine
          ? `<img class="scheda__immagine scheda__immagine--buono" src="${escapeHTML(c.immagine)}" alt="" data-ruolo="buono-immagine" />`
          : ""
      }
      <p class="scheda__testo">${escapeHTML(c.descrizione)}</p>
      ${c.dettagli ? `<p class="scheda__testo scheda__testo--secondario">${escapeHTML(c.dettagli)}</p>` : ""}
      <button class="pulsante-buono" type="button" data-ruolo="riscatta-buono" data-giorno="${c.giorno}">
        Riscatta
      </button>
      <p class="scheda__avviso scheda__avviso--successo" data-ruolo="buono-confermato" hidden>
        Buono riscattato ✦
      </p>
    `;
  }

  function renderizzaRegaloHTML(c) {
    return `
      <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
      ${c.descrizione ? `<p class="scheda__testo">${escapeHTML(c.descrizione)}</p>` : ""}
      ${c.indizio ? `<p class="scheda__testo scheda__testo--indizio">${escapeHTML(c.indizio)}</p>` : ""}
    `;
  }

  function renderizzaPlaylistHTML(c) {
    const brani = (c.brani || [])
      .map(
        (b) => `
        <li class="playlist__brano">
          <span class="playlist__titolo-brano">${escapeHTML(b.titolo)}</span>
          <span class="playlist__artista">${escapeHTML(b.artista)}</span>
          ${b.link ? `<a class="playlist__link" href="${escapeHTML(b.link)}" target="_blank" rel="noopener noreferrer">Ascolta</a>` : ""}
        </li>`
      )
      .join("");
    return `
      <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
      <ol class="playlist">${brani}</ol>
    `;
  }

  function renderizzaVideoHTML(c) {
    return `
      <h2 class="scheda__titolo">${escapeHTML(c.titolo)}</h2>
      ${c.descrizione ? `<p class="scheda__testo">${escapeHTML(c.descrizione)}</p>` : ""}
      <video
        class="scheda__video"
        controls
        playsinline
        preload="none"
        src="${escapeHTML(c.video)}"
        data-ruolo="video-contenuto"
      ></video>
      <p class="scheda__avviso" data-ruolo="avviso-video" hidden>Video non trovato. Aggiungilo in "${escapeHTML(c.video)}".</p>
      <a class="pulsante-scarica" href="${escapeHTML(c.video)}" download>Scarica video</a>
    `;
  }

  function collegaInterazioniContenuto(contenuto) {
    if (!contenuto) return;

    if (contenuto.tipo === "testo") {
      const bigliettini = Array.from(app.querySelectorAll('[data-ruolo="bigliettino"]'));
      const indiciApertiSalvati = leggiStatoBigliettini()[contenuto.giorno] || [];

      bigliettini.forEach((bigliettino) => {
        const indice = Number(bigliettino.dataset.indice);
        if (indiciApertiSalvati.includes(indice)) {
          bigliettino.classList.add("bigliettino--aperto");
          bigliettino.setAttribute("aria-expanded", "true");
        }

        const gira = () => {
          const aperto = bigliettino.classList.toggle("bigliettino--aperto");
          bigliettino.setAttribute("aria-expanded", aperto ? "true" : "false");

          const attuali = bigliettini
            .filter((b) => b.classList.contains("bigliettino--aperto"))
            .map((b) => Number(b.dataset.indice));
          salvaStatoBigliettini(contenuto.giorno, attuali);
        };
        bigliettino.addEventListener("click", gira);
        bigliettino.addEventListener("keydown", (evento) => {
          if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            gira();
          }
        });
      });
    }

    if (contenuto.tipo === "foto") {
      const img = app.querySelector('[data-ruolo="immagine-contenuto"]');
      if (img) {
        img.addEventListener("error", () => {
          img.outerHTML = `<p class="scheda__avviso">Immagine non trovata. Aggiungila in "${escapeHTML(contenuto.immagine)}".</p>`;
        });
      }

      app.querySelectorAll('[data-ruolo="collage-immagine"]').forEach((immagineCollage) => {
        immagineCollage.addEventListener("error", () => {
          immagineCollage.outerHTML = `<p class="scheda__avviso">Immagine non trovata. Aggiungila in "${escapeHTML(immagineCollage.dataset.percorso)}".</p>`;
        });
      });
    }

    if (contenuto.tipo === "audio") {
      const audio = app.querySelector('[data-ruolo="audio-contenuto"]');
      const avviso = app.querySelector('[data-ruolo="avviso-audio"]');
      if (audio && avviso) {
        audio.addEventListener("error", () => {
          audio.hidden = true;
          avviso.hidden = false;
        });
      }
    }

    if (contenuto.tipo === "video") {
      const video = app.querySelector('[data-ruolo="video-contenuto"]');
      const avviso = app.querySelector('[data-ruolo="avviso-video"]');
      if (video && avviso) {
        video.addEventListener("error", () => {
          video.hidden = true;
          avviso.hidden = false;
        });
      }
    }

    if (contenuto.tipo === "quiz") {
      const bottoni = Array.from(app.querySelectorAll(".quiz__risposta"));
      const esito = app.querySelector('[data-ruolo="quiz-esito"]');
      const dimostrazione = app.querySelector('[data-ruolo="quiz-dimostrazione"]');
      const immagineDimostrazione = app.querySelector('[data-ruolo="quiz-immagine"]');

      if (immagineDimostrazione) {
        immagineDimostrazione.addEventListener("error", () => {
          immagineDimostrazione.outerHTML = `<p class="scheda__avviso">Immagine non trovata. Aggiungila in "${escapeHTML(contenuto.immagineDopo)}".</p>`;
        });
      }

      function mostraEsito() {
        if (esito) {
          esito.textContent = contenuto.messaggioDopo || "";
          esito.hidden = false;
        }
        if (dimostrazione) {
          dimostrazione.hidden = false;
        }
      }

      const statoSalvato = leggiStatoQuiz()[contenuto.giorno] || { risolto: false, sbagliate: [] };

      bottoni.forEach((bottone) => {
        const indice = Number(bottone.dataset.indice);
        if (statoSalvato.sbagliate.includes(indice)) {
          bottone.disabled = true;
          bottone.classList.add("quiz__risposta--sbagliata");
        }
        if (statoSalvato.risolto && contenuto.risposte[indice].corretta) {
          bottone.classList.add("quiz__risposta--corretta");
        }
      });
      if (statoSalvato.risolto) {
        bottoni.forEach((b) => (b.disabled = true));
        mostraEsito();
      }

      bottoni.forEach((bottone) => {
        bottone.addEventListener("click", () => {
          if (bottone.disabled) return;
          const indice = Number(bottone.dataset.indice);
          const risposta = contenuto.risposte[indice];

          if (!risposta.corretta) {
            bottone.disabled = true;
            bottone.classList.add("quiz__risposta--sbagliata");
            const stato = leggiStatoQuiz()[contenuto.giorno] || { risolto: false, sbagliate: [] };
            salvaStatoQuiz(contenuto.giorno, {
              risolto: false,
              sbagliate: [...new Set([...stato.sbagliate, indice])],
            });
            return;
          }

          bottoni.forEach((b) => (b.disabled = true));
          bottone.classList.add("quiz__risposta--corretta");
          mostraEsito();

          const stato = leggiStatoQuiz()[contenuto.giorno] || { risolto: false, sbagliate: [] };
          salvaStatoQuiz(contenuto.giorno, { risolto: true, sbagliate: stato.sbagliate });
        });
      });
    }

    if (contenuto.tipo === "buono") {
      const immagineBuono = app.querySelector('[data-ruolo="buono-immagine"]');
      if (immagineBuono) {
        immagineBuono.addEventListener("error", () => {
          immagineBuono.outerHTML = `<p class="scheda__avviso">Immagine non trovata. Aggiungila in "${escapeHTML(contenuto.immagine)}".</p>`;
        });
      }

      const pulsante = app.querySelector('[data-ruolo="riscatta-buono"]');
      const confermato = app.querySelector('[data-ruolo="buono-confermato"]');
      const giaRiscattato = Boolean(leggiBuoniRiscattati()[contenuto.giorno]);

      if (giaRiscattato && pulsante && confermato) {
        pulsante.disabled = true;
        pulsante.textContent = "Già riscattato";
        confermato.hidden = false;
      }

      if (pulsante) {
        pulsante.addEventListener("click", () => {
          segnaBuonoRiscattato(contenuto.giorno);
          pulsante.disabled = true;
          pulsante.textContent = "Già riscattato";
          if (confermato) confermato.hidden = false;
        });
      }
    }
  }

  // --- Vista: finale ---

  function renderizzaFinale(oggi) {
    fermaTimerAttesa();
    fermaTimerGriglia();

    const caselleAperte = leggiCaselleAperte();
    const totale = numeroCaselle();
    const voci = [];
    for (let giorno = 1; giorno <= totale; giorno++) {
      if (caselleAperte[giorno]) {
        const contenuto = contenutoDelGiorno(giorno);
        if (contenuto) voci.push(contenuto);
      }
    }

    const riepilogo = voci
      .map(
        (c) => `
        <li class="riepilogo__voce">
          <span class="riepilogo__giorno">${c.giorno}</span>
          <span class="riepilogo__titolo">${escapeHTML(c.titolo)}</span>
        </li>`
      )
      .join("");

    const messaggioFinale = contenutoDelGiorno(24)?.messaggio || "";

    app.innerHTML = `
      <div class="vista-finale">
        <button class="pulsante-indietro" type="button" id="torna-alla-griglia-da-finale">← Torna al calendario</button>
        <p class="vista-finale__fiocco" aria-hidden="true">✦</p>
        <h1 class="vista-finale__titolo">Buon Natale, amore mio</h1>
        <p class="vista-finale__messaggio">${escapeHTML(messaggioFinale)}</p>
        ${
          riepilogo
            ? `<section class="riepilogo"><h2 class="riepilogo__titolo-sezione">Quello che hai aperto</h2><ol class="riepilogo__lista">${riepilogo}</ol></section>`
            : ""
        }
      </div>
    `;

    document
      .getElementById("torna-alla-griglia-da-finale")
      .addEventListener("click", () => navigaA("#/"));
  }

  // --- Avvio ---

  window.addEventListener("hashchange", instradaERendi);
  window.addEventListener("DOMContentLoaded", instradaERendi);
  instradaERendi();
})();
