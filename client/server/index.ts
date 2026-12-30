import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const isDev = process.env.NODE_ENV === 'development';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve the client root (the dir that holds package.json + src/). Works
// both under tsx (dev, __dirname = client/server) and under the esbuild bundle
// (prod, __dirname may point at client/server or client/dist/server).
function resolveClientRoot(): string {
  const candidates = [
    path.resolve(__dirname, '..'),     // client/server -> client/
    path.resolve(__dirname, '../..'),  // client/dist/server -> client/
  ];
  for (const root of candidates) {
    if (
      fs.existsSync(path.join(root, 'package.json')) &&
      fs.existsSync(path.join(root, 'src'))
    ) {
      return root;
    }
  }
  return path.resolve(__dirname, '..');
}
const CLIENT_ROOT = resolveClientRoot();
const PORT = Number(process.env.PORT) || 5173;
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5001';

const app = express();

app.use(cookieParser());
app.use(express.json());

// ---------------------------------------------------------------------------
// API proxy: browser -> client server -> backend (:5001)
// The browser sends a `token` cookie; we translate it into an
// Authorization: Bearer header for the backend.
// ---------------------------------------------------------------------------
app.use('/api', async (req, res) => {
  const token = (req.cookies.token as string | undefined) ?? null;
  const target = `${BACKEND_URL}${req.originalUrl}`;

  const headers: Record<string, string> = {};
  if (req.headers['content-type']) {
    headers['Content-Type'] = String(req.headers['content-type']);
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body:
        req.method === 'GET' || req.method === 'HEAD'
          ? undefined
          : JSON.stringify(req.body),
    });

    // Capture token from login/register responses and set a cookie so the
    // browser (and this SSR server on subsequent requests) stays authenticated.
    let body: any;
    try {
      body = await upstream.json();
    } catch {
      body = null;
    }
    const isAuthMutating =
      req.originalUrl.endsWith('/auth/login') ||
      req.originalUrl.endsWith('/auth/register') ||
      req.originalUrl.endsWith('/auth/logout');
    const setTokenCookie = isAuthMutating && upstream.ok && body?.token;

    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower === 'content-length' || lower === 'transfer-encoding') return;
      if (lower === 'set-cookie') {
        res.append('Set-Cookie', value);
      } else {
        res.set(key, value);
      }
    });
    if (req.originalUrl.endsWith('/auth/logout') && upstream.ok) {
      res.set('Set-Cookie', 'token=; Path=/; Max-Age=0');
    } else if (setTokenCookie && typeof body.token === 'string') {
      res.set(
        'Set-Cookie',
        `token=${body.token}; Path=/; Max-Age=${60 * 60 * 24 * 7}; HttpOnly; SameSite=Lax`
      );
    }
    res.send(typeof body === 'object' ? JSON.stringify(body) : body ?? '');
  } catch (_err) {
    res.status(502).json({ message: 'Backend service unavailable' });
  }
});

// ---------------------------------------------------------------------------
// Client static assets (dev via Vite middleware, prod via dist/client)
// ---------------------------------------------------------------------------
import { renderApp as bundledRenderApp } from '../src/server';

let viteServer: any = null;
let renderApp: (url: string, ctx: { token: string | null; user: any | null }) => string =
  bundledRenderApp;

if (isDev) {
  const { createServer: createViteServer } = await import('vite');
  viteServer = await createViteServer({
    root: CLIENT_ROOT,
    server: { middlewareMode: true },
  });
  app.use(viteServer.middlewares);

  // In dev, Vite compiles the client on the fly; use its SSR module for fresh
  // renders (extensionless imports resolved by Vite/tsx).
  const ssrMod = await viteServer.ssrLoadModule(
    path.resolve(CLIENT_ROOT, 'src/server.tsx')
  );
  renderApp = ssrMod.renderApp;
} else {
  app.use(
    express.static(path.resolve(CLIENT_ROOT, 'dist/client'), { index: false })
  );
  // In prod, renderApp is bundled into this file by esbuild (see build-ssr.mjs).
  // No separate dist/src/server.js is produced; source imports stay extensionless.
}

// ---------------------------------------------------------------------------
// HTML template
// ---------------------------------------------------------------------------
function readTemplate(): string {
  const templatePath = isDev
    ? path.resolve(CLIENT_ROOT, 'index.html')
    : path.resolve(CLIENT_ROOT, 'dist/client/index.html');
  return fs.readFileSync(templatePath, 'utf-8');
}

function injectBody(template: string, body: string): string {
  return template.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

// ---------------------------------------------------------------------------
// AJAX JSON routes: /ajax/<feature> -> fetch backend directly, return JSON
// Used by client-side data refreshes after the initial SSR page render.
// routes.json (SSOT) maps each /ajax path to its expSvcOperation, which we
// translate into the corresponding backend /api endpoint.
// The browser sends a `token` cookie; we translate it into a Bearer header
// for the backend (:5001).
// ---------------------------------------------------------------------------
import routesDef from '../routes.json';

const AJAX_ROUTES: Record<string, string> = {};
for (const r of (routesDef as any).routes ?? []) {
  if (r.isAjax) {
    const path = r.route.replace('GET ', '');
    AJAX_ROUTES[path] = r.expSvcOperation;
  }
}

// Map expSvcOperation names to backend API paths.
function operationToBackendPath(op: string): string | null {
  const mapping: Record<string, string> = {
    'authService.login': '/api/auth/login',
    'authService.register': '/api/auth/register',
    'authService.logout': '/api/auth/logout',
    'dashboardService.getData': '/api/dashboard/stats',
    'attendanceService.getRecords': '/api/attendance',
    'employeeService.getEmployees': '/api/employees',
    'leaveService.getLeaves': '/api/leaves',
    'holidayService.getHolidays': '/api/holidays',
    'salaryService.getSalary': '/api/salary',
    'importCsvService.getUploads': '/api/import-csv',
  };
  return mapping[op] ?? null;
}

app.get('/ajax/*', async (req, res) => {
  const ajaxPath = req.originalUrl;
  const op = AJAX_ROUTES[ajaxPath];
  if (!op) {
    res.status(404).json({ message: 'AJAX route not found' });
    return;
  }
  const backendPath = operationToBackendPath(op);
  if (!backendPath) {
    res.status(501).json({ message: 'AJAX operation not mapped to backend' });
    return;
  }
  const token = (req.cookies.token as string | undefined) ?? null;
  try {
    const upstream = await fetch(`${BACKEND_URL}${backendPath}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (_err) {
    res.status(502).json({ message: 'Backend service unavailable' });
  }
});

// ---------------------------------------------------------------------------
// SSR render: every non-API GET becomes a server-rendered page
// ---------------------------------------------------------------------------
app.get('*', async (req, res) => {
  const token = (req.cookies.token as string | undefined) ?? null;
  let user: any = null;

  if (token) {
    try {
      const me = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (me.ok) {
        const data = await me.json();
        user = data.user;
      }
    } catch (_err) {
      // ignore; render unauthenticated
    }
  }

  let html: string;
  try {
    html = renderApp(req.url, { token, user });
  } catch (err) {
    console.error('SSR render error:', err);
    res.status(500).send('Server render error');
    return;
  }

  let template = readTemplate();
  if (isDev && viteServer) {
    template = await viteServer.transformIndexHtml(req.originalUrl, template);
  }

  res.set('Content-Type', 'text/html');
  res.send(injectBody(template, html));
});

app.listen(PORT, () => {
  console.log(`Client SSR server running on http://localhost:${PORT}`);
  console.log(`Proxying /api to ${BACKEND_URL}`);
});
