import React from 'react';
import './commission-portfolio.css';

const pieces = [
  {id:'francis', name:'Francis', subject:'the cat', material:'Hand-engraved green glass', shape:'portrait'},
  {id:'marlee', name:'Marlee', subject:'the dog', material:'Hand-engraved teal glass', shape:'landscape'}
];

function CommissionPair({piece}) {
  return <article className={'commission-pair commission-'+piece.shape} aria-labelledby={'commission-'+piece.id}>
    <header className="commission-pair-heading">
      <h2 id={'commission-'+piece.id}>{piece.name}</h2>
      <p>{piece.material}</p>
    </header>
    <div className="commission-comparison">
      <figure className="commission-original">
        <figcaption>Reference photograph</figcaption>
        <a href={'/assets/'+piece.id+'-reference.webp'} target="_blank" rel="noopener noreferrer" aria-label={'View full-size reference photograph of '+piece.name}>
          <img src={'/assets/'+piece.id+'-reference.webp'} alt={piece.name+' '+piece.subject+' — original reference photo'} loading="lazy"/>
        </a>
      </figure>
      <figure className="commission-finished">
        <figcaption>Finished engraving</figcaption>
        <a href={'/assets/'+piece.id+'.webp'} target="_blank" rel="noopener noreferrer" aria-label={'View full-size engraving of '+piece.name}>
          <img src={'/assets/'+piece.id+'.webp'} alt={'Hand-engraved portrait of '+piece.name+' on glass'} loading="lazy"/>
        </a>
      </figure>
    </div>
  </article>;
}

export default function CommissionPortfolio({contactHref = '#/contact?type=commission'}) {
  return <main className="page commissions-page">
    <header className="commission-intro">
      <div>
        <h1>Commissions</h1>
        <p>From your photograph to a hand-engraved original.</p>
      </div>
      <a className="commission-request" href={contactHref}>Request a commission <span aria-hidden="true">↗</span></a>
    </header>
    <section className="commission-examples" aria-label="Completed commissions">
      {pieces.map(piece => <CommissionPair key={piece.id} piece={piece}/>)}
    </section>
  </main>;
}
