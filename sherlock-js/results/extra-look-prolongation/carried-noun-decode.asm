; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.

    ORG $A8E0
; CODE: Prima lettera, ricerca del record e stampa della coda decodificata
    LD E,(IX+$00)                        ; $A8E0 dd 5e 00
    LD D,(IX+$01)                        ; $A8E3 dd 56 01
    LD A,D                               ; $A8E6 7a
    OR E                                 ; $A8E7 b3
    JR Z,$A8DB                           ; $A8E8 28 f1
    LD A,B                               ; $A8EA 78 | La lettera iniziale esce qui, prima della decodifica: la coda in 5C42 non la contiene.
    CALL $A9B7                           ; $A8EB cd b7 a9
    LD BC,$5DBF                          ; $A8EE 01 bf 5d
    ADD HL,BC                            ; $A8F1 09
    PUSH HL                              ; $A8F2 e5
    EX DE,HL                             ; $A8F3 eb
    ADD HL,BC                            ; $A8F4 09
    PUSH HL                              ; $A8F5 e5
    AND A                                ; $A8F6 a7
    SBC HL,DE                            ; $A8F7 ed 52
    POP HL                               ; $A8F9 e1
    PUSH AF                              ; $A8FA f5
    CALL $A95B                           ; $A8FB cd 5b a9 | Lascia il ritorno A8FE in 5D28/29 nel LOOK che termina con il chronicle portato.
    POP AF                               ; $A8FE f1
    JR NZ,$A8F5                          ; $A8FF 20 f4
    POP HL                               ; $A901 e1
    POP BC                               ; $A902 c1
    LD A,C                               ; $A903 79
    CP $50                               ; $A904 fe 50
    JR Z,$A91C                           ; $A906 28 14
    CP $40                               ; $A908 fe 40
    JR Z,$A919                           ; $A90A 28 0d
    CP $10                               ; $A90C fe 10
    LD A,($A034)                         ; $A90E 3a 34 a0
    JR Z,$A916                           ; $A911 28 03
    LD A,($A036)                         ; $A913 3a 36 a0
    AND A                                ; $A916 a7
    JR Z,$A91C                           ; $A917 28 03
    CALL $A92F                           ; $A919 cd 2f a9
    LD HL,$5C42                          ; $A91C 21 42 5c | Ciclo di stampa della coda da 5C42; HL avanza di un carattere per chiamata.
    LD A,(HL)                            ; $A91F 7e
    AND A                                ; $A920 a7
    JR Z,$A929                           ; $A921 28 06
    CALL $A9B7                           ; $A923 cd b7 a9
    INC HL                               ; $A926 23
    JR $A91F                             ; $A927 18 f6
    POP DE                               ; $A929 d1
    POP BC                               ; $A92A c1
    POP HL                               ; $A92B e1
    POP IX                               ; $A92C dd e1
    RET                                  ; $A92E c9

    ORG $A95B
; CODE: Decodifica del record del dizionario in 5C42
    PUSH BC                              ; $A95B c5 | PUSH BC: base del dizionario 5DBF in 5D26/27.
    LD IX,$5C42                          ; $A95C dd 21 42 5c
    INC HL                               ; $A960 23
    LD A,(HL)                            ; $A961 7e
    BIT 7,A                              ; $A962 cb 7f
    INC HL                               ; $A964 23
    JR Z,$A969                           ; $A965 28 02
    INC HL                               ; $A967 23
    INC HL                               ; $A968 23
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
    CALL $A990                           ; $A97C cd 90 a9 | Ritorno A97F in 5D24/25. A990 salva poi il record(DE=5F6A per chronicle) in 5D22/23.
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
    PUSH DE                              ; $A990 d5
    LD D,(HL)                            ; $A991 56
    INC HL                               ; $A992 23
    LD E,(HL)                            ; $A993 5e
    DEC HL                               ; $A994 2b
    LD A,C                               ; $A995 79
    AND A                                ; $A996 a7
    JR Z,$A9A0                           ; $A997 28 07
    SLA E                                ; $A999 cb 23
    RL D                                 ; $A99B cb 12
    DEC A                                ; $A99D 3d
    JR NZ,$A999                          ; $A99E 20 f9
    LD A,C                               ; $A9A0 79
    ADD A,$05                            ; $A9A1 c6 05
    CP $08                               ; $A9A3 fe 08
    JR C,$A9AA                           ; $A9A5 38 03
    SUB $08                              ; $A9A7 d6 08
    INC HL                               ; $A9A9 23
    LD C,A                               ; $A9AA 4f
    LD A,D                               ; $A9AB 7a
    POP DE                               ; $A9AC d1
    RRCA                                 ; $A9AD 0f
    RRCA                                 ; $A9AE 0f
    RRCA                                 ; $A9AF 0f
    AND $1F                              ; $A9B0 e6 1f
    ADD A,$60                            ; $A9B2 c6 60
    RET                                  ; $A9B4 c9

    ORG $A9B7
; CODE: Accodamento del carattere nel buffer della parola
    PUSH AF                              ; $A9B7 f5
    LD A,($A027)                         ; $A9B8 3a 27 a0
    AND A                                ; $A9BB a7
    JR NZ,$AA10                          ; $A9BC 20 52
    POP AF                               ; $A9BE f1
    PUSH AF                              ; $A9BF f5
    PUSH HL                              ; $A9C0 e5 | HL del chiamante: sull ultima lettera vale 5C42+lunghezza-2(5C49 per chronicle) e resta in 5D2A/2B.
    LD HL,($A9B5)                        ; $A9C1 2a b5 a9
    CP $20                               ; $A9C4 fe 20
    JR Z,$A9DF                           ; $A9C6 28 17
    CP $0D                               ; $A9C8 fe 0d
    JR Z,$A9DF                           ; $A9CA 28 13
    CP $22                               ; $A9CC fe 22
    JR Z,$A9DF                           ; $A9CE 28 0f
    CP $08                               ; $A9D0 fe 08
    JR NZ,$A9D7                          ; $A9D2 20 03
    DEC HL                               ; $A9D4 2b
    JR $A9D9                             ; $A9D5 18 02
    LD (HL),A                            ; $A9D7 77
    INC HL                               ; $A9D8 23
    LD ($A9B5),HL                        ; $A9D9 22 b5 a9
    POP HL                               ; $A9DC e1
    POP AF                               ; $A9DD f1
    RET                                  ; $A9DE c9
