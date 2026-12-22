# Generatore casuale sostitutivo

Dossier del 22 dicembre 2026. Riguarda il motore autonomo in JavaScript
(`src/`), non il programma originale.

## Perché

Il motore autonomo calcolava ogni estrazione casuale come l’originale:
leggeva due byte della memoria del gioco e li mescolava. Per farlo deve
ricostruire quei byte, e dove non ci riesce rifiuta il comando
(«Ingresso casuale originale non ancora ricostruito»). Sullo Spectrum vero
quei byte dipendono anche dai tempi dei tasti: non esiste una sequenza
«giusta» da inseguire.

Il generatore sostitutivo tiene le stesse probabilità e toglie i rifiuti.

## Come funziona

La routine originale `$D2AD` fa due cose. Prima ottiene un byte mescolando
il byte precedente con due byte di memoria; poi lo riduce: lo dimezza
finché supera il doppio dell’ampiezza richiesta (al massimo 255) e
sottrae l’ampiezza. I chiamanti usano il valore assoluto.

Su 7,72 milioni di estrazioni dell’originale il byte ottenuto risulta
uniforme e mai uguale al precedente
([Statistiche del generatore](STATISTICHE-GENERATORE.md)). Il generatore
sostitutivo produce quel byte con un piccolo generatore proprio
(xorshift a 32 bit), scarta il valore uguale al precedente e applica la
stessa riduzione. Non legge memoria.

- Codice: `substituteDraw` e `substituteStream` in `src/random.mjs`;
  ramo `model === 'substitute'` in `src/runtime-random.mjs`.
- Stato: `world.random` tiene `model`, `seed` (ultimo byte) e `stream`
  (stato del generatore). Viaggia nei salvataggi.
- Il seme della partita decide tutta la sequenza: stesso seme e stessi
  comandi danno la stessa partita.
- I dieci punti di chiamata del motore restano quelli di prima: cambia
  solo da dove arriva il byte.

## Come si sceglie

- Nella pagina: menu «Caso», con «Sostitutivo» (predefinito) ed
  «Esatto (parziale)». Vale dal successivo Riavvia.
- Nel codice: opzione `random_model` di `Game` e `ClientSession`
  (`'exact'` o `'substitute'`). Il valore predefinito nel codice resta
  `'exact'`: i test di confronto con l’originale non cambiano.
- Un salvataggio conserva il modello con cui la partita è nata.

## Verifica

Strumenti: `tools/probe-substitute-coverage.mjs` gioca una serie di
comandi sul motore autonomo e conta ogni decisione casuale;
`tools/build-substitute-coverage.mjs` unisce i conteggi e li affianca alla
lista di controllo dell’originale. Esito in
`results/substitute-random/summary.json`.

Partite giocate: 2.112, con 152.788 comandi e
1.975.407 estrazioni. Sono le stesse diciannove serie di comandi
misurate sull’originale. Quindici serie hanno tutti i 128 semi; le quattro
più lunghe ne hanno 32, perché il motore autonomo impiega circa 10 ms per
estrazione.

### Comandi rifiutati

Con il generatore sostitutivo: 0 partite fermate
da un rifiuto, 0 interrotte da un errore.
Con il generatore esatto, su 48 partite di prova, 15 si fermavano per un
ingresso mancante.

### Quante estrazioni, serie per serie

Il numero di estrazioni dice se i personaggi fanno le stesse cose: ogni
decisione è un’estrazione.

| Serie | Partite | Estrazioni per partita | Nell’originale |
|---|---:|---:|---:|
| `fact-boundary/after-basil-inputs.txt` | 128 | 648 | 649 |
| `fact-boundary/user-natural-inputs.txt` | 128 | 635 | 634 |
| `natural-loss/meet-straker-inputs.txt` | 128 | 2469 | 2463 |
| `objects/inputs.txt` | 128 | 49 | 47 |
| `other-endings/restricted-basil-inputs.txt` | 128 | 470 | 469 |
| `other-endings/safe-absent-inputs.txt` | 128 | 423 | 422 |
| `random-statistics/greetings.txt` | 128 | 286 | 286 |
| `random-statistics/statements.txt` | 128 | 435 | 442 |
| `random-statistics/watson-hypothesis.txt` | 128 | 322 | 320 |
| `random-statistics/watson-reading-away.txt` | 128 | 799 | 800 |
| `random-statistics/watson-reading-present.txt` | 128 | 787 | 787 |
| `seed-and-saves/brown-prolonged-route.txt` | 96 | 4251 | 5155 |
| `seed-and-saves/brown-thursday-route.txt` | 32 | 4450 | 6027 |
| `seed-and-saves/watson-cab-route.txt` | 128 | 176 | 174 |
| `special-objects/clues-inputs.txt` | 128 | 42 | 39 |
| `special-objects/disguises-inputs.txt` | 128 | 70 | 68 |
| `victory-route/monday-corpse-to-cab.txt` | 128 | 909 | 907 |
| `victory-route/through-leatherhead-train.txt` | 32 | 3486 | 3603 |
| `victory-route/victoria-full-route.txt` | 32 | 6967 | 7485 |

### Regole a probabilità

17 regole su 17 viste sia passare sia fallire.

| Istruzione | Soglie viste | Estrazioni | Passa | Passa nell’originale |
|---|---|---:|---:|---:|
| `$E9A7` | 10 | 286 | 18,2% | 17,7% |
| `$E9B5` | 10 | 234 | 14,5% | 13,1% |
| `$E9C3` | 10 | 200 | 11,0% | 13,6% |
| `$E9CF` | 10 | 178 | 13,5% | 11,5% |
| `$ED4F` | 50 | 3.632 | 60,2% | 63,0% |
| `$ED6A` | 33 | 9.612 | 46,7% | 48,8% |
| `$ED71` | 50 | 5.123 | 62,3% | 62,9% |
| `$EDE1` | 20, 40, 60 | 154.366 | 53,2% | 53,6% |
| `$EDF0` | 20, 30, 80 | 64.430 | 53,1% | 53,8% |
| `$EDFC` | 50 | 58.070 | 61,0% | 61,5% |
| `$EE03` | 50 | 35.421 | 60,7% | 60,8% |
| `$F01C` | 10 | 413.440 | 14,8% | 14,9% |
| `$F02A` | 10 | 891 | 14,8% | 15,6% |
| `$F034` | 50 | 891 | 59,5% | 63,2% |
| `$F03B` | 50 | 530 | 60,4% | 64,8% |
| `$F0AA` | 20 | 1.026 | 31,2% | 31,3% |
| `$F0EE` | 20 | 1.021 | 31,3% | 32,1% |

Soglie e personaggi coincidono con l’originale per tutte le regole.

### Durate

8 durate variabili su 9 con tutti i valori. Altre 3 sono fisse
(`$E456`, `$EF34`, `$F004`): entrambi i motori chiamano il generatore con
ampiezza zero e ottengono sempre zero. Sono state raggiunte tutte e tre.

| Istruzione | Durata | Estrazioni | Valori visti | Mancano | Mancano nell’originale |
|---|---|---:|---:|---|---|
| `$E732` | 13 + 0…4 | 2.112 | 5 su 5 | — | — |
| `$E745` | 15 + 0…10 | 1.754 | 11 su 11 | — | — |
| `$E751` | 15 + 0…10 | 128 | 11 su 11 | — | — |
| `$EEAA` | 55 + 0…20 | 53 | 18 su 21 | 15, 16, 20 | 13, 15, 19 |
| `$F080` | 20 + 0…5 | 448 | 6 su 6 | — | — |
| `$F2BA` | 4 + 0…4 | 5.335 | 5 su 5 | — | — |
| `$F2D3` | 5 + 0…3 | 5.163 | 4 su 4 | — | — |
| `$F2FF` | 5 + 0…2 | 4.754 | 3 su 3 | — | — |
| `$F334` | 5 + 0…2 | 511 | 3 su 3 | — | — |

### Scelte di testo

| Testo | Estrazioni | Prima alternativa | Seconda |
|---|---:|---:|---:|
| `$67F7` | 65.270 | 32.662 | 32.608 |
| `$6918` | 25.794 | 12.397 | 13.397 |
| `$6D20` | 896 | 444 | 452 |
| `$6F54` | 8.025 | 3.972 | 4.053 |
| `$6F80` | 82 | 36 | 46 |

### Affermazioni fatte a Watson

| Punto | Soglia | Estrazioni | Sotto la soglia | Modello |
|---|---:|---:|---:|---:|
| `$BA92` | 50 | 5.120 | 59,0% | 60,2% |
| `$BA9D` | 70 | 4.608 | 75,1% | 75,8% |
| `$BB1D` | 25 | 9.423 | 36,8% | 36,7% |

### Punti che girano a ogni turno

| Punto | Estrazioni | Valori visti |
|---|---:|---:|
| encounter w15 | 15.310 | 16 su 16 |
| npc-night-rest w30 | 1.215 | 31 su 31 |
| watson-information w99 | 1.023.431 | 100 su 100 |

### Finali

Dove una serie può finire o proseguire, tutte e due le strade compaiono in
entrambi i motori. Nella serie lunga di Brown la partita si chiude in
entrambi al comando 120, oppure arriva al comando 202.

| Serie | Partite finite | Nell’originale |
|---|---:|---:|
| `seed-and-saves/brown-prolonged-route.txt` | 71 su 96 | 75 su 128 |
| `seed-and-saves/brown-thursday-route.txt` | 25 su 32 | 75 su 128 |
| `victory-route/through-leatherhead-train.txt` | 11 su 32 | 32 su 128 |
| `victory-route/victoria-full-route.txt` | 29 su 32 | 108 su 128 |

Le quote non sono confrontabili alla lettera: nell’originale le 128 partite
non sono indipendenti, perché semi diversi leggono in gran parte la stessa
memoria (nella serie di Brown finiscono tutte allo stesso comando e a
pochi minuti di distanza, o non finiscono). Il confronto dice che i due esiti
esistono in entrambi i motori, non con quale frequenza reale.

Per la serie di Brown la decisione che separa le due strade è stata poi
trovata: è la stessa nei due motori ([Il bivio nella serie di Brown](BIVIO-BROWN.md)).

## Differenze note

- **La sequenza non è quella dell’originale.** Stesso seme e stessi comandi
  danno una partita diversa da quella del programma del 1984. Chi vuole
  l’originale byte per byte usa il motore «Programma originale».
- **Durata di Basil a `$EEAA`.** Nel motore autonomo sono usciti
  18 valori su 21 in 53 estrazioni, compresi 13 e 19 che l’originale
  non ha mai mostrato in 393. Se l’originale non può darli, qui Basil può
  aspettare un numero di minuti che là non esiste; non è dimostrato né in
  un senso né nell’altro.
- **Dipendenza tra estrazioni consecutive.** L’originale mostra una debole
  dipendenza tra un byte e il successivo; il generatore sostitutivo no.
  Conta solo per il ricordo spontaneo (`$E686` seguita da `$E695`) e non è
  misurata.
- **Copertura per decisione, non per situazione.** Come per l’originale:
  ogni decisione ha dato i suoi esiti in almeno una situazione.

## Mappa della memoria

Nessun intervallo nuovo o cambiato: questo lavoro riguarda il motore
autonomo e non aggiunge conoscenza sulla memoria dell’originale.
