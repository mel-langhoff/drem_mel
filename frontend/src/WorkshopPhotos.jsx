import React from 'react';
import './workshop-photos.css';

export default function WorkshopPhotos() {
  return (
    <section className="workshop-photos" aria-labelledby="workshop-title">
      <header className="workshop-header">
        <h2 id="workshop-title">Tools of the Trade</h2>
        <p>No lasers. No acid etching. Just a rotary tool, diamond bits, patience, and an occasionally questionable amount of caffeine.</p>
      </header>
      <div className="workshop-grid">
        <figure>
          <img src="/assets/drem-mel-workstation.webp" alt="Glass engravings, stencils and rotary tool at Mel's actual workstation" loading="lazy" />
          <figcaption>The workbench · pieces in progress</figcaption>
        </figure>
        <figure>
          <img src="/assets/drem-mel-bits.webp" alt="Diamond engraving bits on a pink cloth" loading="lazy" />
          <figcaption>Diamond engraving bits</figcaption>
        </figure>
      </div>
      <p className="workshop-tagline">Fine art. Power tools. Every line engraved by hand.</p>
    </section>
  );
}
