DREM.MEL gallery image fix
Run from Git Bash:
  cd ~/Documents/coding_projects/drem_mel
  unzip -o ~/Downloads/Drem-Mel-Image-Fix.zip
  python drem-mel-image-fix/install.py
  cd frontend
  npm run dev

The script updates src/main.jsx, src/TrapArtworkViewer.jsx, and
src/catalog.js, and finds the existing banjo, naut, pinecone and porph
photos by filename. It supports JPG, JPEG, PNG and WebP. If photos
are in src/assets, it copies them to public/assets, leaving originals.
Original source files are backed up. Stripe and deployment are untouched.

Future artwork: place the photo in frontend/public/assets and add
an entry to frontend/src/catalog.js containing an imgSrc property:
  imgSrc: "/assets/my-photo.jpg"
Existing artwork without imgSrc continues to use its original WebP.
