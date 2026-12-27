from pathlib import Path
import re
p=Path('frontend/src/main.jsx')
s=p.read_text(encoding='utf8')
part=re.search(r'function\s+About\s*\([^)]*\)\s*\{.*?(?=\nfunction |\Z)',s,re.S)
if not part: raise SystemExit('About component not found. No changes made.')
a=part.group()
if '/assets/mel-about.webp' in a: raise SystemExit(0)
if a.count('/assets/selfie.webp') != 1: raise SystemExit('About image differs. No changes made.')
new=a.replace('/assets/selfie.webp','/assets/mel-about.webp').replace("Mel's engraved self-portrait","Mel Langhoff outdoors in a backwards cap and pink-filter respirator")
backup=p.with_suffix('.jsx.before-about')
if not backup.exists():backup.write_bytes(p.read_bytes())
p.write_text(s[:part.start()]+new+s[part.end():],encoding='utf8')
print('About photo updated.')
