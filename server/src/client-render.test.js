import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../client/src/AppV2.jsx';
import HowToUse from '../../client/src/HowToUse.jsx';
import KeyReveal from '../../client/src/components/KeyReveal.jsx';
import { LocaleProvider } from '../../client/src/i18n.jsx';

function renderAppAtPath(pathname, search = '', locale = null) {
  vi.stubGlobal('window', {
    location: { pathname, search },
    localStorage: { getItem: (key) => key === 'dualmind-language' ? locale : null, setItem: () => {} },
    matchMedia: () => ({ matches: false }),
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  return renderToStaticMarkup(React.createElement(LocaleProvider, null, React.createElement(App)));
}

afterEach(() => vi.unstubAllGlobals());

describe('multi-page frontend UI', () => {
  it('renders the security-focused product overview at the root route', () => {
    const markup = renderAppAtPath('/');
    expect(markup).toContain('One question. Three perspectives. A clearer answer.');
    expect(markup).toContain('Independent answers · Directed review · Browser-local history');
    expect(markup).toContain('Check on GitHub');
    expect(markup).toContain('href="https://github.com/UserAdityaKhawale/DualMind-AI"');
    expect(markup).toContain('pattern-waves');
    expect(markup).toContain('How DualMind AI Works');
    expect(markup).toContain('Is DualMind AI free to use?');
    expect(markup).not.toMatch(/Pro Researcher|Engineering Team|\$19|\$49|Simple, transparent plans|id="pricing"/i);
    expect(markup).toContain('material-symbols-outlined');
  });

  it('renders provider setup and the core debate workspace at /debate', () => {
    const markup = renderAppAtPath('/debate');
    expect(markup).toContain('AI Comparison Workspace');
    expect(markup).toContain('gpt-5.5');
    expect(markup).toContain('gemini-3.8-flash');
    expect(markup).toContain('Compare Responses');
    expect(markup).toContain('material-symbols-outlined');
    expect(markup).not.toMatch(/>(?:Sign up|Log in|Login|Signup)<\/(?:a|button)>/i);
  });

  it('renders the searchable local archive actions at /history', () => {
    const markup = renderAppAtPath('/history');
    expect(markup).toContain('Debate history');
    expect(markup).toContain('Search local debate history');
    expect(markup).toContain('Export all');
    expect(markup).toContain('Purge');
    expect(markup).toContain('stored locally');
    expect(markup).toContain('material-symbols-outlined');
  });

  it('renders a security guide with local-key and quadratic-review details', () => {
    const markup = renderToStaticMarkup(React.createElement(HowToUse));
    expect(markup).toContain('Make every model answer easier to inspect.');
    expect(markup).toContain('Know what leaves the tab.');
    expect(markup).toContain('Read the cross-review');
    expect(markup).toContain('N × (N − 1)');
    expect(markup).toContain('Treat agreement as a signal');
    expect(markup).toContain('material-symbols-outlined');
  });

  it('renders the dashboard overview at /dashboard', () => {
    const markup = renderAppAtPath('/dashboard');
    expect(markup).toContain('Workspace Overview');
    expect(markup).toContain('Ask Multiple Minds');
    expect(markup).toContain('IndexedDB Local Ready');
    expect(markup).toContain('Recent Comparisons');
  });

  it('renders provider key settings and preferences at /settings', () => {
    const markup = renderAppAtPath('/settings');
    expect(markup).toContain('Settings &amp; Provider Keys');
    expect(markup).toContain('In-Memory Key Policy');
    expect(markup).toContain('Hold to reveal');
    expect(markup).toContain('5s timed');
    expect(markup).toContain('Preferred Synthesis Model');
    expect(markup).toContain('Purge Local IndexedDB History');
  });

  it('renders Settings and navigation in the saved Hindi language', () => {
    const markup = renderAppAtPath('/settings', '', 'hi');
    expect(markup).toContain('सेटिंग्स और प्रदाता कुंजियाँ');
    expect(markup).toContain('भाषा');
    expect(markup).toContain('हिन्दी');
    expect(markup).toContain('डैशबोर्ड');
  });

  it('renders cross-review and synthesis tabs inside /debate', () => {
    const reviewMarkup = renderAppAtPath('/debate', '?tab=review');
    expect(reviewMarkup).toContain('Directed Cross-Review');
    expect(reviewMarkup).toContain('No peer reviews yet');

    const synthMarkup = renderAppAtPath('/debate', '?tab=synthesis');
    expect(synthMarkup).toContain('Final Synthesis');
    expect(synthMarkup).toContain('No synthesis available yet');
  });

  it('masks API keys safely by default in KeyReveal', () => {
    const markup = renderToStaticMarkup(
      React.createElement(KeyReveal, { value: 'sk-test-secret-1234', label: 'OpenAI API key' }),
    );
    expect(markup).toContain('key-reveal');
    expect(markup).toContain('OpenAI API key hidden');
    expect(markup).not.toContain('sk-test-secret-1234');
    expect(markup).toContain('Hold to reveal OpenAI API key');
    expect(markup).toContain('Copy OpenAI API key');
  });
});
