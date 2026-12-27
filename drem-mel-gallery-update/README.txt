DREM.MEL - GALLERY EXPANSION
============================
Nine gallery-only artwork images. No Stripe inventory, payment links, layout, routes,
contact form or Vercel configuration are changed. Existing gallery images are
not overwritten. Titles are editable in frontend/src/catalog.js in the
DREM.MEL GALLERY EXPANSION block.

Install using Git Bash:
    cd ~/Documents/coding_projects/drem_mel
    unzip -o ~/Downloads/Drem-Mel-Gallery-Expansion.zip -d .
    python drem-mel-gallery-update/install.py
    cd frontend
    npm run build

Preview locally:
    npm run dev

Deploy using your usual linked Vercel project:
    vercel --prod

The installer is safe to rerun and refuses to replace different existing
images. It saves your original catalog in the extracted update directory.
Do not commit the update directory; commit frontend/src/catalog.js and the nine
new frontend/public/assets/gallery-*.webp files if you want them in Git.

The original photos include clipped edges and real reflections; transparent
glass may retain reflections seen inside its outline.
