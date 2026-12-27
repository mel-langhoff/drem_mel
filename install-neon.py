"""Install the visual theme on the existing DREM.MEL frontend.
Does not modify the Stripe catalog, API, contact form, or existing images.
"""
from pathlib import Path
import re,sys

p=Path("frontend/src/main.jsx")
if not p.is_file():
    sys.exit("Run this from the drem_mel project root containing frontend/.")
s=p.read_text(encoding="utf-8")
if not all((p.parent/n).is_file() for n in ("trap-barbie.css","TrapArtworkViewer.jsx")):
    sys.exit("Theme files missing. Extract the ZIP at the project root.")
missing=[]
for line in ("import TrapArtworkViewer from './TrapArtworkViewer.jsx';", "import './trap-barbie.css';"):
    if line not in s: missing.append(line)
if missing:
    imports=list(re.finditer(r"(?m)^import[ \t]+.*?;[ \t]*$",s))
    if not imports: sys.exit("Could not find the original imports. No changes made.")
    at=imports[-1].end()
    t=s[:at]+"\n"+"\n".join(missing)+s[at:]
else: t=s
# Add the tagline to the homepage if its existing navigation structure is present.
if 'className="home-tagline"' not in t:
    t,n=re.subn(r'(<nav className="neon-navigation")',r'<p className="home-tagline">Fine art. Power tools.</p>\n     \1',t,count=1)
    if not n: print("Homepage was customized. Skipped the optional tagline.")
# Scope the redesigned portrait treatment only to the About page.
about=re.search(r'function\s+About\s*\([^)]*\)\s*\{.*?(?=\nfunction |\Z)',t,re.S)
if about and 'about-page' not in about.group():
    a=about.group().replace('className="page"','className="page about-page"',1)
    t=t[:about.start()]+a+t[about.end():]
# Preserve existing gallery selection/navigation. Use the new viewer component.
if '<TrapArtworkViewer ' not in t:
    t,n=re.subn(r'<ArtworkViewer(?=\s)', '<TrapArtworkViewer',t,count=1)
    if not n: print("Original artwork viewer was customized. Left it in place.")
if t!=s:
    backup=p.with_suffix(".jsx.before-neon")
    if not backup.exists(): backup.write_bytes(p.read_bytes())
    p.write_text(t,encoding="utf-8")
    print("Neon Trap Barbie theme installed. Stripe and contact settings unchanged.")
else: print("Neon theme already installed.")
