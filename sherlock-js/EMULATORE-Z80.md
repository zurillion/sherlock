# Emulatore Z80 in JavaScript: il programma originale nel browser

Aggiornamento 21 dicembre 2026.

## Perché

Il generatore casuale dell’originale (`$D2AD`) prende i suoi byte dalla
RAM: schermo, stack, buffer, tastiera. Riprodurlo nel motore autonomo
richiede di ricostruire ogni byte letto, percorso per percorso, e il lavoro
non ha una fine certa. Inoltre sullo Spectrum vero la partita dipende dai
tempi dei tasti e il seme iniziale viene dal registro R (`LD A,R` a
`$A05F`): «la stessa partita» non esiste nemmeno sull’originale.

Da qui due strade complementari:

- **B. Il programma originale eseguito davvero**, da un emulatore Z80
  scritto in JavaScript, senza server e senza dipendenze. Questo documento.
- **C. Il motore autonomo con un generatore sostitutivo**, statisticamente
  equivalente. Da fare; vedi «Prossimi passi».

La cartella `original/` è separata da `src/`: il motore autonomo non la
importa mai, e un test lo controlla.

## I pezzi

| File | Contenuto |
|---|---|
| `original/z80.mjs` | Il processore: tutte le istruzioni, anche non documentate, flag 3 e 5, registro R, MEMPTR, conteggio dei T-state, interrupt. Scritto dalla documentazione dello Z80, senza codice dell’oracolo. |
| `original/bridge.mjs` | Il «ponte»: esegue il gioco con lo stesso protocollo dell’oracolo Python (`native_world.py`). |
| `original/page.mjs` | Punto d’ingresso della pagina con `?engine=original`. |
| `original/spectrum.mjs` | Lo Spectrum 48K fedele: fotogrammi, interrupt, matrice della tastiera, video, cassetta. |
| `original/spectrum-page.mjs` | La pagina `spectrum.html`: tempo reale, canvas, tastiera dell’host, file TAP. |
| `original/tape.mjs` | Blocchi TAP e le due routine ROM di nastro, comuni a ponte e Spectrum. |
| `original/session.mjs` | La sessione della pagina: le stesse operazioni del motore autonomo (stato, comandi, attese minuto per minuto, mappa), servite dal ponte. |
| `original/game-entry.bin` | I 64 KB di memoria al punto d’ingresso del gioco: ROM 48K più il programma. |
| `original/game-entry.json` | I registri in quel punto e le impronte SHA-256. |

L’immagine si rigenera con `python3 tools/build-original-image.py` da
`sherlock-analisi/game-entry.z80`.

## Il protocollo del ponte

È lo stesso dei corpus, per poterli confrontare byte per byte:

- il seme viene imposto a `$A061`, al posto del valore di R;
- i tasti sono forniti alla routine dell’editor (`$A536`), in maiuscolo;
- MORE e le pause (`$C415`) ricevono subito uno spazio;
- il controllo di ENTER durante le attese (`$C41F`) risponde «nessun
  tasto», salvo interruzione richiesta;
- non arriva mai un interrupt: il tempo passa solo con i comandi;
- avvio «gratuito» alle 08:00 e grafica spenta dopo l’avvio (`$A011=0`),
  come nelle sonde.

Il nucleo ha un’opzione `reference` che riproduce l’oracolo nei tre punti
in cui si scosta dall’hardware: `BIT n,(HL)` prende i flag 3 e 5
dall’operando invece che da MEMPTR, e nei primi 32 T-state di un quadro
con interrupt abilitati HALT viene rilasciato e `LD A,I`/`LD A,R` azzerano
P/V. Senza l’opzione vale il comportamento dell’hardware.

## Verifiche

**Il processore.** `tools/build-z80-cases.py` fa eseguire all’oracolo
20.000 istruzioni singole con registri, codice e prefissi casuali e registra
registri e memoria modificata. Il nucleo JS coincide su tutte, compresi F,
R e T-state. In una prova più ampia, non conservata, coincideva su 60.000.
[Casi](results/original-bridge/z80-cases.json.gz).

**Le partite.** `tools/verify-original-bridge.mjs` rigioca un corpus
dall’immagine d’ingresso e confronta a ogni checkpoint ogni estrazione con
le sue letture, l’orologio, l’arena, lo stato del generatore, la bitmap
superiore e il finale.

| Corpus | Seed | Checkpoint | Estrazioni | Letture | Fine |
|---|---|---|---|---|---|
| Vittoria a Victoria | 137 | 3.218 | 9.099 | 19.398 | $6AF3, mer 20:12 |
| Stesso percorso | 255 | 803 | 2.460 | 5.168 | $6A26, mar 01:02 |
| Indizi dei Brown | 137 | 338 | 4.045 | 8.650 | mar 11:36 |
| Portman Street | 137 | 567 | 9.039 | 19.568 | mer 22:00 |
| Fino a giovedì | 137 | 663 | 11.267 | 24.376 | gio 13:00 |

Tutti coincidono. [Rapporto](results/original-bridge/verification.json).

**Velocità.** La vittoria completa sono 562 milioni di istruzioni: circa
10 secondi in Node, contro circa 30 minuti dell’oracolo Python. Il ponte
JS può quindi sostituire l’oracolo per le statistiche e per la mappa della
memoria.

## La pagina

Il selettore «Motore» della pagina offre due voci: **Originale · Z80 nel
browser** e **Nuovo · JavaScript autonomo**. La prima apre la stessa pagina
con `?engine=original`: la pagina avvia allora `original/page.mjs`, che
carica l’immagine e i registri, consegna la sessione a `src/app.mjs` e
solo dopo fa partire l’interfaccia. Tutto gira nel browser, anche su
GitHub Pages. `src/` resta senza CPU, senza binari e senza riferimenti a
`original/`: lo controllano `architecture.test.mjs` e il test del ponte.
Il vecchio collegamento al server Python sulla porta 8766 è stato tolto dal
selettore; quel server resta uno strumento di analisi da avviare a mano.

Nomi di locazioni, uscite, entità e immagini vengono dal pacchetto dati
estratto (`data/game.json`). Tutto ciò che cambia in partita è letto dalla
memoria emulata: posizioni dei personaggi, porte aperte o chiuse, entità
percepibili, treni, tabella degli attori, stato del generatore. La scena
mostrata e il test del buio sono chiamate a `$D102` e `$D078` il cui
effetto viene poi annullato ripristinando la macchina.

Mappa con teletrasporto, modalità «Compatibilità ZX Spectrum», cronologia
e trascrizione funzionano come per l’altro motore. Ogni motore conserva la
propria partita nella scheda: quella dell’originale è un’istantanea della
macchina (48 KB di RAM e registri), presa solo tra un comando e l’altro.

Prova nel browser del 21 dicembre 2026, su `localhost:8768`: comandi con
chiarimento, WAIT UNTIL, modalità Spectrum con immagine, salvataggio e
caricamento di un TAP, ripresa dopo ricarica della pagina, passaggio tra i
due motori. Nessun errore in console.

## SAVE e LOAD su nastro

Il ponte esegue le routine di nastro **del gioco**. Sostituisce soltanto le
due routine della ROM che muovono i byte: `SA-BYTES` (`$04C2`) e `LD-BYTES`
(`$0556`). Al loro posto legge e scrive i blocchi di un file **TAP**, lo
stesso formato che un emulatore o un riversamento su cassetta usano.

| Passo | Cosa fa il gioco | Prova |
|---|---|---|
| SAVE | `$B0E4` salva IY in `$9FD4`, `$B0EE` calcola 840B e 7.188 byte, `$C040` scrive intestazione e dati | 2 chiamate a 04C2 |
| Verifica | `$C079` rilegge intestazione e dati senza carry (VERIFY) | 2 chiamate a 0556 |
| Errore | verifica fallita: `$C098` stampa TAPE ERROR e il gioco prosegue | percorso C098–C0A2 eseguito |
| LOAD | `$B0D7`/`$C0DF` confrontano l’intestazione con `$C0FE`, poi caricano i dati; `$A0EE` riparte da `$A040` | 2 chiamate a 0556 |

Il file prodotto è di 7.213 byte: un’intestazione standard `CODE "SHD V2.0"
33803,7188` e il blocco dati `$840B–$A01E`. `tapinfo.py` di SkoolKit lo
legge come tale. Un file caricato in una macchina appena avviata dà lo
stesso blocco e le stesse risposte ai comandi successivi.

Tre cose da sapere, tutte dell’originale e non del ponte:

- **SAVE costa un turno.** È un’azione di Holmes: nella prova l’orologio
  passa da 08:05 a 08:06 e il blocco registra la partita dopo quel turno.
- **Il generatore non è sul nastro.** `$A037` e `$A039` stanno fuori dal
  blocco. Dopo LOAD il gioco prende un nuovo seme dal registro R (`$A05F`):
  la pagina ne sceglie uno a caso e lo mostra; i test lo impongono.
- **QUIT e i finali chiedono un nastro.** Finiscono a `$B0AC`, che richiede
  il caricamento. Il ponte lì dichiara finita la partita; «Carica partita»
  riprende esattamente da quel punto.

Digitare `SAVE` o `LOAD` nella riga di comando equivale ai pulsanti.

Limite non verificato: il TAP non è stato provato su uno Spectrum fisico né
in un altro emulatore. La struttura è quella standard e i byte sono quelli
che il gioco consegna alla ROM, ma la prova diretta manca.

Prove: `node tools/verify-original-tape.mjs --write` →
`results/original-tape/verification.json`; listato tipizzato
`results/original-tape/tape-save.asm` (`python3 tools/build-tape-listing.py`).

## Lo Spectrum fedele

`spectrum.html` è la terza voce del selettore: **Originale · ZX Spectrum
fedele**. Qui non c’è ponte. `original/spectrum.mjs` è una macchina 48K:

- **Tempo.** Fotogrammi di 69.888 T-state, cinquanta al secondo, e alla
  fine di ognuno l’interrupt mascherabile, tenuto 32 T-state.
- **Tastiera.** La porta `$FE` espone la matrice di 40 tasti. Il gioco la
  legge come nell’originale: `$C41F` mette IY a `$5C3A`, fa `EI`, `HALT`,
  `DI` e guarda cosa la routine d’interrupt della ROM ha lasciato in
  `LAST-K`. Fuori da quel punto gli interrupt sono spenti.
- **Schermo.** Il canvas disegna la memoria video `$4000–$5AFF` con
  attributi, lampeggio e bordo. Nessun testo viene intercettato.
- **Nastro.** Come nel ponte, solo `$04C2` e `$0556` sono sostituite da
  blocchi TAP. SAVE scarica il file; LOAD senza cassetta ferma la macchina
  finché non si sceglie un file. La cassetta resta inserita e, arrivata in
  fondo, viene riavvolta.

Il processore qui gira in modalità hardware (flag di `BIT n,(HL)` da
MEMPTR, HALT che attende l’interrupt), non nella modalità «riferimento»
che serve a coincidere con l’oracolo.

### Cosa si vede solo qui

Misure di `tools/verify-original-spectrum.mjs`, in
`results/original-spectrum/verification.json`.

- **Lo schermo iniziale è vuoto.** Il gioco aspetta un tasto senza
  scrivere nulla: `N` toglie le immagini, ogni altro tasto le attiva.
  Dopo la descrizione iniziale serve un altro tasto.
- **Il seme reale sta tra 0 e 127.** `LD A,R` a `$A05F` dà un valore che
  dipende dal fotogramma in cui si preme il primo tasto. Premendolo dopo
  1…1.024 fotogrammi escono tutti i 128 valori da 0 a 127, in parti quasi
  uguali, e mai un valore da 128 in su: il bit 7 di R non cambia e
  nell’immagine di partenza è 0. I seed 137 e 255 dei nostri corpus non
  possono quindi uscire su questa macchina da questo avvio.
- **Senza tasti il tempo passa.** Dopo circa 3.000 interrogazioni della
  tastiera, un minuto, il gioco scrive «You wait.» e fa scorrere i minuti
  finché non si preme un tasto.
- **Chi scrive in fretta perde lettere.** La ROM vuole il tasto rilasciato
  per alcune scansioni. Fino a circa 6 caratteri al secondo arrivano
  tutti; a 8 si perde la seconda di una lettera doppia («DOR» per «DOOR»),
  a 25 ne saltano molte. Mentre il gioco stampa, la tastiera non è letta.

Sotto lo schermo c’è la tastiera disegnata (`original/zx-spectrum-48k.svg`,
un gruppo `key-…` per ciascuno dei 40 tasti). Un clic preme il tasto nella
matrice; ogni tasto che risulta premuto nella matrice, da qualunque
origine, si abbassa e si accende, quindi si vede la combinazione in cui è
stato tradotto un segno della tastiera moderna. Col mouse CAPS SHIFT e
SYMBOL SHIFT restano premuti fino al tasto successivo.

«Tastiera assistita» è un aiuto dichiaratamente non fedele: mette i tasti
in coda e li consegna uno alla volta, guardando `KSTATE` per sapere quando
la ROM li ha presi. I test la usano per scrivere comandi in modo
ripetibile.

Prova nel browser del 22 dicembre 2026: avvio, comandi, SAVE con file
scaricato, LOAD in attesa del nastro e ripresa dal file, ricarica della
pagina, passaggio tra le tre voci del selettore. Il pannello di prova era
nascosto e rallentava i fotogrammi, quindi la sensazione della tastiera a
velocità reale non è stata giudicata lì.

## Cosa non c’è ancora

- Nello Spectrum fedele: il suono, la memoria contesa e il bus flottante
  (il gioco non ne dipende), una tastiera a schermo per i telefoni, la
  mappa e gli altri pannelli della pagina principale.
- Stampante (PRINT, NOPRINT) e PAUSE restano fuori dal ponte, come
  nell’oracolo: il comando viene annullato con un avviso.

## Prossimi passi

1. Provare un TAP salvato qui in un altro emulatore o su hardware.
2. Fatto: le statistiche del generatore sono in `STATISTICHE-GENERATORE.md`.
3. Fatto: il generatore sostitutivo nel motore autonomo (strada C), in
   `GENERATORE-SOSTITUTIVO.md`. Il criterio era la
   **copertura dei comportamenti**: ogni risposta possibile a ogni comando
   in ogni situazione deve poter uscire anche nel motore ricostruito, e
   nessuna azione deve avere un esito che l’originale non può dare. Non
   conta in quale ordine escano a parità di seed.
   Fatto e confrontato situazione per situazione:
   [dossier](COPERTURA-PER-SITUAZIONE.md).
