"""Checked typed excerpts: the C2BA upper-channel glyph caller and the A969/A990 dictionary decoder."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0xc2ba,0xc2f8,'code','Canale superiore:ritorno a capo con scorrimento oppure glifo tramite C388'),
 (0xa969,0xa991,'code','Decodifica di una parola del dizionario nel buffer 5C0B'),
]
notes={
 0xC2BA:'Tre PUSH del chiamante: nel nome «Mrs» di «and Mrs Jones» SP vale 5D2C,quindi HL,BC,AF scrivono 5D26..5D2B.',
 0xC2C6:'CR: scorrimento C316 e contatore A019;un carattere stampabile salta a C2EE.',
 0xC2EE:'CALL C388 con SP=5D26:il glifo entra con SP=5D24 e salva i registri in 5D18..5D23.',
 0xA97C:'Ogni lettera decodificata chiama A990;nel giro breve SP vale 5D2E.',
 0xA990:'PUSH DE:la scrittura più bassa di «You go X.» e «You are in Y.» senza altro testo(5D2A/2B).',
}
lines=['; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.'];count=total=0
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 while at<b:
  op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}' + (' | '+notes[at]if at in notes else''));at+=n;total+=n
assert all(any(a<=x<b for a,b,_,_ in regions)for x in notes)
out=root/'results/portman-low-stack';out.mkdir(exist_ok=True)
(out/'portman-low-stack.asm').write_text('\n'.join(lines)+'\n')
(out/'listing-verification.json').write_text(json.dumps(dict(instructions=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l)for a,b,k,l in regions]),indent=1)+'\n')
print(count,'instructions',total,'bytes')
