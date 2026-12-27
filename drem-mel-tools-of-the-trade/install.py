"""Install Tools of the Trade without overwriting other site changes."""
import re
import shutil
from pathlib import Path

here = Path(__file__).resolve().parent
frontend = here.parent / "frontend"
src = frontend / "src"
assets = frontend / "public" / "assets"
main = src / "main.jsx"
if not main.is_file() or not assets.is_dir():
    raise SystemExit("Extract this ZIP in the drem_mel project root, then run the installer.")
original = main.read_text(encoding="utf-8")
match = re.search(r"(?m)^function\s+About\s*\(\s*\)\s*\{.*?(?=^function\s+App\s*\()", original, re.S)
if not match:
    raise SystemExit("Could not locate About() before App(). No files changed.")
about = match.group()
if "<ToolsOfTheTrade" not in about:
    before, separator, after = about.rpartition("</main>")
    if not separator:
        raise SystemExit("Could not find the closing About page tag. No files changed.")
    about = before + "\n    <ToolsOfTheTrade/>\n  " + separator + after
updated = original[:match.start()] + about + original[match.end():]
if not re.search(r"\bimport\s+ToolsOfTheTrade\s+from", updated):
    updated = "import ToolsOfTheTrade from './ToolsOfTheTrade.jsx';\n" + updated

changes = {
    src / "ToolsOfTheTrade.jsx": here / "ToolsOfTheTrade.jsx",
    src / "tools-of-the-trade.css": here / "tools-of-the-trade.css",
    assets / "bits.webp": here / "bits.webp"
}
for destination, source in changes.items():
    if destination.exists() and destination.read_bytes() != source.read_bytes():
        raise SystemExit(f"Existing file differs: {destination}. No files changed.")
backup = here / "backup"
backup.mkdir(exist_ok=True)
if not (backup / "main.jsx").exists():
    shutil.copy2(main, backup / "main.jsx")
for destination, source in changes.items():
    if not destination.exists():
        shutil.copyfile(source, destination)
if updated != original:
    temp = main.with_suffix(".jsx.tools-tmp")
    temp.write_text(updated, encoding="utf-8")
    temp.replace(main)
print("Tools of the Trade installed. Your gallery and shop are unchanged.")
print("Preview locally: cd frontend && npm run dev")
