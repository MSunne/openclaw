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
  const probe = c.req.query("probe") === "1";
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
      "channels.status",
      probe ? { probe: true } : {},
    );
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

export default app;
