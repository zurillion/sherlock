# IY entrante nei corpi OPEN/CLOSE: il limite `$CB2A` a Portman Street

## Il limite

Nella partita del seed 137 senza grafica
(`results/seed-and-saves/brown-prolonged-route.txt`), mercoledì alle 19:21
(tick 3562, checkpoint 550 che termina alle 19:30) la cuoca (attore 9) estrae
un numero casuale leggendo `$CB2A`=`$D8`. `$CB2A/$CB2B` è il puntatore IY che il
ponte delle regole salva in `$CB3B` (vedi
[Risultati delle regole](RISULTATI-DELLE-REGOLE-CB28.md)). Il motore JS non lo
conosceva.

## La catena originale

La sonda `tools/probe-cb2a-portman.py` ripete il percorso nell'originale senza
patch. Dal primo prompt o dalla prima continuazione da mercoledì 15:00 (tick
3300) fino alla lettura registra ogni chiamata a `$CB2C`/`$CB34`: intestazione,
IX/IY prima della ricarica, all'handler, al ritorno, e le word salvate.
Risultato: **9.452 chiamate**, nessuna transizione di `$CB28..$CB2B` fuori dagli
store del ponte e nessun ritorno senza ingresso.

Nello stesso tick 3562:

| Attore | Ingresso | Handler | IY caricato | IY restituito | `$CB28..$CB2B` dopo |
|---|---|---|---|---|---|
| 4 | CB34 | E5DF (stessa stanza) | E5D8 | E5D8 | `dc8c d8e5` |
| 6 | CB2C | E5AA (attesa) | E5D8 | E5D8 | invariato |
| 104 | CB2C | E5AA (attesa) | E5D8 | E5D8 | invariato |
| 8 | CB2C | F19A (F198) | E5D8 | E5D8 | invariato |
| 8 | CB2C | DEA4 (OPEN porta 48) | E5D8 | E5D8 | `9890 d8e5` |

Subito dopo la cuoca legge `$CB2A`: è il byte basso di `$E5D8`, l'intestazione
del predicato `entity.samePlace` eseguito da Straker (attore 4).

Il corpo OPEN ordinario è:

```
DEA4  LD IX,($A013)    ; descrittore della porta risolta (9098, porta 48)
DEA8  SET 5,(IX+$05)
DEAC  OR $01
DEAE  RET
```

CLOSE (`$DEB6`) è identico con `RES`. Nessuno dei due tocca IY. `$CB2C` ricarica
IY da `$CB2A` prima del corpo e `$CB3B` lo salva di nuovo, quindi il corpo
**ripubblica l'IY entrante**. Lo confermano tutti i **116 corpi OPEN/CLOSE su
116** della finestra: cuoca e giardiniere, porte 45–50.

## Perché il JS lo perdeva

`RuleResults.ordinaryAction` sapeva già che un OPEN/CLOSE riuscito lascia
IX=descrittore e IY=entrante, «se posseduto». Ma per le azioni NPC
`NpcRuntime.action` revoca i risultati prima del preflight, e `Game.execute`
catturava come IY entrante il valore già revocato. Fra la revoca e il corpo,
qui, non avviene nessuna chiamata al ponte, quindi il corpo ricarica il valore di
prima della revoca.

## Integrazione

`NpcRuntime.action` conserva le word di prima della revoca e le passa a
`Game.execute` come `enteringResults`, **solo se nessuna chiamata modellata le
ha cambiate nel frattempo**. Il controllo usa un contatore delle scritture di
`RuleResults`, che non viene salvato. `Game.execute` le usa solo se i
risultati sono ancora revocati. Decide sempre il corpo che cosa pubblicare:
oggi solo il ramo OPEN/CLOSE `$DE9D`/`$DEAF` legge l'IY entrante. Gli altri
callback ignoti continuano a revocare, e un'azione rifiutata non stabilisce
alcun valore.

## Risultato

Il confronto rigoroso del corpus prolungato copre ora **tutti i 567 checkpoint,
fino a mercoledì alle 22:00**: 9.039 estrazioni e 19.568 letture. Il corpus
finisce lì senza finale. Il prossimo limite richiede di prolungare ancora il
percorso o di provarne altri.

**Superato.** Il percorso prolungato fino a giovedì alle 13:00 coincide su
tutti i 663 checkpoint: vedi [Frame delle partenze visibili](FRAME-PARTENZE-VISIBILI.md).

## File

- Sonda: `tools/probe-cb2a-portman.py` → `results/cb2a-portman/bridge-chronology.json.gz`, `chain.json`
- Verifica: `tools/verify-cb2a-portman.mjs` → `results/cb2a-portman/verification.json`
- Estratto: `tools/build-cb2a-portman-listing.py` → `results/cb2a-portman/cb2a-portman.asm`
  (14 istruzioni, 42 byte, riassemblati)
- Test: `test/cb2a-portman.test.mjs`; il confronto del corpus è in
  `test/portman-low-stack.test.mjs`.
- Atlante: solo affinamenti a `$CB3B` e `$DEA4`, nessun intervallo nuovo; i
  conteggi restano 40.035 / 305 / 1.260.
