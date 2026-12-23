# Le soglie indirette di `$EDE1` e `$EDF0`

23 dicembre 2026.

## La domanda

Due regole a probabilità dei programmi di giardiniere e cuoca non hanno la
soglia scritta nell’istruzione: l’operando è 252 (`$FC`). Nelle statistiche
si erano viste le soglie 20, 40, 60 per `$EDE1` e 20, 30, 80 per `$EDF0`,
ma non era dimostrato che fossero tutte.

## La risposta

**Sono tutte.** L’operando `$FC` vuol dire «il secondo argomento
dell’istruzione che ha chiamato questa sottoregola». Le due istruzioni
stanno dentro due sottoregole, chiamate solo da 30 istruzioni dei programmi,
e i secondi argomenti di quelle 30 sono esattamente quei sei valori.

| Test | Sottoregola | Chiamate | Soglie scritte nelle chiamate |
|---|---|---:|---|
| `$EDE1` | `$EDDD` (regola `$8B`) | 21 | 20 (2 chiamate), 40 (18), 60 (1) |
| `$EDF0` | `$EDE9` (regola `$8A`) | 9 | 20 (6), 30 (2), 80 (1) |

Le chiamate con 20, 30 e 40 sono del giardiniere (attore 8); quelle con 60
(`$EE16`) e 80 (`$EE0A`) della cuoca (attore 9).

## Come è dimostrato

1. **Il codice.** La routine a `$CEDE` risolve gli operandi dinamici:
   `$FC` restituisce `$9FD8`, il secondo argomento salvato dalla chiamata
   (`sherlock-analisi/regole/results/rules.asm`). Il motore ricostruito fa
   lo stesso (`resolve` in `src/npc-program.mjs`).
2. **L’elenco delle chiamate.** Una chiamata è un’istruzione di regola con
   identificativo `$8A` o `$8B`. Nei programmi dei personaggi
   (`$DD54–$F3C1`, 812 istruzioni esportate in `data/game.json`) sono 30.
   In tutto il resto della memoria la stessa coppia di byte compare altre
   cinque volte, nessuna in un programma: testo (`$6447`), dati del mondo
   (`$84BD`, `$8AB3`), la tabella stessa dei puntatori alle regole
   (`$9FB6`) e codice Z80 (`$B413`).
3. **L’originale in esecuzione.** `tools/probe-indirect-thresholds.mjs`
   annota, a ogni estrazione delle due istruzioni, l’ultima chiamata fatta
   da quell’attore e la soglia che il generatore trova in `$A034`.

| | |
|---|---:|
| Partite (Brown fino a giovedì e via della vittoria, 128 seed ciascuna) | 256 |
| Estrazioni alle due istruzioni | 384.331 |
| Chiamate raggiunte | 30 su 30 |
| Chiamate con una soglia diversa da quella scritta | 0 |
| Estrazioni senza una chiamata dell’elenco | 0 |

La chiamata meno frequente (`$ED84`, soglia 30) ha 5.758 estrazioni.

## Limite

L’elenco è chiuso quanto lo è la decodifica dei programmi: se esistesse
un’istruzione di programma non esportata, potrebbe chiamare le sottoregole
con un altro valore. In 384.331 estrazioni non è mai successo.

## Per rifare

`node tools/probe-indirect-thresholds.mjs --corpus <copione> --seeds 0-127
--out <parte>.json`, poi `node tools/build-indirect-thresholds.mjs
<cartella delle parti> --out results/indirect-thresholds/summary.json`.
Circa dieci minuti con otto processi.

## Mappa della memoria

Nessun intervallo nuovo o cambiato: `$9FD8` e le sottoregole erano già
documentati.
