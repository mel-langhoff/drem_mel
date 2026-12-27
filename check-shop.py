from pathlib import Path
p=Path('frontend/server/stripe-catalog.js')
s=p.read_text(encoding='utf8')
if 'checkoutReason:' in s: quit()
marker='      checkoutUrl: eligible ? active[0].link.url : null'
if s.count(marker)!=1 or 'function onePiece(' not in s:
    raise SystemExit('Unexpected shop version. No changes made.')
checks="""function explainCheckout(active,related,mode) {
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

"""
updated=s.replace('function onePiece(',checks+'function onePiece(',1).replace(marker,"      checkoutReason: sold || eligible ? null : explainCheckout(active,related,mode),\n"+marker)
p.write_text(updated,encoding='utf8')
print('Added checkoutReason to the shop API. Checkout rules are unchanged.')
