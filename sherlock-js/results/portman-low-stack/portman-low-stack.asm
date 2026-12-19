; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.

    ORG $C2BA
; CODE: Canale superiore:ritorno a capo con scorrimento oppure glifo tramite C388
    PUSH HL                              ; $C2BA e5 | Tre PUSH del chiamante: nel nome «Mrs» di «and Mrs Jones» SP vale 5D2C,quindi HL,BC,AF scrivono 5D26..5D2B.
    PUSH BC                              ; $C2BB c5
    PUSH AF                              ; $C2BC f5
    LD HL,($C1F8)                        ; $C2BD 2a f8 c1
    LD A,($C1FA)                         ; $C2C0 3a fa c1
    LD C,A                               ; $C2C3 4f
    POP AF                               ; $C2C4 f1
    PUSH AF                              ; $C2C5 f5
    CP $0D                               ; $C2C6 fe 0d | CR: scorrimento C316 e contatore A019;un carattere stampabile salta a C2EE.
    JR NZ,$C2EE                          ; $C2C8 20 24
    LD A,($A019)                         ; $C2CA 3a 19 a0
    CP $0F                               ; $C2CD fe 0f
    JR NZ,$C2D6                          ; $C2CF 20 05
    CALL $C306                           ; $C2D1 cd 06 c3
    LD A,$FF                             ; $C2D4 3e ff
    INC A                                ; $C2D6 3c
    LD ($A019),A                         ; $C2D7 32 19 a0
    LD HL,$5020                          ; $C2DA 21 20 50
    LD C,$02                             ; $C2DD 0e 02
    CALL $C316                           ; $C2DF cd 16 c3
    LD A,($C128)                         ; $C2E2 3a 28 c1
    AND A                                ; $C2E5 a7
    LD A,$24                             ; $C2E6 3e 24
    JR Z,$C2F8                           ; $C2E8 28 0e
    LD A,$12                             ; $C2EA 3e 12
    JR $C2F8                             ; $C2EC 18 0a
    CALL $C388                           ; $C2EE cd 88 c3 | CALL C388 con SP=5D26:il glifo entra con SP=5D24 e salva i registri in 5D18..5D23.
    LD A,($C1F5)                         ; $C2F1 3a f5 c1
    DEC A                                ; $C2F4 3d
    JP Z,$C2CA                           ; $C2F5 ca ca c2

    ORG $A969
; CODE: Decodifica di una parola del dizionario nel buffer 5C0B
    PUSH AF                              ; $A969 f5
    AND $70                              ; $A96A e6 70
    JR Z,$A974                           ; $A96C 28 06
    INC IX                               ; $A96E dd 23
    SUB $10                              ; $A970 d6 10
    JR NZ,$A96E                          ; $A972 20 fa
    LD C,$00                             ; $A974 0e 00
    POP AF                               ; $A976 f1
    AND $0F                              ; $A977 e6 0f
    JR Z,$A986                           ; $A979 28 0b
    LD B,A                               ; $A97B 47
    CALL $A990                           ; $A97C cd 90 a9 | Ogni lettera decodificata chiama A990;nel giro breve SP vale 5D2E.
    LD (IX+$00),A                        ; $A97F dd 77 00
    INC IX                               ; $A982 dd 23
    DJNZ $A97C                           ; $A984 10 f6
    LD (IX+$00),$00                      ; $A986 dd 36 00 00
    LD A,C                               ; $A98A 79
    POP BC                               ; $A98B c1
    AND A                                ; $A98C a7
    RET Z                                ; $A98D c8
    INC HL                               ; $A98E 23
    RET                                  ; $A98F c9
    PUSH DE                              ; $A990 d5 | PUSH DE:la scrittura più bassa di «You go X.» e «You are in Y.» senza altro testo(5D2A/2B).
