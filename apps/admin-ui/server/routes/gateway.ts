import { Hono } from "hono";
import { z } from "zod";
import { verifySession } from "../auth/jwt.js";
import {
  clearGatewayConfig,
  isConfiguredFromEnv,
  loadGatewayConfig,
  saveGatewayConfig,
} from "../gateway/config.js";
import { GatewayClient, getGatewayClient } from "../gateway/client.js";

const app = new Hono();

app.use("*", async (c, next) => {
  const auth = c.req.header("authorization");
  if (!auth?.startsWith("Bearer ")) {return c.json({ error: "未授权" }, 401);}
  const payload = await verifySession(auth.slice(7));
  if (!payload) {return c.json({ error: "会话已失效" }, 401);}
  await next();
  return undefined;
});

app.get("/config", (c) => {
  const cfg = loadGatewayConfig();
  return c.json({
    configured: Boolean(cfg),
    fromEnv: isConfiguredFromEnv(),
    url: cfg?.url ?? "",
    hasToken: Boolean(cfg?.token),
  });
});

const configSchema = z.object({
  url: z.string().url("URL 格式不正确").min(1),
  token: z.string().min(1, "Token 不能为空"),
});

app.put("/config", async (c) => {
  if (isConfiguredFromEnv()) {
    return c.json(
      { error: "Gateway 配置已通过环境变量锁定，无法在此修改" },
      400,
    );
  }
  const body = await c.req.json().catch(() => null);
  const parsed = configSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message ?? "参数无效" },
      400,
    );
  }
  saveGatewayConfig(parsed.data.url, parsed.data.token);
  getGatewayClient(loadGatewayConfig).restart();
  return c.json({ ok: true });
});

app.delete("/config", (c) => {
  if (isConfiguredFromEnv()) {
    return c.json({ error: "Gateway 配置来自环境变量，无法删除" }, 400);
  }
  clearGatewayConfig();
  getGatewayClient(loadGatewayConfig).stop();
  return c.json({ ok: true });
});

app.get("/status", (c) => {
  const client = getGatewayClient(loadGatewayConfig);
  return c.json(client.getStatus());
});

app.post("/test", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = configSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "参数无效" },
      400,
    );
  }
  const creds = parsed.data;
  const probe = new GatewayClient(() => creds);
  probe.start();
  const result = await new Promise<{ ok: boolean; detail?: string }>(
    (resolve) => {
      const timeout = setTimeout(() => {
        resolve({ ok: false, detail: "连接超时" });
      }, 9_000);
      const unsub = probe.onStatus((info) => {
        if (info.status === "connected") {
          clearTimeout(timeout);
          unsub();
          resolve({ ok: true });
        } else if (info.status === "error") {
          clearTimeout(timeout);
          unsub();
          resolve({ ok: false, detail: info.detail });
        }
      });
    },
  );
  probe.stop();
  return c.json(result);
});

export default app;
