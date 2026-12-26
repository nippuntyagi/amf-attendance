import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.mjs';
import { App } from './App';
import { AuthProvider } from './context/AuthContext';
import { SSRContext } from './types';

export function renderApp(url: string, ssrContext: SSRContext): string {
  const html = renderToString(
    <AuthProvider initialToken={ssrContext.token} initialUser={ssrContext.user}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </AuthProvider>
  );
  return html;
}
