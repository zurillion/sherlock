"""Offline original Sherlock1984: controlled re-execution of the CBC2 train arrival announcement.

Natural seed1 extra-LOOK prolongation, Victoria platform one (all 24 actors, native graphics, immediate
MORE). The route is replayed from original checkpoint 3203 up to tick 3620, where the first night train
enters Holmes' room. At CBC2 entry (SP=5D66, caller CAD0) memory and registers are saved. The announcement
is then executed once per controlled line counter A019=0..15 (15 reaches the MORE pause), restoring the
saved machine before each case, and stopped when CBC2 returns to CAD0. For every case it records the
C388 entries (character, SP, DE, HL, BC) and every stack write landing in 5D10..5D3F. The natural run then
resumes from the untouched snapshot. A redirect from CAD0 borrows CBC2's first opcode for one fetch. Writes results/train-announcement/announcement-controls.json.gz.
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
s=json.loads(gzip.decompress((root/'results/train-countryside-font/pre-wait-prompt.json.gz').read_bytes()))
g=Game(project,extract(project),seed=1,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R
m[:]=s['memory'];r[:]=s['registers'];w.input_registers[:]=s['input_registers'];w.input_stack[:]=s['input_stack'];g.explored=set(s['explored'])
route=[x['command']for x in ref['steps']if x['command']][sum(bool(x['command'])for x in ref['steps'][:3204]):]+extra['prolongation_commands']
LO,HI=0x5d10,0x5d40;pushes={0xc5,0xd5,0xe5,0xf5,0xcd,0xc4,0xcc,0xd4,0xdc,0xe4,0xec,0xf4,0xfc,0xc7,0xcf,0xd7,0xdf,0xe7,0xef,0xf7,0xff}
TICK=3620;COUNTERS=list(range(16));state=dict(snapshot=None,case=None,done=False,borrowed=None);cases=[];pending=None
def start(counter,pc=None):
 # The run loop fetches m[pc] for the PC read before the observer. A
 # redirect from pc therefore borrows CBC2's opcode for that one fetch.
 m[:]=state['snapshot'][0];r[:]=state['snapshot'][1];state['case']=dict(counter=counter,entries=[],writes=[])
 if pc is not None:state['borrowed']=(pc,m[pc]);m[pc]=m[0xcbc2]
 if counter is not None:m[0xa019]=counter
def observe(m,r,R):
 global pending
 pc=r[R.PC];sp=r[R.SP]
 if state.get('borrowed')and pc!=state['borrowed'][0]:at,value=state.pop('borrowed');m[at]=value
 if state['done']or word(m,0x9fdd)!=TICK:return
 c=state['case']
 if pending and c is not None:
  for at in pending['cells']:c['writes'].append(dict(at=f'{at:04X}',value=m[at],pc=f"{pending['pc']:04X}",sp=f"{pending['sp']:04X}"))
 pending=None
 if pc==0xcbc2 and state['snapshot']is None and sp==0x5d66 and word(m,sp)==0xcad0:
  state['snapshot']=(bytes(m),list(r));start(COUNTERS[0]);return
 if c is None:return
 if pc==0xcad0 and sp==0x5d68:
  c.update(counter_after=m[0xa019],cells={f'{a:04X}':m[a]for a in range(LO,HI)});cases.append(c)
  if len(cases)<len(COUNTERS):start(COUNTERS[len(cases)],pc)
  else:start(None,pc);state['done']=True;state['case']=None
  return
 if pc==0xc388:c['entries'].append(dict(c=chr(r[R.A])if 32<=r[R.A]<127 else r[R.A],sp=f'{sp:04X}',de=f'{r[R.D]*256+r[R.E]:04X}',hl=f'{r[R.H]*256+r[R.L]:04X}',bc=f'{r[R.B]*256+r[R.C]:04X}',counter=m[0xa019]))
 op=m[pc];push=op in pushes or op in(0xdd,0xfd)and m[pc+1]==0xe5;b=sp-2 if push else sp if op==0xe3 else None
 if b is not None:
  cells=[a for a in(b,b+1)if LO<=a<HI]
  if cells:pending=dict(cells=cells,pc=pc,sp=sp)
w.observer=None
for command in route:
 if not command.startswith('WAIT UNTIL'):g.command(command);continue
 out=g.start_command(command)
 while out['running']:
  if word(m,0x9fdd)==TICK-1:w.observer=observe
  out=g.continue_command(out['job'])
  if state['done']and word(m,0x9fdd)>TICK:break
 if state['done']and word(m,0x9fdd)>TICK:break
summary=[]
for c in cases:
 last={}
 for x in c['writes']:last[x['at']]=x
 flush=[(e['c'],e['sp'])for e in c['entries']if e['sp']!='5D40']
 summary.append(dict(counter=c['counter'],counter_after=c['counter_after'],c388=flush,clear_calls=sum(e['sp']=='5D40'for e in c['entries']),last_writes=last,cells=c['cells']))
signature=lambda c:[c['cells'][f'{a:04X}']for a in range(0x5d1c,0x5d40)]
out=dict(protocol=__doc__.strip(),source_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),prolongation_sha256=hashlib.sha256(extra_path.read_bytes()).hexdigest(),tick=TICK,cases=summary,
 identical_5d1c_5d3f=all(signature(c)==signature(summary[0])for c in summary),identical_c388_frames=all(c['c388']==summary[0]['c388']for c in summary))
(root/'results/train-announcement').mkdir(exist_ok=True)
(root/'results/train-announcement/announcement-controls.json.gz').write_bytes(gzip.compress((json.dumps(out,separators=(',',':'))+'\n').encode(),mtime=0))
print('cases',len(summary),'identical cells',out['identical_5d1c_5d3f'],'identical frames',out['identical_c388_frames'])
