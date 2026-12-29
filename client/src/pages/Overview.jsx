import React from 'react';
import { useTheme } from '../ThemeProvider.jsx';
import SiteHeader from '../SiteHeader.jsx';
import { ProductPreview } from '../components/Workspaces/OverviewPreview.jsx';
import ShineBorder from '../ShineBorder.jsx';

export default function Overview() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="app-shell" data-theme={theme}>
      <SiteHeader theme={theme} onToggleTheme={toggleTheme} />
      <main className="page-container">
        <section className="hero-layout">
          <div>
            <p className="page-eyebrow">Bring your own key · No account required</p>
            <h1 className="hero-title">Collective AI Intelligence.<br/><em>Zero Trust,</em><br/>Full Visibility.</h1>
            <p className="hero-copy">Compare independent model answers, let each model challenge the others, then synthesize the strongest available evidence. You control the provider keys and can inspect every stage.</p>
            <div className="hero-actions"><a href="/debate" className="button-primary">Launch workspace <span aria-hidden="true">↗</span></a><a href="/how-to-use" className="button-secondary">Explore security & guide</a></div>
            <div className="trust-list" aria-label="Security highlights"><span>Keys in tab memory</span><span>History in IndexedDB</span><span>No app account</span></div>
          </div>
          <ProductPreview />
        </section>
        <section className="value-grid" aria-label="Product principles">
          <article className="surface-card value-card"><p className="page-eyebrow">01 · BYOK</p><h3>Your provider accounts, your control</h3><p>Keys are only sent to fulfill operations you start; providers may apply their own usage charges.</p></article>
          <article className="surface-card value-card"><p className="page-eyebrow">02 · Full visibility</p><h3>Every answer and critique stays inspectable</h3><p>Review independent generations, status, latency, token usage, and peer-review coverage.</p></article>
          <article className="surface-card value-card"><p className="page-eyebrow">03 · Local first</p><h3>History stays on this device</h3><p>Search, export, or purge IndexedDB records without signing in or syncing to an account.</p></article>
        </section>
        <ShineBorder as="section" className="surface-card guide-callout" style={{ marginBottom: '3rem' }}>
          <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="page-eyebrow">Ready when you are</p><h2 className="section-title" style={{ marginTop: '.35rem' }}>Bring a question. Keep every step in view.</h2></div><a href="/debate" className="button-primary">Start a comparison <span aria-hidden="true">→</span></a></div>
        </ShineBorder>
      </main>
      <footer className="site-footer"><div className="site-footer-inner"><span>DualMind AI · BYOK multi-model comparison</span><span>Model agreement is not proof of correctness.</span><a href="/how-to-use" className="footer-link">Security & guide →</a></div></footer>
    </div>
  );
}
