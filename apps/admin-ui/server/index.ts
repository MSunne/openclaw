import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.js";
import overviewRoutes from "./routes/overview.js";
import gatewayRoutes from "./routes/gateway.js";
import agentsRoutes from "./routes/agents.js";
import modelsRoutes from "./routes/models.js";
import skillsRoutes from "./routes/skills.js";
import channelsRoutes from "./routes/channels.js";
import pluginsRoutes from "./routes/plugins.js";
import { initDb } from "./db/index.js";
import { getGatewayClient } from "./gateway/client.js";
import { loadGatewayConfig } from "./gateway/config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.ADMIN_UI_PORT ?? 8848);
const HOST = process.env.ADMIN_UI_HOST ?? "127.0.0.1";
const DEV_ORIGIN = process.env.ADMIN_UI_DEV_ORIGIN ?? "http://127.0.0.1:5174";

async function main() {
  await initDb();
  const app = new Hono();

  app.use("*", logger());
  app.use(
    "/api/*",
    cors({
      origin: [DEV_ORIGIN, "http://localhost:5174"],
      credentials: true,
      allowHeaders: ["Content-Type", "Authorization"],
    }),
  );

  app.get("/api/healthz", (c) =>
    c.json({ ok: true, service: "openclaw-admin-ui", ts: Date.now() }),
  );

  app.route("/api/auth", authRoutes);
  app.route("/api/overview", overviewRoutes);
  app.route("/api/gateway", gatewayRoutes);
  app.route("/api/agents", agentsRoutes);
  app.route("/api/models", modelsRoutes);
  app.route("/api/skills", skillsRoutes);
  app.route("/api/channels", channelsRoutes);
  app.route("/api/plugins", pluginsRoutes);

  // Boot the gateway client — it will try to connect in the background if configured.
  const gatewayClient = getGatewayClient(loadGatewayConfig);
  if (loadGatewayConfig()) {
    gatewayClient.start();
  }

  if (process.env.NODE_ENV === "production") {
    const dist = path.resolve(__dirname, "../dist");
    const rel = path.relative(process.cwd(), dist) || ".";
    app.use("/*", serveStatic({ root: rel }));
  }

  const server = serve(
    { fetch: app.fetch, port: PORT, hostname: HOST },
    (info) => {
      const bind = `${info.address}:${info.port}`;
      console.log(`[admin-ui] BFF listening on http://${bind}`);
      console.log(`[admin-ui] dev frontend expected at ${DEV_ORIGIN}`);
    },
  );

  const shutdown = () => {
    console.log("[admin-ui] shutting down");
    server.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err: unknown) => {
  console.error("[admin-ui] fatal:", err);
  process.exit(1);
});
