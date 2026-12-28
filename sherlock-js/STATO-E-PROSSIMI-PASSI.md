# Stato

Aggiornamento 27 dicembre 2026. Qui c’è quello che è fatto; quello che manca è
nell’elenco spuntabile delle [cose da fare](COSE-DA-FARE.md). Le note di
avanzamento precedenti sono in [STORICO-STATO.md](STORICO-STATO.md).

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

## La versione illustrata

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
Con questi **sono disegnati tutti i luoghi del gioco**: 104 immagini, ognuna in cinque luci.

**Fatto: «Il tempo passa da solo»**, opzione spenta all’inizio ([come funziona](FINESTRA-COMANDI.md#il-tempo-passa-da-solo)).

**Fatto: il modellino di King’s Cross** (18–23), l’ultimo che mancava, e il cab della polizia visto da fuori in King’s Cross Road ([pianta e stranezze](illustrated/locations/kings-cross.md#la-pianta-e-il-modellino)).

**Fatto: il modellino di Baker Street** (5–9), ricavato dalle immagini, che c’erano già ([pianta e stranezze](illustrated/locations/baker-street.md#la-pianta-e-il-modellino)).

**Fatto: i modellini in una pagina sola** ([`model-3d.html`](illustrated/model-3d.html)): seguono Holmes da
un’area all’altra, e un menu ne sceglie uno a mano ([come funzionano](illustrated/README.md#i-modellini)).
Hanno le stesse cinque luci delle immagini, con lo stesso sole.

**Fatto: le cinque ore.** Alba, mattina, pomeriggio, sera e notte, in tutti i luoghi, con gli orari del gioco
([come funzionano](illustrated/README.md#le-ore)).

**Deciso:** sfondi senza personaggi, che saranno figure separate e ferme; la luce
segue l’orologio del gioco; poche immagini chiave disegnate una per una e
variazioni per i luoghi simili; stile coerente dentro ogni edificio.
