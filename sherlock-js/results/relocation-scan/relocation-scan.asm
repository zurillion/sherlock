; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.

    ORG $C388
; CODE: Glifo del canale superiore: salva AF,BC,DE,HL del chiamante e lo stato della scansione sotto il frame di ingresso
    PUSH AF                              ; $C388 f5 | «Mrs Jones goes south.»: la s di Jones entra con SP=5D38, la s di goes con SP=5D3A. Il frame del verbo copre 5D2E..5D39.
    PUSH BC                              ; $C389 c5
    PUSH DE                              ; $C38A d5 | PUSH DE a frame-6: per il verbo salva il descrittore del buffer di parola 5C0B in 5D34/5D35.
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
    PUSH HL                              ; $C398 e5 | PUSH HL a frame-8: indirizzo video del glifo, 502B per la colonna 13 di goes, in 5D32/5D33.
    LD B,$08                             ; $C399 06 08
    LD A,(DE)                            ; $C39B 1a
    PUSH BC                              ; $C39C c5
    PUSH AF                              ; $C39D f5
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
    PUSH BC                              ; $C3B7 c5 | PUSH BC a frame-10: scansione finale (shift,1) in 5D30/5D31.
    PUSH AF                              ; $C3B8 f5 | PUSH AF a frame-12: flag dell ultima scansione e riga 8 del font in 5D2E/5D2F (5D2C/5D2D per il cognome). Le letture di giovedì risalgono qui, martedì 14:06.
    LD A,$08                             ; $C3B9 3e 08
    SUB C                                ; $C3BB 91
    LD C,A                               ; $C3BC 4f
    POP AF                               ; $C3BD f1
    LD B,$FF                             ; $C3BE 06 ff
    SLA A                                ; $C3C0 cb 27
    SLA B                                ; $C3C2 cb 20
    DEC C                                ; $C3C4 0d
    JR NZ,$C3C0                          ; $C3C5 20 f9
    LD C,A                               ; $C3C7 4f
    LD A,B                               ; $C3C8 78
    CPL                                  ; $C3C9 2f
    INC HL                               ; $C3CA 23
    AND (HL)                             ; $C3CB a6
    OR C                                 ; $C3CC b1
    LD (HL),A                            ; $C3CD 77
    DEC HL                               ; $C3CE 2b
    POP BC                               ; $C3CF c1
    INC DE                               ; $C3D0 13
    INC H                                ; $C3D1 24
    DJNZ $C39B                           ; $C3D2 10 c7
