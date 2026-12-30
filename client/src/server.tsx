/**
 * SSR render entry — renders the app to HTML for a given URL.
 *
 * Used by client/server/index.ts (Express SSR server).
 * Reads routes.json as the SSOT, resolves the page component for the URL,
 * injects initial auth state (token/user from cookie), and returns HTML.
 */

import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.mjs';
import { App } from './App';
import { AuthProvider } from './app/applayout/use-layout';

export function renderApp(url: string, ssrContext: { token: string | null; user: any | null }): string {
  const html = renderToString(
    <AuthProvider initialToken={ssrContext.token} initialUser={ssrContext.user}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </AuthProvider>
  );
  return html;
}
