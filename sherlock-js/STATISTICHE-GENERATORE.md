# Statistiche del generatore casuale originale

Aggiornamento 22 dicembre 2026.

## Scopo

Prima di sostituire il generatore nel motore autonomo (strada C) serve
sapere come si comporta quello vero. La domanda non è «quali numeri escono
con un dato seed», ma: **che cosa vede il gioco**, in ogni punto in cui
chiede un numero, e con quale frequenza.

Il modello messo a confronto è il più semplice possibile: **tutta
l’aritmetica di `$D2AD` resta com’è; solo il byte mescolato, che
l’originale ricava dalla RAM, diventa un byte uniforme**.

## Come è stato misurato

`tools/probe-random-statistics.mjs` fa girare il programma originale sul
ponte JavaScript e, a ogni estrazione, annota chi ha chiamato, l’ampiezza
chiesta, il byte mescolato, il numero di tentativi e il risultato. Tiene
solo i conteggi. `tools/build-random-statistics.mjs` li unisce e li
confronta col modello; il risultato è `results/random-statistics/summary.json`.

| | |
|---|---:|
| Copioni di comandi | 16 (due anche senza grafica: 18 serie) |
| Seed per ogni serie | tutti i 128 che la macchina vera può dare (0–127) |
| Partite | 2.304 |
| Comandi eseguiti | 243.804 |
| Estrazioni | 4.690.016 |

I copioni sono quelli già in `results/` (via della vittoria, Brown fino a
giovedì, Leatherhead, finali alternativi, oggetti, travestimenti…) più due
nuovi in `results/random-statistics/`: `greetings.txt` (lo stesso saluto
ripetuto) e `statements.txt` (affermazioni fatte a Watson).

Per rifare tutto: per ogni copione, `node tools/probe-random-statistics.mjs
--corpus <file> --seeds 0-127 [--graphics off] --out <parte>.json`, poi
`node tools/build-random-statistics.mjs <parti>… --write`. Con otto
processi servono circa 50 minuti.

## Chi chiama il generatore

`$D2AD` ha un solo chiamante, `$D2A4`, che ne prende il valore assoluto:
**il segno non arriva mai al gioco**. `$D2A4` è chiamata da quattro punti e
da `$D29D`, la «percentuale» (assoluto di ampiezza 99, più 1), chiamata da
altri sei. In tutto **dieci punti**, trovati cercando i tre indirizzi in
tutta la memoria.

| Punto | Che cosa decide | Ampiezza | Estrazioni |
|---|---|---:|---:|
| `$E686` | percentuale < 50, richiamo spontaneo dei ricordi | 99 | 1.799.403 |
| `$F19A` | percentuale ≤ soglia della regola (`$A034`) | 99 | 1.854.614 |
| `$E695` | percentuale, quale ricordo richiamare | 99 | 714.132 |
| `$A6DC` | scelta tra alternative di testo | 1 | 151.106 |
| `$E552` | durata: base (`$A034`) + estrazione | 0, 2, 3, 4, 5, 10, 20 | 127.054 |
| `$9D08` | ricarica di un contatore: 30 + estrazione | 15 | 28.375 |
| `$BB1D` | percentuale < 25, affermazioni a Watson | 99 | 6.440 |
| `$BA9D` | percentuale < 70, affermazioni a Watson | 99 | 5.376 |
| `$9F03` | un parametro: `$F8` + estrazione | 30 | 3.516 |
| `$BA92` | percentuale < 50, affermazioni a Watson | 99 | **0** |

## Risultati

### 1. Il byte non è uniforme, ma di poco

Tutti i 256 valori escono. Il più raro esce il 92% delle volte attese, il
più frequente il 107%. Con 4,7 milioni di campioni la differenza è
statisticamente certa, ma è piccola.

Da dove vengono i byte letti: ROM 27%, codice e dati alti del programma
38%, parte bassa 16%, mondo salvato 11%, schermo 7%, variabili di sistema
e stack 1%.

### 2. Estrazioni consecutive non sono indipendenti

La differenza tra un byte e il successivo non è uniforme: alcune differenze
escono il doppio dell’atteso, altre due terzi. È l’effetto del cursore che
avanza di 256 in 256 su memoria strutturata. Due byte consecutivi uguali
non escono mai, per costruzione.

### 3. I tentativi ripetuti sono sei volte più frequenti

Il generatore riprova quando il nuovo byte è uguale al precedente. Con un
byte uniforme succederebbe nello 0,4% dei casi; nell’originale succede nel
2,5%, fino a 28 tentativi di fila, perché incontra zone di zeri. Il gioco
non lo vede: cambia solo di quanto avanza il cursore.

### 4. Gli esiti che il gioco vede coincidono col modello

È il risultato che conta. Per ogni punto di chiamata, la massima differenza
tra la quota osservata di un esito e quella del modello:

| Punto, ampiezza | Esiti possibili | Esiti visti | Differenza massima |
|---|---:|---:|---:|
| `$E686`, 99 | 100 | 100 | 0,08 punti |
| `$F19A`, 99 | 100 | 100 | 0,12 |
| `$E695`, 99 | 100 | 100 | 0,12 |
| `$BA9D`, 99 | 100 | 100 | 0,41 |
| `$BB1D`, 99 | 100 | 100 | 0,43 |
| `$A6DC`, 1 | 2 | 2 | 0,50 |
| `$9D08`, 15 | 16 | 16 | 1,2 |
| `$9F03`, 30 | 31 | 31 | 3,1 |
| `$E552`, 2 | 3 | 3 | 0,6 |
| `$E552`, 3 | 4 | 4 | 4,4 |
| `$E552`, 4 | 5 | 5 | 4,8 |
| `$E552`, 10 | 11 | 11 | 4,6 |
| `$E552`, 5 | 6 | 6 | 10,4 (896 estrazioni) |
| `$E552`, 20 | 21 | **16** | 13,2 (298 estrazioni) |

Nessun esito è uscito che il modello non preveda: non può, perché
l’aritmetica è la stessa.

Le soglie della regola `$F19A` (percentuale ≤ soglia):

| Soglia | Estrazioni | Superata | Modello |
|---:|---:|---:|---:|
| 10 | 537.853 | 14,6% | 14,8% |
| 20 | 175.339 | 30,1% | 30,5% |
| 30 | 27.389 | 44,5% | 45,3% |
| 33 | 36.669 | 48,7% | 47,7% |
| 40 | 468.168 | 53,1% | 53,1% |
| 50 | 420.065 | 61,3% | 60,9% |
| 60 | 84.345 | 69,1% | 68,8% |
| 80 | 104.786 | 84,4% | 84,4% |

### 5. La «percentuale» non è una percentuale

Il byte viene dimezzato finché supera 198, poi gli si toglie 99 e si
prende il valore assoluto. I valori bassi escono quindi più spesso: una
regola con soglia 50 passa nel 61% dei casi, non nel 50%; con soglia 10
nel 15%. È un comportamento dell’originale e il modello lo conserva,
perché conserva l’aritmetica. Un generatore «pulito» da 1 a 100 lo
cambierebbe.

### 6. Le scelte di testo sono solo cinque, tutte a due vie

In tutti i testi del gioco ci sono cinque punti di scelta casuale, ognuno
con due alternative. Tutti e cinque sono stati raggiunti ed entrambe le
alternative sono uscite, vicino a metà e metà (la più frequente, a
`$67F9`: 48.800 contro 48.115).

## Che cosa resta scoperto

1. **`$BA92` non è mai stata chiamata.** È un terzo test sulle affermazioni
   fatte a Watson (`$BA67`): si arriva lì quando `$BD51` riconosce
   l’affermazione e il bit 5 del terzo byte del record è spento. Il
   copione `statements.txt` raggiunge `$BA9D` e `$BB1D` ma non questa.
   Serve trovare l’affermazione che la attiva.
2. **`$E552` con ampiezza 20** (durata 55 + estrazione, un solo contesto):
   in 298 estrazioni sono usciti 16 dei 21 valori; mancano 13, 15, 17, 18
   e 19, ognuno atteso circa 9 volte. In quel punto del gioco la memoria
   letta è quasi sempre la stessa, quindi l’originale ha meno varietà del
   modello. La differenza è di pochi minuti di durata, non di tipo di
   comportamento, ma va detta: qui il modello può dare una durata che
   queste partite non hanno mai mostrato.
3. **Il contesto fine dei punti generici.** `$E552`, `$F19A`, `$E686` e
   `$E695` sono istruzioni dei programmi degli NPC: la sonda le distingue
   per parametri, non per regola e personaggio. La copertura «ogni regola
   di ogni NPC ha dato entrambi gli esiti» è il lavoro successivo.
4. **I copioni non sono il gioco intero.** Coprono le vie già studiate.
   Situazioni mai giocate non sono misurate.
5. **Le partite non sono indipendenti.** Stessi comandi con seed diversi
   leggono in gran parte la stessa memoria: i test statistici vanno letti
   come misure di grandezza, non come prove formali.

## Conseguenze per la strada C

- Il modello «aritmetica di `$D2AD` + byte uniforme» riproduce le frequenze
  degli esiti entro circa un punto percentuale dove i campioni sono molti.
- Va tenuto il divieto di due byte uguali di fila: fa parte dell’algoritmo.
- La dipendenza tra estrazioni consecutive non viene riprodotta. Può
  contare solo dove due estrazioni di fila decidono insieme un esito
  (`$E686` seguita da `$E695`); va misurata prima di dichiararla
  irrilevante.
- Nel motore autonomo il punto d’innesto esiste già: `src/random.mjs`
  contiene l’aritmetica e chiede i byte a un fornitore esterno.

## Mappa della memoria

Questa misura non aggiunge né modifica intervalli dell’atlante.
