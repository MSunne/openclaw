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

type AgentSummary = {
  id: string;
  name?: string;
  identity?: {
    name?: string;
    theme?: string;
    emoji?: string;
    avatar?: string;
    avatarUrl?: string;
  };
  workspace?: string;
  model?: { primary?: string; fallbacks?: string[] };
};

type AgentsListResult = {
  defaultId: string;
  mainKey: string;
  scope: "per-sender" | "global";
  agents: AgentSummary[];
};

app.get("/", async (c) => {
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
    const result = await client.request("agents.list", {});
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

app.post("/", async (c) => {
  let body: Record<string, unknown>;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "请求体需要为 JSON" }, 400);
  }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const workspace = typeof body.workspace === "string" ? body.workspace.trim() : "";
  if (!name) {return c.json({ error: "name 必填" }, 400);}
  if (!workspace) {return c.json({ error: "workspace 必填" }, 400);}

  const params: Record<string, unknown> = { name, workspace };
  for (const key of ["model", "emoji", "avatar"] as const) {
    const v = body[key];
    if (v === undefined || v === null || v === "") {continue;}
    if (typeof v !== "string") {
      return c.json({ error: `${key} 必须是字符串` }, 400);
    }
    params[key] = v;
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
    const result = await client.request("agents.create", params);
    return c.json(result, 201);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

app.delete("/:id", async (c) => {
  const id = c.req.param("id");
  const deleteFiles = c.req.query("deleteFiles") === "1";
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
    const result = await client.request("agents.delete", {
      agentId: id,
      deleteFiles,
    });
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

app.get("/:id", async (c) => {
  const id = c.req.param("id");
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
    const list = await client.request<AgentsListResult>("agents.list", {});
    const agent = list.agents.find((a) => a.id === id);
    if (!agent) {return c.json({ error: "智能体不存在" }, 404);}
    return c.json({
      agent,
      isDefault: list.defaultId === id,
      mainKey: list.mainKey,
      scope: list.scope,
    });
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

app.patch("/:id", async (c) => {
  const id = c.req.param("id");
  let body: Record<string, unknown>;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "请求体需要为 JSON" }, 400);
  }
  const allowed = ["name", "workspace", "model", "emoji", "avatar"] as const;
  const params: Record<string, unknown> = { agentId: id };
  for (const key of allowed) {
    const v = body[key];
    if (v === undefined) {continue;}
    if (v !== null && typeof v !== "string") {
      return c.json({ error: `${key} 必须是字符串` }, 400);
    }
    params[key] = v ?? "";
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
    const result = await client.request("agents.update", params);
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

app.get("/:id/files", async (c) => {
  const id = c.req.param("id");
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
    const result = await client.request("agents.files.list", { agentId: id });
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

app.get("/:id/files/:name{.+}", async (c) => {
  const id = c.req.param("id");
  const name = c.req.param("name");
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
    const result = await client.request("agents.files.get", {
      agentId: id,
      name,
    });
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

app.put("/:id/files/:name{.+}", async (c) => {
  const id = c.req.param("id");
  const name = c.req.param("name");
  let body: { content?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "请求体需要为 JSON" }, 400);
  }
  if (typeof body.content !== "string") {
    return c.json({ error: "content 必须是字符串" }, 400);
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
    const result = await client.request("agents.files.set", {
      agentId: id,
      name,
      content: body.content,
    });
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});

export default app;
