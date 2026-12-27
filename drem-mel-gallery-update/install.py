#!/usr/bin/env python3
"""Install gallery images and append entries without replacing existing artwork."""
import json
import re
import shutil
from pathlib import Path

package = Path(__file__).resolve().parent
project = package.parent
catalog = project / "frontend" / "src" / "catalog.js"
assets = project / "frontend" / "public" / "assets"
manifest = package / "gallery-additions.json"
start = "// BEGIN DREM.MEL GALLERY EXPANSION"
end = "// END DREM.MEL GALLERY EXPANSION"

if not catalog.is_file() or not assets.is_dir():
    raise SystemExit("ERROR: Extract drem-mel-gallery-update inside the drem_mel project root first.")
entries = json.loads(manifest.read_text(encoding="utf-8"))
ids = [entry["id"] for entry in entries]
if len(ids) != 9 or len(set(ids)) != len(ids) or not all(re.fullmatch(r"gallery-[a-z0-9-]+", i) for i in ids):
    raise SystemExit("ERROR: Invalid gallery manifest.")
# Check all images and destinations before writing anything.
for code in ids:
    src = package / "assets" / f"{code}.webp"
    dst = assets / src.name
    if not src.is_file() or src.stat().st_size < 1000:
        raise SystemExit(f"ERROR: Missing or incomplete image: {src.name}")
    with src.open("rb") as f:
        signature = f.read(12)
    if signature[:4] != b"RIFF" or signature[8:12] != b"WEBP":
        raise SystemExit(f"ERROR: Not a WebP image: {src.name}")
    if dst.exists() and dst.read_bytes() != src.read_bytes():
        raise SystemExit(f"ERROR: Existing file differs: {dst}. No existing images were overwritten.")
original = catalog.read_text(encoding="utf-8")
if not re.search(r"\b(?:const|let|var)\s+artworks\s*=\s*\[", original):
    raise SystemExit("ERROR: Could not recognize the artworks array in catalog.js; no files changed.")
if start in original or end in original:
    if original.count(start) != 1 or original.count(end) != 1 or original.index(start) > original.index(end):
        raise SystemExit("ERROR: Incomplete previous gallery block; no files changed.")
    updated = original
    print("Gallery expansion is already present. Checking images.")
else:
    if not re.search(r"\bexport\s*\{[^}]*\bartworks\b[^}]*\}", original) and not re.search(r"\bexport\s+(?:const|let|var)\s+artworks\s*=", original):
        raise SystemExit("ERROR: Could not recognize the artworks export; no files changed.")
    block = ("\n\n" + start + "\n"
             + "for (const piece of " + json.dumps(entries, ensure_ascii=False, indent=2) + ") {\n"
             + "  if (!artworks.some(existing => existing.id === piece.id)) artworks.push(piece);\n"
             + "}\n" + end + "\n")
    updated = original.rstrip() + block
    backup = package / "catalog.js.original"
    if not backup.exists():
        shutil.copy2(catalog, backup)
    print("Original catalog backed up in drem-mel-gallery-update/catalog.js.original")
for code in ids:
    src = package / "assets" / f"{code}.webp"
    dst = assets / src.name
    if not dst.exists():
        shutil.copy2(src, dst)
if updated != original:
    temporary = catalog.with_suffix(".js.gallery-tmp")
    temporary.write_text(updated, encoding="utf-8")
    temporary.replace(catalog)
print(f"Success: {len(ids)} gallery images installed. Your existing work, shop and site configuration were preserved.")
