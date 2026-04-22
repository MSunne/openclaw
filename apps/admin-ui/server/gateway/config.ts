import { getDb } from "../db/index.js";

export type GatewayCredentials = { url: string; token: string };

export function loadGatewayConfig(): GatewayCredentials | null {
  const envUrl = process.env.OPENCLAW_GATEWAY_URL;
  const envToken = process.env.OPENCLAW_GATEWAY_TOKEN;
  if (envUrl && envToken) {return { url: envUrl, token: envToken };}

  const db = getDb();
  const row = db
    .prepare("SELECT url, token FROM gateway_config WHERE id = 1")
    .get() as { url: string; token: string } | undefined;
  if (!row || !row.url || !row.token) {return null;}
  return { url: row.url, token: row.token };
}

export function saveGatewayConfig(url: string, token: string): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO gateway_config (id, url, token, updated_at)
     VALUES (1, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       url = excluded.url,
       token = excluded.token,
       updated_at = excluded.updated_at`,
  ).run(url, token, Date.now());
}

export function clearGatewayConfig(): void {
  const db = getDb();
  db.prepare("DELETE FROM gateway_config WHERE id = 1").run();
}

export function isConfiguredFromEnv(): boolean {
  return Boolean(
    process.env.OPENCLAW_GATEWAY_URL && process.env.OPENCLAW_GATEWAY_TOKEN,
  );
}
