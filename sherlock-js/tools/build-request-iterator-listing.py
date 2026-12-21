"""Checked typed excerpt: B95C-B9DB, the result test after an NPC's requested action and the iterator store."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0xb95c,0xb9da,'code','Esecuzione di un nodo richiesto da un altro attore: iteratore della ricerca, esito e liberazione del record'),
]
notes={
 0xB95C:'Carica in BC l iteratore salvato nel record della richiesta (IX+3/IX+4).',
 0xB962:'Lo copia in B17E, dove la ricerca di B191 lo fa avanzare.',
 0xB966:'Esegue l azione richiesta. Al ritorno Z segnala il fallimento.',
 0xB969:'JR Z: un azione fallita salta a B9B4 senza passare da B973/B976. Martedì 13:36: Mrs Jones (attore 95) ripete CLIMB INTO CAB già dentro il cab: A=0, nessuna scrittura in 9779/977A.',
 0xB973:'Solo dopo un successo: l iteratore aggiornato torna nel record (IX+3).',
 0xB976:'...e il byte alto in IX+4. Il cocchiere (attore 31) alle 13:36 passa di qui.',
 0xB9B4:'Fallimento: A01C distingue la richiesta collettiva (ALL) da quella singola.',
 0xB9B8:'Richiesta singola: B9AC/B9CA rilasciano il record e B9B1 ritorna con A=0.',
 0xB9BA:'Richiesta collettiva: azzera IX+2 e riprende il ciclo da B93E.',
}
lines=['; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.'];count=total=0
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 while at<b:
  op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}' + (' | '+notes[at]if at in notes else''));at+=n;total+=n
assert all(any(a<=x<b for a,b,_,_ in regions)for x in notes)
out=root/'results/graphics-off-victory';out.mkdir(exist_ok=True)
(out/'request-iterator.asm').write_text('\n'.join(lines)+'\n')
(out/'listing-verification.json').write_text(json.dumps(dict(instructions=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l)for a,b,k,l in regions]),indent=1)+'\n')
print(count,'instructions',total,'bytes')
