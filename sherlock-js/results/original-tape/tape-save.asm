
    ORG $9FD4
; DATA: IY del ciclo principale conservato da SAVE (B0E4) e ripreso dopo LOAD (B0DF). Sta dentro il blocco 840B-A01E, quindi viaggia sul nastro
    DEFB $00,$00                         ; $9FD4 00 00

    ORG $C040
; CODE: SAVE su cassetta: messaggio, intestazione di 17 byte, pausa, blocco dati, poi verifica dell intestazione
    LD HL,$09A2                          ; $C040 21 a2 09 | HL=09A2: testo ROM «Start tape, then press any key.» stampato da C1C0, che poi attende un tasto (C415).
    CALL $C1C0                           ; $C043 cd c0 c1
    LD ($C109),DE                        ; $C046 ed 53 09 c1 | Lunghezza del blocco (DE=1C14 da B0EE) nel campo lunghezza dell intestazione.
    LD ($C10B),IX                        ; $C04A dd 22 0b c1 | Indirizzo di partenza (IX=840B) nel campo parametro 1.
    LD IX,$C0FE                          ; $C04E dd 21 fe c0
    LD DE,$0011                          ; $C052 11 11 00
    XOR A                                ; $C055 af
    CALL $04C2                           ; $C056 cd c2 04 | ROM SA-BYTES con A=00: scrive l intestazione di 17 byte da C0FE.
    LD B,$32                             ; $C059 06 32 | Cinquanta HALT: un secondo di pausa tra intestazione e dati. Servono gli interrupt abilitati dal ritorno di SA-BYTES.
    HALT                                 ; $C05B 76
    DJNZ $C05B                           ; $C05C 10 fd
    DI                                   ; $C05E f3
    LD DE,($C109)                        ; $C05F ed 5b 09 c1
    LD IX,($C10B)                        ; $C063 dd 2a 0b c1
    LD A,$FF                             ; $C067 3e ff
    CALL $04C2                           ; $C069 cd c2 04 | ROM SA-BYTES con A=FF: scrive i 7188 byte 840B-A01E.
    DI                                   ; $C06C f3
    LD HL,$C0A5                          ; $C06D 21 a5 c0 | «REWIND TAPE» e poi il frammento ROM 09AC «, then press any key.».
    CALL $C1CB                           ; $C070 cd cb c1
    LD HL,$09AC                          ; $C073 21 ac 09
    CALL $C1C0                           ; $C076 cd c0 c1
    LD IX,$C0FE                          ; $C079 dd 21 fe c0
    LD DE,$0011                          ; $C07D 11 11 00
    LD A,$00                             ; $C080 3e 00
    AND A                                ; $C082 a7
    CALL $0556                           ; $C083 cd 56 05 | ROM LD-BYTES senza carry: VERIFY dell intestazione appena scritta. Se fallisce va a C098.
    JR NC,$C098                          ; $C086 30 10
    AND A                                ; $C088 a7 | AND A azzera il carry: anche il blocco dati a C093 viene verificato, non caricato.

    ORG $C098
; CODE: Errore di nastro: messaggio e attesa di un tasto, ritorno senza carry
    DI                                   ; $C098 f3 | «TAPE ERROR» e il frammento ROM 09B2 « press any key.»; C1C0 lascia il carry azzerato: il chiamante vede il fallimento.
    LD HL,$C0B1                          ; $C099 21 b1 c0
    CALL $C1CB                           ; $C09C cd cb c1
    LD HL,$09B2                          ; $C09F 21 b2 09
    JP $C1C0                             ; $C0A2 c3 c0 c1

    ORG $C0A5
; DATA: Testo «REWIND TAPE», ultimo carattere con bit 7
    DEFB $52,$45,$57,$49,$4E,$44,$20,$54 ; $C0A5 52 45 57 49 4e 44 20 54
    DEFB $41,$50,$45,$AE                 ; $C0AD 41 50 45 ae

    ORG $C0B1
; DATA: Testo «TAPE ERROR», ultimo carattere con bit 7
    DEFB $54,$41,$50,$45,$20,$45,$52,$52 ; $C0B1 54 41 50 45 20 45 52 52
    DEFB $4F,$52,$AE                     ; $C0B9 4f 52 ae

    ORG $C0BC
; DATA: Testo «PLAY SAVED GAME TAPE TO BE LOADED», CR e punto finale con bit 7
    DEFB $50,$4C,$41,$59,$20,$53,$41,$56 ; $C0BC 50 4c 41 59 20 53 41 56
    DEFB $45,$44,$20,$47,$41,$4D,$45,$20 ; $C0C4 45 44 20 47 41 4d 45 20
    DEFB $54,$41,$50,$45,$20,$54,$4F,$20 ; $C0CC 54 41 50 45 20 54 4f 20
    DEFB $42,$45,$20,$4C,$4F,$41,$44,$45 ; $C0D4 42 45 20 4c 4f 41 44 45
    DEFB $44,$0D,$AE                     ; $C0DC 44 0d ae

    ORG $C0FE
; DATA: Intestazione standard di 17 byte del blocco su nastro
    DEFB $03                             ; $C0FE 03 | Tipo 3: CODE.
    DEFB $53,$48,$44,$20,$56,$32,$2E,$30,$20,$20 ; $C0FF 53 48 44 20 56 32 2e 30 20 20 | Nome di dieci caratteri «SHD V2.0  ».
    DEFB $00,$00                         ; $C109 00 00 | Lunghezza: zero sul nastro originale, scritta da C046/C0DF (1C14).
    DEFB $00,$00                         ; $C10B 00 00 | Parametro 1, indirizzo: scritto da C04A/C0E3 (840B).
    DEFB $00,$80                         ; $C10D 00 80 | Parametro 2: 8000, come per ogni blocco CODE.
