"""Checked typed excerpts: the CBC2/CBEA/CC07 arrival notification and C388's register saves."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0xcbc2,0xcc0b,'code','Notifica di arrivo:entità più esterna,attore corrente e testo compresso 68ED'),
 (0xc388,0xc3b9,'code','Glifo:registri salvati sotto il frame di ingresso'),
]
notes={
 0xCBC2:'Chiamata da CAD0 con SP=5D66 quando il treno entra nella stanza di Holmes.',
 0xCBE9:'EX (SP),HL:il frame resta quello di CBC2,qualunque sia il contatore A019.',
 0xCC07:'A59F stampa 68ED:A887 svuota articolo e qualificatore a SP5D28,A5ED il nome a5D36,«enters.» esce a5D3C.',
 0xC388:'PUSH AF:flag di CP 0D e codice dell ultima lettera(5D26/27 per la «m» di «steam»).',
 0xC389:'PUSH BC:shift della colonna e lunghezza residua 1(5D24/25).',
 0xC38A:'PUSH DE:buffer della parola 5C0B,oppure 5A20 nella pulizia della riga(5D22/23).',
 0xC398:'PUSH HL:indirizzo video del glifo(5D20/21;5D2E/2F per il nome).',
 0xC39C:'PUSH BC senza byte a cavallo:shift 0 e B=1(5D36/37 nella partenza).',
 0xC39D:'PUSH AF senza byte a cavallo:flag e riga 7 del font(5D34/35 nella partenza).',
 0xC3B7:'PUSH BC dell ultima scansione:shift e B=1(5D2C/2D per la «n» di «train»).',
 0xC3B8:'PUSH AF dell ultima scansione:flag e riga 7 del font(5D2A/2B).',
}
lines=['; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.'];count=total=0
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 while at<b:
  op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}' + (' | '+notes[at]if at in notes else''));at+=n;total+=n
assert all(any(a<=x<b for a,b,_,_ in regions)for x in notes)
out=root/'results/train-announcement';out.mkdir(exist_ok=True)
(out/'train-announcement.asm').write_text('\n'.join(lines)+'\n')
(out/'listing-verification.json').write_text(json.dumps(dict(instructions=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l)for a,b,k,l in regions]),indent=1)+'\n')
print(count,'instructions',total,'bytes')
