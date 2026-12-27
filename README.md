# Sherlock · ZX Spectrum

Ricostruzione in JavaScript di **Sherlock** (Melbourne House, ZX Spectrum) a
partire dallo studio del programma originale. La versione web esegue nel browser
le regole ricostruite; il gioco originale, in un emulatore, serve da riferimento
e si può giocare accanto alla ricostruzione.

- [Gioca](https://zurillion.github.io/sherlock/)
- [Gioca la versione illustrata, in costruzione](https://zurillion.github.io/sherlock/?engine=illustrated)
- [Esplora la mappa della memoria](https://zurillion.github.io/sherlock/src/memory.html)
- [Stato e cose da fare](sherlock-js/STATO-E-PROSSIMI-PASSI.md)
- [Guida per chi riprende il lavoro](HANDOFF.md)

## A che punto è

Il gioco ricostruito si gioca dall’inizio ai finali, con tutti i personaggi
attivi. Le sue regole sono state confrontate con l’originale comando per comando
in 875 prove, senza differenze; restano sei casi limite, quasi tutti guasti
dell’originale, [descritti uno per uno](sherlock-js/DIFETTI-ORIGINALE-E-RICOSTRUZIONE.md).
Non è una prova per ogni situazione possibile: metodo e limiti sono in
[Copertura per situazione](sherlock-js/COPERTURA-PER-SITUAZIONE.md).

La pagina offre tre motori:

| Motore | Che cos’è |
| --- | --- |
| Nuovo · JavaScript autonomo | La ricostruzione, senza codice Z80 |
| Originale · Z80 con ponte | Il programma originale emulato, nella pagina moderna |
| Originale · ZX Spectrum fedele | Il programma originale su uno Spectrum emulato, con tastiera e schermo |

## Contenuto

| Percorso | Contenuto |
| --- | --- |
| `sherlock-js/` | Il gioco, l’emulatore, la documentazione, i test e le prove |
| `sherlock-analisi/` | Decoder, strumenti Python, disassemblati e analisi |
| `Foggy London/` | Documentazione e sorgenti di uno strumento di ispezione dell’epoca |
| `skoolkit-10.1/` | Strumenti usati per l’analisi |
| TAP, TZX e manuale | Materiali originali di riferimento |

I materiali originali e gli strumenti di terzi conservano i rispettivi diritti
e licenze; la copia di SkoolKit include il proprio file `COPYING`.

## Avvio locale

Serve Node.js 20 o successivo, senza pacchetti da installare.

```sh
cd sherlock-js
npm start
```

Poi aprire `http://127.0.0.1:8768/`. Tutti e tre i motori girano nel browser: il
server distribuisce soltanto file. Salvataggi e cronologia restano nel browser o
nei file esportati.

## Test e pubblicazione

```sh
cd sherlock-js
node --test --test-concurrency=2 test/*.test.mjs
npm run build:pages
```

La suite completa richiede una decina di minuti. Il secondo comando genera
`_site/` (escluso da Git): gioco e mappa alla radice, e una copia dei file
tracciati sotto `archivio/`, elencati nel
[manifest](https://zurillion.github.io/sherlock/archivio/manifest.json). Le immagini
illustrate non hanno una seconda copia: il manifest rimanda a quelle del sito.

Ogni push su `main` pubblica subito su GitHub Pages (`.github/workflows/pages.yml`).
I test su GitHub partono solo su richiesta: `gh workflow run tests.yml`.
