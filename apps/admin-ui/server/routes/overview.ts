import { Hono } from "hono";
import { verifySession } from "../auth/jwt.js";

const app = new Hono();

app.use("*", async (c, next) => {
  const auth = c.req.header("authorization");
  if (!auth?.startsWith("Bearer ")) return c.json({ error: "未授权" }, 401);
  const payload = await verifySession(auth.slice(7));
  if (!payload) return c.json({ error: "会话已失效" }, 401);
  await next();
});

app.get("/", (c) =>
  c.json({
    stats: { agents: 4, skills: 55, plugins: 112, channels: 7 },
    status: "online",
    ts: Date.now(),
  }),
);

export default app;
