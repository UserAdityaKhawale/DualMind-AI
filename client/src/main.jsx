import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './AppV2.jsx';
import { LocaleProvider } from './i18n.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LocaleProvider><App /></LocaleProvider>
  </React.StrictMode>,
);
