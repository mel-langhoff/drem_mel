"""Install both original workshop photos, preserving the rest of DREM.MEL."""
import re
import shutil
from pathlib import Path

here = Path(__file__).resolve().parent
frontend = here.parent / "frontend"
src = frontend / "src"
assets = frontend / "public" / "assets"
main = src / "main.jsx"
def stop(msg):
    raise SystemExit(msg + " No files changed.")
if not main.is_file() or not assets.is_dir():
    stop("Extract the ZIP in the drem_mel project root, not frontend.")
original = main.read_text(encoding="utf-8")
match = re.search(r"(?m)^function\s+About\s*\(\s*\)\s*\{.*?(?=^function\s+App\s*\()", original, re.S)
if not match:
    stop("Could not find About() before App().")
about = match.group()
if "<WorkshopPhotos" not in about:
    about, replaced = re.subn(r"<ToolsOfTheTrade\s*/>", "<WorkshopPhotos/>", about)
    if replaced > 1:
        stop("Found multiple old Tools of the Trade sections.")
    if not replaced:
        before, separator, after = about.rpartition("</main>")
        if not separator:
            stop("Could not find the About page closing tag.")
        about = before + "\n    <WorkshopPhotos/>\n  " + separator + after
updated = original[:match.start()] + about + original[match.end():]
if "<ToolsOfTheTrade" not in updated:
    updated = re.sub(r"(?m)^import\s+ToolsOfTheTrade\s+from\s+['\"]\./ToolsOfTheTrade\.jsx['\"];?\s*\n", "", updated)
if not re.search(r"\bimport\s+WorkshopPhotos\s+from", updated):
    updated = "import WorkshopPhotos from './WorkshopPhotos.jsx';\n" + updated

changes = {
    src / "WorkshopPhotos.jsx": here / "WorkshopPhotos.jsx",
    src / "workshop-photos.css": here / "workshop-photos.css",
    assets / "drem-mel-bits.webp": here / "bits.webp",
    assets / "drem-mel-workstation.webp": here / "workstation.webp",
}
for destination, source in changes.items():
    if not source.is_file():
        stop(f"Missing update file: {source.name}.")
    if destination.exists() and destination.read_bytes() != source.read_bytes():
        stop(f"Existing file differs: {destination}.")
backup = here / "backup"
backup.mkdir(exist_ok=True)
if not (backup / "main.jsx").exists():
    shutil.copy2(main, backup / "main.jsx")
for destination, source in changes.items():
    if not destination.exists():
        shutil.copyfile(source, destination)
if updated != original:
    temp = main.with_suffix(".jsx.workshop-tmp")
    temp.write_text(updated, encoding="utf-8")
    temp.replace(main)
print("Workshop photos added to About. Catalog, shop and deployment settings unchanged.")
print("Preview: cd frontend && npm run dev")
