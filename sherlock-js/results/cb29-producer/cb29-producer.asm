; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.

    ORG $CB28
; DATA: IX e IY temporanei delle regole
    DEFB $00,$00,$00,$00                 ; $CB28 00 00 00 00 | Dati mutabili. Al3581 CB37 salva IX9997 dopo EB1B di Lestrade(attore2); le attese E5AA degli attori6 e104 lo ripubblicano; il giardiniere8 legge CB29=99.

    ORG $CB2C
; CODE: Chiamata del predicato/corpo e salvataggio degli indici
    LD IX,($CB28)                        ; $CB2C dd 2a 28 cb | Ingresso corpo: ricarica IX e IY salvati. EB1B sovrascrive IX, IY resta quello caricato.
    LD IY,($CB2A)                        ; $CB30 fd 2a 2a cb
    CALL $CB40                           ; $CB34 cd 40 cb
    LD ($CB28),IX                        ; $CB37 dd 22 28 cb | Salva IX anche per un test falso. Nessuna variazione di CB28..CB2B fuori da CB37/CB3B nelle 2844 chiamate osservate.
    LD ($CB2A),IY                        ; $CB3B fd 22 2a cb
    RET                                  ; $CB3F c9
    JP (HL)                              ; $CB40 e9

    ORG $DDB8
; CODE: Predicato DDB8 via CBA7 (non analizzato): IX osservato sul record della stanza dell argomento
    CALL $CBA7                           ; $DDB8 cd a7 cb | Natural3580: treni38/39/40 restituiscono il record della stanza dell’argomento(8509,84EB,84FF) con IY=DDBE. Non ancora proiettato nel motore JS.
    OR $01                               ; $DDBB f6 01
    RET                                  ; $DDBD c9

    ORG $DDBE
; DATA: Intestazione della regola DDBE: bit6 predicato, costo0, predicato DDB8
    DEFB $40,$00,$B8,$DD                 ; $DDBE 40 00 b8 dd

    ORG $DDC2
; CODE: Corpo DDC2: argomento in A01F, indici invariati
    LD A,($A034)                         ; $DDC2 3a 34 a0 | Il corpo non tocca IX/IY: il loro valore resta quello del predicato.
    LD ($A01F),A                         ; $DDC5 32 1f a0
    OR $01                               ; $DDC8 f6 01
    RET                                  ; $DDCA c9

    ORG $E5A8
; DATA: Intestazione dell’attesa di un tick
    DEFB $00,$10                         ; $E5A8 00 10

    ORG $E5AA
; CODE: Attesa di un tick: OR1 e ritorno, indici invariati
    OR $01                               ; $E5AA f6 01 | Non modifica IX/IY: ripubblica il risultato precedente(preserve in RuleResults).
    RET                                  ; $E5AC c9

    ORG $EB11
; DATA: Intestazione del test sul luogo della vendita
    DEFB $00,$00                         ; $EB11 00 00

    ORG $EB13
; CODE: EB11: fatto99A9 in IX, poi test comune
    LD IX,$99A9                          ; $EB13 dd 21 a9 99 | Stesso contratto di EB1B con il record99A9.
    JR $EB1F                             ; $EB17 18 06

    ORG $EB19
; DATA: Intestazione del test sul possesso dei piani
    DEFB $00,$00                         ; $EB19 00 00

    ORG $EB1B
; CODE: EB19: fatto9997 in IX e test del bit1 dei flag
    LD IX,$9997                          ; $EB1B dd 21 97 99 | Produttore di CB29=99: IX=9997 sempre, vero o falso. 144 casi controllati e 83 chiamate naturali.
    LD HL,$0000                          ; $EB1F 21 00 00
    AND A                                ; $EB22 a7
    BIT 1,(IX+$03)                       ; $EB23 dd cb 03 4e | Esito=bit1 del byte+3 del fatto; il record non cambia.
    RET                                  ; $EB27 c9
