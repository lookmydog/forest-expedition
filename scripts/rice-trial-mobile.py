"""Build only mobile trial assets; original game artwork remains untouched."""
from pathlib import Path
from PIL import Image
root=Path('dist/art')
size=0
for group in ('battle','fenrir-boss','fenrir-player'):
    for source in (root/group).rglob('*.webp'):
        if source.name.startswith('rice-'): continue
        target=Path('dist/mobile-art')/source.relative_to(root)
        target.parent.mkdir(parents=True,exist_ok=True)
        with Image.open(source) as im:
            w,h=im.size
            im.resize((max(1,w//2),max(1,h//2)),Image.Resampling.LANCZOS).save(target,'WEBP',quality=86,method=4)
        size+=target.stat().st_size
print(f'Mobile trial textures: {size/1024**2:.1f} MiB')
