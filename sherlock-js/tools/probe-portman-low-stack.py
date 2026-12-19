"""Offline original Sherlock1984: low stack cells 5D10..5D2F around Tricia's house (seed 137).

Natural history results/seed-and-saves/brown-prolonged-route.txt: free initial LOOK, all 24 actors,
native graphics off after boot (A011=0), uppercase keys, immediate MORE. The original runs offline
only; nothing is imported into JS.

Natural part: for every command and every WAIT continuation it records each C388 glyph (character,
entry SP, video HL, entry BC, counter) together with the lowest stack write (PUSH/CALL/RST/index
PUSH, EX (SP),HL) observed since the previous glyph. After every glyph entered with SP=5D24 it keeps
the cells 5D18..5D23 as they stand when the next glyph starts. It also keeps, per random draw, the
last writer of every read cell inside 5D10..5D2F.

Controlled part: at the three prompts before N at Tue 11:37 (Lounge with "Mrs Jones"), 11:39
(Tricias Entrance Hall) and 11:41 (Portman Street) the complete prompt state is reloaded and the
same command is executed with the upper scroll counter A019 forced to 0..14. Each run keeps the
cells 5D10..5D2F before and after, the lowest write and the printed text.

Writes results/portman-low-stack/evidence.json.gz.
"""
import gzip,hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path[:0]=[str(project/'sherlock-analisi/locazioni'),str(root/'tools')]
from explorer import Game
from extract_locations import extract
from native_world import word
route_path=root/'results/seed-and-saves/brown-prolonged-route.txt'
route=[x for x in route_path.read_text().splitlines()if x and not x.startswith('#')]
g=Game(project,extract(project),seed=137,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R;m[0xa011]=0
pushes={0xc5,0xd5,0xe5,0xf5,0xcd,0xc4,0xcc,0xd4,0xdc,0xe4,0xec,0xf4,0xfc,0xc7,0xcf,0xd7,0xdf,0xe7,0xef,0xf7,0xff}
LO,HI=0x5d10,0x5d30
records=[];cur=None;last={};draws=[];pending=None;frame24=None
def begin(kind):
 global cur,frame24
 close24();cur=dict(kind=kind,tick=word(m,0x9fdd),counter=m[0xa019],lowest=0xffff,glyphs=[],gap=0xffff,frame24=[]);records.append(cur)
def close24():
 global frame24
 if frame24 is not None and cur is not None:frame24['cells']=list(m[0x5d18:0x5d24]);cur['frame24'].append(frame24)
 frame24=None
def observe(m,r,R):
 global pending,frame24
 if cur is None:return
 pc=r[R.PC];sp=r[R.SP];t=word(m,0x9fdd)
 if pending and sp==pending['after']:
  for at in pending['cells']:last[at]=dict(tick=t,value=m[at],pc=f"{pending['pc']:04X}",sp=f"{pending['sp']:04X}")
 pending=None
 op=m[pc];push=op in pushes or op in(0xdd,0xfd)and m[pc+1]==0xe5;low=sp-2 if push else sp if op==0xe3 else None
 if low is not None:
  if 0x5c00<=low<0x5d60:cur['gap']=min(cur['gap'],low);cur['lowest']=min(cur['lowest'],low)
  cells=[a for a in(low,low+1)if LO<=a<HI]
  if cells:pending=dict(cells=cells,after=sp-2 if push else sp,pc=pc,sp=sp)
 if pc==0xc388:
  close24()
  c=chr(r[R.A])if 32<=r[R.A]<127 else '~'
  cur['glyphs'].append([c,sp,r[R.H]*256+r[R.L],r[R.B]*256+r[R.C],m[0xa019],cur['gap']]);cur['gap']=0xffff
  if sp==0x5d24 and c!=' ':frame24=dict(c=c,tick=t,hl=r[R.H]*256+r[R.L],bc=r[R.B]*256+r[R.C],de=r[R.D]*256+r[R.E])
 if pc==0xd2ad:draws.append(dict(tick=t,actor=m[0xa036],reads=[]))
 if pc in(0xd2cb,0xd2d0)and draws:
  at=(r[R.IXh]*256+r[R.IXl]+int(pc==0xd2d0))&65535
  if LO<=at<HI:draws[-1]['reads'].append(dict(at=f'{at:04X}',value=m[at],writer=last.get(at)))
w.observer=observe
def state():return dict(memory=m[:],registers=r[:],input_registers=list(w.input_registers),input_stack=list(w.input_stack),explored=sorted(g.explored),last_listed=g.last_listed,last_analysis=g.last_analysis)
def restore(s):
 m[:]=s['memory'];r[:]=s['registers'];w.input_registers=list(s['input_registers']);w.input_stack=list(s['input_stack']);g.explored=set(s['explored']);g.last_listed=s['last_listed'];g.last_analysis=s['last_analysis'];g.opening_pending=False;g.cached_state=None;w.ended=None
targets={'Tue 11:37am':'lounge','Tue 11:39am':'entrance-hall','Tue 11:41am':'portman-street'};snapshots={}
for c in route:
 label=w.clock()['label']
 if c=='N' and label in targets and targets[label] not in snapshots:snapshots[targets[label]]=state()
 if c.startswith('WAIT UNTIL'):
  begin('command');cur['input']=c;out=g.start_command(c)
  while out['running']:begin('continuation');out=g.continue_command(out['job'])
 else:
  begin('command');cur['input']=c;g.command(c)
 print(c,w.clock()['label'],flush=True)
 if w.ended:break
close24()
natural=dict(records=records,draws=[d for d in draws if d['reads']],final_clock=w.clock())
controls=[]
for name in('lounge','entrance-hall','portman-street'):
 for counter in range(15):
  restore(snapshots[name]);m[0xa019]=counter;before=list(m[LO:HI]);last.clear();draws.clear()
  begin('control');out=g.command('N');close24()
  controls.append(dict(prompt=name,counter=counter,before=before,after=list(m[LO:HI]),lowest=cur['lowest'],glyphs=cur['glyphs'],frame24=cur['frame24'],messages=[x.get('text')for x in out['messages']]))
  records.pop()
out=dict(protocol=__doc__.strip(),route_sha256=hashlib.sha256(route_path.read_bytes()).hexdigest(),payload_sha256=hashlib.sha256((project/'sherlock-analisi/block-10.bin').read_bytes()).hexdigest(),natural=natural,controls=controls)
target=root/'results/portman-low-stack';target.mkdir(exist_ok=True)
(target/'evidence.json.gz').write_bytes(gzip.compress((json.dumps(out,separators=(',',':'))+'\n').encode(),mtime=0))
print('records',len(records),'controls',len(controls))
