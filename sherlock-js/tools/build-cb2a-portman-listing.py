"""Checked typed excerpts: the CB2C rule bridge and the ordinary OPEN/CLOSE bodies DEA4/DEB6."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0xcb2c,0xcb40,'code','Ponte delle regole: ricarica IX/IY da CB28..CB2B, chiama il corpo, salva IX/IY'),
 (0xdea4,0xdeaf,'code','Corpo OPEN ordinario'),
 (0xdeb6,0xdec1,'code','Corpo CLOSE ordinario'),
]
notes={
 0xCB30:'IY entrante del corpo: alle 19:21 di mercoledì vale E5D8, pubblicato da E5DF (attore 4) e ripubblicato dalle attese E5AA e da F198.',
 0xCB3B:'Dopo l OPEN DEA4 salva di nuovo E5D8: la cuoca (attore 9) legge CB2A=D8 nello stesso tick 3562.',
 0xDEA4:'OPEN del giardiniere alle 19:21: solo IX cambia (descrittore della porta da A013, 9098 per la porta 48); IY non è toccato. 116 corpi OPEN/CLOSE su 116 da mercoledì 15:00.',
 0xDEB6:'Come OPEN: IX dal descrittore, IY entrante invariato.',
}
lines=['; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.'];count=total=0
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 while at<b:
  op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}' + (' | '+notes[at]if at in notes else''));at+=n;total+=n
assert all(any(a<=x<b for a,b,_,_ in regions)for x in notes)
out=root/'results/cb2a-portman';out.mkdir(exist_ok=True)
(out/'cb2a-portman.asm').write_text('\n'.join(lines)+'\n')
(out/'listing-verification.json').write_text(json.dumps(dict(instructions=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l)for a,b,k,l in regions]),indent=1)+'\n')
print(count,'instructions',total,'bytes')
