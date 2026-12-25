# Versione illustrata

Schermo diviso: sopra l’immagine della locazione, sotto il testo. Le regole del
gioco sono quelle di `src/`; qui ci sono soltanto le immagini e la loro
anteprima. La pagina giocabile non esiste ancora.

## Come nasce un’immagine

1. **Descrizione** in `locations/<luogo>.md`: punto di vista, architettura,
   arredi, luci, uscite, oggetti separati. È la fonte: se si cambia idea, si
   cambia prima lei.
2. **Disegno** in `art/<luogo>.mjs`: la scena costruita in metri, con una
   prospettiva vera, usando gli strumenti di `art/kit.mjs`.
3. **Immagini** con `node illustrated/build.mjs`: un SVG per luce in `images/`.
4. **Anteprima**: `npm start`, poi `/illustrated/`.

Gli SVG non si modificano a mano: si rigenerano.

## Stile

Il riferimento è la pubblicità Melbourne House del gioco: incisione ottocentesca
a tratto nero sopra colori piatti e pieni.

- **Tratto**: inchiostro quasi nero `#17100d`. Le ombre sono tratteggi, non
  sfumature. Le linee seguono la prospettiva della superficie.
- **Colore**: pochi toni pieni per scena. Dalla pubblicità vengono il crema delle
  cornici, il cremisi della mantella, il bruno a onde, il blu cobalto sfumato.
- **Motivi**: onde, punti e quadrettature come carta da parati, tessuti e
  pavimenti.
- **Cornice**: crema con un filetto nero interno, come i riquadri della
  pubblicità. Appartiene alla pagina, non all’immagine.
- **Formato**: 1600 × 720.

## Regole per tutte le scene

- **Nessun personaggio nello sfondo.** I personaggi saranno figure separate,
  presenti solo se nel gioco sono lì.
- **Gli oggetti del gioco sono livelli separati** (`data-object`, con il numero
  dell’entità): lampada, travestimenti, poltrone. Le porte che si aprono hanno
  un livello per stato (`data-gate`, `data-state`).
- **Quello che è dipinto nello sfondo non è un oggetto del gioco**: se non si
  può prendere né nominare, può stare nello sfondo; se si può, è un livello.
- **Una luce, una mappa.** Il disegno è lo stesso a ogni ora: cambiano la mappa
  di luce moltiplicata sopra, il cielo e ciò che splende. La luce copre anche
  oggetti e, in futuro, personaggi.
- **Coerenza di un edificio**: i materiali della casa sono definiti una volta
  sola, all’inizio della descrizione, e valgono per tutte le sue stanze.
- **La pianta del gioco comanda.** Le uscite stanno sulla parete giusta; quelle
  alle spalle di chi guarda si dichiarano nella descrizione.
