// Add ONLY confirmed products here. The gallery itself never implies availability.
// Status: 'available', 'sold', or 'draft'. Price is in US cents.
// Artworks may be matched by artId, or new shop-only items can provide title/photo/material/alt.
// The example below is intentionally commented out, not a real listing.
//
// {
//   id: 'fern-fronds', artId: 'fronds', priceCents: 3500,
//   status: 'available', stripePaymentLink: 'https://buy.stripe.com/REPLACE_WITH_REAL_LINK'
// }
//
// Confirm the Stripe price, shipping, taxes and purchase limit before publishing.
// Once sold, deactivate the payment link and change status to 'sold'.
export const inventory = [];
