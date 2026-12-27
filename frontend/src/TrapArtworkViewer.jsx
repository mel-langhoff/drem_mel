import React,{useEffect,useRef,useState} from 'react';

export default function TrapArtworkViewer({art,onClose,onStep,canStep}){
  const dialog=useRef(null);
  const viewport=useRef(null);
  const [zoom,setZoom]=useState(1);
  useEffect(()=>{dialog.current.showModal();},[]);
  useEffect(()=>{setZoom(1)},[art.id]);
  useEffect(()=>{
    const area=viewport.current;
    if(area){area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;area.scrollTop=(area.scrollHeight-area.clientHeight)/2;}
  },[zoom,art.id]);
  function step(direction){if(canStep){setZoom(1);onStep(direction);}}
  return <dialog ref={dialog} className="trap-viewer" aria-label={'Artwork detail: '+art.title}
    onCancel={e=>{e.preventDefault();onClose()}}
    onClick={e=>{if(e.target===e.currentTarget)onClose()}}
    onKeyDown={e=>{if(e.target===viewport.current&&zoom>1)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
    <div className="trap-viewer-bar">
      <div><h2>{art.title}</h2><p>{art.material}</p></div>
      <button className="trap-viewer-close" onClick={onClose} aria-label="Close artwork viewer" autoFocus>×</button>
    </div>
    <div className="trap-zoom-viewport" ref={viewport} tabIndex={0} aria-label="Artwork image. Scroll to inspect while zoomed.">
      <div className="trap-zoom-canvas" style={{width:(zoom*100)+'%',height:(zoom*100)+'%'}}>
        <img src={art.imgSrc || `/assets/${art.id}.webp`} alt={art.alt}/>
      </div>
    </div>
    <div className="trap-viewer-controls">
      <button onClick={()=>step(-1)} disabled={!canStep}>← Previous</button>
      <div className="trap-zoom-buttons" role="group" aria-label="Image magnification">
        <button onClick={()=>setZoom(z=>Math.max(1,z-.5))} disabled={zoom===1} aria-label="Zoom out">−</button>
        <button onClick={()=>setZoom(1)} aria-label="Reset zoom"><span aria-live="polite">{Math.round(zoom*100)}%</span></button>
        <button onClick={()=>setZoom(z=>Math.min(3,z+.5))} disabled={zoom===3} aria-label="Zoom in">+</button>
      </div>
      <button onClick={()=>step(1)} disabled={!canStep}>Next →</button>
    </div>
    {zoom>1&&<p className="trap-zoom-hint">Scroll or swipe to inspect the details.</p>}
  </dialog>
}
