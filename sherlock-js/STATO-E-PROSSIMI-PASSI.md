# Stato e cose da fare

Aggiornamento 24 dicembre 2026. Questo è l’unico elenco delle cose da fare: gli
altri documenti rimandano qui. Le note di avanzamento precedenti sono in
[STORICO-STATO.md](STORICO-STATO.md).

## Dove siamo

- **Il gioco ricostruito si gioca dall’inizio ai finali**, con tutti i 24
  personaggi e veicoli attivi, nel browser e senza eseguire codice Z80.
- **Regole confrontate con l’originale comando per comando**: 875 prove,
  108.726 comandi, nessuna differenza, quattro fermate in due dei sei casi
  limite dichiarati. Non è una prova per ogni situazione possibile.
  [Copertura per situazione](COPERTURA-PER-SITUAZIONE.md),
  [difetti dell’originale](DIFETTI-ORIGINALE-E-RICOSTRUZIONE.md).
- **Caso**: la pagina usa il [generatore sostitutivo](GENERATORE-SOSTITUTIVO.md),
  con le probabilità dell’originale. Il profilo «Esatto» resta nel codice come
  documentazione eseguibile e non viene più esteso.
- **L’originale è accanto alla ricostruzione**: con ponte e come Spectrum
  fedele, in un [emulatore Z80 in JavaScript](EMULATORE-Z80.md).
- **Mappa della memoria**: 40.320 byte documentati, 305 in parte, 975
  sconosciuti, su 41.600.
- **Test**: 145 file. L’ultima suite completa, con le immagini di Baker Street,
  ha dato 2.135 test superati su 2.135.

## Prossimo lavoro: la versione illustrata

Una variante del motore moderno con lo schermo diviso in due: sopra una
rappresentazione grafica della locazione, sotto il testo e l’inserimento dei
comandi. Il modello, per la divisione dello schermo e il funzionamento del
testo, è *Scapeghost* della Level 9; non è richiesta pixel art.

Vincoli già chiari:

- le regole restano quelle del motore ricostruito: cambia la presentazione;
- la versione attuale, con la compatibilità Spectrum, resta com’è;
- ogni immagine corrisponde a una o più delle 105 locazioni.

**Fatto: la prova di Baker Street.** Cinque locazioni (5, 6, 7, 8, 9), di mattina
e di notte, con una [galleria](illustrated/gallery.html). Metodo, stile e regole
delle immagini sono in [`illustrated/`](illustrated/README.md).

**Fatto: tutti i personaggi**, fino ai tre domestici dei Brown e all’agente tedesco, con un
[catalogo](illustrated/characters.html) che li mostra tutti in ogni posa.

**Fatto: la versione illustrata nella pagina generale.** È una voce del menu
Motore: immagine e testo a sinistra, mappa a destra, stessa partita del motore
JavaScript. **E a schermo intero:** [`illustrated/index.html`](illustrated/index.html)
ha l’immagine sopra e il testo sotto, con il comando scritto in coda. Si gioca la
partita intera, e ogni luogo del gioco ha la sua immagine.

**Fatto: gli arredi di Baker Street.** Tutti ricontrollati, e ridisegnati dai loro
pezzi quelli che non stavano in piedi (poltrone, sofà, tavolini, focolare,
attaccapanni, scaffali, balcone, lanterne).

**Fatto: Portman Street** e la casa di Tricia Fender (45–49), con un
modellino che serve a controllarla
([descrizione](illustrated/locations/portman-street.md)).

**Fatto: Camden Street** e la casa di Basil a Londra (32–39 e 102), con il suo modellino
([descrizione](illustrated/locations/camden-street.md)). Per le strade di Londra ci sono ora una pianta
(`area/city.mjs`), un costruttore di volumi (`area/town-solids.mjs`) e una cassetta di attrezzi per disegnarle (`art/town.mjs`).

**Fatto: Sidmouth Street** e la stanza del maggiore (40–44), con il suo modellino ([descrizione](illustrated/locations/sidmouth-street.md)).

**Fatto: Parliament Street e Scotland Yard** (10–11), con il loro modellino ([descrizione](illustrated/locations/parliament-street.md)).

**Fatto: Slater Street e la fumeria d’oppio** (12–13), con il loro modellino ([descrizione](illustrated/locations/slater-street.md)).

**Fatto: la stazione di Aldersgate** (14–17), con il suo modellino ([descrizione](illustrated/locations/aldersgate.md)).

**Fatto: la stazione di Paddington** (24–27), con il suo modellino ([descrizione](illustrated/locations/paddington.md)).

**Fatto: la stazione di Victoria** (28–31), con il suo modellino ([descrizione](illustrated/locations/victoria.md)).

**Fatto: Old Mill Road e il cab della polizia** (103 e 105), con il modellino della strada ([descrizione](illustrated/locations/old-mill-road.md)).
Con questi **sono disegnati tutti i luoghi del gioco**: 104 immagini, ognuna di giorno e di notte.

**Fatto: i modellini in una pagina sola** ([`model-3d.html`](illustrated/model-3d.html)): seguono Holmes da
un’area all’altra, e un menu ne sceglie uno a mano ([come funzionano](illustrated/README.md#i-modellini)).

**Deciso:** sfondi senza personaggi, che saranno figure separate e ferme; la luce
segue l’orologio del gioco; poche immagini chiave disegnate una per una e
variazioni per i luoghi simili; stile coerente dentro ogni edificio.

**Da fare:**

- le altre ore del giorno, oltre alla mattina e alla notte;
- il cab della polizia visto da fuori in King’s Cross Road, dove arriva alla fine della partita;
- i modellini delle aree già disegnate che non ce l’hanno: la casa di Baker Street (5–9) e King’s Cross, con la
  strada, la stazione e i quattro binari (18–23). Le immagini ci sono già: è il modellino che deve seguirle;
- i dettagli dei personaggi che chi gioca vorrà correggere, ora che ci sono tutti;
- le uscite cliccabili: rimandate, perché ogni immagine mostra solo una parte
  della locazione e bisogna prima rendere chiaro quale uscita è quale.

## Cose da fare

### A. Ciò che si può notare giocando

1. **Aspetto del testo sullo schermo.** Il confronto delle 875 prove riguarda
   parole, regole e stato del mondo. Spazi, a capo e scorrimento sono
   verificati solo su alcuni percorsi. Si può usare lo stesso metodo
   affiancato, confrontando le righe mostrate.
2. **Il tempo che passa da solo.** Nell’originale, dopo circa un minuto senza
   tasti, i minuti scorrono (`$A536`–`$A552`). Nella pagina non accade da solo:
   dal 26 dicembre 2026 lo chiede chi gioca, con Maiuscole+Invio a riga vuota
   ([La finestra dei comandi](FINESTRA-COMANDI.md)). Se farlo partire anche da
   solo resta da decidere.
3. **SAVE, LOAD, PAUSE, PRINT e NOPRINT dopo AND.** È l’unico dei sei casi
   limite che si può riprodurre senza imitare un guasto. Capita di rado.

**Più in là, solo se richiesta: «porte separate».** Un’opzione della ricostruzione,
spenta all’inizio, che dà a ogni edificio le sue porte e corregge le stranezze
elencate in [Porte condivise](PORTE-E-NOTIFICHE.md). Senza l’opzione il gioco resta
fedele all’originale.

### B. Verifiche

4. **Statistiche del generatore sostitutivo** (`results/substitute-random`):
   da rimisurare, sono precedenti alle ultime correzioni delle regole.
5. **Altre partite affiancate** con semi e comandi diversi. L’ultima misura ha
   trovato ancora due difetti. È un lavoro ripetibile, senza una fine precisa.
6. **File TAP** mai provato su un altro emulatore o su uno Spectrum vero.

### C. Conoscenza dell’originale

7. **Mappa della memoria**: restano 975 byte sconosciuti in 48 zone (la più
   grande `$9B0A`–`$9B7E`, 117 byte) e 305 documentati solo in parte. Solo 51
   dei 975 sono zeri.
8. **Il minuto del finale anticipato.** Nel percorso di vittoria quel finale
   può arrivare qualche comando prima o dopo nei due motori; la causa non è
   stata cercata. [Dossier](BIVI-PERCORSO-VITTORIA.md).

## Chiuso senza farlo

- **Identità byte per byte del generatore casuale.** Sullo Spectrum vero la
  partita dipende dai tempi dei tasti, quindi quell’identità non ha un
  bersaglio reale. Decadono anche le tre voci che la inseguivano: Portman
  Street oltre giovedì alle 13:00, i frame degli annunci di altri veicoli e
  finestre, altre interazioni e seed nel profilo «Esatto».
- **Gli altri cinque casi limite**: lì l’originale si guasta, si blocca o
  risponde per un accidente di memoria. Restano dichiarati, non imitati.
- **I sei testi mai comparsi**: presenti in entrambi i motori, nessuna strada
  trovata per farli uscire.
- **Copia del mondo a ogni minuto** (`driver.clock` in `game.mjs`): circa metà
  del tempo di un’attesa; serve a mostrarla e interromperla.
