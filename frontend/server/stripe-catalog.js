// This module runs only on the server. No Stripe key is sent to the browser.
const STRIPE_API = 'https://api.stripe.com/v1';
const ID = /^(prod|price|plink|li|cs)_[A-Za-z0-9_]+$/;
const ZERO_DECIMAL = new Set(['bif','clp','djf','gnf','jpy','kmf','krw','mga','pyg','rwf','vnd','vuv','xaf','xof','xpf']);

export function keyMode(key) {
  const match = typeof key === 'string' && key.match(/^(?:rk|sk)_(test|live)_[A-Za-z0-9_]+$/);
  return match ? match[1] : null;
}

export function stripeClient(key, fetcher = fetch) {
  async function get(path, params = {}) {
    const query = new URLSearchParams(params);
    const response = await fetcher(STRIPE_API + path + '?' + query, {
      method: 'GET',
      headers: {Authorization: 'Bearer ' + key, Accept: 'application/json'},
      redirect: 'error', signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error('Stripe request failed (' + response.status + ')');
    return response.json();
  }
  async function list(path, params = {}) {
    const rows = [];
    let cursor;
    for (let page = 0; page < 10; page++) {
      const data = await get(path, {...params, limit: '100', ...(cursor ? {starting_after: cursor} : {})});
      if (!Array.isArray(data.data)) throw new Error('Invalid list response');
      rows.push(...data.data);
      if (!data.has_more) return rows;
      const next = data.data.at(-1)?.id;
      if (!next || next === cursor || !ID.test(next)) throw new Error('Invalid Stripe pagination cursor');
      cursor = next;
    }
    throw new Error('Catalog exceeds supported size');
  }
  return {get, list};
}

function objectId(value) {return typeof value === 'string' ? value : value?.id;}
function safePrice(price) {
  return price && typeof price === 'object' && price.active === true &&
    price.type === 'one_time' && !price.custom_unit_amount &&
    Number.isSafeInteger(price.unit_amount) && price.unit_amount > 0 &&
    /^[a-z]{3}$/.test(price.currency);
}
function publicPrice(price) {
  if (!safePrice(price)) return null;
  const currency = price.currency;
  const divisor = ZERO_DECIMAL.has(currency) ? 1 : ['bhd','jod','kwd','omr','tnd'].includes(currency) ? 1000 : 100;
  return {amount: price.unit_amount / divisor, currency: currency.toUpperCase()};
}
function validCheckout(url, mode) {
  try {
    const parsed = new URL(url);
    return parsed.origin === 'https://buy.stripe.com' && !parsed.username && !parsed.password &&
      parsed.pathname.length > 1 && (mode === 'test' ? parsed.pathname.startsWith('/test_') : !parsed.pathname.startsWith('/test_'));
  } catch {return false;}
}
function secureImage(url) {
  try {return new URL(url).protocol === 'https:';} catch {return false;}
}
function explainCheckout(active,related,mode) {
  if(related.some(x=>x.paid)) return 'review_prior_payment';
  if(!related.length) return 'no_matching_payment_link';
  if(!active.length) return 'inactive_link';
  if(active.length>1) return 'multiple_active_links';
  const {link,lines}=active[0];
  if(lines.length!==1 || link.optional_items?.length) return 'multiple_or_optional_items';
  if(lines[0].quantity!==1 || lines[0].adjustable_quantity?.enabled) return 'set_fixed_quantity_one';
  if(!safePrice(lines[0].price)) return 'check_one_time_price';
  const cap=link.restrictions?.completed_sessions;
  if(cap?.limit!==1) return 'set_payment_limit_one';
  if(!Number.isInteger(cap.count)) return 'missing_completion_count';
  if(cap.count!==0) return 'verify_completed_session';
  if(!validCheckout(link.url,mode)) return 'unsupported_link_url';
  return 'review_link';
}

function onePiece(link, lines, mode) {
  const item = lines[0];
  const cap = link.restrictions?.completed_sessions;
  return link.active === true && link.livemode === (mode === 'live') &&
    lines.length === 1 && item.quantity === 1 && !item.adjustable_quantity?.enabled &&
    !link.optional_items?.length && safePrice(item.price) &&
    cap?.limit === 1 && Number.isInteger(cap?.count) && cap.count === 0 &&
    validCheckout(link.url, mode);
}
async function parallelMap(items, operation, concurrency = 5) {
  const results = new Array(items.length);
  let index = 0;
  await Promise.all(Array.from({length: Math.min(items.length, concurrency)}, async () => {
    while (index < items.length) {
      const next = index++;
      results[next] = await operation(items[next]);
    }
  }));
  return results;
}

// All active products are visible; only a single eligible, single-piece link
// can offer a buy button. No checkout, customer or payment data is public.
export async function catalogFromStripe(stripe, mode) {
  const [products, links] = await Promise.all([
    stripe.list('/products', {active: 'true', 'expand[]': 'data.default_price'}),
    stripe.list('/payment_links')
  ]);
  const productMap = new Map(products.filter(p => p.active === true && p.livemode === (mode === 'live')).map(p => [p.id,p]));
  const indexedLinks = await parallelMap(links.filter(l => l.livemode === (mode === 'live')), async link => {
    if (!/^plink_[A-Za-z0-9]+$/.test(link.id)) throw new Error('Invalid link ID');
    const lines = await stripe.list('/payment_links/' + link.id + '/line_items');
    const optionalIds = (link.optional_items || []).map(i => objectId(i.price)).filter(Boolean);
    // Resolve optional item prices so an active bundle cannot be mistaken for
    // the one and only active payment link associated with a unique artwork.
    const optionalProducts = await parallelMap(optionalIds, async id => {
      if (!/^price_[A-Za-z0-9]+$/.test(id)) throw new Error('Invalid price ID');
      return objectId((await stripe.get('/prices/' + id)).product);
    });
    const productIds = new Set([...lines.map(item => objectId(item.price?.product)), ...optionalProducts]);
    if (![...productIds].some(id => productMap.has(id))) return null;
    let paid = false;
    // A newly created capped link with count zero has never completed.
    // For inactive/used/uncapped links, verify that at least one session was paid.
    if (link.restrictions?.completed_sessions?.count !== 0 || !link.active) {
      const sessions = await stripe.list('/checkout/sessions', {payment_link: link.id, status: 'complete'});
      paid = sessions.some(s => s.payment_status === 'paid' && s.status === 'complete');
    }
    return {link, lines, productIds, paid};
  });
  return [...productMap.values()].map(product => {
    const related = indexedLinks.filter(entry => entry?.productIds.has(product.id));
    const active = related.filter(entry => entry.link.active);
    // Do not infer a sale from an inactive link alone. For historical bundles
    // (including optional products), don't assert that every product was sold.
    const paid = related.some(entry => entry.paid && entry.lines.length === 1 &&
      !entry.link.optional_items?.length && objectId(entry.lines[0].price?.product) === product.id);
    const sold = paid || String(product.metadata?.status || '').trim().toLowerCase() === 'sold';
    const eligible = !sold && !related.some(entry => entry.paid) && active.length === 1 &&
      onePiece(active[0].link, active[0].lines, mode);
    const linkedPrice = eligible ? active[0].lines[0].price : null;
    const fallbackPrice = typeof product.default_price === 'object' ? product.default_price : null;
    const image = Array.isArray(product.images) ? product.images.find(secureImage) : null;
    return {
      id: product.id,
      name: product.name,
      description: product.description || '',
      image: image || null,
      artId: typeof product.metadata?.artId === 'string' ? product.metadata.artId : null,
      price: publicPrice(linkedPrice || fallbackPrice),
      status: sold ? 'sold' : eligible ? 'available' : 'unavailable',
      checkoutReason: sold || eligible ? null : explainCheckout(active,related,mode),
      checkoutUrl: eligible ? active[0].link.url : null
    };
  });
}
