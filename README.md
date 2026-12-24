# DREM.MEL — Trap Barbie design draft

React + Vite frontend; backend folder reserved for future Python/Flask services.

```bash
cd frontend
npm install
npm run dev
```

Production: `npm run build` from frontend creates the root dist folder. Hash-based navigation works on static hosting (including Vercel). Set Vercel root directory to frontend and output directory to ../dist, or deploy the contents of dist as static files.

Artwork images are from Mel's existing portfolio. The homepage uses a pink/violet neon render of the existing DREM.MEL logo. No product inventory or real checkout links are configured yet. Add confirmed stock and Stripe links to frontend/src/catalog.js before sales. The contact and commission links point to Mel's current portfolio contact page.
