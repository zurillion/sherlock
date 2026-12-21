"""Builds original/game-entry.bin: the 64K memory at the game's entry point, plus its registers.

The image is the 48K ROM followed by the RAM of sherlock-analisi/game-entry.z80, exactly as the
offline oracle loads it. original/game-entry.json holds the CPU registers and the checksums.
"""
import hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.snapshot import Snapshot
from skoolkit.simulator import Simulator
from skoolkit.simutils import from_snapshot
sim=from_snapshot(Simulator,Snapshot.get(str(project/'sherlock-analisi/game-entry.z80')))
memory=bytes(sim.memory);r=list(sim.registers)
assert len(memory)==65536 and memory[0x5d80:]==(project/'sherlock-analisi/block-10.bin').read_bytes()
out=root/'original';out.mkdir(exist_ok=True)
(out/'game-entry.bin').write_bytes(memory)
names=['a','f','b','c','d','e','h','l','ixh','ixl','iyh','iyl','sp','sp2','i','r','a2','f2','b2','c2','d2','e2','h2','l2','pc','t','iff','im','halt','memptr']
(out/'game-entry.json').write_text(json.dumps(dict(source='sherlock-analisi/game-entry.z80 with the 48K ROM below 4000',
 memory_sha256=hashlib.sha256(memory).hexdigest(),rom_sha256=hashlib.sha256(memory[:0x4000]).hexdigest(),
 payload_sha256=hashlib.sha256(memory[0x5d80:]).hexdigest(),frame_tstates=69888,registers=dict(zip(names,r))),indent=1)+'\n')
print(hashlib.sha256(memory).hexdigest(),dict(zip(names,r)))
