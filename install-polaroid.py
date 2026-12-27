"""Add the small Polaroid commission styling, preserving every existing page."""
from pathlib import Path
import re, sys
src=Path('frontend/src')
p=src/'main.jsx'
if not p.is_file() or not (src/'commission-polaroid.css').is_file():
    sys.exit('Extract the ZIP in the drem_mel root and run this script there.')
s=p.read_text(encoding='utf8')
line="import './commission-polaroid.css';"
if line in s:
    print('Small Polaroids are already installed.')
    sys.exit(0)
imports=list(re.finditer(r'(?m)^import[ \t]+.*?;[ \t]*$',s))
if not imports:
    sys.exit('Could not locate imports. No changes made.')
at=imports[-1].end()
backup=p.with_suffix('.jsx.before-polaroid')
if not backup.exists(): backup.write_bytes(p.read_bytes())
p.write_text(s[:at]+'\n'+line+s[at:],encoding='utf8')
print('Small Polaroids installed. Other pages unchanged.')
