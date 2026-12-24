# DREM.MEL — Stripe-managed shop

This update replaces the hand-edited inventory on the Shop page with a live
read-only Stripe catalog. It keeps your home page, gallery, artwork files and
other pages. The gallery no longer displays the old manual purchase buttons;
buying happens through the Shop. Your old inventory.js and commerce.js are
left in place but are no longer used by the site. The API is a small Node.js
Vercel Function; no additional backend hosting, database or npm dependencies.

## 1. Connect Stripe once

1. Open https://dashboard.stripe.com/apikeys in the same mode/account as your
   products. For actual purchases, use live mode (not a sandbox).
2. Create a **restricted key** named DREM.MEL Shop. Grant **Read** permissions
   to **Products**, **Prices**, **Payment Links**, and **Checkout Sessions**.
   Leave unrelated permissions set to None; no Write permissions are needed.
3. Open https://vercel.com/dashboard, select your Drem.Mel website project,
   then Settings > Environment Variables. Add:
   - Name: STRIPE_SECRET_KEY
   - Value: the restricted key you just created
   - Environment: Production (Preview only if you intentionally use a
     separate test key there)
   Never put this value in GitHub, React, VITE_* variables, or a chat message.
4. Verify project Settings: root directory frontend, framework Vite, build
   command npm run build, output directory dist. This update also includes
   vercel.json to set the build and output directory.

## 2. Update the website

From Git Bash, in your existing repository (commit or back up local changes
before overwriting files):

```bash
cd ~/Documents/coding_projects/drem_mel
unzip -o ~/Downloads/Drem-Mel-Stripe-Dashboard-0.4.zip
cd frontend
npm ci
npm test
npm run build
cd ..
git add frontend/api frontend/server frontend/src/main.jsx frontend/src/StripeShop.jsx frontend/src/stripe-shop.css frontend/tests/stripe-catalog.test.js frontend/package.json frontend/vercel.json frontend/vite.config.js STRIPE-SETUP.md
git commit -m "Sync Drem.Mel shop with Stripe Dashboard"
git push
```

If the deployment isn't triggered, click Redeploy in Vercel after saving your
environment variable. Vercel must publish a new deployment to pick up the key.
The website's Shop is https://drem-mel.com/#/shop

## 3. Manage products in Stripe — not your code

Go to https://dashboard.stripe.com/products to add/edit active products, names,
descriptions, photos and one-time prices. Every active product in the connected
account/mode appears automatically on the shop page. Archive a product to hide
it. Add a payment link to make a product purchasable.

Go to https://dashboard.stripe.com/payment-links to create or edit a payment link.
For each unique handmade artwork:

- Select that one product and its one-time price.
- Quantity 1; do not permit customers to change quantity.
- Under options, enable **Limit the number of payments** and set the limit to 1.
- Do not add optional products or bundle multiple pieces in one link.
- Configure shipping address collection, supported countries, shipping rates,
  and any taxes you need. The site shows the item price; final amounts are in Stripe Checkout.
- Keep exactly one active link for that unique artwork. Deactivate duplicates.
- Save the link. There is no need to copy the URL to your website.

The site looks up both lists automatically; refresh the Shop to see edits.
Stripe automatically deactivates a capped link when a Checkout Session completes.
The shop verifies paid sessions before labeling a piece Sold. Unlinked,
uncapped, ambiguous, inactive, or otherwise unsuitable links show the product
as unavailable (not an actionable Buy button). For cards with a buy button,
the amount is read from the actual linked price; if you change the price,
update the payment link to the new price and deactivate the old one.

For a craft-fair sale or other offline sale, deactivate that payment link in Stripe
immediately and set product metadata status=sold to preserve the Sold listing,
or archive the product to hide it. Do not reuse the same product for a new
physical piece after it has sold. Create a new product instead.

Stripe's per-link limit is not a cross-channel inventory reservation system.
Use one link per unique artwork, keep quantity fixed at one, and check
payment status before shipping. Only fulfill paid orders. Pending/delayed
payment sessions can deactivate a link before payment actually clears.

For display photos, upload a photo in the Stripe product editor. Alternatively,
set product metadata artId to an existing local gallery ID (see frontend/src/catalog.js).
There is no cart: each piece has its own Stripe-hosted checkout.

## Local preview (optional)

In Git Bash, from frontend:
```bash
read -s -p "Stripe restricted test key: " STRIPE_SECRET_KEY; echo
export STRIPE_SECRET_KEY
npm run dev
```
Open the local Vite URL, then Shop. This uses the same handler. The key stays
in this terminal's server environment. After stopping Vite, run
`unset STRIPE_SECRET_KEY`. Do not prefix the key with VITE_.

## Troubleshooting
- "Stripe has not been connected": the server-side variable is missing or
  invalid. Check Vercel Settings and redeploy.
- "The shop is temporarily unavailable": check the function's logs in Vercel
  and the restricted key's four Read permissions. No secret or payment details
  are exposed to customers.
- An empty store or TEST MODE banner: verify the Stripe account/mode used
  to create the key matches the products you created.
- "Checkout not available": inspect the linked Stripe Payment Link, especially
  the one-payment cap, one fixed quantity, single active link, and price.
- A product's actual price at checkout is controlled by its payment link,
  not by the former inventory.js file.

The update includes mocked catalog, link, pagination, and API handler tests,
but your account must be connected and verified in Vercel before taking orders.
