import React from 'react';

export default function SiteFooter() {
  return (
    <footer className="border-t border-light-border-subtle dark:border-dark-border-subtle bg-light-canvas dark:bg-dark-canvas">
      <div className="content-max py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
          <span className="font-semibold text-[14px] text-light-text dark:text-dark-text tracking-tight">
            DualMind AI
          </span>
          <span className="text-[13px] text-light-muted dark:text-dark-muted">
            One Question. Multiple Minds. Better Answers.
          </span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-5 text-[13px] text-light-muted dark:text-dark-muted">
          <a href="/" className="hover:text-light-text dark:hover:text-dark-text transition-colors">Product</a>
          <a href="/dashboard" className="hover:text-light-text dark:hover:text-dark-text transition-colors">Dashboard</a>
          <a href="/debate" className="hover:text-light-text dark:hover:text-dark-text transition-colors">Workspace</a>
          <a href="/history" className="hover:text-light-text dark:hover:text-dark-text transition-colors">History</a>
          <a href="/settings" className="hover:text-light-text dark:hover:text-dark-text transition-colors">Keys</a>
          <a href="/how-to-use" className="hover:text-light-text dark:hover:text-dark-text transition-colors">Security &amp; Docs</a>
        </nav>
      </div>
    </footer>
  );
}
