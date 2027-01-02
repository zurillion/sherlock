# Sherlock in JavaScript

La ricostruzione di Sherlock: regole, dati e testi del gioco originale riscritti
in JavaScript, senza eseguire codice Z80. Nella stessa pagina si può scegliere
anche il programma originale, che gira in un emulatore.

Stato attuale: [STATO-E-PROSSIMI-PASSI.md](STATO-E-PROSSIMI-PASSI.md). Che cosa manca: [COSE-DA-FARE.md](COSE-DA-FARE.md).

## Avvio

Serve Node.js 20 o successivo, senza pacchetti da installare.

```sh
npm start -- --port 8768
```

Aprire <http://127.0.0.1:8768/>. Il server distribuisce solo file, quindi la
cartella funziona su qualsiasi server statico. Aprire `index.html` con un doppio
clic non basta: i browser bloccano moduli e dati attraverso `file://`.

Nel terminale, con lo stesso motore: `node tools/play.mjs`. Lì `:save`, `:load`
(seguiti da un percorso) e `:exit` gestiscono la partita.

## La pagina

- **Motore**: Nuovo · JavaScript autonomo, Originale · Z80 con ponte,
  Originale · ZX Spectrum fedele. Ogni motore conserva la propria partita.
- **Caso**: *Sostitutivo*, il predefinito, ha le probabilità dell’originale e non
  rifiuta comandi; *Esatto* ricostruisce il generatore byte per byte e può
  fermarsi. Ha effetto da **Riavvia**.
- **Compatibilità ZX Spectrum**: il testo su uno schermo a 36 colonne con la
  [finestra dei comandi](FINESTRA-COMANDI.md) dell’originale. Senza, il testo
  scorre in un taccuino moderno.
- **Atlante**: il grafo delle locazioni, da esplorare senza consumare tempo: con
  un clic su un luogo ci si arriva subito. Con **Porta anche Watson** arriva lì
  anche lui, con ciò che ha in mano. La scelta resta nel browser.
- **Salva, Carica, Cronologia, Trascrizione**: file della partita, comandi dati
  ed eventi, testo scaricabile.
- **Orari dei treni**, nella versione illustrata: il foglio del manuale con gli
  orari e le strade delle stazioni.

## La versione illustrata

Nel menu **Motore** scegli **Nuovo · JavaScript illustrato**: a sinistra
l’immagine della locazione con il testo sotto, a destra la stessa mappa. È la
stessa partita del motore JavaScript autonomo, e passando dall’una all’altro si
continua da dove si era. A schermo intero, senza mappa e con una partita sua:
<http://127.0.0.1:8768/illustrated/>. Sono disegnati tutti i luoghi
del gioco, in cinque luci: alba, mattina, pomeriggio, sera e notte. La notte si sceglie fra due: **moderna**, illuminata, in cui si vede sempre, e
**fedele**, come nell’originale, con le case al buio e le strade nella nebbia, dove serve la lampada a olio ([le due notti](LUOGHI-BUI.md#le-due-notti)). Nelle immagini si può cliccare su molte uscite, per prenderle, sui cab
e sui treni, per salirci e scenderne, e sulle persone, per scriverne il nome nel comando. Il pulsante destro apre un menu con i comandi adatti a ciò che si indica. L’opzione «Suggerimenti nel menu», spenta all’inizio, vi aggiunge le domande e le affermazioni dell’indagine: con quella si può vincere col solo mouse. Come funziona e come si disegnano le immagini: [illustrated/README.md](illustrated/README.md).

La barra verticale fra gioco e mappa si trascina per dare più spazio all’uno o
all’altra; con un doppio clic torna la divisione iniziale. La scelta resta nel
browser, separata per vista normale, illustrata e Compatibilità ZX Spectrum. Nelle
finestre strette, con i pannelli uno sotto l’altro, la barra non c’è.

## Che cosa provare

I comandi sono in inglese, come nell’originale.

```text
TAKE LAMP
INVENTORY
SAY TO WATSON "HELLO"
SAY TO WATSON "TELL ME ABOUT LESTRADE"
WAIT UNTIL 8:20
OPEN DOOR
YOUR
WEST
DOWN
OPEN FRONT DOOR
SOUTH
HAIL CAB
GET INTO CAB
```

`TURBO` davanti a un’attesa (`TURBO WAIT UNTIL 11:00AM`) la fa scorrere alla
massima velocità: ore di gioco in una frazione di secondo, con gli stessi eventi
e gli stessi messaggi. È un’aggiunta di questa versione: la parola viene tolta
prima di arrivare al gioco, e nel programma originale non esiste.

**Maiuscole+Invio** a riga vuota cede il turno: passa un minuto di gioco senza
scrivere niente. L’originale lo fa da solo dopo circa un minuto vero senza tasti, ma
con un’attesa di cinque: per averlo anche qui si accende «Il tempo passa da solo», fra
le opzioni in alto ([come funziona](FINESTRA-COMANDI.md#il-tempo-passa-da-solo)).

Con l’opzione «Tab completa le parole», accesa fra quelle in alto, il tasto Tab finisce
la parola che si sta scrivendo con il dizionario del gioco: vedi
[La finestra dei comandi](FINESTRA-COMANDI.md).

`OPEN DOOR` chiede quale porta: si risponde con `YOUR` oppure `ALL`. Un percorso
completo fino alla vittoria è raccontato da Holmes, giorno per giorno, in
[SOLUZIONE-RACCONTATA.md](SOLUZIONE-RACCONTATA.md); le regole che ci sono dietro
sono in [PERCORSO-VITTORIA.md](PERCORSO-VITTORIA.md). Tutti e due **rivelano la
soluzione**.

## Com’è fatto

| Cartella | Contenuto |
| --- | --- |
| `src/` | Il gioco. Non importa mai `original/` e non contiene un interprete di CPU |
| `original/` | Emulatore Z80, ponte con la pagina e Spectrum fedele |
| `data/game.json` | Dizionario, oggetti, locazioni, uscite, programmi dei personaggi e testi estratti |
| `images/` | Le 14 immagini originali, in SVG |
| `test/` | Test automatici |
| `tools/` | Server, estrazione dei dati, sonde e confronti |
| `results/` | Prove registrate, usate dai test e citate dai dossier |

Un comando segue la strada lettura delle parole → grammatica → scelta degli
oggetti → regola → effetti sul mondo e testo → turni dei personaggi →
presentazione. La presentazione riceve messaggi e stato da `ClientSession`
(`src/session.mjs`): è il punto a cui collegare un’interfaccia diversa.

`data/game.json` si rigenera con `npm run build:data`, dalle analisi del
repository. I salvataggi hanno un checksum e contengono lo stato del gioco, non
memoria o registri.

## Test

```sh
node --test --test-concurrency=2 test/*.test.mjs
```

Una decina di minuti per la suite completa. Il confronto diretto dei due motori
si fa invece con `tools/lockstep.mjs` e gli strumenti descritti in
[COPERTURA-PER-SITUAZIONE.md](COPERTURA-PER-SITUAZIONE.md).

## Documenti da cui partire

| Argomento | Documento |
| --- | --- |
| La soluzione, raccontata da Holmes (rivela tutto) | [SOLUZIONE-RACCONTATA.md](SOLUZIONE-RACCONTATA.md) |
| Fedeltà: metodo, esito, limiti | [COPERTURA-PER-SITUAZIONE.md](COPERTURA-PER-SITUAZIONE.md) |
| Bug dell’originale e scelte della ricostruzione | [DIFETTI-ORIGINALE-E-RICOSTRUZIONE.md](DIFETTI-ORIGINALE-E-RICOSTRUZIONE.md) |
| Il caso | [STATISTICHE-GENERATORE.md](STATISTICHE-GENERATORE.md), [GENERATORE-SOSTITUTIVO.md](GENERATORE-SOSTITUTIVO.md) |
| Emulatore e Spectrum fedele | [EMULATORE-Z80.md](EMULATORE-Z80.md) |
| Mappa della memoria | [MAPPA-MEMORIA.md](MAPPA-MEMORIA.md) |
| Lingua dei comandi | [LINGUAGGIO-COMPLESSO.md](LINGUAGGIO-COMPLESSO.md) |
| Personaggi | [NPC-RUNTIME.md](NPC-RUNTIME.md), [NPC-AVANZATI.md](NPC-AVANZATI.md) |
| Indagine e finali | [INFORMAZIONI-E-DEDUZIONI.md](INFORMAZIONI-E-DEDUZIONI.md), [CONCLUSIONE-INDAGINE.md](CONCLUSIONE-INDAGINE.md) |
| Cab, treni, tempo | [TRASPORTI.md](TRASPORTI.md), [COMANDI-E-CALENDARIO.md](COMANDI-E-CALENDARIO.md), [WAIT-UNTIL.md](WAIT-UNTIL.md) |

Gli altri file `.md` sono dossier di singole scoperte, ciascuno valido alla sua
data: quando indicano un limite «aperto», fa fede il documento di stato. Il
percorso compiuto è in [STORICO-STATO.md](STORICO-STATO.md).
