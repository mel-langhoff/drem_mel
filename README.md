# DREM.MEL — Neon Exhibition (v0.3)

React + Vite frontend; backend reserved for future Python/Flask. The homepage has a wall-mounted neon sign, interactive lettering, and a power switch. The gallery features Mel's actual photographs, a selected exhibit, category filters, and an enlarged keyboard-accessible viewer.

## Run locally (Git Bash)

Extract the ZIP directly into your existing project root. Matching source files will be replaced.

```bash
cd frontend
npm ci
npm test
npm run dev
```

Vite serves at http://localhost:5173. For a production build run `npm run build` (output: root dist/). For Vercel, use frontend as Root Directory and the Build Command `npm run build:vercel` with output directory `dist`. No server is needed.

## Set up the shop

The storefront and gallery read `frontend/src/inventory.js`. Keep it empty until availability and pricing are confirmed. Each record can reference an existing gallery artwork ID with `artId`, or supply a shop-only title, photo path, material, and alt text. Price is in USD cents (3500 is $35.00). Status: available, sold, or draft.

1. Create a corresponding Stripe product and Payment Link using the correct price and shipping settings. See https://docs.stripe.com/payment-links.
2. Confirm any applicable taxes, shipping charges, purchase limits, and returns policy using the Stripe Dashboard.
3. Paste the actual hosted payment link into the item. The website checks that it is an HTTPS buy.stripe.com URL and displays test-mode links as test checkout. No secret API keys are needed by this frontend.
4. For a one-off artwork, configure the payment link to allow only one purchase before publishing. After it sells, deactivate its link and update the item's status to sold. Redeploy the website. Sold entries remain visible in the portfolio without a checkout button.

There is no automatic Stripe webhook or inventory synchronization in this version. The browser does not process payment data. No actual products, prices, real payment links, or sold claims have been created. The five Node tests verify local pricing, link validation, status handling, and catalog resolution; live payments were not tested. Commission and contact links use Mel's current portfolio contact page.

## Files

- frontend/src/main.jsx — site navigation, gallery, shop and controls
- frontend/src/style.css — visual theme, responsive styling and neon lighting
- frontend/src/catalog.js — portfolio artworks
- frontend/src/inventory.js — editable shop inventory
- frontend/src/commerce.js — hosted checkout validation and pricing
- frontend/tests/commerce.test.js — unit tests
- frontend/public/assets/ — artwork photographs and homepage imagery
- backend/ — future Python server, not needed for this release
