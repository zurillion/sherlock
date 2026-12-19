"""Offline original Sherlock1984: stack cells 5D10..5D3F written by the night train announcements.

Natural seed1 extra-LOOK prolongation at Victoria platform one (all 24 actors, native graphics,
immediate MORE). Restarts from original checkpoint 3203, replays the corpus and prolongation
commands, and for every tick records each stack write (PUSH/CALL/RST/index PUSH/EX(SP),HL,
including same-value stores) landing in 5D10..5D3F: pc, SP, actor, value, and the C388 glyph
context (character, frame, column state) active at that moment. Changes not explained by those
operations are flagged. Per tick it keeps the printed text, counter before/after and the final
cell values. Writes results/train-announcement/night-frames.json.gz.
"""
import gzip,hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'sherlock-analisi/locazioni'))
from explorer import Game
from extract_locations import extract
from native_world import word
source=root/'results/victory-route/victoria-extra-look-native-seed1.json.gz';ref=json.loads(gzip.decompress(source.read_bytes()))
extra_path=root/'results/extra-look-prolongation/prolongation-seed1.json.gz';extra=json.loads(gzip.decompress(extra_path.read_bytes()))
cache=root/'results/train-countryside-font/pre-wait-prompt.json.gz';s=json.loads(gzip.decompress(cache.read_bytes()))
g=Game(project,extract(project),seed=1,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R
m[:]=s['memory'];r[:]=s['registers'];w.input_registers[:]=s['input_registers'];w.input_stack[:]=s['input_stack'];g.explored=set(s['explored'])
route=[x['command']for x in ref['steps']if x['command']][sum(bool(x['command'])for x in ref['steps'][:3204]):]+extra['prolongation_commands']
LO,HI=0x5d10,0x5d40;pushes={0xc5,0xd5,0xe5,0xf5,0xcd,0xc4,0xcc,0xd4,0xdc,0xe4,0xec,0xf4,0xfc,0xc7,0xcf,0xd7,0xdf,0xe7,0xef,0xf7,0xff}
ticks={};pending=None;glyph=None;old=bytes(m[LO:HI]);unclassified=[];active_word=''
def entry():
 t=word(m,0x9fdd)
 if t not in ticks:ticks[t]=dict(tick=t,counter_before=m[0xa019],writes=[],chars=[])
 return ticks[t]
def observe(m,r,R):
 global pending,glyph,old,active_word
 pc=r[R.PC];sp=r[R.SP];explained=set()
 if pending and sp==pending['after']:
  for at in pending['cells']:explained.add(at);entry()['writes'].append(dict(at=f'{at:04X}',value=m[at],pc=f"{pending['pc']:04X}",sp=f"{pending['sp']:04X}",actor=pending['actor'],glyph=glyph))
 now=bytes(m[LO:HI])
 for i,(a,b) in enumerate(zip(old,now)):
  if a!=b and LO+i not in explained and len(unclassified)<5000:unclassified.append(dict(at=f'{LO+i:04X}',pc=f'{pc:04X}',tick=word(m,0x9fdd)))
 old=now;pending=None
 if pc==0xa9df:
  n=(r[R.H]*256+r[R.L]-0x5c0b)&65535
  if n<64:active_word=bytes(m[0x5c0b:0x5c0b+n]).decode('latin1')
 if pc==0xc388:
  glyph=dict(c=chr(r[R.A])if 32<=r[R.A]<127 else r[R.A],frame=f'{sp:04X}',word=active_word,counter=m[0xa019],mode=m[0xc128],descriptor=f'{r[R.D]*256+r[R.E]:04X}',video=f'{r[R.H]*256+r[R.L]:04X}',shift=r[R.C]);entry()['chars'].append(glyph['c'])
 op=m[pc];push=op in pushes or op in (0xdd,0xfd)and m[pc+1]==0xe5;b=sp-2 if push else sp if op==0xe3 else None
 if b is not None:
  cells=[a for a in (b,b+1)if LO<=a<HI]
  if cells:pending=dict(cells=cells,after=sp-2 if push else sp,pc=pc,sp=sp,actor=m[0xa036])
w.observer=observe
for c in route:
 if not c.startswith('WAIT UNTIL'):g.command(c)
 else:
  out=g.start_command(c)
  while out['running']:
   t=word(m,0x9fdd)
   if t in ticks:ticks[t].update(counter_after=m[0xa019],cells=list(m[LO:HI]))
   out=g.continue_command(out['job'])
 t=word(m,0x9fdd)
 if t in ticks:ticks[t].update(counter_after=m[0xa019],cells=list(m[LO:HI]))
 print(c,w.clock()['label'],flush=True)
 if w.ended:break
out=dict(protocol=__doc__.strip(),source_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),prolongation_sha256=hashlib.sha256(extra_path.read_bytes()).hexdigest(),range=['5D10','5D3F'],unclassified=unclassified,ticks=[ticks[k]for k in sorted(ticks)if ticks[k]['tick']>=3613])
(root/'results/train-announcement').mkdir(exist_ok=True)
(root/'results/train-announcement/night-frames.json.gz').write_bytes(gzip.compress((json.dumps(out,separators=(',',':'))+'\n').encode(),mtime=0))
print('ticks',len(out['ticks']),'unclassified',len(unclassified))
