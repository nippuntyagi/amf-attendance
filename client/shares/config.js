/**
 * Runtime configuration loader.
 *
 * Reads `config/<env>.json` (env from NODE_ENV / VITE_ENV, default "development"),
 * merges it over `config.json`, and exposes `getConfig()`.
 *
 * Works on both the Node SSR server (fs) and the browser client (fetch).
 * Import via the @shares alias.
 */

import fs from 'fs';
import path from 'path';

const ENV = (typeof process !== 'undefined' && process.env.NODE_ENV)
  ? process.env.NODE_ENV
  : (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ENV)
    ? import.meta.env.VITE_ENV
    : 'development';

const CONFIG_DIR = (typeof process !== 'undefined' && process.env.CONFIG_DIR)
  ? process.env.CONFIG_DIR
  : path.resolve(process.cwd(), 'config');

let cache: Record<string, any> | null = null;

function readJsonFile(filePath: string): Record<string, any> {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function loadConfig(): Record<string, any> {
  if (cache) return cache;

  const base = readJsonFile(path.resolve(CONFIG_DIR, 'config.json'));
  const envOverride = readJsonFile(path.resolve(CONFIG_DIR, `${ENV}.json`));

  cache = { ...base, ...envOverride, env: ENV };
  return cache;
}

export function getConfig(key?: string): any {
  const config = loadConfig();
  if (!key) return config;
  return key.split('.').reduce((obj: any, k) => (obj && obj[k] !== undefined ? obj[k] : undefined), config);
}

export { ENV };
