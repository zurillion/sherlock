# Sherlock · Guida per chi riprende il lavoro

Aggiornata il 24 dicembre 2026. Sostituisce la versione del 17 dicembre, il cui
incarico è concluso; quella resta in Git (`git show d7f5a48:HANDOFF.md`).

## Da dove ripartire

1. [Cose da fare](sherlock-js/COSE-DA-FARE.md): l’unico elenco aggiornato, con il
   lavoro in corso in cima. Che cosa è già fatto: [Stato](sherlock-js/STATO-E-PROSSIMI-PASSI.md).
2. [README del gioco](sherlock-js/README.md): avvio, struttura, documenti.
3. [AGENTS.md](sherlock-js/AGENTS.md): il contratto all’inizio, poi le sole note
   dell’area da toccare. Le note riportano lo stato della loro data.

L’obiettivo del proprietario è un gioco autonomo in JavaScript che si comporti
come l’originale, capendo anche il perché di ogni comportamento. Lavora in
italiano; il testo del gioco resta in inglese. Dal 24 dicembre vuole anche far
evolvere il motore ricostruito, a partire da una versione illustrata.

## Decisioni già prese

- **La fedeltà riguarda i comportamenti, non i byte.** Ogni risposta possibile
  in una situazione deve poter uscire, e nessuna che l’originale non darebbe.
  Riprodurre byte per byte il generatore casuale non è più un obiettivo: sullo
  Spectrum vero la partita dipende dai tempi dei tasti.
- **Emulatore e ricostruzione sono separati.** Lo Z80 sta in `original/`;
  `src/` non lo importa e non contiene interpreti di CPU, registrazioni o
  risposte pronte.
- **Il caso predefinito della pagina è quello sostitutivo.** Nel codice il
  valore predefinito resta `'exact'`, usato dai test storici.
- **I bug dell’originale si riproducono**, tranne quelli che lo guastano o lo
  bloccano: quelli si dichiarano con un avviso, senza inventare una risposta.
- **Il binario originale è pubblicato** nel repository per scelta del
  proprietario.
- **Le varianti non toccano le regole.** Una nuova presentazione si collega a
  `ClientSession`; le versioni esistenti restano com’erano.

## Metodo

1. **Osservare l’originale prima di cambiare una regola.** `original/bridge.mjs`
   lo fa girare in Node; `sherlock-analisi/` contiene i disassemblati.
2. **Confrontare i due motori affiancati.** `tools/lockstep.mjs` dà a entrambi
   gli stessi comandi e gli stessi numeri casuali: ogni differenza è una
   differenza di regole. `fuzz-lockstep`, `sweep-lockstep` e `rare-lockstep`
   generano le situazioni. Non allentare mai il confronto per farlo passare.
3. **Correggere la causa**, senza eccezioni per un seme, un’ora o un comando.
4. **Aggiungere un test** e, per una scoperta sull’originale, un dossier in
   italiano con comandi per rifare la prova, esito e limiti.
5. **Aggiornare la mappa della memoria** quando si capisce una zona nuova:
   registrare la fonte in `tools/build-memory-map.py`, rigenerare, e dire al
   proprietario quali intervalli sono nuovi e quali approfonditi.
6. **Aggiornare l’elenco** nello stesso commit: spuntare le voci chiuse in
   COSE-DA-FARE.md, aggiungere quelle nate dal lavoro, e dire in
   STATO-E-PROSSIMI-PASSI.md che cosa è stato fatto.

Dire sempre che cosa non è stato verificato. Un comando rifiutato dal gioco è
diverso da una funzione non ancora ricostruita: la seconda va segnalata fuori
dal testo del gioco.

## Comandi

```sh
cd sherlock-js
npm start -- --port 8768
node --test test/memory-map.test.mjs
node --test --test-concurrency=2 test/*.test.mjs
node tools/lockstep.mjs results/victory-route/victoria-full-route.txt --seeds 0
node tools/fuzz-lockstep.mjs --games 9000-9004 --turns 40
python3 tools/build-memory-map.py
npm run build:pages
```

La suite completa dura una decina di minuti e i confronti lunghi usano molta
memoria: pochi processi insieme, con
`NODE_OPTIONS="--max-old-space-size=1024"`.

## Dove intervenire

| Area | File in `sherlock-js/src` |
| --- | --- |
| Pagina, partita e salvataggi | `app`, `session`, `tab-session`, `save`, `command-history`, `transcript` |
| Presentazione | `spectrum`, `command-window`, `text-window`, `picture-window`, `keyboard-profile`, `location-graph` |
| Lingua dei comandi | `lexer`, `parser`, `resolution`, `argument-checks`, `conversation` |
| Regole e mondo | `game`, `world`, `player-program`, `objects`, `special-objects`, `identity`, `characters`, `description-search` |
| Tempo e turni | `scheduler`, `wait-until` |
| Personaggi | `npc-runtime`, `npc-program`, `npc-primitives`, `advanced-npcs`, `watson`; record in attesa in `record-arena`, `rule-results` |
| Cab e denaro | `cab`, `cab-economy` |
| Indagine e finali | `information`, `endings` |
| Testi | `text`, `output-capitalization` |
| Caso | `random` (compreso il sostitutivo); solo per il profilo esatto `runtime-random`, `random-display`, `memory-model` |
| Mappa della memoria | `memory.html`, `memory-map`, `memory-map-data.json` |

`data/game.json` contiene locazioni, uscite, oggetti e testi; si rigenera con
`npm run build:data`, controllando il diff.

## Consegna

Il repository è [zurillion/sherlock](https://github.com/zurillion/sherlock),
ramo `main`. Ogni commit va anche inviato: `git fetch`, poi
`git push origin main`. Il push avvia i test e la pubblicazione su Pages, che
richiedono circa un quarto d’ora: controllare l’esito per il commit giusto prima
di dire che una modifica è online. `_site/` è generata e non va versionata.

[HANDOFF-INVENTARIO.tsv](HANDOFF-INVENTARIO.tsv) elenca i file al 17 dicembre
2026 (commit `23eaa24`) e non viene più aggiornato.
