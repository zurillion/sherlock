# Vittoria senza grafica: il seed 137 fino a $6AF3

Aggiornamento 21 dicembre 2026.

## Il percorso

Il [percorso della vittoria](results/victory-route/victoria-full-route.txt)
è quello già verificato con grafica nativa (seed 0, 1 e 137). Qui viene
giocato con il seed 137, LOOK iniziale gratuito, 24 attori, **grafica
spenta dopo l’avvio** ($A011=0), tasti maiuscoli e MORE immediato. Nello
Spectrum la partita finisce mercoledì alle 20:12 con la vittoria **$6AF3**
(ingresso $9E74), in 3.218 checkpoint.
[Manifest](results/seed-and-saves/victoria-seed137-manifest.json),
[corpus dello Spectrum](results/seed-and-saves/victoria-seed137-native.json.gz).

Il corpus è generato da

    python3 tools/probe-murder-ending.py --seed 137 --every-minute \
      --manifest results/seed-and-saves/victoria-seed137-manifest.json \
      --output victoria137.json

con la grafica spenta dal manifest del percorso e poi compresso con mtime 0.

## Perché i limiti erano tanti e simili

Con la grafica accesa la stessa partita coincideva già. Senza grafica il JS
si fermava molto prima, lunedì alle 23:58. Quasi tutti i limiti avevano la
stessa causa: un produttore già dimostrato con la grafica accesa era
condizionato a `pictureWindow` solo perché era stato provato lì. Senza
grafica il JS non ricostruiva più il byte e il confronto si fermava alla
prima estrazione che lo leggeva.

Ogni condizione è stata tolta **solo** dopo una sonda dell’originale senza
grafica, che mostrasse lo stesso scrittore, lo stesso frame di $C388 e gli
stessi valori. Le condizioni non provate restano: la copula del cab di
polizia (frame $5D2C, cella $5D22) e «country» in $5D28.

## I limiti, in ordine

| Checkpoint | Ora | Cella letta | Ultimo scrittore nell’originale | Modifica del JS |
|---|---|---|---|---|
| 755 | Lun 23:58 | bitmap superiore | il NUL lessicale stampato sopra il residuo «arounD.» dopo I | `lexed()`: residuo senza condizione sulla grafica |
| 941 | Mar 04:02 | $5C0B | A9D7, «Watson enterS.»: 68ED lascia la parola nel buffer | cattura di 68ED all’arrivo senza condizione |
| 1056 | Mar 05:57 | $5C0C, $5C12 | A9D7, «The gardener goes west.» (tick 1288–1292): byte grezzi del soggetto | `directionalMovement` proietta il buffer anche per i soggetti comuni |
| 1440 | Mar 12:39 | $5D17 | C374, riga pulita dopo «Inspector» (frame $5D22) nel cambio del cab alle 12:28 | titolo del destinatario del resto senza condizione |
| 1469 | Mar 13:36 | arena $9779/$977A | B969: CLIMB INTO CAB di Mrs Jones fallisce, nessuna scrittura | l’iteratore della richiesta resta se l’azione singola fallisce |
| 1801 | Mar 19:33 | $5D1C | «The» della domanda del cocchiere alle 14:20 (6830/6C1B), frame $5D28 | `waitingCabbie` senza condizione |
| 2169 | Mer 01:55 | $5D1F | «The china man is in…» alle 22:42: BC del chiamante nel frame $5D22 | `briefIdentityCallerBC` senza condizione |
| 2627 | Mer 09:33 | $5D24 | «exits» nel frame $5D30 | traccia delle uscite brevi senza condizione |
| 2688 | Mer 10:51 | $5C13, $5D1F | qualificatore «inspector» grezzo; «The» della risposta a HAIL CAB (6BAC) | qualificatori come radici del dizionario; `waitingCabbie` include 6BAC |
| 2755 | Mer 12:22 | $5D20, $5D26 | «Watson climbs into the steam train.» alle 12:18: «steam» nel frame $5D2C | `trainBoarding` senza condizione |
| 2840 | Mer 13:50 | $5D21, $5D27 | descrizione del cab di polizia: riga pulita nel frame $5D2C, «country» nel frame $5D32 | `policeScan` frame-11 e coda della prosa senza condizione |
| 2927 | Mer 15:16 | $5D22, $5D28 | LOOK nel cab di polizia: spazio dopo «chronicle.» (frame $5D2E), riga pulita (frame $5D30) | due clausole di `policeScan` e lo spazio del LOOK |
| 2950 | Mer 15:39 | $A022 | riferimento finale della descrizione del cab di polizia | `final-dictionary-reference` senza condizione |
| 2962 | Mer 15:51 | $5D0F | «carrying» del LOOK nel cab di polizia, frame $5D1A | `policeLookCarrying` senza condizione |
| 3094 | Mer 18:03 | $5D24, $5D2A | A97C/A9C0: decodifica del chronicle portato alla fine del LOOK | `last-carried-dictionary-reference` senza condizione |

Dopo l’ultima modifica il confronto stretto coincide su **tutti i 3.218
checkpoint, fino alla vittoria $6AF3** di mercoledì alle 20:12.

## Tre regole nuove

Tre modifiche non tolgono soltanto una condizione.

**Byte grezzi dei soggetti comuni.** A9D7 scrive nel buffer $5C0B i byte
del dizionario: radice minuscola e suffisso maiuscolo. AA14 mette la
maiuscola solo stampando. «The gardener goes west.» lascia quindi
`gardener` in $5C0C. Il JS proiettava il buffer solo per i nomi propri.
Ora lo fa anche per gli altri soggetti delle partenze visibili, ma non
ricostruisce i loro frame di $C388.

**Qualificatori dei nomi propri.** Inspector, Mrs, Major, Percival sono
radici del dizionario come le altre: in tutto il corpus le 4.160
occorrenze sono minuscole nel buffer. Il JS segna come noti i byte del
qualificatore solo quando la parola del dizionario corrisponde alla parte
stampata e non ha suffisso.

**L’iteratore di una richiesta fallita.** Dopo l’azione richiesta, B966
chiama B191 e B969 fa `JR Z,$B9B4`. Se l’azione fallisce (Z), il salto
evita B973/B976 e il record conserva l’iteratore precedente. Con una
richiesta singola ($A01C=0) B9B8 torna a B9AC: il record viene liberato e
la routine esce con A=0. Una richiesta collettiva (ALL) azzera IX+2 e
riprende da B93E, quindi il JS mantiene il modello del cursore. Martedì
alle 13:36 Mrs Jones ripete CLIMB INTO CAB già dentro il cab: l’originale
non scrive 9779/977A, il cocchiere sì. L’atlante documentava già questo
salto («il cursore si salva soltanto dopo risoluzione riuscita»). Il JS
però scriveva l’iteratore anche dopo un fallimento, quando il nodo aveva
gruppi o l’azione era fra 21, 22, 29 e 30.
[Listato verificato](results/graphics-off-victory/request-iterator.asm).

## Prove

`tools/probe-graphics-off-victory.py` ripete il percorso nell’originale
senza patch, con la grafica spenta. Per ogni lettura casuale delle celle
$5C0B–$5C1A, $5D0C–$5D2D, $A022/$A023 e $9770–$978F registra l’ultimo
scrittore: tick, attore, PC, valore, frame di $C388 e glifo. I PUSH dello
stesso valore contano come scritture. Registra anche ogni passaggio da
B969, con il flag Z, $A01C e l’esecuzione di B973/B976, e ogni glifo con
A=0.

`tools/verify-graphics-off-victory.mjs` controlla ogni limite sulla sonda
e la regola di B969 su tutte le richieste del percorso. Poi rigioca il
corpus con il confronto stretto.
[Verifica](results/graphics-off-victory/verification.json),
[rapporto del corpus](results/seed-and-saves/victoria-seed137-verification.json).

### Risultati

- La sonda arriva alla vittoria $6AF3 mercoledì alle 20:12, come il corpus.
  Registra 82 letture delle celle osservate, 25 passaggi da B969 e un
  glifo con A=0.
- **Tutti i 15 limiti** hanno nell’originale l’ultimo scrittore atteso:
  PC, frame di $C388, glifo e valore.
- B969: **5 richieste singole fallite, nessuna passa da B973/B976; 20
  riuscite, tutte ci passano.** Nel percorso non ci sono richieste
  collettive.
- Il confronto stretto coincide su 3.218 checkpoint, con 9.099 estrazioni
  e 19.398 letture, attori, arena, bitmap superiore e inferiore e futuro
  dopo il caricamento.

La sonda registra una sola volta le scritture dello stesso valore fatte
dallo stesso PC nello stesso tick. Per $5D26 nel limite 2755 compare
quindi il PUSH DE di C38A sul glifo «t» di «the», non sulla «m» di
«steam». Il frame ($5D2C) e il valore (il byte basso del descrittore
$5C0B) sono gli stessi per tutta la frase.

## Cosa resta fuori

- La copula del cab di polizia (frame $5D2C → $5D22) e «country» in $5D28
  restano legate alla grafica: senza grafica non sono state lette.
- I soggetti comuni delle partenze proiettano il buffer, non i frame di
  $C388.
- Il nome di tre parole di Straker (frame $5D3C/$5D3E) resta fuori, come
  prima.

## File

- Sonda: `tools/probe-graphics-off-victory.py` → `results/graphics-off-victory/evidence.json.gz`
- Verifica: `tools/verify-graphics-off-victory.mjs --write` → `results/graphics-off-victory/verification.json`, `results/seed-and-saves/victoria-seed137-verification.json`
- Listato: `tools/build-request-iterator-listing.py` → `results/graphics-off-victory/request-iterator.asm`
- Test: `test/graphics-off-victory.test.mjs`, `test/natural-seeds.test.mjs`
