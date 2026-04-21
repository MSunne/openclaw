import { SignJWT, jwtVerify } from "jose";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ISSUER = "openclaw-admin-ui";

function loadOrCreateSecret(): Uint8Array {
  const env = process.env.ADMIN_UI_JWT_SECRET;
  if (env) return createHash("sha256").update(env).digest();
  const home = process.env.OPENCLAW_HOME ?? path.join(os.homedir(), ".openclaw");
  const secretPath = path.join(home, "admin-ui-jwt.secret");
  try {
    const raw = fs.readFileSync(secretPath);
    if (raw.length >= 16) return createHash("sha256").update(raw).digest();
  } catch {
    // fall through to create
  }
  const fresh = randomBytes(32);
  fs.mkdirSync(home, { recursive: true });
  fs.writeFileSync(secretPath, fresh, { mode: 0o600 });
  return createHash("sha256").update(fresh).digest();
}

const SECRET = loadOrCreateSecret();

export type SessionPayload = {
  sub: string;
  username: string;
  role: "admin" | "viewer";
};

export async function signSession(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ username: payload.username, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifySession(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET, { issuer: ISSUER });
    if (!payload.sub) return null;
    return {
      sub: String(payload.sub),
      username: String(payload.username ?? ""),
      role: (payload.role as "admin" | "viewer") ?? "viewer",
    };
  } catch {
    return null;
  }
}
