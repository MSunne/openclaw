import { motion } from "framer-motion";
import {
  Activity,
  Bot,
  GitBranch,
  Puzzle,
  Radio,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Card } from "@/components/ui/card";

const STATS = [
  { label: "智能体", value: 4, delta: "+1", icon: Bot, tone: "brand" as const },
  { label: "Skills", value: 55, delta: "+3", icon: Sparkles, tone: "success" as const },
  { label: "插件", value: 112, delta: "—", icon: Puzzle, tone: "hot" as const },
  { label: "通道", value: 7, delta: "+1", icon: Radio, tone: "info" as const },
];

const TONE: Record<
  "brand" | "success" | "hot" | "info",
  { text: string; bg: string; shadow: string }
> = {
  brand: { text: "text-[color:var(--color-brand)]", bg: "bg-[color:var(--color-brand)]/10", shadow: "shadow-[0_0_40px_rgba(0,229,255,0.18)]" },
  success: { text: "text-[color:var(--color-success)]", bg: "bg-[color:var(--color-success)]/10", shadow: "shadow-[0_0_40px_rgba(0,255,163,0.18)]" },
  hot: { text: "text-[color:var(--color-hot)]", bg: "bg-[color:var(--color-hot)]/10", shadow: "shadow-[0_0_40px_rgba(255,46,154,0.18)]" },
  info: { text: "text-[color:var(--color-info)]", bg: "bg-[color:var(--color-info)]/10", shadow: "shadow-[0_0_40px_rgba(112,165,255,0.16)]" },
};

const ACTIVITY = Array.from({ length: 32 }, (_, i) =>
  30 + Math.sin(i / 2.5) * 32 + Math.cos(i / 1.7) * 18 + (i % 7) * 3,
);

export function OverviewPage() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
      <div className="relative mx-auto max-w-7xl px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
            <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--color-success)] text-[color:var(--color-success)]" />
            System online
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            <span className="gradient-brand-text">掌控</span>
            <span className="text-[color:var(--color-fg)]">你的 AI 基础设施</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[color:var(--color-fg-muted)]">
            统一管理智能体、Skills、插件与通道 —— 再用可视化工作流让它们按顺序协作。
          </p>
        </motion.div>

        <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {STATS.map((s, i) => {
            const tone = TONE[s.tone];
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * i }}
              >
                <Card className="group relative p-5 transition-all hover:-translate-y-0.5 hover:border-[color:var(--color-border-strong)]">
                  <div className="flex items-start justify-between">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone.bg}`}>
                      <s.icon className={`h-5 w-5 ${tone.text}`} />
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[color:var(--color-fg-muted)]">
                      <TrendingUp className="h-3 w-3" />
                      {s.delta}
                    </div>
                  </div>
                  <div className={`mt-5 font-mono text-4xl font-semibold tracking-tight ${tone.text}`}>
                    {s.value}
                  </div>
                  <div className="mt-1 text-[11px] uppercase tracking-[0.2em] text-[color:var(--color-fg-muted)]">
                    {s.label}
                  </div>
                  <div
                    className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity group-hover:opacity-60 ${tone.bg}`}
                  />
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="mb-10 grid gap-4 md:grid-cols-3">
          <Card className="relative overflow-hidden p-6 md:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-[color:var(--color-fg-muted)]">
                  Activity
                </div>
                <div className="mt-0.5 text-lg font-semibold">近 24 小时事件</div>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-[color:var(--color-border-strong)] px-3 py-1 text-xs text-[color:var(--color-brand)]">
                <Activity className="h-3.5 w-3.5" />
                Live
              </div>
            </div>
            <div className="flex h-44 items-end gap-1.5">
              {ACTIVITY.map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-sm bg-gradient-to-t from-[color:var(--color-brand)]/70 to-[color:var(--color-brand-2)]/30 transition-all hover:from-[color:var(--color-brand)] hover:to-[color:var(--color-hot)]/40"
                  style={{ height: `${Math.max(8, Math.min(100, h))}%` }}
                />
              ))}
            </div>
            <div className="mt-3 flex justify-between font-mono text-[10px] text-[color:var(--color-fg-subtle)]">
              <span>-24h</span>
              <span>-12h</span>
              <span>-6h</span>
              <span>now</span>
            </div>
          </Card>

          <Card className="relative overflow-hidden p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-[color:var(--color-fg-muted)]">
                  Orchestration
                </div>
                <div className="mt-0.5 text-lg font-semibold">工作流</div>
              </div>
              <GitBranch className="h-5 w-5 text-[color:var(--color-hot)]" />
            </div>
            <div className="flex flex-col items-center py-4 text-center">
              <div className="float-slow mb-3 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-[color:var(--color-hot)]/10">
                <Zap className="h-7 w-7 text-[color:var(--color-hot)]" />
              </div>
              <div className="text-sm text-[color:var(--color-fg-muted)]">即将推出 · P4</div>
              <div className="mt-1 text-xs text-[color:var(--color-fg-subtle)]">
                可视化画布编排多 Agent
              </div>
            </div>
          </Card>
        </div>

        <Card className="overflow-hidden p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-[0.2em] text-[color:var(--color-fg-muted)]">
                Recent runs
              </div>
              <div className="mt-0.5 text-lg font-semibold">最近会话</div>
            </div>
          </div>
          <div className="divide-y divide-[color:var(--color-border)]">
            {[
              { agent: "Main", model: "sonnet-4.6", status: "active", duration: "12m" },
              { agent: "Coder", model: "gpt-5.4", status: "idle", duration: "1h" },
              { agent: "Researcher", model: "sonnet-4.6", status: "idle", duration: "3h" },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[color:var(--color-brand-2)]/15 text-[color:var(--color-brand-2)]">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{r.agent}</div>
                    <div className="font-mono text-xs text-[color:var(--color-fg-muted)]">
                      {r.model}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`flex items-center gap-1.5 text-xs ${
                      r.status === "active"
                        ? "text-[color:var(--color-success)]"
                        : "text-[color:var(--color-fg-muted)]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        r.status === "active"
                          ? "pulse-dot bg-[color:var(--color-success)]"
                          : "bg-[color:var(--color-fg-subtle)]"
                      }`}
                    />
                    {r.status}
                  </span>
                  <span className="font-mono text-xs text-[color:var(--color-fg-muted)]">
                    {r.duration}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
