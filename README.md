# D. Docs lab

*un'app **Dom Studio***


App Android basata su **PDFCraft** ([PDFCraftTool/pdfcraft](https://github.com/PDFCraftTool/pdfcraft)),
il kit di strumenti PDF open source: unire, dividere, comprimere, ruotare, convertire, firmare,
OCR e molto altro. Tutto gira **sul telefono**: i tuoi file non vengono caricati su nessun server.

## Installazione
1. Dal telefono apri l'ultima release in *Releases* e scarica **DDocsLab.apk**.
2. Apri il file scaricato → consenti l'installazione da questa fonte → **Installa**
   (se Play Protect avvisa: *Installa comunque*).

## Novità 0.7
- **Scansiona** (in alto nella home): lo scanner di documenti di Google, lo stesso di Google Drive
  (ML Kit Document Scanner). Trova da solo i bordi del foglio e scatta da solo, raddrizza la prospettiva,
  ha i filtri, *Pulisci* per togliere macchie e dita, più pagine, ritaglio e rotazione, importazione dalla galleria.
  Il PDF va in **Download › D. Docs lab** e poi si può aprire, condividere, **compilare** o rendere il testo cercabile (OCR).
  Serve Google Play services: al primo uso scarica lo scanner (una sola volta). L'elaborazione avviene sul telefono.

## Novità 0.6.1
- In **Modifica PDF** c'è la voce **Compila** accanto a *Testo* e *Annota*. Se il documento è un modulo
  (righe, puntini o caselle da riempire), compare anche un avviso che lo apre in *Compila* con un tocco:
  *Testo* serve a cambiare le scritte già stampate, non a riempire gli spazi vuoti.
- **Compila**: col tema scuro del telefono il campo selezionato diventava nero e non si vedeva il testo; ora resta chiaro.

## Novità 0.6
- **Compila modulo rifatto sul modello di Adobe Fill & Sign e Xodo**:
  - **scrivi direttamente sul foglio**: il cursore compare nel campo e sopra la tastiera c'è una barra con
    ▲ ▼ per passare al campo precedente o successivo, il nome del campo e *Fatto*;
  - **zoom fluido** col pizzico (come nei lettori PDF), doppio tocco per ingrandire o tornare alla pagina intera;
    ingrandisce da solo quando il testo sarebbe troppo piccolo;
  - **tocca un punto vuoto per scrivere** dove non c'è un campo; il testo si sposta con la maniglia ✥;
  - strumenti in basso: **Testo, Spunta ✓, Croce ✗, Punto ●, Linea, Firma** (le firme salvate si riusano con un tocco);
  - menu sull'elemento selezionato: **A− A+** (dimensione), cambio segno ✓/✗/●, elimina; **Annulla** in alto;
  - **Profilo**: nome, cognome, codice fiscale, nascita, indirizzo, telefono, email… Restano sul telefono,
    vengono proposti sopra la tastiera nei campi giusti e con *Riempi* compili tutto il modulo in un colpo.
    Quello che scrivi nei moduli viene ricordato da solo;
  - pulsante **Avanti** che porta al prossimo campo ancora vuoto; caselle spuntate con un tocco
    (pressione lunga per cambiare segno o togliere un riquadro trovato per sbaglio);
  - testo in blu "penna", identico nell'anteprima e nel PDF salvato.

## Novità 0.5
- **Compila modulo rifatto per il telefono**: il documento si vede a tutto schermo, si ingrandisce col pizzico,
  col doppio tocco o con i pulsanti, e gli spazi da compilare sono evidenziati in giallo.
- **Trova da solo i campi** anche nei PDF "normali" e scansionati: righe, puntini, caselle, celle vuote di
  tabella e riquadri; il nome del campo viene preso dal testo vicino ("Cognome", "Telefono · Valore").
- Tocchi un campo: si ingrandisce e si apre un riquadro grande per scrivere, con *Precedente/Successivo*,
  tastiera adatta (numeri, email), pulsante *Oggi* per le date. Caselle con un tocco, firme col dito.
- *Aa Testo*, *Spunta* e *Firma* per scrivere dove non c'è un campo. La compilazione a metà viene ripresa.
- "Compila" tra le azioni rapide della home e tra le azioni per i PDF in *Converti*.

## Novità 0.4
- Nuovo nome **D. Docs lab** e nuova icona (marchio **Dom Studio**, stile "Domus": la casa dei documenti).
- Colori del marchio nell'interfaccia; i file salvati vanno in **Download › D. Docs lab**.

## Novità 0.3
- **Firma col dito** (in *Firma PDF*, modalità predefinita): disegni la firma sullo schermo, tocchi la pagina
  per posizionarla, la sposti e ridimensioni col dito, aggiungi se vuoi la data di oggi e salvi.
  Le firme disegnate vengono ricordate per la volta successiva. La modalità *Avanzata* resta disponibile.

## Novità 0.2
- **Interfaccia da app**: home con azioni rapide, barra in basso (Home · Converti · Strumenti), pagine strumento compatte senza testi promozionali.
- **Converti**: scegli un file qualsiasi, il formato si riconosce da solo e si apre il convertitore giusto con il file già caricato. Per i PDF propone in cosa convertirli.
- **Apri con / Condividi**: da qualsiasi app puoi aprire o condividere un documento con PDFCraft.
- **Editor a schermo intero**: Modifica PDF, Firma, Timbri e Lettore occupano tutto lo schermo; il tasto Indietro li chiude.
- **ODT**: conversione completa con LibreOffice se il WebView lo permette (Android System WebView recente), altrimenti convertitore di riserva integrato.
- Testi cinesi rimasti nell'originale tradotti (Firma, Oscura PDF); pulsanti più grandi, niente contenuti fuori schermo.

Le modifiche al sito sono in `tool/app-mode/` e vengono applicate a PDFCraft originale ad ogni build.

## Come funziona
- Il sito di PDFCraft viene compilato in CI (versione fissata in `UPSTREAM_REF`) e messo dentro l'APK.
- Un piccolo "server interno" (`AssetServer.kt`) lo serve al WebView con le intestazioni giuste.
- Quando uno strumento produce un file, l'app lo salva in **Download › D. Docs lab** e propone *Apri* o *Condividi*.
- Il pulsante "Indietro" torna alla pagina precedente.

## Limiti noti
- L'APK è grande (circa 200 MB): tutti gli strumenti sono inclusi per funzionare offline.
- Lingue incluse: solo **italiano** e **inglese** (le altre 16 pesavano ~1 GB). Scegliere un'altra
  lingua dal menu del sito porta a una pagina "non trovata".
- Le conversioni DOC, RTF, Excel e PowerPoint usano LibreOffice in WebAssembly: servono un WebView
  recente (che permetta SharedArrayBuffer) e un po' di memoria. ODT e DOCX hanno comunque un convertitore di riserva.
- Il convertitore ODT di riserva produce pagine come immagini (testo non selezionabile) e un'impaginazione semplificata.
- Alcuni testi minori dell'originale sono ancora in inglese.
- Alcune funzioni facoltative (es. lingue extra per l'OCR) scaricano dati da internet la prima volta.

## Licenza
PDFCraft è distribuito con licenza **AGPL-3.0**; anche questo progetto la adotta (vedi `LICENSE`).
Il codice sorgente completo è in questo repository.
