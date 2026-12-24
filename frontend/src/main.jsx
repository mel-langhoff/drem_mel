import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {artworks} from './catalog';
import {inventory} from './inventory';
import {resolveInventory, stripeCheckout, priceLabel} from './commerce';
import './style.css';

const sections=[['gallery','Gallery'],['shop','Shop'],['commissions','Commissions'],['about','About']];
const stock=resolveInventory(inventory,artworks);
const readRoute=()=>sections.some(([id])=>id===location.hash.slice(2))?location.hash.slice(2):'home';

function Home(){
 const [power,setPower]=useState(true);
 const [glowing,setGlowing]=useState(null);
 const glowColors=['#b741ff','#ff169d','#b741ff','#ff169d'];
 return <main className={'home '+(power?'power-on':'power-off')} style={{'--active-glow':glowColors[glowing]||'#bf55ff','--glow-x':glowing===null?'50%':(25+glowing*17)+'%'}}>
   <div className="wall-glow" aria-hidden="true"/>
   <button className="power-toggle" role="switch" aria-checked={power} aria-label="Neon lights" onClick={()=>setPower(v=>!v)}>
     <span className="switch-track"><span/></span><span>POWER</span>
   </button>
   <div className="home-content">
     <div className="logo-wrap"><img className="neon-sign" src="/assets/neon-pink.png" alt="DREM.MEL neon rotary tool"/></div>
     <nav className="neon-navigation" aria-label="Main menu" onMouseLeave={()=>setGlowing(null)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setGlowing(null)}}>
     {sections.map(([id,label],i)=><a key={id} className={'neon-letter sign-'+i+(glowing===i?' lit':'')} href={'#/'+id} onMouseEnter={()=>setGlowing(i)} onFocus={()=>setGlowing(i)}>{label}</a>)}
     </nav>
   </div>
 </main>
}
function Header({route}){return <header className="header"><a className="brand" href="#/" aria-label="Drem.Mel home">DREM<span>.MEL</span></a><nav aria-label="Pages">{sections.map(([id,label])=><a key={id} href={'#/'+id} aria-current={route===id?'page':undefined}>{label}</a>)}</nav></header>}

function Status({item}){if(!item)return null;return <span className={'stock-status '+(item.status==='sold'?'sold':'available')}>{item.status==='sold'?'SOLD':'AVAILABLE'}</span>}
function Purchase({item}){
 if(!item||item.status==='sold')return null;
 const checkout=stripeCheckout(item);
 return <div className="purchase">{priceLabel(item.priceCents)&&<strong>{priceLabel(item.priceCents)}</strong>}
 {checkout?<a className="purchase-link" href={checkout.url}>{checkout.test?'Test checkout':'Buy with Stripe'}</a>:<a className="purchase-link" href="https://mel-langhoff.com/contact">Inquire about this piece</a>}
 {checkout?.test&&<span className="muted">Test mode — no real payment.</span>}</div>
}
function ArtworkViewer({art,onClose,onStep,canStep}){
 const dialog=useRef(null);
 useEffect(()=>{dialog.current.showModal()},[]);
 useEffect(()=>{const key=e=>{if(e.key==='ArrowRight'){e.preventDefault();onStep(1)}if(e.key==='ArrowLeft'){e.preventDefault();onStep(-1)}};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[onStep]);
 return <dialog ref={dialog} className="viewer" aria-label={art.title} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
   <button className="viewer-close" aria-label="Close artwork viewer" onClick={onClose}>×</button>
   <figure><img src={'/assets/'+art.id+'.webp'} alt={art.alt}/><figcaption><strong>{art.title}</strong><span>{art.material}</span></figcaption></figure>
   <div className="viewer-controls"><button onClick={()=>onStep(-1)} disabled={!canStep}>Previous</button><button onClick={()=>onStep(1)} disabled={!canStep}>Next</button></div>
 </dialog>
}
function Gallery(){
 const [category,setCategory]=useState('all');
 const [index,setIndex]=useState(0);
 const [viewing,setViewing]=useState(false);
 const stage=useRef(null);
 const opener=useRef(null);
 const items=category==='all'?artworks:artworks.filter(a=>a.category===category);
 const art=items[index]||items[0];const item=stock.find(p=>p.artId===art?.id);
 function step(d){if(items.length)setIndex(v=>(v+d+items.length)%items.length)}
 function select(i){setIndex(i);stage.current?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 function close(){setViewing(false);requestAnimationFrame(()=>opener.current?.focus())}
 return <main className="page gallery-page"><div className="gallery-heading"><h1>Gallery</h1><div className="filters" role="group" aria-label="Artwork collections">{[['all','All work'],['Glass','Glass'],['Pyrography','Pyrography'],['Mixed media','Everything else']].map(([value,label])=><button key={value} aria-pressed={category===value} onClick={()=>{setCategory(value);setIndex(0)}}>{label}</button>)}</div></div>
 {art?<><section className="exhibit" ref={stage} aria-label="Current exhibit">
  <div className="exhibit-light" aria-hidden="true"/>
  <button className="exhibit-art" ref={opener} onClick={()=>setViewing(true)} aria-label={'Enlarge '+art.title}><img key={art.id} src={'/assets/'+art.id+'.webp'} alt={art.alt}/><span className="enlarge-label">View full size</span></button>
  <div className="exhibit-info" aria-live="polite">
    <div className="plaque"><h2>{art.title}</h2><p>{art.material}</p><Status item={item}/><Purchase item={item}/></div>
    <div className="exhibit-nav"><button onClick={()=>step(-1)} disabled={items.length<2}>Previous</button><button onClick={()=>step(1)} disabled={items.length<2}>Next</button></div>
  </div>
 </section>
 <div className="exhibit-collection" aria-label="Choose an artwork">{items.map((a,i)=><button key={a.id} className="thumb" aria-pressed={index===i} onClick={()=>select(i)}><img src={'/assets/'+a.id+'.webp'} alt="" loading="lazy"/><span>{a.title}</span></button>)}</div></>:<div className="empty">More work coming soon.</div>}
 {viewing&&art&&<ArtworkViewer art={art} onClose={close} onStep={step} canStep={items.length>1}/>}
 </main>
}
function Shop(){
 const available=stock.filter(item=>item.status==='available'),sold=stock.filter(item=>item.status==='sold');
 return <main className="page shop-page"><h1>Shop</h1>{!available.length?<div className="shop-empty"><img src="/assets/fronds.webp" alt="Hand-engraved green fern tumblers"/><div><h2>The shop is coming soon.</h2><p>No pieces are listed for purchase yet. In the meantime, explore the gallery or contact me about a commission.</p><div className="actions"><a className="purchase-link" href="#/gallery">Explore the gallery</a><a className="text-link" href="#/commissions">Commission a piece</a></div></div></div>:<div className="shop-grid">{available.map(p=><article className="shop-card" key={p.id}><img src={p.photo} alt={p.alt||p.title}/><div className="product-details"><Status item={p}/><h2>{p.title}</h2><p>{p.material}</p><Purchase item={p}/></div></article>)}</div>}
 {!!sold.length&&<section className="sold-collection"><h2>Sold pieces</h2><div className="shop-grid">{sold.map(p=><article className="shop-card" key={p.id}><img src={p.photo} alt={p.alt||p.title}/><div className="product-details"><Status item={p}/><h2>{p.title}</h2><p>{p.material}</p></div></article>)}</div></section>}</main>
}
function Commissions(){return <main className="page"><h1>Commissions</h1><div className="split"><img src="/assets/marlee.webp" alt="Hand-engraved portrait of Marlee"/><div><h2>Make it personal.</h2><p>Pet portraits, favorite photographs and original designs, engraved by hand in Colorado.</p><a className="purchase-link" href="https://mel-langhoff.com/contact">Request a commission</a></div></div></main>}
function About(){return <main className="page"><h1>About</h1><div className="split"><img src="/assets/selfie.webp" alt="Mel's engraved self-portrait"/><div><h2>Mel Langhoff</h2><p>I engrave glass and ceramic by hand with a Dremel and do pyrography on wood and bone. I'm based in Jamestown, Colorado.</p><p>I also built Understudy, an offline creative studio for engraving and pyrography.</p><a className="purchase-link" href="https://understudyitstechnically.art/">Explore Understudy</a></div></div></main>}
function App(){const [route,setRoute]=useState(readRoute);useEffect(()=>{const onChange=()=>{setRoute(readRoute());window.scrollTo(0,0)};window.addEventListener('hashchange',onChange);return()=>window.removeEventListener('hashchange',onChange)},[]);useEffect(()=>{document.title='DREM.MEL'+(route==='home'?' — Art by Mel Langhoff':' — '+route[0].toUpperCase()+route.slice(1))},[route]);return route==='home'?<Home/>:<><Header route={route}/>{route==='gallery'?<Gallery/>:route==='shop'?<Shop/>:route==='commissions'?<Commissions/>:<About/>}</>}
createRoot(document.getElementById('root')).render(<App/>);
