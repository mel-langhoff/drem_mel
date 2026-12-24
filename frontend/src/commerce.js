export function stripeCheckout(item) {
  if (!item || item.status !== 'available' || !Number.isSafeInteger(item.priceCents) || item.priceCents <= 0) return null;
  try {
    const url = new URL(item.stripePaymentLink);
    if (url.protocol !== 'https:' || url.hostname !== 'buy.stripe.com' || url.username || url.password || url.port) return null;
    const token = url.pathname.slice(1);
    if (!/^(?:test_)?[A-Za-z0-9]{8,}$/.test(token)) return null;
    return {url: url.href, test: token.startsWith('test_')};
  } catch { return null; }
}
export function priceLabel(cents) {
  return Number.isSafeInteger(cents) && cents > 0 ? new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100) : null;
}
export function resolveInventory(inventory, artworks) {
  const seen = new Set();
  return inventory.flatMap(item => {
    if (!item?.id || seen.has(item.id) || !['available','sold'].includes(item.status)) return [];
    const art = artworks.find(a => a.id === item.artId);
    if (item.artId && !art) return [];
    const resolved = {...art, ...item, title: item.title || art?.title, photo: item.photo || (art ? '/assets/'+art.id+'.webp' : null), material:item.material || art?.material, alt:item.alt || art?.alt || item.title};
    if (!resolved.title || !resolved.photo) return [];
    seen.add(item.id);
    return [resolved];
  });
}
