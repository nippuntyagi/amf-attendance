/**
 * Runtime configuration loader.
 * Reads config/<env>.json (env from NODE_ENV, default "development"),
 * merges it over config.json, and exposes getConfig().
 */

import fs from 'fs';
import path from 'path';

const ENV = process.env.NODE_ENV || 'development';
const CONFIG_DIR = process.env.CONFIG_DIR || path.resolve(process.cwd(), 'config');

let cache = null;

function readJsonFile(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function loadConfig() {
  if (cache) return cache;

  const base = readJsonFile(path.resolve(CONFIG_DIR, 'config.json'));
  const envOverride = readJsonFile(path.resolve(CONFIG_DIR, `${ENV}.json`));

  cache = { ...base, ...envOverride, env: ENV };
  return cache;
}

export function getConfig(key) {
  const config = loadConfig();
  if (!key) return config;
  return key.split('.').reduce((obj, k) => (obj && obj[k] !== undefined ? obj[k] : undefined), config);
}

export { ENV };
