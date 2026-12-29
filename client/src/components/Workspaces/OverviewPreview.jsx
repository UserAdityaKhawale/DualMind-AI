import React from 'react';
import ShineBorder from '../ShineBorder.jsx';

export function ProductPreview() {
  return (
    <ShineBorder as="section" className="surface-card pipeline" aria-label="How a DualMind run works">
      <div className="pipeline-top"><div><p className="page-eyebrow">A transparent workflow</p><h2 className="section-title" style={{ marginTop: '.4rem' }}>One question. Multiple perspectives.</h2></div><span className="archive-badge">Illustrative</span></div>
      <div style={{ display: 'grid', gap: '.35rem', marginTop: '.9rem' }}>
        <div className="pipeline-step"><span className="pipeline-number">01</span><div><h3>Independent generation</h3><p>OpenAI · Gemini · Claude receive the same prompt separately.</p></div><span className="archive-badge">Parallel</span></div>
        <div className="pipeline-arrow" aria-hidden="true">↓</div>
        <div className="pipeline-step"><span className="pipeline-number">02</span><div><h3>Directed peer review</h3><p>Each successful answer is critiqued by every other selected model.</p></div><span className="archive-badge">N × (N − 1)</span></div>
        <div className="pipeline-arrow" aria-hidden="true">↓</div>
        <div className="pipeline-step"><span className="pipeline-number">03</span><div><h3>Final synthesis</h3><p>Combine available evidence and keep disagreements visible.</p></div><span className="archive-badge">Reviewable</span></div>
      </div>
      <div className="quadratic-note"><span aria-hidden="true">⌑</span><span><strong>Privacy by design.</strong> Keys stay in tab memory. Debate history is stored in this browser, never in an account.</span></div>
    </ShineBorder>
  );
}