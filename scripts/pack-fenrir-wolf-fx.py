"""Pack approved two wolf effect key sheets, without replacing human FX."""
from pathlib import Path
import importlib.util
import argparse
p=Path(__file__).with_name('pack-fenrir-skill-fx.py')
spec=importlib.util.spec_from_file_location('pack_keys',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
a=argparse.ArgumentParser();a.add_argument('impact');a.add_argument('magic');args=a.parse_args()
m.pack(m.split(args.impact)+m.split(args.magic),Path('public/art/fenrir-player/wolf-skill-fx.webp'),bottom_rows=(2,))
