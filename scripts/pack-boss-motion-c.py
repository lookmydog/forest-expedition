"""Generate 12 authored-cel inbetweens per boss 11–15 texture."""
from pathlib import Path
from importlib.machinery import SourceFileLoader
from importlib.util import spec_from_loader,module_from_spec
from itertools import combinations

loader=SourceFileLoader('monster_motion_common',str(Path(__file__).with_name('monster-motion-common.py')))
spec=spec_from_loader(loader.name,loader)
common=module_from_spec(spec);loader.exec_module(common)
art=Path(__file__).resolve().parent.parent/'public/art/battle'
groups=(('bloom','toxin','pollen'),('roots','rose'))
for n,names in enumerate(groups):
    frames=[]
    for name in names:
        f=common.read_cels(art/f'world-boss-{name}.webp',320,192)
        for a,b in combinations(range(4),2):
            frames.extend(common.intermediate_frames(f[a],f[b],(1/3,2/3)))
    path=art/f'boss-smooth-c{n}.webp'
    print(path.name,*common.write_atlas(path,frames,6))
