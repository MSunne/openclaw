import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Cloud,
  Plug,
  RefreshCw,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SkillCard } from "@/components/skills/skill-card";
import { ClawHubBrowseDialog } from "@/components/skills/clawhub-browse-dialog";
import { useGatewayStatus } from "@/hooks/use-gateway";
import {
  useSkills,
  useUpdateSkill,
  type SkillStatus,
} from "@/hooks/use-skills";

type Filter = "all" | "enabled" | "disabled" | "eligible";

export function SkillsPage() {
  const status = useGatewayStatus();
  const connected = status.data?.status === "connected";
  const skills = useSkills(undefined, connected);
  const update = useUpdateSkill();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [browseOpen, setBrowseOpen] = useState(false);

  const stats = useMemo(() => {
    const list = skills.data?.skills ?? [];
    return {
      total: list.length,
      enabled: list.filter((s) => !s.disabled).length,
      eligible: list.filter((s) => !s.disabled && s.eligible).length,
      disabled: list.filter((s) => s.disabled).length,
    };
  }, [skills.data]);

  const shown = useMemo(() => {
    const list = skills.data?.skills ?? [];
    const q = query.trim().toLowerCase();
    return list.filter((s) => {
      if (filter === "enabled" && s.disabled) {return false;}
      if (filter === "disabled" && !s.disabled) {return false;}
      if (filter === "eligible" && !(s.eligible && !s.disabled)) {return false;}
      if (!q) {return true;}
      return (
        s.name.toLowerCase().includes(q) ||
        s.skillKey.toLowerCase().includes(q) ||
        (s.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [skills.data, filter, query]);

  const onToggle = async (skill: SkillStatus, nextEnabled: boolean) => {
    setTogglingKey(skill.skillKey);
    try {
      await update.mutateAsync({
        skillKey: skill.skillKey,
        enabled: nextEnabled,
      });
    } finally {
      setTogglingKey(null);
    }
  };

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div className="relative mx-auto max-w-7xl px-8 py-10">
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-8"
        >
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
            <Terminal className="h-3.5 w-3.5" />
            Skills
            {skills.data && (
              <span className="font-mono text-[color:var(--color-brand)]">
                · {stats.total}
              </span>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            <span className="gradient-brand-text">技能</span>
          </h1>
          <p className="mt-2 max-w-2xl text-[color:var(--color-fg-muted)]">
            技能定义了智能体能调用的工具。启停是全局的，但要真的可用还需要满足依赖（本地 bin、环境变量等）。
          </p>
        </motion.header>

        {!connected && <GatewayNotConnectedCard />}

        {connected && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatCard label="总数" value={stats.total} />
              <StatCard label="已启用" value={stats.enabled} tone="success" />
              <StatCard label="依赖满足" value={stats.eligible} tone="brand" />
              <StatCard label="禁用中" value={stats.disabled} tone="muted" />
            </div>

            <div className="mb-6 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
                <Input
                  placeholder="搜索技能名 / key / 描述"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex items-center gap-1 rounded-[var(--radius-sm)] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/40 p-1">
                {(
                  [
                    ["all", "全部"],
                    ["enabled", "已启用"],
                    ["eligible", "可用"],
                    ["disabled", "禁用"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={
                      filter === key
                        ? "rounded-[calc(var(--radius-sm)-2px)] bg-[color:var(--color-brand)]/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[color:var(--color-brand)]"
                        : "rounded-[calc(var(--radius-sm)-2px)] px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[color:var(--color-fg-muted)] hover:bg-white/[0.04] hover:text-[color:var(--color-fg)]"
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
              <Button
                variant="outline"
                onClick={() => setBrowseOpen(true)}
                title="从 ClawHub 搜索并安装技能"
              >
                <Cloud className="h-4 w-4" />
                从 ClawHub 安装
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => skills.refetch()}
                disabled={skills.isFetching}
                title="刷新"
              >
                <RefreshCw
                  className={`h-4 w-4 ${skills.isFetching ? "animate-spin" : ""}`}
                />
              </Button>
            </div>

            <ClawHubBrowseDialog
              open={browseOpen}
              onOpenChange={setBrowseOpen}
            />

            {skills.isLoading && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <Skeleton key={i} className="h-44" />
                ))}
              </div>
            )}

            {skills.isError && (
              <FetchErrorCard
                message={skills.error.message}
                onRetry={() => skills.refetch()}
              />
            )}

            {skills.data && shown.length === 0 && (
              <Card className="p-10 text-center text-sm text-[color:var(--color-fg-muted)]">
                没有匹配的技能。
              </Card>
            )}

            {skills.data && shown.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {shown.map((skill, i) => (
                  <SkillCard
                    key={skill.skillKey}
                    skill={skill}
                    index={i}
                    onToggle={(next) => void onToggle(skill, next)}
                    isToggling={togglingKey === skill.skillKey}
                  />
                ))}
              </div>
            )}

            {update.isError && (
              <div className="fixed bottom-6 right-6 flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)] shadow-lg">
                <AlertCircle className="mt-0.5 h-4 w-4" />
                <span className="font-mono text-xs">{update.error.message}</span>
              </div>
            )}

            {skills.data && (
              <p className="mt-8 text-center font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
                workspace: {skills.data.workspaceDir}
                <span className="mx-2 opacity-50">·</span>
                managed: {skills.data.managedSkillsDir}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "success" | "brand" | "muted";
}) {
  const accent =
    tone === "success"
      ? "text-[color:var(--color-success)]"
      : tone === "brand"
        ? "text-[color:var(--color-brand)]"
        : tone === "muted"
          ? "text-[color:var(--color-fg-subtle)]"
          : "text-[color:var(--color-fg)]";
  return (
    <Card className="p-4">
      <div className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
        {label}
      </div>
      <div className={`mt-2 font-mono text-2xl font-semibold ${accent}`}>
        {value}
      </div>
    </Card>
  );
}

function GatewayNotConnectedCard() {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--color-warning)]/10">
        <Plug className="h-7 w-7 text-[color:var(--color-warning)]" />
      </div>
      <h3 className="text-xl font-semibold">Gateway 未连接</h3>
      <p className="mx-auto mt-2 max-w-md text-[color:var(--color-fg-muted)]">
        需要连 Gateway 才能读取技能清单。
      </p>
      <Link to="/settings" className="mt-5 inline-block">
        <Button>前往设置</Button>
      </Link>
    </Card>
  );
}

function FetchErrorCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Card className="p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[color:var(--color-danger)]/10">
        <Sparkles className="h-6 w-6 text-[color:var(--color-danger)]" />
      </div>
      <h3 className="text-lg font-semibold">拉取技能失败</h3>
      <p className="mx-auto mt-2 max-w-md font-mono text-sm text-[color:var(--color-fg-muted)]">
        {message}
      </p>
      <Button variant="outline" className="mt-4" onClick={onRetry}>
        <RefreshCw className="h-4 w-4" />
        重试
      </Button>
    </Card>
  );
}

