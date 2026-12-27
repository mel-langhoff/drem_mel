import React from 'react';
import './tools-of-the-trade.css';

export default function ToolsOfTheTrade() {
  return (
    <section className="tools-of-the-trade" aria-labelledby="tools-title">
      <div className="tools-copy">
        <h2 id="tools-title">Tools of the Trade</h2>
        <p>No lasers. No acid etching. Just a rotary tool, diamond bits, patience, and an occasionally questionable amount of caffeine.</p>
        <p className="tools-tagline">Fine art. Power tools. Every line engraved by hand.</p>
      </div>
      <figure className="tools-photo">
        <img src="/assets/bits.webp" alt="Diamond engraving bits laid out on a pink cloth" loading="lazy" />
      </figure>
    </section>
  );
}
