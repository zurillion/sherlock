"""Reference cases for original/z80.mjs: single instructions executed by the offline oracle's CPU.

Each case sets random registers, puts up to four bytes of code (with every prefix family) at a
random RAM address of a pseudo-random 64K memory, executes one instruction in SkoolKit's
Simulator and records the registers and the memory bytes that changed. Port reads return 255.
MEMPTR is recorded but the Simulator does not maintain it.

    python3 tools/build-z80-cases.py [count] [seed]  ->  results/original-bridge/z80-cases.json.gz
"""
import gzip,json,random,sys
from pathlib import Path
from types import SimpleNamespace
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];sys.path.insert(0,str(root.parent/'skoolkit-10.1'))
from skoolkit.simulator import Simulator
from skoolkit.simutils import from_memory
count=int(sys.argv[1])if len(sys.argv)>1 else 20000;rnd=random.Random(int(sys.argv[2])if len(sys.argv)>2 else 1984)
x=1;memory=[0]*65536
for i in range(65536):
 x=(x*1103515245+12345)&0x7fffffff;memory[i]=(x>>16)&255
sim=from_memory(Simulator,memory[:],{},{},None)
sim.set_tracer(SimpleNamespace(border=7,outfe=7,read_port=lambda *a:255))
m,r=sim.memory,sim.registers;base=bytes(m);cases=[]
prefixes=[[],[],[],[0xCB],[0xED],[0xDD],[0xFD],[0xDD,0xCB],[0xFD,0xCB]]
for _ in range(count):
 regs=[rnd.randrange(256)for _ in range(12)]+[rnd.randrange(65536),0,rnd.randrange(256),rnd.randrange(256)]+[rnd.randrange(256)for _ in range(8)]
 pc=rnd.randrange(0x4000,0xFFF0);regs+=[pc,rnd.randrange(69888),rnd.randrange(2),rnd.randrange(3),0,rnd.randrange(65536)]
 code=(rnd.choice(prefixes)+[rnd.randrange(256)for _ in range(4)])[:4]
 r[:]=regs
 for i,b in enumerate(code):m[pc+i]=b
 before=bytes(m);sim.opcodes[m[pc]]();after=bytes(m)
 cases.append([regs,code,list(r),[[i,after[i]]for i in range(65536)if after[i]!=before[i]]if after!=before else[]])
 if after!=base:m[:]=base
target=root/'results/original-bridge/z80-cases.json.gz'
target.write_bytes(gzip.compress(json.dumps(dict(protocol='One instruction per case in SkoolKit Simulator; memory from the LCG x=(x*1103515245+12345)&0x7fffffff, byte=(x>>16)&255, x0=1; ports read 255; frame 69888 T-states.',
 registers=['A','F','B','C','D','E','H','L','IXh','IXl','IYh','IYl','SP','SP2','I','R','xA','xF','xB','xC','xD','xE','xH','xL','PC','T','IFF','IM','HALT','MEMPTR'],cases=cases),separators=(',',':')).encode(),mtime=0))
print(len(cases),target.stat().st_size)
