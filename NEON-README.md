# DREM.MEL — Neon Trap Barbie redesign

A presentation update for the existing React/Vite project. It retains the original
neon logo, brick wall, artwork, portrait photographs, Stripe integration and
Formspree form. New fonts are bundled with their SIL Open Font License notices.
No new npm dependencies or external font requests.

## Install

From Git Bash:

```bash
cd ~/Documents/coding_projects/drem_mel
unzip -o ~/Downloads/Drem-Mel-Neon-Trap-Barbie-0.8.zip -d .
python install-neon.py
cd frontend
npm run build
cd ..
vercel --prod
```

The installer adds imports and small changes to your current main.jsx, saving a
backup as frontend/src/main.jsx.before-neon. It does not replace the full file
or modify the Stripe API, credentials, contact endpoints, existing artwork, or
product catalog.

## Design

- Centered neon logo and floating navigation with a new tagline.
- High contrast condensed typography, hot-pink actions and violet lighting across
  all interior pages.
- Gallery stage and zoomable full-size viewer, from 100% to 300%. Scroll to inspect
  the zoomed picture. Left/right arrows browse work; Escape closes the viewer.
- Stripe shop card treatment, using the real existing checkout links, prices and
  inventory statuses.
- Existing commission comparisons, artist photo, and contact form receive matching
  styling.
- Mobile layouts and reduced-motion styles.

To undo the update, restore the backup of main.jsx (provided you have made no
later changes to that file), or remove the theme import and restore the original
viewer tag, then redeploy.
