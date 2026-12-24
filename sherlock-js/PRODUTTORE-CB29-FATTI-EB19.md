# Produttore di $CB29: il test di Lestrade sui piani

17 dicembre 2026. Continuazione del limite documentato in
[Treno, campagna e registri salvati](TRENO-CAMPAGNA-E-REGISTRI-SALVATI.md).

## Risultato

La variante con LOOK aggiuntivo (seed 1, grafica nativa, 24 attori)
coincide ora con l’originale su **tutti i 3.312 passi del corpus**, fino a
E nella stanza 30, mercoledì alle 20:13, senza finale. Il limite precedente
era il passo 3281 (SW alle 19:41), dove il giardiniere legge $CB29.

Il byte letto, 99 esadecimale, non viene dall’attesa $E5AA dell’attore
104: quell’attesa lo **ripubblica**. Il produttore è il corpo $EB1B della
regola $EB19 eseguito da Lestrade (attore 2) nello stesso tick 3581:

```
EB1B  LD IX,$9997      ; record del fatto "possesso dei piani"
EB1F  LD HL,$0000
EB22  AND A
EB23  BIT 1,(IX+$03)   ; esito = bit1 dei flag del fatto
EB27  RET
```

La regola $EB11 (luogo della vendita) entra a $EB13 con `LD IX,$99A9` e
salta allo stesso test. Nessuna delle due tocca IY né scrive nel record.
Il ponte $CB2C ricarica IX/IY, chiama il corpo e a $CB37/$CB3B salva IX e
IY **anche quando il test è falso**. Al tick 3581 il test è falso (Z=1):
Lestrade continua ad attendere i piani, ma IX=$9997 resta pubblicato.

## Catena osservata nell’originale

Sonda `tools/probe-cb29-producer.py`, dal checkpoint originale 3203
(`results/train-countryside-font/pre-wait-prompt.json.gz`). Registra
ogni ingresso $CB2C/$CB34 e ogni ritorno, accoppiati tramite SP, con
intestazione, IX/IY prima e dopo la ricarica, all’handler e dopo gli store.

| Tick | Attore | Ingresso | Regola/handler | Prima | Dopo |
|---|---|---|---|---|---|
| 3580 | 40 (treno) | CB34 | DDBE / DDB8 | 8FE8 · DDBE | 84FF · DDBE |
| 3580 | 40 | CB2C | DDBE / DDC2 | 84FF · DDBE | 84FF · DDBE |
| 3581 | 2 (Lestrade) | CB2C | F1D6 / F1D8 | 84FF · DDBE | 84FF · DDBE |
| 3581 | 2 | CB2C | **EB19 / EB1B** | 84FF · DDBE | **9997** · DDBE |
| 3581 | 6 | CB2C | E5A8 / E5AA | 9997 · DDBE | 9997 · DDBE |
| 3581 | 104 | CB2C | E5A8 / E5AA | 9997 · DDBE | 9997 · DDBE |
| 3581 | 8 (giardiniere) | — | lettura CB29 | 99 | — |

2.844 chiamate completate, nessuna variazione di $CB28–$CB2B fuori da
$CB37/$CB3B, un solo ritorno senza ingresso (la registrazione parte a
callback già aperto). File: `results/cb29-producer/chain.json` e
`bridge-chronology.json.gz`.

IY=$DDBE è l’intestazione della regola dei treni 38/39/40: il predicato
$DDB8 (CALL $CBA7) lascia IX sul record della stanza dell’argomento
(8509, 84EB, 84FF per le stanze 4, 1, 3) e il corpo $DDC2 non tocca gli
indici. Il giardiniere legge solo $CB29, quindi IY non serve a questa
estrazione. **$DDB8/$CBA7 non sono stati tradotti**: nel motore CB2A/CB2B
restano ignoti dopo il test sui fatti.

## Dove si perdeva il dato in JavaScript

`RuleResults.begin` non conosceva `unimplemented.EB19` e invalidava i due
puntatori. Le attese successive (`wait.tick`, caso preserve) ripubblicavano
quindi `[null, null]` e il generatore si fermava con `not_translated`.

Correzione in `src/rule-results.mjs`: `FACT_RULE_RECORDS` associa le due
regole al record del fatto che testano. `begin` restituisce un frame
`fact` e `finish` scrive `[record, IY precedente]`. Se IY entrante è
ignoto resta ignoto. Nessuna costante viene restituita al generatore:
$9997 e $99A9 sono le identità dei record dei fatti già usate dal corpo
della regola (`state.facts`), come gli indirizzi di stanze ed entità.

Non sono stati toccati né la revoca al ritorno al prompt né gli altri
callback ignoti: continuano a invalidare.

## Prove

- **Controllate:** `tools/probe-fact-rule-results.py`, 144 chiamate
  originali via $CB2C. Due regole, quattro coppie entranti (0000/0000,
  84FF/DDBE, 2468/1357, FFFF/FFFF), attori 2/8/104, sei valori del byte
  dei flag con bit1 spento e acceso. IX entrante sentinella 5A5A. Opcode
  invariati, nessun turno. Sempre IX=record, IY=entrante, esito=bit1,
  record invariato. Inoltre 83 chiamate naturali EB19/EB11 dal 3203 al
  3581, tutte coerenti. `results/cb29-producer/fact-rule-controls.json`.
- **JS isolato:** `test/cb29-fact-rule.test.mjs` riesegue i 144 casi sul
  motore, verifica IY ignoto conservato come ignoto e che un corpo non
  proiettato (F1F6) continui a revocare la proprietà.
- **Confronto rapido dal SAVE JS 3203:** stesso perimetro del test lungo
  (orologio, stanza, running, finale, contatore, finestra, SHA-256 video e
  attributi, ogni estrazione con letture) fino al passo 3311, con
  SAVE/LOAD al 3281 e confronto delle risposte e del mondo ricaricato.
- **Dall’avvio:** `test/native-picture-window.test.mjs` riproduce tutti i
  3.312 passi con otto SAVE/LOAD (aggiunto il 3281) e le regressioni seed
  0, 1, 137, ingresso anticipato e finali 693A.

Il perimetro non dimostra l’uguaglianza di ogni byte RAM: restano i limiti
dichiarati nella §4 dell’HANDOFF.md di allora (`git show d7f5a48:HANDOFF.md`).

## Atlante

Nuovo listato `results/cb29-producer/cb29-producer.asm` (23 istruzioni,
72 byte verificati contro block-10.bin). **Nuovo intervallo prima grigio:
$DDB8–$DDBD** (6 byte, predicato della regola DDBE, classificato da
esecuzione naturale; $CBA7 resta non analizzato). **Approfonditi**:
$CB28–$CB40, $DDBE–$DDCA, $E5A8–$E5AC, $EB11–$EB27.
Copertura: 40.035 documentati, 305 parziali, 1.260 sconosciuti.

## Prossimo limite

Il corpus termina al passo 3311 (E, stanza 30, mercoledì 20:13) senza
finale. Per proseguire serve un **prolungamento della partita originale**
con comandi naturali, registrato in un nuovo corpus, senza presupporre la
stessa vittoria delle altre storie. Primo candidato: attendere a Victoria
e osservare l’esito reale, poi confrontare il JS dal SAVE del 3311.
