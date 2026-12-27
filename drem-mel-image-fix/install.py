"""Add explicit image paths to DREM.MEL's gallery; no deployment."""
import json
import re
import shutil
from pathlib import Path

here = Path(__file__).resolve().parent
frontend = here.parent / "frontend"
src = frontend / "src"
public = frontend / "public" / "assets"
ids = ("banjo", "naut", "pinecone", "porph")
extensions = (".jpg", ".jpeg", ".png", ".webp")
files = [src / "main.jsx", src / "TrapArtworkViewer.jsx", src / "catalog.js"]

def stop(message):
    raise SystemExit("ERROR: " + message + "\nNo files changed.")

if not public.is_dir() or not all(p.is_file() for p in files):
    stop("Extract this ZIP in the drem_mel project root (not frontend).")

# Determine real filenames, preserving case and extension.
located = {}
for ident in ids:
    for directory in (public, src / "assets"):
        if not directory.is_dir():
            continue
        candidates = [p for p in directory.iterdir()
                      if p.is_file() and p.stem.casefold() == ident
                      and p.suffix.lower() in extensions]
        if candidates:
            candidates.sort(key=lambda p: extensions.index(p.suffix.lower()))
            located[ident] = candidates[0]
            break
    if ident not in located:
        stop(f"Cannot find {ident}.jpg (or .jpeg, .png, .webp). Put it in frontend/public/assets and rerun.")

old = {p: p.read_text(encoding="utf-8") for p in files}
new = {}
for p, expected in ((files[0], {"art": 2, "a": 1}), (files[1], {"art": 1})):
    content = old[p]
    for variable, count in expected.items():
        pattern = (r"src\s*=\s*\{\s*['\"]/assets/['\"]\s*\+\s*"
                   + variable + r"\.id\s*\+\s*['\"]\.webp['\"]\s*\}")
        replacement = "src={" + variable + ".imgSrc || `/assets/${" + variable + ".id}.webp`}"
        existing = len(re.findall(r"src\s*=\s*\{\s*" + variable + r"\.imgSrc\s*\|\|", content))
        content, found = re.subn(pattern, lambda _: replacement, content)
        if found + existing != count:
            stop(f"{p.name}: expected {count} gallery image expression(s) for {variable}, found {found + existing}.")
    new[p] = content

catalog = old[files[2]]
if len(re.findall(r"\bconst\s+artworks\s*=", catalog)) != 1:
    stop("catalog.js must contain exactly one const artworks declaration.")
for ident, image in located.items():
    pattern = re.compile(r"\{[^{}]*?\bid\s*:\s*(['\"])" + re.escape(ident) + r"\1[^{}]*?\}", re.S)
    matches = list(pattern.finditer(catalog))
    if len(matches) != 1:
        stop(f"catalog.js: expected exactly one entry with id {ident}, found {len(matches)}.")
    match = matches[0]
    entry = match.group()
    path = json.dumps("/assets/" + image.name)
    if re.search(r"\bimgSrc\s*:", entry):
        entry, replaced = re.subn(r"\bimgSrc\s*:\s*(['\"])[^'\"\r\n]*\1", lambda _: "imgSrc: " + path, entry)
        if replaced != 1:
            stop(f"catalog.js: could not safely update imgSrc for {ident}.")
    else:
        entry = entry.replace("{", "{ imgSrc: " + path + ", ", 1)
    catalog = catalog[:match.start()] + entry + catalog[match.end():]
new[files[2]] = catalog

# All inputs validated. Backup original files before any changes.
backup = here / "backup"
backup.mkdir(exist_ok=True)
for p in files:
    saved = backup / p.name
    if not saved.exists():
        shutil.copy2(p, saved)
for ident, image in located.items():
    destination = public / image.name
    if image != destination and not destination.exists():
        shutil.copy2(image, destination)
    print(f"{ident}: /assets/{image.name}")
for p in files:
    if new[p] != old[p]:
        tmp = p.with_name(p.name + ".image-fix.tmp")
        tmp.write_text(new[p], encoding="utf-8")
        tmp.replace(p)
print("Gallery image paths fixed. Existing artwork, Stripe and site layout unchanged.")
print("Backups: drem-mel-image-fix/backup")
print("Preview locally: cd frontend && npm run dev")
