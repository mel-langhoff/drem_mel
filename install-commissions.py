"""Update only the Commissions component in the existing React site."""
from pathlib import Path
import re
import sys

p = Path("frontend/src/main.jsx")
if not p.is_file():
    sys.exit("Run from the drem_mel repository root, not frontend.")
source = p.read_text(encoding="utf-8")
if "import CommissionPortfolio from './CommissionPortfolio.jsx';" in source and "<CommissionPortfolio" in source:
    print("Commission comparisons already installed.")
    sys.exit(0)
if not all((p.parent / f).is_file() for f in ("CommissionPortfolio.jsx", "commission-portfolio.css")):
    sys.exit("New commission files not found. Extract the ZIP into the repository root.")
pattern = re.compile(r"(?m)^function\s+Commissions\s*\(\s*\)\s*\{[^\n]*\}\s*$")
replacement = "function Commissions(){return <CommissionPortfolio contactHref={sections.some(([id])=>id==='contact')?'#/contact?type=commission':'https://mel-langhoff.com/contact'}/>}"
updated, n = pattern.subn(replacement, source, count=1)
if n != 1:
    sys.exit("Could not locate the original Commissions component. No file was changed. See COMMISSIONS-SETUP.md.")
if "import CommissionPortfolio from './CommissionPortfolio.jsx';" not in updated:
    imports = list(re.finditer(r"(?m)^import .*;\s*$", updated))
    if not imports:
        sys.exit("Could not find the imports. No file was changed.")
    position = imports[-1].end()
    updated = updated[:position] + "\nimport CommissionPortfolio from './CommissionPortfolio.jsx';\n" + updated[position:]
backup = p.with_suffix(".jsx.before-commissions")
if not backup.exists():
    backup.write_text(source, encoding="utf-8")
p.write_text(updated, encoding="utf-8")
print("Installed Francis and Marlee commission comparisons.")
