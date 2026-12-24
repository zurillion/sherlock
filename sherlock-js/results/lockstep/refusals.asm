; Analisi offline Sherlock1984. Rami dei rifiuti attraversati dal confronto affiancato;nessuna CPU nel motore JS.

    ORG $B65F
; CODE: «Don’t be silly.» (6855) quando l’argomento atteso o il nome scritto è un letterale (ora o somma); altrimenti si prosegue in B678 con «I see no …»
    LD A,($A00F)                         ; $B65F 3a 0f a0 | A00F: classe del secondo argomento del modello; 5 e 6 sono ora e denaro.
    CP $05                               ; $B662 fe 05
    JR Z,$B671                           ; $B664 28 0b
    CP $06                               ; $B666 fe 06
    JR Z,$B671                           ; $B668 28 07
    LD A,($B173)                         ; $B66A 3a 73 b1 | B173: byte alto del nome del secondo gruppo; bit 7 = letterale.
    BIT 7,A                              ; $B66D cb 7f
    JR Z,$B678                           ; $B66F 28 07
    LD HL,$6855                          ; $B671 21 55 68
    CALL $A59F                           ; $B674 cd 9f a5
    RET                                  ; $B677 c9

    ORG $B6D6
; DATA: Due puntatori di lavoro della ricerca nel paesaggio: B6D6 = record della descrizione in esame, B6D8 = termini cercati (scritti in B716 e B701)
    DEFW $0000                           ; $B6D6 00 00
    DEFW $0000                           ; $B6D8 00 00

    ORG $B863
; CODE: Continuazione della ricerca riuscita (HL restituito in B20F): rientra nella scelta della regola C929
    JP $C929                             ; $B863 c3 29 c9

    ORG $C471
; DATA: Parole di stato dei rifiuti, una per bit di attributo: C471 quando il bit manca (UNLOCKED, EMPTY, OFF, CLOSED, DEAD), C481 quando c’è di troppo (LOCKED, FULL, ON, OPEN); zero = nessuna parola. C491 e C492 conservano, prima del corpo dell’azione, la stanza in A00A e quella dell’attore (CA25, CA2F), rilette in CAB3 e CB12
    DEFW $0930                           ; $C471 30 09
    DEFW $0000                           ; $C473 00 00
    DEFW $0288                           ; $C475 88 02
    DEFW $0000                           ; $C477 00 00
    DEFW $05EF                           ; $C479 ef 05
    DEFW $01BB                           ; $C47B bb 01
    DEFW $0225                           ; $C47D 25 02
    DEFW $0000                           ; $C47F 00 00
    DEFW $0517                           ; $C481 17 05
    DEFW $0000                           ; $C483 00 00
    DEFW $035F                           ; $C485 5f 03
    DEFW $0000                           ; $C487 00 00
    DEFW $05FF                           ; $C489 ff 05
    DEFW $060B                           ; $C48B 0b 06
    DEFW $0000                           ; $C48D 00 00
    DEFW $0000                           ; $C48F 00 00
    DEFW $0000                           ; $C491 00 00

    ORG $CB79
; CODE: Rifiuto per attributo: «THE DOOR IS CLOSED». CB79 = bit che non vanno (bit 7: tabella C481), CB7A = oggetto; CB7B è il ramo consegnato da C7A1
    DEFB $00                             ; $CB79 00
    DEFB $00                             ; $CB7A 00
; CODE: Rifiuto per attributo: ricerca della parola di stato e stampa
    LD A,($CB79)                         ; $CB7B 3a 79 cb
    BIT 7,A                              ; $CB7E cb 7f
    LD HL,$C471                          ; $CB80 21 71 c4
    JR Z,$CB88                           ; $CB83 28 03
    LD HL,$C481                          ; $CB85 21 81 c4
    OR $80                               ; $CB88 f6 80
    LD E,(HL)                            ; $CB8A 5e
    INC HL                               ; $CB8B 23
    LD D,(HL)                            ; $CB8C 56
    INC HL                               ; $CB8D 23
    RRCA                                 ; $CB8E 0f
    JR NC,$CB8A                          ; $CB8F 30 f9
    LD A,D                               ; $CB91 7a | Nessuna parola per quel bit: rifiuto generico CB58 («YOU CANNOT …»).
    OR E                                 ; $CB92 b3
    JR Z,$CB58                           ; $CB93 28 c3
    LD A,($CB7A)                         ; $CB95 3a 7a cb
    LD ($A034),A                         ; $CB98 32 34 a0
    LD HL,$6817                          ; $CB9B 21 17 68 | 6817: nome dell’oggetto + IS; A887 aggiunge la parola di stato.
    CALL $A59F                           ; $CB9E cd 9f a5
    CALL $A887                           ; $CBA1 cd 87 a8
    JP $A2A2                             ; $CBA4 c3 a2 a2

    ORG $CBBB
; CODE: «Sorry it is too dark.» (68D1), ramo consegnato da C9CE quando la regola chiede luce
    LD HL,$68D1                          ; $CBBB 21 d1 68
    CALL $A59F                           ; $CBBE cd 9f a5
    RET                                  ; $CBC1 c9

    ORG $D1DB
; CODE: CALL D1DB = chiamata indiretta a (HL), usata dalle regole delle informazioni in BA4E e BCFC
    JP (HL)                              ; $D1DB e9
