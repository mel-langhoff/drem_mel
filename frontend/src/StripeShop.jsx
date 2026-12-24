import React, {useEffect, useState} from 'react';
import {artworks} from './catalog';
import './stripe-shop.css';

function formatPrice(price) {
  if (!price || !Number.isFinite(price.amount)) return null;
  try {return new Intl.NumberFormat('en-US', {style:'currency',currency:price.currency}).format(price.amount);}
  catch {return null;}
}
function ProductCard({product, mode}) {
  const [failedImage,setFailedImage] = useState(false);
  const art = artworks.find(a=>a.id===product.artId);
  const image = product.image || (art ? '/assets/'+art.id+'.webp' : null);
  useEffect(()=>setFailedImage(false),[image]);
  const price = formatPrice(product.price);
  const available = product.status==='available' && product.checkoutUrl;
  const sold = product.status==='sold';
  return <article className="shop-card stripe-card">
    {image&&!failedImage?<img src={image} alt={product.name} loading="lazy" onError={()=>setFailedImage(true)}/>:<div className="stripe-placeholder">DREM<span>.MEL</span></div>}
    <div className="product-details">
      <span className={'stock-status '+(sold?'sold':available?'available':'stripe-unavailable')}>{sold?'SOLD':available?'AVAILABLE':'UNAVAILABLE'}</span>
      <h2>{product.name}</h2>
      {product.description&&<p className="stripe-description">{product.description}</p>}
      {price&&<p className="stripe-price">{price}</p>}
      {available?<a className="purchase-link stripe-buy" href={product.checkoutUrl}>{mode==='test'?'Test checkout':'Buy with Stripe'}</a>:!sold&&<span className="stripe-note">Checkout not available</span>}
    </div>
  </article>;
}
export default function StripeShop() {
  const [revision,setRevision] = useState(0);
  const [state,setState] = useState({kind:'loading'});
  useEffect(()=>{
    const controller = new AbortController();
    setState({kind:'loading'});
    (async()=>{
      try {
        const response=await fetch('/api/shop',{signal:controller.signal,cache:'no-store'});
        const data=await response.json();
        if(controller.signal.aborted)return;
        if(!response.ok){setState({kind:'error',code:data.error});return;}
        if(!Array.isArray(data.products)||!['live','test'].includes(data.mode))throw new Error('Invalid response');
        setState({kind:'ready',products:data.products,mode:data.mode});
      }catch(error){if(!controller.signal.aborted)setState({kind:'error'});}
    })();
    return ()=>controller.abort();
  },[revision]);
  useEffect(()=>{
    const refresh=()=>{if(document.visibilityState==='visible')setRevision(v=>v+1);};
    document.addEventListener('visibilitychange',refresh);
    return ()=>document.removeEventListener('visibilitychange',refresh);
  },[]);
  const ready=state.kind==='ready';
  const available=ready?state.products.filter(p=>p.status==='available'):[];
  const unavailable=ready?state.products.filter(p=>p.status==='unavailable'):[];
  const sold=ready?state.products.filter(p=>p.status==='sold'):[];
  return <main className="page shop-page stripe-shop">
    <div className="stripe-shop-heading"><h1>Shop</h1><button className="stripe-refresh" disabled={state.kind==='loading'} onClick={()=>setRevision(v=>v+1)}>Refresh</button></div>
    {state.kind==='loading'&&<p className="stripe-shop-message" role="status">Loading the shop…</p>}
    {state.kind==='error'&&<div className="stripe-shop-message" role="alert"><h2>The shop is temporarily unavailable.</h2><p>Please try again shortly, or explore the gallery.</p>{state.code==='not_configured'&&<p className="muted">Stripe has not been connected.</p>}<a className="purchase-link" href="#/gallery">Explore the gallery</a></div>}
    {ready&&state.mode==='test'&&<p className="stripe-test-banner" role="status">TEST MODE — no real payments. These are sandbox products.</p>}
    {ready&&!state.products.length&&<div className="stripe-shop-message"><h2>Nothing listed just yet.</h2><a className="purchase-link" href="#/gallery">Explore the gallery</a></div>}
    {!!available.length&&<div className="shop-grid">{available.map(p=><ProductCard key={p.id} product={p} mode={state.mode}/>)}</div>}
    {!!unavailable.length&&<section className="stripe-collection"><h2>Currently Available:</h2><div className="shop-grid">{unavailable.map(p=><ProductCard key={p.id} product={p} mode={state.mode}/>)}</div></section>}
    {!!sold.length&&<section className="sold-collection"><h2>Sold pieces</h2><div className="shop-grid">{sold.map(p=><ProductCard key={p.id} product={p} mode={state.mode}/>)}</div></section>}
  </main>;
}
