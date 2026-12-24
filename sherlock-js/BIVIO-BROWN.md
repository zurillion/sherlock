# Il bivio nella serie di Brown

Dossier del 23 dicembre 2026. Riguarda la serie di comandi
`results/seed-and-saves/brown-prolonged-route.txt`, giocata sul programma
originale e sul motore autonomo con il generatore sostitutivo.

## Risultato

La partita finisce al comando 120 oppure prosegue per **una sola
decisione casuale**: la prima estrazione della regola `$F0AA` nel
programma notturno del maggiore Ffoulkes. Se passa, la partita prosegue;
se fallisce, finisce. Vale in tutte le 128 partite di ciascun motore,
senza eccezioni.

| | Originale | Motore ricostruito |
|---|---:|---:|
| Partite | 128 | 128 |
| Prima estrazione passata, partita che prosegue | 53 | 32 |
| Prima estrazione fallita, partita finita al comando 120 | 75 | 96 |
| Eccezioni alla regola | 0 | 0 |

## Il meccanismo

Il programma del maggiore, da `$F0A4`:

1. `$F0A4` aspetta le 23.
2. `$F0AA` estrae una «percentuale» e la confronta con 20. Se non passa,
   ripete la stessa istruzione al turno successivo.
3. `$F0B1` lo sposta verso Slater Street; poi entra nella fumeria.

Ogni estrazione fallita lo fa arrivare un minuto più tardi.

| Estrazioni a `$F0AA` | Entra nella fumeria al comando | Esito |
|---:|---:|---|
| 1 | 115 (23:50) | confessa al comando 118, davanti a Holmes |
| 2 | 116 | Holmes esce al comando 119, prima della confessione |
| 3 | 117 | come sopra |
| 4 o più | 118 o dopo | come sopra |

Nella serie Holmes aspetta nella fumeria dalle 23:45 ed esce a sud alle
23:55 (comando 119). La confessione arriva tre comandi dopo l’ingresso del
maggiore: fa in tempo soltanto se lui parte al primo tentativo. Senza
confessione, verso l’una Lestrade chiede la prova della visita alla
fumeria e la partita finisce con il testo `$69BF`. Con la confessione, il
comando 120 arriva alle 7 di martedì e la serie continua.

Tutte le estrazioni di `$F0AA` cadono dentro il comando 110
(`WAIT UNTIL 11:45PM`): il bivio è già deciso prima che Holmes entri.

## La quota vera

Non è una proprietà del finale: è la probabilità che una regola con soglia
20 passi al primo colpo. Con un byte uniforme vale **30,5%** (78 casi su
256, perché la «percentuale» non è uniforme: vedi
[Statistiche del generatore](STATISTICHE-GENERATORE.md)).

| | Proseguono | Quota | Attese con il 30,5% |
|---|---:|---:|---:|
| Originale | 53 su 128 | 41% | 39 ± 5 |
| Motore ricostruito | 32 su 128 | 25% | 39 ± 5 |

- **Motore ricostruito:** 32 è a 1,3 scarti dal valore atteso, compatibile
  con il caso.
- **Originale:** 53 è a 2,7 scarti, ma le 128 partite non sono
  indipendenti: semi diversi leggono la stessa memoria e danno la stessa
  sequenza (per esempio i semi 4 e 7). Il campione vero è più piccolo di 128.
- **Su tutte le estrazioni di `$F0AA`** la quota di passaggi è 33,6%
  nell’originale (128 su 381) e 28,2% nel motore ricostruito (128 su 454).

La differenza tra i due motori vista prima (71 su 96 contro 75 su 128) non
indica quindi un comportamento diverso: la decisione è la stessa, con la
stessa soglia, lo stesso personaggio e lo stesso effetto.

## Il minuto in più o in meno: la porta di quercia

Aggiornamento 24 dicembre 2026. Il turno d’arrivo del maggiore non dipende
solo dal numero di estrazioni: arriva **un minuto prima quando trova già
aperta la «heavy oak door»** di casa sua, perché non spende il turno per
aprirla.

La porta di Sidmouth Street e quella tra l’ingresso e il salotto della
villa di Leatherhead sono **lo stesso oggetto** del gioco (entità 48): chi
la apre a Leatherhead la apre anche a Londra. Di solito chi passa la
richiude tre minuti dopo. Nel seme 127 del motore ricostruito il giardiniere
l’ha aperta alle 21:00 e non l’ha più richiusa; il maggiore, uscito alle
23:04, è passato alle 23:06 invece che alle 23:07.

Regola: entra nella fumeria alle 23:49 più il numero di estrazioni, un
minuto prima con la porta aperta. Vale in tutte le 256 partite.

| Estrazioni | Porta | Entra al comando | Originale | Motore ricostruito |
|---:|---|---:|---:|---:|
| 4 | chiusa | 118 | 9 | 12 |
| 4 | aperta | 117 | 0 | 1 (seme 127) |
| 5 | chiusa | 120 | 17 | 9 |
| 5 | aperta | 118 | 2 (semi 37 e 67) | 1 (seme 99) |

Succede quindi anche nell’originale. Con cinque estrazioni e la porta
aperta entra alle 23:53, in tempo per il comando 118; con la porta chiusa
alle 23:54, quando Holmes è già uscito. L’esito della serie non cambia in
nessuno dei quattro casi con la porta aperta.

## Cosa resta aperto

- **Ora del finale.** L’originale chiude tra l’01:02 e l’01:12, il motore
  ricostruito tra l’01:02 e l’01:14: stessi minuti più frequenti, code
  diverse. Dipende da altre estrazioni, non misurate qui.
- **`brown-thursday-route.txt`** ha gli stessi primi 120 comandi: vale lo
  stesso bivio. Le serie del percorso di vittoria sono in
  [I bivi nel percorso di vittoria](BIVI-PERCORSO-VITTORIA.md).

## Come rifarlo

```bash
node tools/probe-brown-fork.mjs --engine original --seeds 0-127 --out parti/originale.json
```

```bash
node tools/probe-brown-fork.mjs --engine rebuilt --seeds 0-127 --out parti/ricostruito.json
```

```bash
node tools/build-brown-fork.mjs parti
```

- La sonda gioca i primi 120 comandi e registra, per ogni partita, le
  estrazioni di `$F080` e `$F0AA`, il comando d’ingresso del maggiore,
  quello della confessione e quello di fine partita.
- Il riepilogo è `results/brown-fork/summary.json`, una riga per partita.
- `test/brown-fork.test.mjs` controlla la regola su tutte le 256 righe e
  rigioca dal vivo una partita per ramo sull’originale e una sul motore
  ricostruito.
- L’originale impiega circa 3 secondi a partita, il motore ricostruito
  circa 30.

L’atlante della memoria non cambia: `$F0A4` era già documentato.
