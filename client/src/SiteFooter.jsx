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
          <a href="#top" className="hover:text-light-text dark:hover:text-dark-text transition-colors">Product</a>
          <a href="#how-it-works" className="hover:text-light-text dark:hover:text-dark-text transition-colors">How it works</a>
          <a href="#security" className="hover:text-light-text dark:hover:text-dark-text transition-colors">Security</a>
          <a href="#faq" className="hover:text-light-text dark:hover:text-dark-text transition-colors">FAQ</a>
          <a href="https://github.com/UserAdityaKhawale/DualMind-AI" target="_blank" rel="noreferrer" className="hover:text-light-text dark:hover:text-dark-text transition-colors">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
