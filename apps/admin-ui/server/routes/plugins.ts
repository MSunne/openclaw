import { Hono } from "hono";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verifySession } from "../auth/jwt.js";
import { loadGatewayConfig } from "../gateway/config.js";
import { getGatewayClient } from "../gateway/client.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = new Hono();

app.use("*", async (c, next) => {
  const auth = c.req.header("authorization");
  if (!auth?.startsWith("Bearer ")) {return c.json({ error: "未授权" }, 401);}
  const payload = await verifySession(auth.slice(7));
  if (!payload) {return c.json({ error: "会话已失效" }, 401);}
  await next();
  return undefined;
});

type PluginManifest = {
  id: string;
  name?: string;
  description?: string;
  channels?: string[];
  channelEnvVars?: Record<string, string[]>;
  enabledByDefault?: boolean;
  configSchema?: unknown;
};

type PluginSummary = {
  id: string;
  name?: string;
  description?: string;
  channels: string[];
  channelEnvVars: Record<string, string[]>;
  enabledByDefault: boolean;
  hasConfigSchema: boolean;
  enabled: boolean;
  configured: boolean;
  manifestPath: string;
};

function resolveExtensionsDir(): string {
  const env = process.env.OPENCLAW_EXTENSIONS_DIR;
  if (env) {return path.resolve(env);}
  return path.resolve(__dirname, "..", "..", "..", "..", "extensions");
}

async function readManifest(dir: string): Promise<PluginManifest | null> {
  const manifestPath = path.join(dir, "openclaw.plugin.json");
  try {
    const raw = await fs.readFile(manifestPath, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {return null;}
    const m = parsed as PluginManifest;
    if (typeof m.id !== "string" || !m.id) {return null;}
    return m;
  } catch {
    return null;
  }
}

async function scanExtensions(dir: string): Promise<
  { manifest: PluginManifest; manifestPath: string }[]
> {
  let entries: string[];
  try {
    entries = await fs.readdir(dir);
  } catch {
    return [];
  }
  const results: { manifest: PluginManifest; manifestPath: string }[] = [];
  for (const name of entries) {
    const sub = path.join(dir, name);
    let stat;
    try {
      stat = await fs.stat(sub);
    } catch {
      continue;
    }
    if (!stat.isDirectory()) {continue;}
    const m = await readManifest(sub);
    if (!m) {continue;}
    results.push({
      manifest: m,
      manifestPath: path.join(sub, "openclaw.plugin.json"),
    });
  }
  return results.toSorted((a, b) =>
    a.manifest.id.localeCompare(b.manifest.id),
  );
}

type ConfigSnapshot = {
  plugins?: {
    entries?: Record<string, { enabled?: boolean } & Record<string, unknown>>;
  };
};

app.get("/", async (c) => {
  const extensionsDir = resolveExtensionsDir();
  const scanned = await scanExtensions(extensionsDir);

  const client = getGatewayClient(loadGatewayConfig);
  const status = client.getStatus();

  let pluginEntries: Record<string, { enabled?: boolean } & Record<string, unknown>> = {};
  let configError: string | null = null;

  if (status.status === "connected") {
    try {
      const configResult = await client.request<{ config: ConfigSnapshot }>(
        "config.get",
        {},
      );
      pluginEntries = configResult?.config?.plugins?.entries ?? {};
    } catch (err) {
      configError = err instanceof Error ? err.message : String(err);
    }
  } else {
    configError = `Gateway 未连接 (${status.status})`;
  }

  const plugins: PluginSummary[] = scanned.map(({ manifest, manifestPath }) => {
    const entry = pluginEntries[manifest.id] ?? {};
    const enabledByDefault = manifest.enabledByDefault ?? false;
    const explicitEnabled =
      typeof entry.enabled === "boolean" ? entry.enabled : undefined;
    const enabled = explicitEnabled ?? enabledByDefault;
    const configuredKeys = Object.keys(entry).filter((k) => k !== "enabled");
    return {
      id: manifest.id,
      name: manifest.name,
      description: manifest.description,
      channels: manifest.channels ?? [],
      channelEnvVars: manifest.channelEnvVars ?? {},
      enabledByDefault,
      hasConfigSchema: Boolean(manifest.configSchema),
      enabled,
      configured: configuredKeys.length > 0,
      manifestPath,
    };
  });

  return c.json({
    extensionsDir,
    plugins,
    configError,
  });
});

export default app;
