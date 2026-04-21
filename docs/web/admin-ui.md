# Admin UI (P0 — Scaffold)

A separate, opt-in admin console for OpenClaw at `apps/admin-ui/`.

> **Status:** P0 scaffold. Not yet wired to live Gateway RPC. Runs on its own port with account/password auth.
>
> **Not a replacement for `ui/`.** The existing Lit-based Control UI on the Gateway (`:18789`) remains the first-party visual surface. This admin console is a parallel, enterprise-styled surface with additional capabilities (visual agent management, workflow orchestration).

## Why separate from `ui/`?

- Uses **account/password** authentication instead of the Gateway's device-pairing flow — simpler for a multi-operator admin scenario.
- Adds **visual workflow orchestration** (P4) that does not exist on the Gateway today.
- Runs on **`:8848`** so it can be reverse-proxied / bound / tunneled independently from `:18789`.

## Architecture

```
Browser ──HTTPS/WSS──► BFF (Hono, :8848) ──WS──► OpenClaw Gateway (:18789)
                         │
                         ├─ JWT session (7d)
                         ├─ SQLite ~/.openclaw/admin-ui.db
                         └─ Gateway token (env or ~/.openclaw/credentials/)
```

- **Frontend:** React 19 + Vite 8 + Tailwind v4 + Radix primitives + React Router 7 + TanStack Query + Zustand.
- **BFF:** Hono + @hono/node-server + better-sqlite3 + jose (JWT) + node scrypt (password).
- **Design system:** deep-space base with cyan / purple / magenta / matrix-green / amber / coral accents. Tokens live in `apps/admin-ui/src/styles/globals.css`.

## Dev commands

```bash
# From repo root:
pnpm install                         # installs admin-ui workspace deps
pnpm admin:dev                       # starts front (5174) + BFF (8848)

# Or scoped:
pnpm --filter @openclaw/admin-ui dev
pnpm --filter @openclaw/admin-ui build
```

Visit <http://127.0.0.1:5174> in dev. First login creates the admin account (bootstrap).

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `ADMIN_UI_PORT` | `8848` | BFF listen port |
| `ADMIN_UI_HOST` | `127.0.0.1` | BFF bind host |
| `ADMIN_UI_DEV_ORIGIN` | `http://127.0.0.1:5174` | CORS allowed dev origin |
| `ADMIN_UI_JWT_SECRET` | *(auto-created at `~/.openclaw/admin-ui-jwt.secret`)* | JWT HMAC secret |
| `OPENCLAW_HOME` | `~/.openclaw` | Root data dir |
| `OPENCLAW_GATEWAY_URL` | — | Gateway base URL (P1+) |
| `OPENCLAW_GATEWAY_TOKEN` | — | Gateway bearer token (P1+) |

## Roadmap

| Phase | Scope |
|---|---|
| **P0** *(done)* | Workspace scaffold, design system, login, shell, overview placeholder |
| P1 | Agents visual CRUD via Gateway `agents.*` |
| P2 | Skills browser + local SKILL.md editor |
| P3 | Plugins grid + per-plugin config form; Channels management |
| P4 | **New:** Visual workflow orchestration (react-flow canvas + BFF sequencer) |
| P5 | Base config form, cron, logs, themes, i18n |

## Security notes

- BFF-only gateway access: the browser never holds a gateway token.
- JWT secret persisted at `~/.openclaw/admin-ui-jwt.secret` with `0600`.
- Passwords stored as `scrypt$<salt>$<hash>` in SQLite.
- First-run bootstrap: if `users` table is empty, the first `POST /api/auth/login` creates the admin account from the provided credentials.
- Default bind is `127.0.0.1`. Do not expose publicly without a reverse proxy + TLS.
