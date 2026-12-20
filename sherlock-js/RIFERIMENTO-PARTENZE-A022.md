# Riferimento lessicale `$A022` nelle partenze dei personaggi

## Il limite

Nel percorso prolungato del seed 137 senza grafica
(`results/seed-and-saves/brown-prolonged-route.txt`), mercoledì alle 16:10 Watson
(attore 3) legge `$A022` = 26. Il motore lo dichiarava sconosciuto: dal
messaggio «Mrs Jones enters.» delle 14:04 di martedì il riferimento era revocato,
e nessun messaggio successivo lo ripubblicava.

L'ultimo testo prima della lettura è **«Mrs Jones goes south.»**, martedì 14:07,
durante `WAIT UNTIL 6PM`. Dopo seguono solo attese, fino alle 22:00 di mercoledì.

## La scrittura originale

La sonda `tools/probe-departure-reference.py` ripete l'intero percorso
nell'originale, senza patch, e osserva ogni esecuzione di `$A88C`
(`LD ($A022),DE`) e `$A8B5` (`LD ($A022),HL`), anche quando il valore non cambia.
Per ogni store conserva attore, tick, registri, indirizzi di ritorno e i glifi
stampati subito dopo. Segnala a parte ogni altra transizione della word.

- **6.710 store**, tutti fra il tick 1 e il tick 1807, **nessuna transizione non
  classificata**.
- L'ultimo store è `$A8B5` con `$081A` al tick 1807, in «Mrs Jones goes south.».
  `$081A` è la word principale del modello dell'azione 2 (SOUTH).
- Le due letture del generatore vedono quel valore: `$A022` = `$1A` (Watson,
  tick 3364, mercoledì 16:10) e `$A023` = `$08` (giardiniere, attore 8,
  tick 3456, mercoledì 17:40).

## Il formatter dell'annuncio

CA76 annuncia la partenza tramite A323 e A37D, che stampa il soggetto e poi le
parole del modello:

1. `$A39E` passa la prima word del modello (+6), il verbo `$038D`, stampato
   come «goes»;
2. `$A3A2` passa la word principale, la direzione;
3. i modelli delle direzioni hanno il bit 3 dei flag a zero: `$A3A5` salta a
   `$A3E2`, quindi nessun'altra parola del dizionario segue.

`$A880` toglie il contesto (`AND $0F`) e `$A887` memorizza il descrittore in
`$A88C`. La stampa della parola lo memorizza di nuovo, uguale, in `$A8B5`. Il punto
finale non è una parola del dizionario. **Il riferimento finale di una partenza
visibile è quindi la word del modello della direzione.**

Le cinque partenze visibili del percorso lo confermano tutte:

| Tick | Attore | Frase | `$A88C` | `$A8B5` | Modello |
|---|---|---|---|---|---|
| 152 | 2 | Inspector Lestrade goes south. | 081A | 081A | 081A |
| 157 | 4 | Chief Constable Straker goes west. | 0992 | 0992 | 0992 |
| 376 | 1 | The china man goes north. | 05C3 | 05C3 | 05C3 |
| 960 | 7 | Major Percival Ffoulkes goes north. | 05C3 | 05C3 | 05C3 |
| 1807 | 95 | Mrs Jones goes south. | 081A | 081A | 081A |

## Durata e partenze fuori scena

`$A887` legge `$5C3C`. Quando il canale è soppresso, come in una partenza fuori
scena, esce **prima** dello store. Dal tick 1807 a mercoledì 22:00 gli attori del mondo si
spostano di continuo fuori dalla vista di Holmes, ma l'originale non esegue
nessuno store. Il riferimento di Mrs Jones sopravvive così circa 26 ore di gioco
e due notti di attesa.

Il motore aveva già questa durata: una partenza fuori scena non tocca
`dictionaryReference`.

## Integrazione

`Text.directionalMovement` aggiunge alla traccia della frase un
`final-dictionary-reference` con il riferimento del modello della direzione.
Lo calcola `directionRejectionReference`, la stessa funzione del rifiuto
«YOU CANNOT GO …», che maschera già i metadati come `$A880`. La proiezione
del canale inferiore pubblica questo valore come ultimo riferimento del messaggio.
Non c'è alcuna costante: il valore viene dal modello estratto.

Valgono entrambi i chiamanti: il movimento di un personaggio visibile e
l'annuncio di relocazione del runtime NPC. Se la stessa azione produce poi un
«X enters.», quel messaggio non ricostruito revoca ancora il campo, come prima.
Fuori ambito restano «X goes through …» (azione 28, stampa anche il nome della
porta), «Mrs Jones enters.» e «Mrs Jones closes tricias front door.»: i loro
riferimenti finali (`$526E`, FRONT, per la porta) non sono modellati e restano
revocati.

## Risultato

Il confronto rigoroso del corpus prolungato passa da 528 a **550 checkpoint su
567, fino a mercoledì 19:20**: 8.694 estrazioni e 18.826 letture confrontate,
comprese le letture di `$A022` alle 16:10 e di `$A023` alle 17:40.

**Prossimo limite.** Al checkpoint 550 (mercoledì 19:30) il generatore legge
`$CB2A`, un byte che il motore non conosce ancora.

**Superato.** `$CB2A` è l'IY entrante ripubblicato dall'OPEN del giardiniere:
vedi [IY entrante nei corpi OPEN/CLOSE](IY-ENTRANTE-OPEN-CLOSE.md). Il corpus
ora coincide su tutti i 567 checkpoint.

## File

- Sonda: `tools/probe-departure-reference.py` → `results/departure-reference/evidence.json.gz`
- Verifica: `tools/verify-departure-reference.mjs` → `results/departure-reference/verification.json`
- Estratto: `tools/build-departure-reference-listing.py` → `results/departure-reference/departure-reference.asm`
  (61 istruzioni, 109 byte, riassemblati)
- Test: `test/departure-reference.test.mjs`; il confronto del corpus resta in
  `test/portman-low-stack.test.mjs` (`results/portman-low-stack/verification.json`).
- Atlante: solo affinamenti a `$A3A2` e `$A887`, nessun intervallo nuovo; i
  conteggi restano 40.035 / 305 / 1.260.
