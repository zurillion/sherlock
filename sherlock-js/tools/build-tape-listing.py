"""Checked typed listing of the cassette SAVE path, its messages and the header buffer (C040-C10E, 9FD4)."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0x9fd4,0x9fd6,'data','IY del ciclo principale conservato da SAVE (B0E4) e ripreso dopo LOAD (B0DF). Sta dentro il blocco 840B-A01E, quindi viaggia sul nastro'),
 (0xc040,0xc089,'code','SAVE su cassetta: messaggio, intestazione di 17 byte, pausa, blocco dati, poi verifica dell intestazione'),
 (0xc098,0xc0a5,'code','Errore di nastro: messaggio e attesa di un tasto, ritorno senza carry'),
 (0xc0a5,0xc0b1,'data','Testo «REWIND TAPE», ultimo carattere con bit 7'),
 (0xc0b1,0xc0bc,'data','Testo «TAPE ERROR», ultimo carattere con bit 7'),
 (0xc0bc,0xc0df,'data','Testo «PLAY SAVED GAME TAPE TO BE LOADED», CR e punto finale con bit 7'),
 (0xc0fe,0xc10f,'data','Intestazione standard di 17 byte del blocco su nastro'),
]
notes={
 0xC040:'HL=09A2: testo ROM «Start tape, then press any key.» stampato da C1C0, che poi attende un tasto (C415).',
 0xC046:'Lunghezza del blocco (DE=1C14 da B0EE) nel campo lunghezza dell intestazione.',
 0xC04A:'Indirizzo di partenza (IX=840B) nel campo parametro 1.',
 0xC056:'ROM SA-BYTES con A=00: scrive l intestazione di 17 byte da C0FE.',
 0xC059:'Cinquanta HALT: un secondo di pausa tra intestazione e dati. Servono gli interrupt abilitati dal ritorno di SA-BYTES.',
 0xC069:'ROM SA-BYTES con A=FF: scrive i 7188 byte 840B-A01E.',
 0xC06D:'«REWIND TAPE» e poi il frammento ROM 09AC «, then press any key.».',
 0xC083:'ROM LD-BYTES senza carry: VERIFY dell intestazione appena scritta. Se fallisce va a C098.',
 0xC088:'AND A azzera il carry: anche il blocco dati a C093 viene verificato, non caricato.',
 0xC098:'«TAPE ERROR» e il frammento ROM 09B2 « press any key.»; C1C0 lascia il carry azzerato: il chiamante vede il fallimento.',
 0xC0FE:'Tipo 3: CODE.',
 0xC0FF:'Nome di dieci caratteri «SHD V2.0  ».',
 0xC109:'Lunghezza: zero sul nastro originale, scritta da C046/C0DF (1C14).',
 0xC10B:'Parametro 1, indirizzo: scritto da C04A/C0E3 (840B).',
 0xC10D:'Parametro 2: 8000, come per ogni blocco CODE.',
}
data_rows={0x9fd4:[2],0xc0a5:[8,4],0xc0b1:[8,3],0xc0bc:[8,8,8,8,3],0xc0fe:[1,10,2,2,2]}
lines=[];count=total=0  # no file comment: the atlas would attach it to the first row
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 if kind=='data':
  for n in data_rows[a]:
   op='DEFB '+','.join(f'${v:02X}'for v in memory[at:at+n]);assert bytes(assembler.assemble(op,at))==memory[at:at+n]
   lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}'+(' | '+notes[at]if at in notes else''));at+=n;total+=n;count+=1
  assert at==b,(hex(a),hex(at));continue
 while at<b:
  op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}'+(' | '+notes[at]if at in notes else''));at+=n;total+=n
assert all(any(a<=x<b for a,b,_,_ in regions)for x in notes)
def text(a,b):return ''.join(chr(v&127)for v in memory[a:b])
assert text(0xc0a5,0xc0b1)=='REWIND TAPE.' and text(0xc0b1,0xc0bc)=='TAPE ERROR.' and text(0xc0bc,0xc0df)=='PLAY SAVED GAME TAPE TO BE LOADED\r.'
out=root/'results/original-tape';out.mkdir(exist_ok=True)
(out/'tape-save.asm').write_text('\n'.join(lines)+'\n')
(out/'listing-verification.json').write_text(json.dumps(dict(rows=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l)for a,b,k,l in regions]),indent=1,ensure_ascii=False)+'\n')
print(count,'rows',total,'bytes')
