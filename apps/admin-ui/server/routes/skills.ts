import { Hono } from "hono";
import { verifySession } from "../auth/jwt.js";
import { loadGatewayConfig } from "../gateway/config.js";
import { getGatewayClient } from "../gateway/client.js";

const app = new Hono();

app.use("*", async (c, next) => {
  const auth = c.req.header("authorization");
  if (!auth?.startsWith("Bearer ")) {return c.json({ error: "未授权" }, 401);}
  const payload = await verifySession(auth.slice(7));
  if (!payload) {return c.json({ error: "会话已失效" }, 401);}
  await next();
  return undefined;
});

app.get("/", async (c) => {
  const agentId = c.req.query("agentId");
  const client = getGatewayClient(loadGatewayConfig);
  const status = client.getStatus();
  if (status.status !== "connected") {
    return c.json(
      {
        error: "Gateway 未连接",
        gatewayStatus: status.status,
        detail: status.detail,
      },
      503,
    );
  }
  try {
    const result = await client.request(
      "skills.status",
      agentId ? { agentId } : {},
    );
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

app.patch("/:skillKey", async (c) => {
  const skillKey = c.req.param("skillKey");
  let body: Record<string, unknown>;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "请求体需要为 JSON" }, 400);
  }
  const params: Record<string, unknown> = { skillKey };
  if (typeof body.enabled === "boolean") {params.enabled = body.enabled;}
  if (typeof body.apiKey === "string") {params.apiKey = body.apiKey;}
  if (body.env && typeof body.env === "object") {
    const env: Record<string, string> = {};
    for (const [k, v] of Object.entries(body.env as Record<string, unknown>)) {
      if (typeof v !== "string") {
        return c.json({ error: `env["${k}"] 必须是字符串` }, 400);
      }
      env[k] = v;
    }
    params.env = env;
  }
  const client = getGatewayClient(loadGatewayConfig);
  const status = client.getStatus();
  if (status.status !== "connected") {
    return c.json(
      {
        error: "Gateway 未连接",
        gatewayStatus: status.status,
        detail: status.detail,
      },
      503,
    );
  }
  try {
    const result = await client.request("skills.update", params);
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

export default app;
