/**
 * Client entry point — hydrates the server-rendered React app.
 * Browser-only: uses hydrateRoot + BrowserRouter.
 */

import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './pres/styles/index.css';

hydrateRoot(document.getElementById('root')!, (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
));
