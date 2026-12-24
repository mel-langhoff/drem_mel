import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {artworks,products} from './catalog';
import './style.css';

const sections=[['gallery','Gallery'],['shop','Shop'],['commissions','Commissions'],['about','About']];
const readRoute=()=>sections.some(([id])=>id===location.hash.slice(2))?location.hash.slice(2):'home';
const navigate=id=>{location.hash=id==='home'?'#/':'#/'+id;};
function Orbit(){
 const orbit=useRef(null); const pause=useRef(false); const focus=useRef(false);
 useEffect(()=>{
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let angle=-90,frame,last=performance.now();
  const update=(now)=>{
   const dt=Math.min(now-last,50);last=now;
   if(!pause.current&&!focus.current&&!reduced.matches)angle=(angle+dt*0.008)%360;
   orbit.current?.style.setProperty('--turn',angle+'deg');
   frame=requestAnimationFrame(update);
  };
  frame=requestAnimationFrame(update);return()=>cancelAnimationFrame(frame);
 },[]);
 return <main className="home">
   <div className="logo-wrap"><img className="neon-sign" src="/assets/neon-pink.png" alt="DREM.MEL neon rotary tool" /></div>
   <nav ref={orbit} className="orbit" aria-label="Main menu" onMouseLeave={()=>pause.current=false} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))focus.current=false}}>
    <div className="orbit-line" aria-hidden="true"/>
    {sections.map(([id,label],i)=><a key={id} className={'planet planet-'+i} href={'#/'+id} style={{'--offset':(i*90)+'deg'}} onMouseEnter={()=>pause.current=true} onMouseLeave={()=>pause.current=false} onFocus={()=>focus.current=true}>{label}</a>)}
   </nav>
  </main>
}
function PageHeader({route}){return <header className="header"><a className="brand" href="#/">DREM<span>.MEL</span></a><nav aria-label="Pages">{sections.map(([id,label])=><a key={id} href={'#/'+id} aria-current={route===id?'page':undefined}>{label}</a>)}</nav></header>}
function Gallery(){
 const [category,setCategory]=useState('all');const [active,setActive]=useState(null);const closeRef=useRef(null);const opener=useRef(null);
 const items=category==='all'?artworks:artworks.filter(a=>a.category===category);
 useEffect(()=>{if(active===null)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';closeRef.current?.focus();const keys=e=>{if(e.key==='Escape')setActive(null);if(e.key==='ArrowRight')setActive(v=>(v+1)%items.length);if(e.key==='ArrowLeft')setActive(v=>(v+items.length-1)%items.length);if(e.key==='Tab'){const buttons=Array.from(document.querySelectorAll('.viewer button:not([disabled])'));if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0]?.focus()}}};window.addEventListener('keydown',keys);return()=>{window.removeEventListener('keydown',keys);document.body.style.overflow=previous}},[active!==null,items.length]);
 const close=()=>{setActive(null);requestAnimationFrame(()=>opener.current?.focus())};
 return <main className="page gallery-page"><h1>Gallery</h1><div className="filters" aria-label="Artwork collections">{['all','Glass','Pyrography','Mixed media'].map(x=><button key={x} aria-pressed={category===x} onClick={()=>{setCategory(x);setActive(null)}}>{x==='all'?'All work':x}</button>)}</div>
 <div className="gallery-grid">{items.map((a,i)=><figure key={a.id}><button className="art-button" onClick={e=>{opener.current=e.currentTarget;setActive(i)}} aria-label={'Enlarge '+a.title}><img src={'/assets/'+a.id+'.webp'} alt={a.alt} loading="lazy"/></button><figcaption><strong>{a.title}</strong><span>{a.material}</span></figcaption></figure>)}</div>
 {!items.length&&<p className="empty">More work coming soon.</p>}
 {active!==null&&<div className="viewer" role="dialog" aria-modal="true" aria-label={items[active].title} onClick={e=>{if(e.target===e.currentTarget)close()}}><button ref={closeRef} className="viewer-close" aria-label="Close image" onClick={close}>×</button><button className="viewer-prev" aria-label="Previous image" disabled={items.length<2} onClick={()=>setActive((active+items.length-1)%items.length)}>‹</button><figure><img src={'/assets/'+items[active].id+'.webp'} alt={items[active].alt}/><figcaption><strong>{items[active].title}</strong><span>{items[active].material}</span></figcaption></figure><button className="viewer-next" aria-label="Next image" disabled={items.length<2} onClick={()=>setActive((active+1)%items.length)}>›</button></div>}
 </main>
}
function Shop(){return <main className="page shop-page"><h1>Shop</h1>{products.length===0?<div className="split"><img src="/assets/fronds.webp" alt="Hand-engraved green fern tumblers"/><div><h2>Coming soon.</h2><p>Original hand-engraved artwork will be available here as soon as the first collection is ready.</p><a className="text-link" href="https://mel-langhoff.com/contact">Ask about a piece</a></div></div>:<div className="gallery-grid">{products.map(p=><article key={p.id}><img src={p.photo} alt={p.title}/><h2>{p.title}</h2><p>{new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(p.price)}</p>{p.sold?<p>Sold</p>:/^https:\/\/buy\.stripe\.com\//.test(p.paymentUrl||'')?<a href={p.paymentUrl} className="text-link">Buy this piece</a>:<p>Contact for availability</p>}</article>)}</div>}</main>}
function Commissions(){return <main className="page"><h1>Commissions</h1><div className="split"><img src="/assets/marlee.webp" alt="Hand-engraved portrait of Marlee"/><div><h2>Make it personal.</h2><p>Pet portraits, favorite photographs and original designs, engraved by hand in Colorado.</p><a className="text-link" href="https://mel-langhoff.com/contact">Request a commission</a></div></div></main>}
function About(){return <main className="page"><h1>About</h1><div className="split"><img src="/assets/selfie.webp" alt="Mel's engraved self-portrait"/><div><h2>Mel Langhoff</h2><p>I engrave glass and ceramic by hand with a Dremel and do pyrography on wood and bone. I'm based in Jamestown, Colorado.</p><p>I also built Understudy, an offline creative studio for engraving and pyrography.</p><a className="text-link" href="https://understudyitstechnically.art/">Explore Understudy</a></div></div></main>}
function App(){const [route,setRoute]=useState(readRoute);useEffect(()=>{const onChange=()=>{setRoute(readRoute());window.scrollTo(0,0)};window.addEventListener('hashchange',onChange);return()=>window.removeEventListener('hashchange',onChange)},[]);useEffect(()=>{document.title='DREM.MEL'+(route==='home'?' — Art by Mel Langhoff':' — '+route[0].toUpperCase()+route.slice(1))},[route]);return route==='home'?<Orbit/>:<><PageHeader route={route}/>{route==='gallery'?<Gallery/>:route==='shop'?<Shop/>:route==='commissions'?<Commissions/>:<About/>}</>}
createRoot(document.getElementById('root')).render(<App/>);
