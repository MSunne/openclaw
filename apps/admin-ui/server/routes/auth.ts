import { Hono } from "hono";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { getDb } from "../db/index.js";
import { hashPassword, verifyPassword } from "../auth/password.js";
import { signSession, verifySession } from "../auth/jwt.js";

const app = new Hono();

const credentialsSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(6).max(256),
});

type UserRow = {
  id: string;
  username: string;
  display_name: string;
  password_hash: string;
  role: "admin" | "viewer";
};

function newId() {
  return randomBytes(12).toString("base64url");
}

app.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = credentialsSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "账号或密码格式不正确" }, 400);

  const db = getDb();
  const count = db.prepare("SELECT COUNT(*) AS n FROM users").get() as {
    n: number;
  };

  if (count.n === 0) {
    const id = newId();
    const hash = await hashPassword(parsed.data.password);
    const now = Date.now();
    db.prepare(
      `INSERT INTO users (id, username, display_name, password_hash, role, created_at, last_login_at)
       VALUES (?, ?, ?, ?, 'admin', ?, ?)`,
    ).run(id, parsed.data.username, parsed.data.username, hash, now, now);
    const token = await signSession({
      sub: id,
      username: parsed.data.username,
      role: "admin",
    });
    return c.json({
      bootstrap: true,
      user: {
        id,
        username: parsed.data.username,
        displayName: parsed.data.username,
        role: "admin",
      },
      token,
    });
  }

  const user = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(parsed.data.username) as UserRow | undefined;
  if (!user) return c.json({ error: "账号或密码不正确" }, 401);

  const ok = await verifyPassword(parsed.data.password, user.password_hash);
  if (!ok) return c.json({ error: "账号或密码不正确" }, 401);

  db.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").run(
    Date.now(),
    user.id,
  );
  const token = await signSession({
    sub: user.id,
    username: user.username,
    role: user.role,
  });
  return c.json({
    user: {
      id: user.id,
      username: user.username,
      displayName: user.display_name,
      role: user.role,
    },
    token,
  });
});

app.get("/me", async (c) => {
  const auth = c.req.header("authorization");
  if (!auth?.startsWith("Bearer ")) return c.json({ error: "未授权" }, 401);
  const payload = await verifySession(auth.slice(7));
  if (!payload) return c.json({ error: "会话已失效" }, 401);

  const db = getDb();
  const row = db
    .prepare("SELECT id, username, display_name, role FROM users WHERE id = ?")
    .get(payload.sub) as
    | Pick<UserRow, "id" | "username" | "display_name" | "role">
    | undefined;
  if (!row) return c.json({ error: "用户不存在" }, 401);
  return c.json({
    user: {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      role: row.role,
    },
  });
});

app.post("/logout", async (c) => c.json({ ok: true }));

export default app;
