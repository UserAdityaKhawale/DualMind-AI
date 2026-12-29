import React from 'react';
import ShineBorder from '../../ShineBorder.jsx';

export default function CallOverview({ runnableCount, reviewCallCount, synthesisCallCount }) {
  return <>
    <ShineBorder as="section" className="panel">
      <div className="panel-heading"><div><p className="page-eyebrow">Run estimate</p><h2 className="section-title" style={{ fontSize: '.95rem', marginTop: '.25rem' }}>Call overview</h2></div></div>
      <div className="sidebar-stats">
        <div className="subtle-card stat-block"><strong>{runnableCount}</strong><span>Independent answers</span></div>
        <div className="subtle-card stat-block"><strong>{reviewCallCount}</strong><span>Potential peer reviews</span></div>
        <div className="subtle-card stat-block"><strong>{synthesisCallCount}</strong><span>Synthesis calls</span></div>
      </div>
      <p className="compat-note" style={{ padding: '0 1rem 1rem' }}>Additional retries and tests may add provider calls.</p>
    </ShineBorder>
    <ShineBorder as="section" className="panel sidebar-trust">
      <div className="panel-body">
        <p className="page-eyebrow">⌑ Privacy at a glance</p>
        <p><strong>Keys</strong> · Volatile tab memory</p>
        <p><strong>History</strong> · Browser IndexedDB</p>
        <p><strong>Server</strong> · Operations only, no key history</p>
        <a href="/how-to-use">Read the security guide →</a>
      </div>
    </ShineBorder>
  </>;
}
