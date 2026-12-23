# Le due estrazioni di fila dei ricordi di Watson

24 dicembre 2026.

## La domanda

Nel programma originale estrazioni consecutive non sono indipendenti: due
byte uguali di fila non escono mai e certe differenze sono più frequenti di
altre. Il generatore sostitutivo non riproduce questa dipendenza. Può
contare in un solo punto: `$E686` seguita subito da `$E695`, le uniche due
estrazioni di fila che decidono insieme un esito. La domanda era se lì
l’originale dia esiti con frequenze diverse dal modello, o non li dia
affatto.

## Che cosa decidono

Il codice è a `$E686–$E6BB`. A ogni turno di Watson:

1. `$E686` estrae una percentuale. Sotto 50 non succede niente.
2. Altrimenti `$E695` ne estrae una seconda. **Solo il valore 1** fa
   stampare il testo `$6F80` col primo fatto ricordato da Watson, se ne
   ricorda almeno uno. Ogni altro valore non stampa niente.

Quindi gli esiti visibili sono due: Watson richiama il primo ricordo,
oppure tace. Non c’è una scelta «quale ricordo»: il ciclo a `$E69D` esce
subito per ogni valore diverso da 1. La seconda percentuale vale 1 con due
byte su 256 (99 e 199); la prima passa con 102 byte su 256.

## La risposta

**La dipendenza non si vede.** La seconda estrazione dà 1 con la stessa
frequenza del modello, e dopo ognuno dei 102 byte che fanno passare la
prima.

Su tutte le 3.968 partite delle statistiche:

| | |
|---|---:|
| Seconde estrazioni (`$E695`) | 1.166.319 |
| Casi distinti | 190.918 |
| Con valore 1: sulle estrazioni | 0,808% |
| Con valore 1: sui casi distinti | 0,797% |
| Modello (2 byte su 256) | 0,781% |
| Byte della prima estrazione visti prima di un valore 1 | 102 su 102 |
| Seconde estrazioni dopo una prima che non passa | 0 |

Sui tre copioni in cui Watson ha o non ha ricordi (saluti, affermazioni,
ipotesi; 128 seed ciascuno), i due motori a confronto:

| | Originale | Motore sostitutivo | Modello |
|---|---:|---:|---:|
| Prime estrazioni | 33.536 | 33.536 | |
| Seconde ogni prima | 40,9% | 39,4% | 39,8% |
| Valore 1 ogni seconda | 0,75% (103) | 0,89% (118) | 0,78% |
| Richiami stampati | 57 | 82 | |

Nei saluti Watson non ricorda niente: il valore 1 esce (45 e 36 volte) e
nessuno dei due motori stampa. Con le affermazioni entrambi stampano ogni
volta che esce 1. Il motore sostitutivo stampa un po’ più spesso
dell’originale (82 contro 57), dentro l’oscillazione di un evento che
capita una volta ogni trecento turni.

Un richiamo si può rivedere sull’originale: copione `statements.txt`, seed
0, comando 77 (prima percentuale 73, seconda 1).

## Limite

Le frequenze sono misure di grandezza: le partite condividono molte
estrazioni. Quello che è dimostrato è che l’esito esiste in entrambi i
motori, con la stessa regola, e che la dipendenza tra le due estrazioni
non lo rende più raro né più frequente in modo misurabile.

## Per rifare

`node tools/probe-recall-pair.mjs --corpus <copione> --seeds 0-127
[--engine substitute] --out <parte>.json`, poi `node
tools/build-recall-pair.mjs <parti> <casi delle statistiche> --out
results/recall-pair/summary.json`. I casi delle statistiche sono quelli di
`probe-random-statistics.mjs --cases`.

## Mappa della memoria

Nessun intervallo nuovo o cambiato.
