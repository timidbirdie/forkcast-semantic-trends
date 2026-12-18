import { randomBytes, timingSafeEqual } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

export const TOKEN_PATH = join(homedir(), '.config', 'forkcast', 'access-token');

export function loadAccessToken() {
  const fromEnv = process.env.FORKCAST_ACCESS_TOKEN;
  if (typeof fromEnv === 'string' && fromEnv.trim()) {
    return { token: fromEnv.trim(), source: 'env', path: null };
  }
  if (!existsSync(TOKEN_PATH)) {
    mkdirSync(dirname(TOKEN_PATH), { recursive: true, mode: 0o700 });
    writeFileSync(TOKEN_PATH, `${randomBytes(32).toString('hex')}\n`, { mode: 0o600 });
    chmodSync(TOKEN_PATH, 0o600);
  }
  const token = readFileSync(TOKEN_PATH, 'utf8').trim();
  return { token, source: 'file', path: TOKEN_PATH };
}

export function accessOk(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length === 0 || a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
