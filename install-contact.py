"""Patch only the known navigation/route and commission CTA, preserving other code."""
from pathlib import Path
import re
import sys

p = Path("frontend/src/main.jsx")
if not p.is_file():
    sys.exit("Run this from the drem_mel project root (the folder containing frontend).")
original = p.read_text(encoding="utf-8")
source = original
if "import Contact from './Contact.jsx';" not in source:
    match = re.search(r"(?m)^import\s+.*StripeShop.*;\s*$", source)
    if not match:
        sys.exit("Could not find the StripeShop import. No changes made; use the manual instructions in CONTACT-SETUP.md.")
    source = source[:match.end()] + "\nimport Contact from './Contact.jsx';" + source[match.end():]
if not re.search(r"\[\s*['\"]contact['\"]\s*,\s*['\"]Contact['\"]\s*\]", source):
    nav = re.compile(r"(\[\s*['\"]commissions['\"]\s*,\s*['\"]Commissions['\"]\s*\])")
    source, n = nav.subn(r"\1,['contact','Contact']", source, count=1)
    if n != 1:
        sys.exit("Could not find the existing Commissions navigation item. No changes made.")
if "location.hash.slice(2).split('?')[0]" not in source:
    source = source.replace("location.hash.slice(2)", "location.hash.slice(2).split('?')[0]")
if "route==='contact'?<Contact/>" not in source:
    route_pattern = re.compile(r"(route\s*===\s*['\"]commissions['\"]\s*\?\s*<Commissions\s*/>\s*:)")
    source, n = route_pattern.subn(r"\1route==='contact'?<Contact/>:", source, count=1)
    if n != 1:
        sys.exit("Could not find Commissions route. No changes made; see CONTACT-SETUP.md.")
# Replace just the link on the existing commissions page, not any unrelated links.
source = re.sub(r'href=["\']https://mel-langhoff\.com/contact["\'](\s*>\s*Request a commission)', r'href="#/contact?type=commission"\1', source, count=1)
if source != original:
    backup = p.with_suffix(".jsx.before-contact")
    if not backup.exists():
        backup.write_text(original, encoding="utf-8")
    p.write_text(source, encoding="utf-8")
    print("Installed DREM.MEL Contact page. Your original main.jsx was backed up.")
else:
    print("DREM.MEL Contact is already installed.")
