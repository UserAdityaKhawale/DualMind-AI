import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LandingPage from './views/LandingPage.jsx';
import ThemeModeToggle from './ThemeModeToggle.jsx';
import { LANGUAGES, LocaleProvider, useLocale } from './i18n.jsx';
import './index.css';

function MarketingSite() {
  const [theme, setTheme] = useState(() => window.localStorage.getItem('dualmind-theme') || 'dark');
  const { locale, setLocale, t } = useLocale();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('dualmind-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a0a0a' : '#ffffff');
  }, [theme]);

  return <div className="min-h-screen flex flex-col">
    <header className="sticky top-0 z-40 px-2 pt-2">
      <div className="content-max min-h-14 flex flex-wrap items-center justify-between gap-3 rounded-full border border-light-border/55 bg-light-surface/70 px-3 py-2 shadow-xl backdrop-blur-2xl dark:border-dark-border/55 dark:bg-dark-surface/70 sm:flex-nowrap sm:px-5">
        <a href="#top" className="flex items-center gap-2 font-semibold text-light-text dark:text-dark-text">
          <img src={`${import.meta.env.BASE_URL}dualmind-wordmark.png`} alt="" className="h-8 w-8 shrink-0 object-contain invert dark:invert-0" />
          <span>DualMind AI</span>
        </a>
        <nav aria-label="Page sections" className="hidden items-center gap-1 lg:flex">
          {[['Product', '#top'], ['How it works', '#how-it-works'], ['Security', '#security'], ['FAQ', '#faq']].map(([label, href]) => <a key={href} href={href} className="rounded-full px-3 py-2 text-sm text-light-muted transition-colors hover:bg-light-surface-raised hover:text-light-text dark:text-dark-muted dark:hover:bg-dark-surface-raised dark:hover:text-dark-text">{t(label)}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <label className="sr-only" htmlFor="marketing-language">{t('Language')}</label>
          <select id="marketing-language" value={locale} onChange={event => setLocale(event.target.value)} className="input-field !min-h-9 !w-auto !py-1.5 text-xs">
            {LANGUAGES.map(language => <option key={language.id} value={language.id}>{language.nativeName}</option>)}
          </select>
          <ThemeModeToggle theme={theme} onToggleTheme={() => setTheme(value => value === 'dark' ? 'light' : 'dark')} />
          <a href="https://github.com/UserAdityaKhawale/DualMind-AI#readme" target="_blank" rel="noreferrer" className="btn-primary !min-h-9 !rounded-full !px-3 text-xs">{t('Check on GitHub')}<span className="material-symbols-outlined text-sm" aria-hidden="true">arrow_outward</span></a>
        </div>
      </div>
    </header>
    <main id="top" className="flex flex-1 flex-col"><LandingPage theme={theme} /></main>
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><LocaleProvider><MarketingSite /></LocaleProvider></React.StrictMode>);
