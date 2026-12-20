; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.

    ORG $CB2C
; CODE: Ponte delle regole: ricarica IX/IY da CB28..CB2B, chiama il corpo, salva IX/IY
    LD IX,($CB28)                        ; $CB2C dd 2a 28 cb
    LD IY,($CB2A)                        ; $CB30 fd 2a 2a cb | IY entrante del corpo: alle 19:21 di mercoledì vale E5D8, pubblicato da E5DF (attore 4) e ripubblicato dalle attese E5AA e da F198.
    CALL $CB40                           ; $CB34 cd 40 cb
    LD ($CB28),IX                        ; $CB37 dd 22 28 cb
    LD ($CB2A),IY                        ; $CB3B fd 22 2a cb | Dopo l OPEN DEA4 salva di nuovo E5D8: la cuoca (attore 9) legge CB2A=D8 nello stesso tick 3562.
    RET                                  ; $CB3F c9

    ORG $DEA4
; CODE: Corpo OPEN ordinario
    LD IX,($A013)                        ; $DEA4 dd 2a 13 a0 | OPEN del giardiniere alle 19:21: solo IX cambia (descrittore della porta da A013, 9098 per la porta 48); IY non è toccato. 116 corpi OPEN/CLOSE su 116 da mercoledì 15:00.
    SET 5,(IX+$05)                       ; $DEA8 dd cb 05 ee
    OR $01                               ; $DEAC f6 01
    RET                                  ; $DEAE c9

    ORG $DEB6
; CODE: Corpo CLOSE ordinario
    LD IX,($A013)                        ; $DEB6 dd 2a 13 a0 | Come OPEN: IX dal descrittore, IY entrante invariato.
    RES 5,(IX+$05)                       ; $DEBA dd cb 05 ae
    OR $01                               ; $DEBE f6 01
    RET                                  ; $DEC0 c9
