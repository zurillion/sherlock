; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.

    ORG $A37D
; CODE: Formatter del modello di azione (annuncio CA76/A323 di una partenza)
    XOR A                                ; $A37D af
    LD ($A028),A                         ; $A37E 32 28 a0
    LD A,($A35D)                         ; $A381 3a 5d a3
    CALL $A2B1                           ; $A384 cd b1 a2
    PUSH HL                              ; $A387 e5
    POP IX                               ; $A388 dd e1
    PUSH HL                              ; $A38A e5
    CALL $A2BD                           ; $A38B cd bd a2
    CALL $C493                           ; $A38E cd 93 c4
    CALL $C4B2                           ; $A391 cd b2 c4
    POP HL                               ; $A394 e1
    LD A,($A01D)                         ; $A395 3a 1d a0
    LD C,A                               ; $A398 4f
    PUSH HL                              ; $A399 e5
    LD DE,$0006                          ; $A39A 11 06 00
    ADD HL,DE                            ; $A39D 19
    CALL $A880                           ; $A39E cd 80 a8 | Prima word del modello (+6): il verbo, 038D in tutte e cinque le partenze, stampato come «goes».
    POP HL                               ; $A3A1 e1
    CALL $A880                           ; $A3A2 cd 80 a8 | Word principale del modello: per le direzioni il riferimento della direzione (SOUTH 081A, WEST 0992, NORTH 05C3).
    BIT 3,C                              ; $A3A5 cb 59 | C=A01D, flag del modello: per le direzioni il bit 3 è zero: salto a A3E2, nessuna altra parola del dizionario.
    JR Z,$A3E2                           ; $A3A7 28 39
    BIT 5,C                              ; $A3A9 cb 69
    CALL NZ,$A880                        ; $A3AB c4 80 a8
    LD A,($A01E)                         ; $A3AE 3a 1e a0

    ORG $A880
; CODE: Parola del modello: descrittore in DE, store in A022/A023 e stampa
    LD E,(HL)                            ; $A880 5e
    INC HL                               ; $A881 23
    LD A,(HL)                            ; $A882 7e
    INC HL                               ; $A883 23
    AND $0F                              ; $A884 e6 0f | AND 0F: il contesto del modello è tolto prima dello store.
    LD D,A                               ; $A886 57
    LD A,($5C3C)                         ; $A887 3a 3c 5c | 5C3C zero (canale soppresso, partenza fuori scena): ritorno prima dello store, A022 resta invariato.
    AND A                                ; $A88A a7
    RET Z                                ; $A88B c8
    LD ($A022),DE                        ; $A88C ed 53 22 a0 | Primo store: il descrittore della direzione, prima che «goes » sia stampato.
    LD A,D                               ; $A890 7a
    AND $0F                              ; $A891 e6 0f
    OR E                                 ; $A893 b3
    RET Z                                ; $A894 c8
    PUSH IX                              ; $A895 dd e5
    PUSH HL                              ; $A897 e5
    PUSH BC                              ; $A898 c5
    PUSH DE                              ; $A899 d5
    LD A,$20                             ; $A89A 3e 20
    CALL $A9B7                           ; $A89C cd b7 a9
    LD A,D                               ; $A89F 7a
    AND $F0                              ; $A8A0 e6 f0
    LD C,A                               ; $A8A2 4f
    CP $70                               ; $A8A3 fe 70
    LD A,$01                             ; $A8A5 3e 01
    JR NZ,$A8AC                          ; $A8A7 20 03
    LD ($A026),A                         ; $A8A9 32 26 a0
    LD A,D                               ; $A8AC 7a
    AND $0F                              ; $A8AD e6 0f
    LD D,A                               ; $A8AF 57
    EX DE,HL                             ; $A8B0 eb
    PUSH HL                              ; $A8B1 e5
    LD A,H                               ; $A8B2 7c
    OR C                                 ; $A8B3 b1
    LD H,A                               ; $A8B4 67
    LD ($A022),HL                        ; $A8B5 22 22 a0 | Secondo store, stesso valore: ultimo prima della lettura di Watson (A022=1A) e del giardiniere (A023=08).
    POP HL                               ; $A8B8 e1
