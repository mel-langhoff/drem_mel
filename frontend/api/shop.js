import {catalogFromStripe, keyMode, stripeClient} from '../server/stripe-catalog.js';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  function send(status, body) {
    res.statusCode = status;
    res.end(JSON.stringify(body));
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(405, {error: 'method_not_allowed'});
  }
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  const mode = keyMode(key);
  if (!mode) return send(503, {error: 'not_configured'});
  try {
    const products = await catalogFromStripe(stripeClient(key), mode);
    return send(200, {mode, products});
  } catch (error) {
    // Never log Stripe responses, credentials, customer fields or raw errors.
    console.error('DREM.MEL: Stripe catalog request failed.');
    return send(502, {error: 'catalog_unavailable'});
  }
}
