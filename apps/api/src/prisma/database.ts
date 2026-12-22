import { existsSync } from 'node:fs';

const envFile = new URL('../../../../.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

export function databaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const url = new URL('postgresql://127.0.0.1');
  url.port = process.env.POSTGRES_PORT || '5433';
  url.username = process.env.POSTGRES_USER || 'stocklock';
  url.password = process.env.POSTGRES_PASSWORD || 'stocklock';
  url.pathname = process.env.POSTGRES_DB || 'stocklock';
  return url.href;
}
