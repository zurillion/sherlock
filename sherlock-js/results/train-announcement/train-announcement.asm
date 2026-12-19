; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.

    ORG $CBC2
; CODE: Notifica di arrivo:entità più esterna,attore corrente e testo compresso 68ED
    CP $FF                               ; $CBC2 fe ff | Chiamata da CAD0 con SP=5D66 quando il treno entra nella stanza di Holmes.
    RET Z                                ; $CBC4 c8
    AND A                                ; $CBC5 a7
    RET Z                                ; $CBC6 c8
    LD B,A                               ; $CBC7 47
    CALL $D495                           ; $CBC8 cd 95 d4
    LD C,A                               ; $CBCB 4f
    LD A,($A009)                         ; $CBCC 3a 09 a0
    CP C                                 ; $CBCF b9
    RET NZ                               ; $CBD0 c0
    LD A,$01                             ; $CBD1 3e 01
    LD ($5C3C),A                         ; $CBD3 32 3c 5c
    PUSH DE                              ; $CBD6 d5
    LD A,B                               ; $CBD7 78
    CALL $D237                           ; $CBD8 cd 37 d2
    LD A,(IX+$01)                        ; $CBDB dd 7e 01
    CP $FF                               ; $CBDE fe ff
    JR Z,$CBE5                           ; $CBE0 28 03
    LD B,A                               ; $CBE2 47
    JR $CBD7                             ; $CBE3 18 f2
    LD A,B                               ; $CBE5 78
    CALL $A4BC                           ; $CBE6 cd bc a4
    EX (SP),HL                           ; $CBE9 e3 | EX (SP),HL:il frame resta quello di CBC2,qualunque sia il contatore A019.
    LD A,($A036)                         ; $CBEA 3a 36 a0
    PUSH AF                              ; $CBED f5
    LD A,($9860)                         ; $CBEE 3a 60 98
    LD ($A036),A                         ; $CBF1 32 36 a0
    CALL $CC29                           ; $CBF4 cd 29 cc
    LD A,B                               ; $CBF7 78
    CALL $C821                           ; $CBF8 cd 21 c8
    JR NZ,$CC00                          ; $CBFB 20 03
    POP AF                               ; $CBFD f1
    POP HL                               ; $CBFE e1
    RET                                  ; $CBFF c9
    POP AF                               ; $CC00 f1
    LD ($A036),A                         ; $CC01 32 36 a0
    CALL $CC29                           ; $CC04 cd 29 cc
    CALL $A59F                           ; $CC07 cd 9f a5 | A59F stampa 68ED:A887 svuota articolo e qualificatore a SP5D28,A5ED il nome a5D36,«enters.» esce a5D3C.
    RET                                  ; $CC0A c9

    ORG $C388
; CODE: Glifo:registri salvati sotto il frame di ingresso
    PUSH AF                              ; $C388 f5 | PUSH AF:flag di CP 0D e codice dell ultima lettera(5D26/27 per la «m» di «steam»).
    PUSH BC                              ; $C389 c5 | PUSH BC:shift della colonna e lunghezza residua 1(5D24/25).
    PUSH DE                              ; $C38A d5 | PUSH DE:buffer della parola 5C0B,oppure 5A20 nella pulizia della riga(5D22/23).
    PUSH HL                              ; $C38B e5
    LD L,A                               ; $C38C 6f
    LD H,$00                             ; $C38D 26 00
    ADD HL,HL                            ; $C38F 29
    ADD HL,HL                            ; $C390 29
    ADD HL,HL                            ; $C391 29
    LD DE,$3C00                          ; $C392 11 00 3c
    ADD HL,DE                            ; $C395 19
    EX DE,HL                             ; $C396 eb
    POP HL                               ; $C397 e1
    PUSH HL                              ; $C398 e5 | PUSH HL:indirizzo video del glifo(5D20/21;5D2E/2F per il nome).
    LD B,$08                             ; $C399 06 08
    LD A,(DE)                            ; $C39B 1a
    PUSH BC                              ; $C39C c5 | PUSH BC senza byte a cavallo:shift 0 e B=1(5D36/37 nella partenza).
    PUSH AF                              ; $C39D f5 | PUSH AF senza byte a cavallo:flag e riga 7 del font(5D34/35 nella partenza).
    DEC C                                ; $C39E 0d
    INC C                                ; $C39F 0c
    LD B,$FF                             ; $C3A0 06 ff
    JR Z,$C3AB                           ; $C3A2 28 07
    SRL A                                ; $C3A4 cb 3f
    SRL B                                ; $C3A6 cb 38
    DEC C                                ; $C3A8 0d
    JR NZ,$C3A4                          ; $C3A9 20 f9
    LD C,A                               ; $C3AB 4f
    LD A,B                               ; $C3AC 78
    CPL                                  ; $C3AD 2f
    AND (HL)                             ; $C3AE a6
    OR C                                 ; $C3AF b1
    LD (HL),A                            ; $C3B0 77
    POP AF                               ; $C3B1 f1
    POP BC                               ; $C3B2 c1
    DEC C                                ; $C3B3 0d
    INC C                                ; $C3B4 0c
    JR Z,$C3D0                           ; $C3B5 28 19
    PUSH BC                              ; $C3B7 c5 | PUSH BC dell ultima scansione:shift e B=1(5D2C/2D per la «n» di «train»).
    PUSH AF                              ; $C3B8 f5 | PUSH AF dell ultima scansione:flag e riga 7 del font(5D2A/2B).
