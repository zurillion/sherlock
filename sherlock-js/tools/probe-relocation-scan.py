"""Offline original Sherlock1984: saved scan AF of visible departures "<Qualifier Name> goes <dir>." (seed 137).

Natural history results/seed-and-saves/brown-thursday-route.txt: free initial LOOK, all 24 actors,
native graphics off after boot (A011=0), uppercase keys, immediate MORE. The original runs offline
only; nothing is imported into JS.

Natural part: every C388 glyph entry is recorded with its character, entry SP, video HL, the upper
counter A019, the lowest stack write since the previous glyph and the cells 5D2C..5D39 as they stand
at that entry. Every change of 5D2C..5D39 is attributed to the instruction that made it; identical
value PUSH/CALL/EX (SP),HL stores are recorded too. Each random read of 5D20..5D3F keeps its last
writer.

Controlled part: when a departure is printed inside an ordinary command (not a WAIT continuation),
the complete prompt state before that command is reloaded and the command is executed again with
the upper counter A019 forced to 0..14, keeping the same glyph records.

Writes results/relocation-scan/evidence.json.gz.
"""
import gzip,hashlib,json,re,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path[:0]=[str(project/'sherlock-analisi/locazioni'),str(root/'tools')]
from explorer import Game
from extract_locations import extract
from native_world import word
route_path=root/'results/seed-and-saves/brown-thursday-route.txt'
route=[x for x in route_path.read_text().splitlines()if x and not x.startswith('#')]
g=Game(project,extract(project),seed=137,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R;m[0xa011]=0
pushes={0xc5,0xd5,0xe5,0xf5,0xcd,0xc4,0xcc,0xd4,0xdc,0xe4,0xec,0xf4,0xfc,0xc7,0xcf,0xd7,0xdf,0xe7,0xef,0xf7,0xff}
LO,HI=0x5d2c,0x5d3a;RLO,RHI=0x5d20,0x5d40
DEPARTURE=re.compile(r'([A-Z][a-z]+ [A-Z][a-z]+) goes (north|south|east|west|northeast|northwest|southeast|southwest|up|down)\.')
glyphs=[];last={};draws=[];pending=None;prev=None;gap=0xffff;step=None;writes=[];armed=False
def observe(m,r,R):
 global pending,prev,gap
 pc=r[R.PC];sp=r[R.SP];t=word(m,0x9fdd)
 cur=bytes(m[RLO:RHI])
 if prev is not None and cur!=prev[0]:
  for i in range(RHI-RLO):
   if cur[i]!=prev[0][i]:
    at=RLO+i;last[at]=dict(tick=t,value=cur[i],pc=f'{prev[1]:04X}',sp=f'{prev[2]:04X}',glyph=len(glyphs)-1)
    if armed and LO<=at<HI:writes.append(dict(at=f'{at:04X}',value=cur[i],pc=f'{prev[1]:04X}',sp=f'{prev[2]:04X}',glyph=len(glyphs)-1))
 if pending and sp==pending['after']:
  for at in pending['cells']:
   if last.get(at,{}).get('tick')!=t or last[at].get('pc')!=f"{pending['pc']:04X}":
    last[at]=dict(tick=t,value=m[at],pc=f"{pending['pc']:04X}",sp=f"{pending['sp']:04X}",glyph=len(glyphs)-1,same=True)
    if armed and LO<=at<HI:writes.append(dict(at=f'{at:04X}',value=m[at],pc=f"{pending['pc']:04X}",sp=f"{pending['sp']:04X}",glyph=len(glyphs)-1,same=True))
 pending=None
 op=m[pc];push=op in pushes or op in(0xdd,0xfd)and m[pc+1]==0xe5;low=sp-2 if push else sp if op==0xe3 else None
 if low is not None:
  if 0x5c00<=low<0x5d60:gap=min(gap,low)
  cells=[a for a in(low,low+1)if RLO<=a<RHI]
  if cells:pending=dict(cells=cells,after=sp-2 if push else sp,pc=pc,sp=sp)
 if pc==0xc388:
  c=chr(r[R.A])if 32<=r[R.A]<127 else '~'
  glyphs.append(dict(c=c,sp=sp,hl=r[R.H]*256+r[R.L],counter=m[0xa019],tick=t,gap=gap,cells=list(m[LO:HI]),step=step));gap=0xffff
 if pc==0xd2ad:draws.append(dict(tick=t,actor=m[0xa036],reads=[]))
 if pc in(0xd2cb,0xd2d0)and draws:
  at=(r[R.IXh]*256+r[R.IXl]+int(pc==0xd2d0))&65535
  if RLO<=at<RHI:draws[-1]['reads'].append(dict(at=f'{at:04X}',value=m[at],writer=last.get(at)))
 prev=(cur,pc,sp)
w.observer=observe
def state():return dict(memory=m[:],registers=r[:],input_registers=list(w.input_registers),input_stack=list(w.input_stack),explored=sorted(g.explored),last_listed=g.last_listed,last_analysis=g.last_analysis)
def restore(s):
 m[:]=s['memory'];r[:]=s['registers'];w.input_registers=list(s['input_registers']);w.input_stack=list(s['input_stack']);g.explored=set(s['explored']);g.last_listed=s['last_listed'];g.last_analysis=s['last_analysis'];g.opening_pending=False;g.cached_state=None;w.ended=None
steps=[];departures=[];prompts={}
def finish(kind,command,out,first_glyph,before):
 texts=[x.get('text')for x in out['messages']if x.get('text')]
 entry=dict(index=len(steps),kind=kind,input=command,clock=w.clock()['label'],tick=word(m,0x9fdd),messages=texts,glyphs=[first_glyph,len(glyphs)],cells_after=list(m[LO:HI]))
 steps.append(entry)
 for text in texts:
  for hit in DEPARTURE.finditer(text):departures.append(dict(step=entry['index'],kind=kind,input=command,tick=entry['tick'],clock=entry['clock'],sentence=hit.group(0),message=text,before=before))
for c in route:
 prompts[len(steps)]=state() if not c.startswith('WAIT UNTIL') else None
 armed=True;step=len(steps);first=len(glyphs);before=list(m[LO:HI])
 if c.startswith('WAIT UNTIL'):
  out=g.start_command(c);finish('command',c,out,first,before)
  while out['running']:
   step=len(steps);first=len(glyphs);before=list(m[LO:HI]);out=g.continue_command(out['job']);finish('continuation',None,out,first,before)
 else:
  out=g.command(c);finish('command',c,out,first,before)
 print(c,w.clock()['label'],flush=True)
 if w.ended:break
natural=dict(glyph_count=len(glyphs),steps=[s for s in steps if s['messages']],departures=departures,
 departure_glyphs={str(d['step']):glyphs[steps[d['step']]['glyphs'][0]:steps[d['step']]['glyphs'][1]+1]for d in departures},
 writes=writes,draws=[d for d in draws if d['reads']],final_clock=w.clock())
controls=[]
for d in departures:
 if d['kind']!='command' or prompts.get(d['step'])is None:continue
 for counter in range(15):
  restore(prompts[d['step']]);m[0xa019]=counter;glyphs.clear();draws.clear();last.clear();before=list(m[LO:HI])
  step=None;out=g.command(d['input'])
  controls.append(dict(step=d['step'],input=d['input'],counter=counter,before=before,after=list(m[LO:HI]),glyphs=glyphs[:],messages=[x.get('text')for x in out['messages']if x.get('text')]))
out=dict(protocol=__doc__.strip(),route_sha256=hashlib.sha256(route_path.read_bytes()).hexdigest(),payload_sha256=hashlib.sha256((project/'sherlock-analisi/block-10.bin').read_bytes()).hexdigest(),natural=natural,controls=controls)
target=root/'results/relocation-scan';target.mkdir(exist_ok=True)
(target/'evidence.json.gz').write_bytes(gzip.compress((json.dumps(out,separators=(',',':'))+'\n').encode(),mtime=0))
print('glyphs',len(glyphs),'departures',len(departures),'controls',len(controls))
