# Admin UI Guide

Scoped rules for `apps/admin-ui/` — the OpenClaw Admin UI workspace.

## Scope

- Independent React + Vite admin console, separate from `ui/` (the Lit-based Control UI on the Gateway).
- Runs on its own port (`:8848` BFF, `:5174` Vite dev) with account/password auth.
- Does NOT replace `ui/`. Both coexist.

## Architecture

- **Frontend:** React 19 + Vite 8 + Tailwind v4 + Radix primitives + TanStack Query + React Router v7 + Zustand.
- **BFF:** Hono under `server/` — owns auth (JWT + password hashing via node scrypt), SQLite (`~/.openclaw/admin-ui.db`), and proxy to OpenClaw Gateway.
- **Visual design:** deep-space base (`#0A0E1A` / `#121829`) with semantic accents (青/紫/矩阵绿/琥珀/珊瑚红/品红/冰蓝) — see `src/styles/globals.css` for canonical tokens.

## Rules

- Never talk to Gateway from the browser directly. All RPC goes through BFF.
- Gateway token sits in BFF env or `~/.openclaw/credentials/`; never sent to the client.
- Design tokens live only in `src/styles/globals.css`. Do not inline hex values in components — use Tailwind theme classes or CSS vars.
- New page? Add route in `src/app.tsx`, sidebar entry in `src/components/layout/sidebar.tsx`, BFF route in `server/routes/`.
- Dependencies: pin to stable ranges; respect repo-root `minimumReleaseAge: 2880`.
- Do NOT import from `ui/src/**` or `src/**` (core) directly — go through BFF + gateway protocol.

## Dev commands

- `pnpm --filter @openclaw/admin-ui dev` — front + BFF together
- `pnpm --filter @openclaw/admin-ui build` — production build
- `pnpm admin:dev` / `pnpm admin:build` — root shortcuts

## Scope split

- UI-specific rules, design tokens, component patterns: here.
- Architecture / verification / git workflow: root `AGENTS.md`.
