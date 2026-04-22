# Admin UI Roadmap (P1 – P5)

Status snapshot, concrete deliverables, file maps, and acceptance criteria
for continuing work on `apps/admin-ui/`.

## Where we are (P3a + P3b · Done · 2026-04-22)

- **Channels page (`/channels`)**: read-only view of gateway `channels.status` — one card per configured channel, account rows with connected/running/lastError/healthState. Auto-refreshes every 15s. User's box has 0 configured channels (correctly shows empty state pointing to `/plugins` to enable one).
- **Plugins page (`/plugins`)**: full catalog of 102 bundled plugins scanned from `extensions/*/openclaw.plugin.json` by BFF, cross-referenced with `config.get → plugins.entries[id].enabled` for real enabled state (56 enabled / 23 channel-providing on this box). Search + category filter (全部/通道/其他) + enabled filter.
- New BFF routes: `GET /api/channels` (→ `channels.status`), `GET /api/plugins` (filesystem scan + gateway `config.get`). Extensions dir resolved via `OPENCLAW_EXTENSIONS_DIR` env or repo-relative `../../../extensions`.
- New hooks: `useChannels` (15s polling), `usePlugins`.
- Server tsconfig lib bumped to ES2023 (matches frontend) for `Array.toSorted` usage.
- Write paths deferred to P3c (plugin enable/disable via config.patch, channel start/logout) and P3d (per-channel QR login wizard).

## Where we are (P2c + P2d · Done · 2026-04-22)

- **API key management**: key icon appears on any SkillCard whose status has `primaryEnv`. Opens an `ApiKeyDialog` (Radix Dialog) with masked input + "清除" action. Calls `skills.update` with `{ apiKey }` (empty string clears). Key is never re-displayed after save.
- **ClawHub browse + install**: toolbar button on Skills page → `ClawHubBrowseDialog` with debounced search (≥2 chars) wired to `skills.search`. Each result row shows displayName / slug / version / summary + "安装" button that calls `skills.install` (clawhub variant). On success → skill list invalidates so the new skill appears in the card grid.
- New BFF routes: `GET /api/skills/clawhub?q=...&limit=...` (→ `skills.search`), `POST /api/skills/install` (→ `skills.install` clawhub variant, 120s timeout).
- New hooks: `useClawHubSearch` (cached useQuery, 30s staleTime), `useInstallSkill` mutation (invalidates skills list).
- Verified end-to-end: ClawHub search `q=auth` returns `browser-auth`, `max-auth`, etc. PATCH apiKey writes to config + clear removes it. Install RPC wired but left uncalled against live instance (side-effectful).
- P2 done list: browse ✅, toggle ✅, API key ✅, ClawHub search + install ✅. Remaining polish: new local SKILL.md authoring (needs FS write + gray-matter), per-agent view switcher.

## Where we are (P2a + P2b · Done · 2026-04-22)

- `/skills` page (replaces ComingSoon): card grid of all skills from `skills.status` (default agent), with search box, filter chips (全部/已启用/可用/禁用), total/enabled/eligible/disabled stats.
- Per-skill card: emoji / name / description, status badges (bundled/always/eligible/blocked/missing N), missing-requirement chips (bin:op, env:FOO …), enable/disable Switch.
- Switch primitive is headless (no new Radix dep); Switch state writes through `PATCH /api/skills/:skillKey → skills.update`. Persistence verified in `~/.openclaw/openclaw.json → skills.entries.<key>.enabled`.
- New BFF routes: `GET /api/skills[?agentId=]` (→ `skills.status`), `PATCH /api/skills/:skillKey` (→ `skills.update`, accepts { enabled?, apiKey?, env? }).
- New hook: `useSkills` + `useUpdateSkill` (with query invalidation).
- Still open in P2: API key management UI (skills.update.apiKey), ClawHub search + install (`skills.search` / `skills.install`), new-SKILL.md authoring, per-agent view (agent selector).

## Where we are (P1f + P1g · Done · 2026-04-22)

- **Create**: `/agents/new` page with react-hook-form + zod. Fields: name (validated ID regex), workspace (auto-suggested `~/.openclaw/workspaces/<name>`), model (ModelPicker via `models.list` RPC, grouped by provider), emoji. On success → navigate to `/agents/:id`.
- **Delete**: danger button on detail page header → Radix Dialog with optional "also delete workspace files" checkbox. `isDefault` agents are disabled (default 'main' can't be deleted via this path). On success → navigate to `/agents`.
- New BFF routes: `POST /api/agents` → `agents.create`, `DELETE /api/agents/:id[?deleteFiles=1]` → `agents.delete`, `GET /api/models` → `models.list`.
- New hooks: `useCreateAgent`, `useDeleteAgent`, `useModels` — all wired to TanStack Query invalidation.
- New primitives: `Dialog` (wrapping `@radix-ui/react-dialog`), `ModelPicker`.
- "新建" button on list page now navigates to `/agents/new`.
- Verified end-to-end: created `scratch` agent with emoji + model via POST, round-tripped the detail, deleted with `deleteFiles=1`, list reflects all changes.

## Where we are (P1e · Done · 2026-04-22)

- Identity tab becomes editable: pencil → react-hook-form fields (name / emoji / model) → save via `agents.update` / PATCH `/api/agents/:id`.
- Scopes granted to BFF expanded: added `operator.admin` (required by `agents.update`).
- Verified end-to-end on a real `scout` agent created via `openclaw agents add scout`: PATCH round-trip persists to `~/.openclaw/openclaw.json` and `agents.list` reflects the new identity.
- Known limitation: the default implicit `main` agent isn't in `cfg.agents[]` so `agents.update` rejects it with "agent not found". This is gateway-side behavior — user must `agents.add` first to get an editable entry. Will add a friendlier UI hint in a later pass.
- Still open in P1: create form (`new.tsx`) + model picker + emoji picker, delete with confirmation, avatar upload.

## Where we are (P1d · Done · 2026-04-22)

- Agent detail page at `/agents/:id` with four tabs: Identity (read-only) / Files (list + open + edit + save) / Tools (placeholder, P1 后续) / Sessions (placeholder, P2+).
- BFF: `GET /api/agents/:id`, `GET /api/agents/:id/files`, `GET /api/agents/:id/files/:name`, `PUT /api/agents/:id/files/:name` — JWT-guarded, proxied to gateway `agents.list` / `agents.files.*`.
- Hooks: `useAgent`, `useAgentFiles`, `useAgentFile`, `useSaveAgentFile` with TanStack Query invalidation.
- UI primitives: headless `Tabs`/`TabsList`/`TabsTrigger`/`TabsContent`, `Textarea`.
- `AgentCard` now links to the detail page; tsconfig lib bumped to ES2023 to use `Array.toSorted`.
- Still open in P1: create form (`new.tsx`), update (Identity edit), delete, avatar upload, model picker, emoji picker.

## Where we are (P0 · Done · 2026-04-21)

- Workspace scaffold at `apps/admin-ui/` (React 19 + Vite 8 + Tailwind v4 + Hono BFF).
- Account/password auth via SQLite + JWT. First login auto-bootstraps admin account.
- Deep-space design system tokens + glass/glow/gradient utilities in `apps/admin-ui/src/styles/globals.css`.
- Shell: sidebar (7 entries) + topbar + protected route guard.
- Login + Overview pages with animated hero and stat cards.
- Coming-soon placeholders on `/agents`, `/skills`, `/plugins`, `/channels`, `/workflows`, `/settings`.
- Gateway client stub in `apps/admin-ui/server/gateway/client.ts` (no real RPC yet).
- Known infra fix: `better-sqlite3` added to root `package.json → pnpm.onlyBuiltDependencies` so prebuild downloads on fresh `pnpm install`.

## Cross-cutting prep (before P1)

1. **Gateway token wiring** — one-time pairing so BFF can talk to Gateway:
   - Preferred: add a setup wizard page `/setup` that walks the operator through pairing once and persists `OPENCLAW_GATEWAY_URL` + `OPENCLAW_GATEWAY_TOKEN` into `~/.openclaw/admin-ui.env`.
   - Fallback (dev): user sets env vars manually before `pnpm admin:dev`.
2. **Typed RPC wrapper** — generate TS types from `src/gateway/protocol/schema/*.ts` into `apps/admin-ui/server/gateway/rpc-types.ts`. Add a tiny script `apps/admin-ui/scripts/gen-rpc-types.ts` to keep them in sync.
3. **Real `GatewayClient`** — WebSocket client with request/response correlation (method + id), auto-reconnect, event subscription. Lands in `apps/admin-ui/server/gateway/client.ts`.
4. **Design system extensions** — add `Badge`, `Dialog`, `DropdownMenu`, `Tabs`, `Select`, `Switch`, `Tooltip`, `Skeleton` primitives in `apps/admin-ui/src/components/ui/` (Radix + CVA pattern). These are shared across P1–P5.

---

## P1 · Agents CRUD (~2 weeks)

### Goal

Visually list, create, edit, and delete OpenClaw agents. Currently `/agents` is a placeholder.

### Gateway RPC to wire

- `agents.list` → `{ id, name, displayName, emoji, avatarUrl, model, provider, workspace, status }[]`
- `agents.create` → create with name/workspace/model/emoji/avatar
- `agents.update` → patch any of the above
- `agents.delete` → with optional cleanup flag
- `agents.files.list` / `.get` / `.set` → agent workspace files
- `models.list` → for the model picker (provider × model)

### New frontend files

- `apps/admin-ui/src/pages/agents/index.tsx` — card grid with search/filter
- `apps/admin-ui/src/pages/agents/new.tsx` — full-page create form
- `apps/admin-ui/src/pages/agents/[id].tsx` — detail page, tabs: Identity / Files / Tools / Sessions
- `apps/admin-ui/src/components/agents/agent-card.tsx` — card primitive
- `apps/admin-ui/src/components/agents/model-picker.tsx` — provider+model select
- `apps/admin-ui/src/components/agents/emoji-picker.tsx` — picker popover
- `apps/admin-ui/src/components/agents/avatar-uploader.tsx` — optional avatar upload
- `apps/admin-ui/src/components/agents/file-tree.tsx` — for Files tab
- `apps/admin-ui/src/hooks/use-agents.ts` — TanStack Query hooks

### New BFF files

- `apps/admin-ui/server/gateway/client.ts` — **real** WS client (replaces stub)
- `apps/admin-ui/server/gateway/rpc-types.ts` — generated types
- `apps/admin-ui/server/routes/agents.ts` — JWT-guarded proxy to gateway
- `apps/admin-ui/server/routes/models.ts` — models.list proxy

### Acceptance

- Create an agent via UI; verify it shows in `openclaw agent list` CLI.
- Edit name/emoji/model; verify persistence across refresh.
- Delete with confirmation; verify gone from both UI and CLI.
- File tree shows workspace files; can open/edit a `CLAUDE.md`.

### Risks

- `agents.create` schema may require fields not obvious from signatures — read `src/config/types.agents.ts` first.
- Avatar upload path: gateway may not accept raw uploads; may need base64 data URI or first-upload-to-file-endpoint pattern.

---

## P2 · Skills manager (~2 weeks)

### Goal

Browse the ~55 skills, enable/disable per agent, install from ClawHub, and **create new local SKILL.md** through the UI (OpenClaw doesn't have this today).

### Gateway RPC to wire

- `skills.list` → `{ id, name, description, metadata, installSource }[]`
- `skills.status` → `{ [agentId]: { [skillId]: boolean } }`
- `skills.install` → from ClawHub or local path
- `skills.keys.get` / `.set` — API keys per skill
- **New BFF-only**: filesystem endpoints to read/write `skills/<id>/SKILL.md` (since skills are filesystem-based, BFF can own this without new gateway RPC)

### New frontend files

- `apps/admin-ui/src/pages/skills/index.tsx` — grid, filter by agent/enabled
- `apps/admin-ui/src/pages/skills/[id].tsx` — detail + markdown preview
- `apps/admin-ui/src/pages/skills/new.tsx` — new-skill wizard (name, description, install recipe)
- `apps/admin-ui/src/components/skills/skill-card.tsx`
- `apps/admin-ui/src/components/skills/markdown-editor.tsx` — CodeMirror 6 with YAML-frontmatter awareness
- `apps/admin-ui/src/components/skills/markdown-preview.tsx` — github-flavored render
- `apps/admin-ui/src/components/skills/api-key-field.tsx`

### New BFF files

- `apps/admin-ui/server/routes/skills.ts`
- `apps/admin-ui/server/skills/filesystem.ts` — read/write/scan `skills/`
- `apps/admin-ui/server/skills/frontmatter.ts` — parse/write YAML frontmatter

### Libraries to add

- `@codemirror/*` (editor) or `@uiw/react-codemirror` (simpler React wrapper)
- `gray-matter` (YAML frontmatter)
- `marked` + `highlight.js` or `shiki` for syntax highlighting in preview

### Acceptance

- Create a new skill via UI; verify `skills/<name>/SKILL.md` appears on disk with correct frontmatter.
- Toggle enabled for an agent; verify reflected in agent config.
- Set an API key; verify stored (don't display the value after save).

### Risks

- Skill install state is per-agent; UI must show intersection clearly.
- Markdown editor can get heavy; lazy-load the page.

---

## P3 · Plugins + Channels (~2.5 weeks)

### Goal

Visualize the ~100+ bundled plugins in `extensions/` with enable/disable + per-plugin config. Manage channel accounts (Discord/Slack/Telegram/etc.) with QR login flows.

### Plugins — data sources

- Read `extensions/*/openclaw.plugin.json` manifests via BFF filesystem (no new RPC needed).
- State from `config.get` → `plugins.entries[pluginId]`.
- Toggle via `config.patch` on `plugins.entries[pluginId].enabled`.
- Plugin config form: generic `JSON Schema → react-hook-form` renderer.

### Channels — Gateway RPC

- `channels.status` → list + health
- `channels.start` / `.logout`
- `web.login.*` — QR login (WebSocket-driven)
- `config.patch` → `channels[channelId]`

### New frontend files

- `apps/admin-ui/src/pages/plugins/index.tsx` — grid with category filter (channel/provider/memory/tool/context)
- `apps/admin-ui/src/pages/plugins/[id].tsx` — detail + config form
- `apps/admin-ui/src/components/plugins/plugin-card.tsx`
- `apps/admin-ui/src/components/plugins/schema-form.tsx` — **key piece**: JSON Schema → form fields
- `apps/admin-ui/src/pages/channels/index.tsx` — accounts grid
- `apps/admin-ui/src/pages/channels/[id].tsx` — per-channel detail + login wizard
- `apps/admin-ui/src/components/channels/qr-login.tsx` — streams QR over WS

### New BFF files

- `apps/admin-ui/server/routes/plugins.ts` — scan manifests + proxy config
- `apps/admin-ui/server/routes/channels.ts` — proxy + WS tunneling for QR
- `apps/admin-ui/server/plugins/scan-manifests.ts`

### Acceptance

- See all 100+ plugins grouped by category.
- Enable a plugin; verify `openclaw doctor` agrees.
- Complete a Telegram bot token login through the UI; receive a test message.

### Risks

- JSON Schema → form renderer can bloat fast; constrain to string/number/enum/boolean/object for MVP.
- Channel login flows are plugin-specific; some need QR, some need OAuth, some need token paste — shell out to per-channel sub-components.

---

## P4 · Workflow orchestration (~3 weeks) — THE NEW CAPABILITY

### Goal

A visual canvas to chain multiple agents + skills into a pipeline. This does NOT exist in OpenClaw today; we build it entirely in the admin UI + BFF.

### Data model (SQLite schema is already created in P0)

- `workflows (id, name, definition, enabled, created_at, updated_at)`
- `workflow_runs (id, workflow_id, status, started_at, ended_at, result)`
- `definition` is JSON: `{ nodes: [...], edges: [...], trigger: {...} }`

### Node types (MVP)

- **Agent** — run a message against an agent; inputs: prompt template + context bindings
- **Skill** — invoke a specific skill on the active agent
- **Condition** — route by JS expression over previous output
- **Trigger** — cron schedule OR manual OR webhook
- **Delay** — sleep N seconds
- **Parallel** — fan-out to multiple branches, gather results

### New frontend files

- `apps/admin-ui/src/pages/workflows/index.tsx` — list of workflows
- `apps/admin-ui/src/pages/workflows/[id].tsx` — canvas editor + runs panel
- `apps/admin-ui/src/components/workflow/canvas.tsx` — react-flow wrapper
- `apps/admin-ui/src/components/workflow/node-agent.tsx`, `node-skill.tsx`, `node-condition.tsx`, `node-trigger.tsx`, `node-delay.tsx`, `node-parallel.tsx`
- `apps/admin-ui/src/components/workflow/edge-typed.tsx`
- `apps/admin-ui/src/components/workflow/inspector.tsx` — right-side panel for selected node config
- `apps/admin-ui/src/components/workflow/runs-panel.tsx`
- `apps/admin-ui/src/components/workflow/run-detail.tsx` — step-by-step output viewer

### New BFF files

- `apps/admin-ui/server/routes/workflows.ts` — CRUD
- `apps/admin-ui/server/routes/workflow-runs.ts` — trigger runs + stream output
- `apps/admin-ui/server/workflows/executor.ts` — core sequential/parallel engine
- `apps/admin-ui/server/workflows/node-runners/*.ts` — per-node-type handler
- `apps/admin-ui/server/workflows/scheduler.ts` — cron-like trigger wakeup (node-cron)
- `apps/admin-ui/server/workflows/store.ts` — SQLite helpers

### Libraries to add

- `@xyflow/react` (react-flow v12)
- `elkjs` — auto-layout
- `node-cron` — trigger scheduler
- `@codemirror/lang-javascript` — Condition node expression editor

### Acceptance

- Design a 3-node workflow (Agent → Condition → Agent) in the canvas.
- Trigger manually; see step-by-step output in runs panel.
- Schedule daily via cron; verify run history grows.
- Delete a workflow; verify runs cascade-delete.

### Risks (heaviest phase)

- **Prompt piping**: outputs of one node feed inputs of next via template strings; need a safe templating layer.
- **Execution isolation**: running multiple workflow steps concurrently must not conflict on agent sessions — may need per-run ephemeral session IDs.
- **Scope creep**: resist adding human-in-the-loop or approvals until P4.5 or later. MVP is autonomous pipelines.

---

## P5 · Polish + productionization (~1.5 weeks)

### Goal

Make it look finished and deployable.

### Deliverables

- `apps/admin-ui/src/pages/settings/` — base config form (schema-driven via `config.schema` RPC), Cron (`cron.*`), Logs (`logs.tail` WS), Appearance.
- Theme switcher (dark default, light option with palette mapping).
- i18n scaffold: en + zh source-of-truth, lazy-loaded locale bundles.
- Empty-state illustrations on every page (svg or Lottie).
- Error boundary + toast system.
- Onboarding wizard first-run (gateway pairing + admin account creation in one flow).
- Dockerfile for admin-ui standalone deploy.
- `docs/web/admin-ui.md` expanded with production deployment guide.
- GitHub Actions CI workflow for admin-ui typecheck/lint/build.

### Acceptance

- Fresh clone → `pnpm install` → `pnpm admin:dev` → see onboarding wizard → login → overview.
- Switch to light theme; verify all pages render cleanly.
- Build Docker image; run in container; functional end-to-end.

---

## Open decisions (need your input at P1 kickoff)

1. **Gateway pairing flow**: build the setup wizard in P0.5 before P1, or let P1 just assume env vars are set? _My call if not overridden: build wizard in P0.5 (~2 days) — pays itself back by P3._
2. **Agent avatar storage**: base64 in DB vs file on disk vs proxy gateway endpoint? _My call: proxy gateway endpoint in P1; if gateway doesn't support, file-on-disk._
3. **Workflow execution backpressure**: do we allow parallel runs of the same workflow or serialize? _Ask at P4 kickoff._
4. **Upstream story**: will we eventually try to merge admin-ui back to `openclaw/openclaw`, or keep it as a fork feature? _Affects naming, AGENTS.md strictness, and whether P4 workflow RPC should aim for gateway-native._

---

## Tomorrow's startup checklist

```bash
cd /Volumes/mud/project/github/openclaw-main
git checkout admin-ui-p0             # (already on this branch)
pnpm admin:dev                       # front + BFF up on :5174 / :8848
```

1. Log in (your existing credentials).
2. Pick P0.5 (gateway pairing wizard) or jump straight to P1 (agent CRUD with dev env vars).
3. If P1: set `OPENCLAW_GATEWAY_URL` + `OPENCLAW_GATEWAY_TOKEN` in a shell profile or `.env` before starting BFF.

---

## Resume checklist (2026-04-22 sign-off)

**Uncommitted work on disk (P3a + P3b):**

- Modified: `apps/admin-ui/server/index.ts`, `apps/admin-ui/server/tsconfig.json`, `apps/admin-ui/src/app.tsx`, `docs/web/admin-ui-roadmap.md`
- New: `apps/admin-ui/server/routes/channels.ts`, `apps/admin-ui/server/routes/plugins.ts`, `apps/admin-ui/src/hooks/use-channels.ts`, `apps/admin-ui/src/hooks/use-plugins.ts`, `apps/admin-ui/src/pages/channels/index.tsx`, `apps/admin-ui/src/pages/plugins/index.tsx`

Everything typechecks + lints + the BFF is already serving the two new routes against a live source-repo gateway. It hasn't been committed because the user interrupted to save plan first.

**If user wants to commit the staged P3a+P3b work:**

```bash
FAST_COMMIT=1 git -c commit.gpgsign=false add \
  apps/admin-ui/server/index.ts apps/admin-ui/server/tsconfig.json \
  apps/admin-ui/server/routes/channels.ts apps/admin-ui/server/routes/plugins.ts \
  apps/admin-ui/src/app.tsx apps/admin-ui/src/hooks/use-channels.ts \
  apps/admin-ui/src/hooks/use-plugins.ts apps/admin-ui/src/pages/channels/index.tsx \
  apps/admin-ui/src/pages/plugins/index.tsx docs/web/admin-ui-roadmap.md
FAST_COMMIT=1 git -c commit.gpgsign=false commit -m "feat(admin-ui): P3a + P3b — channels + plugins pages (read-only)"
```

**Runtime (may or may not still be alive from the sign-off session):**

- Gateway: `openclaw gateway run --port 18789` (log: `/tmp/openclaw-dev-logs/gateway.log`)
- Admin UI: `pnpm admin:dev` (front :5174, BFF :8848)
- Gateway creds already in `~/.openclaw/admin-ui.db → gateway_config` — no env vars needed

Quick re-check commands:

```bash
lsof -iTCP:18789 -sTCP:LISTEN -nP     # gateway alive?
lsof -iTCP:8848  -sTCP:LISTEN -nP     # BFF alive?
lsof -iTCP:5174  -sTCP:LISTEN -nP     # Vite alive?
```

---

## Next phase — P3c (agents + channels write paths)

After committing P3a+P3b, the natural next push:

1. **Plugin enable/disable toggle**
   - BFF: `PATCH /api/plugins/:id` with `{ enabled }` → call `config.patch` with `{ plugins: { entries: { [id]: { enabled } } } }`
   - Hook: `useUpdatePlugin` with invalidate on plugins + channels
   - UI: add Switch to `PluginCard` (reuse the Switch primitive from P2)
   - Verify: enable `telegram` plugin → `channels.status` should start showing a telegram channel row

2. **Channel start / logout buttons**
   - BFF: `POST /api/channels/:id/start`, `POST /api/channels/:id/logout` → `channels.start` / `channels.logout` RPCs (accountId in body)
   - Hook: `useStartChannel`, `useLogoutChannel` with invalidate on channels
   - UI: two buttons on `ChannelCard` account rows (conditional on state)

3. **(Stretch)** Per-channel detail page `/channels/:id`:
   - Account list with per-account start/logout/delete, config edit

4. **(Later)** QR-login for web-login channels (WhatsApp/Telegram web) — needs WS tunnel, save for P3d.

---

## Magic phrase for next session

Open a new Claude Code window in this repo and say:

> **"继续 admin-ui P3c"**

Memory will auto-load `admin-ui-initiative.md` + `openclaw-source-primary.md`. Both are up-to-date. Claude will: read this roadmap, check git/port state, offer to commit the pending P3a+P3b first (then continue into P3c), and prompt you to confirm before any state-changing CLI.
