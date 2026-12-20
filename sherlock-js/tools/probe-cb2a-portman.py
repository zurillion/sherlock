"""Offline original Sherlock1984: ordered CB2C/CB34/CB37 chronology up to the CB2A read at Portman Street.

Natural history results/seed-and-saves/brown-prolonged-route.txt (seed 137, free initial LOOK, all 24
actors, native graphics off after boot, A011=0). The observer is attached from the first prompt or
continuation at or after tick 3300 (Wed 15:00) until the first random-draw read of CB2A at or after
tick 3560 (Wed 19:19). It records every rule-bridge call: entry kind, rule header (IY before the
bridge loads anything), IX/IY before the reload, at the handler, after both stores, the stored words,
actor, arguments, tick, caller and handler. Calls are paired by SP so nested bridges keep their own
frame. Every change of CB28..CB2B outside CB37/CB3B is flagged as unclassified. No RAM, register or
PC patch; nothing is imported into JS.
Writes results/cb2a-portman/bridge-chronology.json.gz and chain.json.
"""
import gzip,hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'sherlock-analisi/locazioni'))
from explorer import Game
from extract_locations import extract
from native_world import word
outdir=root/'results/cb2a-portman';outdir.mkdir(exist_ok=True)
source=root/'results/seed-and-saves/brown-prolonged-route.txt'
route=[x for x in source.read_text().splitlines()if x and not x.startswith('#')]
g=Game(project,extract(project),seed=137,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R;m[0xa011]=0
START,READ=3300,3560
ix=lambda:r[R.IXh]*256+r[R.IXl];iy=lambda:r[R.IYh]*256+r[R.IYl]
events=[];frames={};previous_pc=None;previous_sp=None;pre_load=None;old=None;unclassified=[];initial_returns=0;command=None;start_clock=None
def observe(m,r,R):
 global previous_pc,previous_sp,pre_load,old,initial_returns
 pc=r[R.PC];sp=r[R.SP];now=bytes(m[0xcb28:0xcb2c])
 if now!=old and previous_pc not in (0xcb37,0xcb3b):unclassified.append(dict(pc=f'{previous_pc:04X}',tick=word(m,0x9fdd),before=old.hex(),after=now.hex()))
 old=now
 if pc==0xcb2c:pre_load=dict(sp=sp,ix=ix(),iy=iy())
 if pc==0xcb34:
  via=pre_load if pre_load and pre_load['sp']==sp and previous_pc==0xcb30 else None
  frames[sp]=dict(index=len(events),entry='CB2C' if via else 'CB34',sp=sp,caller=f'{word(m,sp):04X}',header=f"{(via or {}).get('iy',iy()):04X}",
   tick=word(m,0x9fdd),actor=m[0xa036],action=m[0xa033],arguments=list(m[0xa034:0xa036]),command=command,
   before=dict(ix=f"{(via or {}).get('ix',ix()):04X}",iy=f"{(via or {}).get('iy',iy()):04X}"),loaded=dict(ix=f'{ix():04X}',iy=f'{iy():04X}'),
   stored_before=old.hex(),depth=len(frames))
  events.append(frames[sp]);pre_load=None
 if previous_pc==0xcb40:
  f=frames.get(sp+2)
  if f is not None and 'handler' not in f:f['handler']=f'{pc:04X}';f['at_handler']=dict(ix=f'{ix():04X}',iy=f'{iy():04X}')
 if pc==0xcb3f:
  f=frames.pop(sp,None)
  if f is None:initial_returns+=1;events.append(dict(entry='return-without-entry',tick=word(m,0x9fdd),actor=m[0xa036],stored=now.hex()))
  else:f['returned']=dict(ix=f'{ix():04X}',iy=f'{iy():04X}',z=bool(r[R.F]&64));f['stored']=now.hex()
 if pc in (0xd2cb,0xd2d0):
  at=(ix()+(pc==0xd2d0))&65535
  if at==0xcb2a and word(m,0x9fdd)>=READ:finish(dict(tick=word(m,0x9fdd),actor=m[0xa036],address='CB2A',value=m[at],command=command))
 previous_pc=pc;previous_sp=sp
def finish(read):
 done=[e for e in events if 'stored' in e]
 # Backward provenance: last stores while the IX word stays the same, up to the store that changed it.
 value=done[-1]['stored'][4:];chain=[]
 for e in reversed(done):
  chain.append(e)
  if e['stored_before'][4:]!=value:break
 chain.reverse()
 protocol=__doc__.strip()
 full=dict(protocol=protocol,route_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),start_clock=start_clock,read=read,events=events,unclassified_transitions=unclassified,returns_without_recorded_entry=initial_returns)
 (outdir/'bridge-chronology.json.gz').write_bytes(gzip.compress((json.dumps(full,separators=(',',':'))+'\n').encode(),mtime=0))
 summary=dict(protocol=protocol,route_sha256=full['route_sha256'],start_clock=start_clock,read=read,bridge_calls=len(events),completed_calls=len(done),returns_without_recorded_entry=initial_returns,unclassified_transitions=unclassified,
  provenance_chain=chain,by_handler={h:sum(1 for e in done if e.get('handler')==h) for h in sorted({e.get('handler','?') for e in done})})
 (outdir/'chain.json').write_text(json.dumps(summary,indent=1)+'\n');print('READ',read,'calls',len(events),'chain',len(chain),flush=True);raise SystemExit()
def attach():
 global old,start_clock
 if w.observer is None and word(m,0x9fdd)>=START:old=bytes(m[0xcb28:0xcb2c]);start_clock=w.clock();w.observer=observe
w.observer=None
for command in route:
 attach()
 if command.startswith('WAIT UNTIL'):
  out=g.start_command(command)
  while out['running']:attach();out=g.continue_command(out['job'])
 else:g.command(command)
 print(command,w.clock()['label'],flush=True)
print('no CB2A read reached');sys.exit(1)
