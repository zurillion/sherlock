; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.

    ORG $B95C
; CODE: Esecuzione di un nodo richiesto da un altro attore: iteratore della ricerca, esito e liberazione del record
    LD C,(IX+$03)                        ; $B95C dd 4e 03 | Carica in BC l iteratore salvato nel record della richiesta (IX+3/IX+4).
    LD B,(IX+$04)                        ; $B95F dd 46 04
    LD ($B17E),BC                        ; $B962 ed 43 7e b1 | Lo copia in B17E, dove la ricerca di B191 lo fa avanzare.
    CALL $B191                           ; $B966 cd 91 b1 | Esegue l azione richiesta. Al ritorno Z segnala il fallimento.
    JR Z,$B9B4                           ; $B969 28 49 | JR Z: un azione fallita salta a B9B4 senza passare da B973/B976. Martedì 13:36: Mrs Jones (attore 95) ripete CLIMB INTO CAB già dentro il cab: A=0, nessuna scrittura in 9779/977A.
    LD IX,($B866)                        ; $B96B dd 2a 66 b8
    LD BC,($B17E)                        ; $B96F ed 4b 7e b1
    LD (IX+$03),C                        ; $B973 dd 71 03 | Solo dopo un successo: l iteratore aggiornato torna nel record (IX+3).
    LD (IX+$04),B                        ; $B976 dd 70 04 | ...e il byte alto in IX+4. Il cocchiere (attore 31) alle 13:36 passa di qui.
    LD A,($A01C)                         ; $B979 3a 1c a0
    LD (IX+$02),A                        ; $B97C dd 77 02
    AND A                                ; $B97F a7
    CALL Z,$B9CA                         ; $B980 cc ca b9
    LD A,$01                             ; $B983 3e 01
    POP HL                               ; $B985 e1
    POP IY                               ; $B986 fd e1
    POP IX                               ; $B988 dd e1
    AND A                                ; $B98A a7
    RET                                  ; $B98B c9
    LD A,(IX+$02)                        ; $B98C dd 7e 02
    CALL $CEDE                           ; $B98F cd de ce
    LD ($A033),A                         ; $B992 32 33 a0
    LD A,(IX+$03)                        ; $B995 dd 7e 03
    CALL $CEDE                           ; $B998 cd de ce
    LD ($A034),A                         ; $B99B 32 34 a0
    LD A,(IX+$04)                        ; $B99E dd 7e 04
    CALL $CEDE                           ; $B9A1 cd de ce
    LD ($A035),A                         ; $B9A4 32 35 a0
    CALL $B9FA                           ; $B9A7 cd fa b9
    JR $B983                             ; $B9AA 18 d7
    CALL $B9CA                           ; $B9AC cd ca b9
    JR NZ,$B9AC                          ; $B9AF 20 fb
    XOR A                                ; $B9B1 af
    JR $B985                             ; $B9B2 18 d1
    LD A,($A01C)                         ; $B9B4 3a 1c a0 | Fallimento: A01C distingue la richiesta collettiva (ALL) da quella singola.
    AND A                                ; $B9B7 a7
    JR Z,$B9AC                           ; $B9B8 28 f2 | Richiesta singola: B9AC/B9CA rilasciano il record e B9B1 ritorna con A=0.
    LD IX,($B866)                        ; $B9BA dd 2a 66 b8 | Richiesta collettiva: azzera IX+2 e riprende il ciclo da B93E.
    LD (IX+$02),$00                      ; $B9BE dd 36 02 00
    CALL $B9CA                           ; $B9C2 cd ca b9
    JR Z,$B9B1                           ; $B9C5 28 ea
    JP $B93E                             ; $B9C7 c3 3e b9
    LD IX,($B866)                        ; $B9CA dd 2a 66 b8
    LD L,(IY-$02)                        ; $B9CE fd 6e fe
    LD H,(IY-$01)                        ; $B9D1 fd 66 ff
    LD (IX+$05),L                        ; $B9D4 dd 75 05
    LD (IX+$06),H                        ; $B9D7 dd 74 06
