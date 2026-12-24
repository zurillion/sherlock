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

Partite giocate: 2.432, con 212.556 comandi e
3.569.703 estrazioni. Sono le stesse diciannove serie di comandi
misurate sull’originale, ciascuna con tutti i 128 semi. Le quattro più
lunghe erano ferme a 32 o 96 semi finché il motore autonomo costava
58 ms per turno; ora ne costa 17
([stato](STATO-E-PROSSIMI-PASSI.md)).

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
| `seed-and-saves/brown-prolonged-route.txt` | 128 | 4218 | 5155 |
| `seed-and-saves/brown-thursday-route.txt` | 128 | 4797 | 6027 |
| `seed-and-saves/watson-cab-route.txt` | 128 | 176 | 174 |
| `special-objects/clues-inputs.txt` | 128 | 42 | 39 |
| `special-objects/disguises-inputs.txt` | 128 | 70 | 68 |
| `victory-route/monday-corpse-to-cab.txt` | 128 | 909 | 907 |
| `victory-route/through-leatherhead-train.txt` | 128 | 3463 | 3603 |
| `victory-route/victoria-full-route.txt` | 128 | 6892 | 7485 |

### Regole a probabilità

17 regole su 17 viste sia passare sia fallire.

| Istruzione | Soglie viste | Estrazioni | Passa | Passa nell’originale |
|---|---|---:|---:|---:|
| `$E9A7` | 10 | 888 | 14,6% | 17,7% |
| `$E9B5` | 10 | 758 | 13,7% | 13,1% |
| `$E9C3` | 10 | 654 | 13,2% | 13,6% |
| `$E9CF` | 10 | 568 | 13,7% | 11,5% |
| `$ED4F` | 50 | 9.453 | 60,6% | 63,0% |
| `$ED6A` | 33 | 25.795 | 47,2% | 48,8% |
| `$ED71` | 50 | 13.610 | 61,8% | 62,9% |
| `$EDE1` | 20, 40, 60 | 410.392 | 53,0% | 53,6% |
| `$EDF0` | 20, 30, 80 | 155.871 | 53,8% | 53,8% |
| `$EDFC` | 50 | 145.049 | 61,1% | 61,5% |
| `$EE03` | 50 | 88.599 | 60,7% | 60,8% |
| `$F01C` | 10 | 546.560 | 14,8% | 14,9% |
| `$F02A` | 10 | 1.749 | 16,0% | 15,6% |
| `$F034` | 50 | 1.749 | 60,3% | 63,2% |
| `$F03B` | 50 | 1.054 | 60,7% | 64,8% |
| `$F0AA` | 20 | 2.147 | 29,8% | 31,3% |
| `$F0EE` | 20 | 1.951 | 32,8% | 32,1% |

Soglie e personaggi coincidono con l’originale per tutte le regole.

### Durate

9 durate variabili su 9 con tutti i valori. Altre 3 sono fisse
(`$E456`, `$EF34`, `$F004`): entrambi i motori chiamano il generatore con
ampiezza zero e ottengono sempre zero. Sono state raggiunte tutte e tre.

| Istruzione | Durata | Estrazioni | Valori visti | Mancano | Mancano nell’originale |
|---|---|---:|---:|---|---|
| `$E732` | 13 + 0…4 | 2.432 | 5 su 5 | — | — |
| `$E745` | 15 + 0…10 | 2.074 | 11 su 11 | — | — |
| `$E751` | 15 + 0…10 | 128 | 11 su 11 | — | — |
| `$EEAA` | 55 + 0…20 | 146 | 21 su 21 | — | 13, 15, 19 |
| `$F080` | 20 + 0…5 | 768 | 6 su 6 | — | — |
| `$F2BA` | 4 + 0…4 | 9.766 | 5 su 5 | — | — |
| `$F2D3` | 5 + 0…3 | 9.211 | 4 su 4 | — | — |
| `$F2FF` | 5 + 0…2 | 7.889 | 3 su 3 | — | — |
| `$F334` | 5 + 0…2 | 1.338 | 3 su 3 | — | — |

### Scelte di testo

| Testo | Estrazioni | Prima alternativa | Seconda |
|---|---:|---:|---:|
| `$67F7` | 93.337 | 46.765 | 46.572 |
| `$6918` | 34.846 | 16.841 | 18.005 |
| `$6D20` | 1.536 | 768 | 768 |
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
| encounter w15 | 22.876 | 16 su 16 |
| npc-night-rest w30 | 2.550 | 31 su 31 |
| watson-information w99 | 1.870.455 | 100 su 100 |

### Finali

Dove una serie può finire o proseguire, tutte e due le strade compaiono in
entrambi i motori. Nella serie lunga di Brown la partita si chiude in
entrambi al comando 120, oppure arriva al comando 202.

| Serie | Partite finite | Nell’originale |
|---|---:|---:|
| `seed-and-saves/brown-prolonged-route.txt` | 96 su 128 | 75 su 128 |
| `seed-and-saves/brown-thursday-route.txt` | 96 su 128 | 75 su 128 |
| `victory-route/through-leatherhead-train.txt` | 46 su 128 | 32 su 128 |
| `victory-route/victoria-full-route.txt` | 120 su 128 | 108 su 128 |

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
- **Durata di Basil a `$EEAA`: non è una differenza.** Qui escono tutti
  i 21 valori; nella prima misura dell’originale ne mancavano tre, ma una
  misura mirata li ha trovati tutti ([La durata di Basil](DURATA-BASIL.md)).
- **Dipendenza tra estrazioni consecutive.** L’originale mostra una debole
  dipendenza tra un byte e il successivo; il generatore sostitutivo no.
  Poteva contare solo per il ricordo spontaneo (`$E686` seguita da
  `$E695`): misurata, non si vede ([dossier](RICORDI-SPONTANEI.md)).
- **Copertura per decisione.** Questa misura dice che ogni decisione ha
  dato i suoi esiti in almeno una situazione. Il confronto in situazioni
  generate a caso è in [Copertura per situazione](COPERTURA-PER-SITUAZIONE.md),
  che ha corretto molte regole dopo questa misura: le frequenze qui sopra
  non sono state rifatte.

## Mappa della memoria

Nessun intervallo nuovo o cambiato: questo lavoro riguarda il motore
autonomo e non aggiunge conoscenza sulla memoria dell’originale.
