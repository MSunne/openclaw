import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  Package,
  Puzzle,
  RefreshCw,
  Search,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGatewayStatus } from "@/hooks/use-gateway";
import { usePlugins, type PluginSummary } from "@/hooks/use-plugins";

type Category = "all" | "channel" | "tool";
type EnabledFilter = "all" | "enabled" | "disabled";

export function PluginsPage() {
  const status = useGatewayStatus();
  const connected = status.data?.status === "connected";
  const plugins = usePlugins();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [enabledFilter, setEnabledFilter] = useState<EnabledFilter>("all");

  const stats = useMemo(() => {
    const list = plugins.data?.plugins ?? [];
    return {
      total: list.length,
      enabled: list.filter((p) => p.enabled).length,
      channels: list.filter((p) => p.channels.length > 0).length,
      configured: list.filter((p) => p.configured).length,
    };
  }, [plugins.data]);

  const shown = useMemo(() => {
    const list = plugins.data?.plugins ?? [];
    const q = query.trim().toLowerCase();
    return list.filter((p) => {
      if (category === "channel" && p.channels.length === 0) {return false;}
      if (category === "tool" && p.channels.length > 0) {return false;}
      if (enabledFilter === "enabled" && !p.enabled) {return false;}
      if (enabledFilter === "disabled" && p.enabled) {return false;}
      if (!q) {return true;}
      return (
        p.id.toLowerCase().includes(q) ||
        (p.name ?? "").toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [plugins.data, query, category, enabledFilter]);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div className="relative mx-auto max-w-7xl px-8 py-10">
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-8 flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
              <Puzzle className="h-3.5 w-3.5" />
              Plugins
              {plugins.data && (
                <span className="font-mono text-[color:var(--color-brand)]">
                  · {stats.total}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              <span className="gradient-brand-text">插件</span>
            </h1>
            <p className="mt-2 max-w-2xl text-[color:var(--color-fg-muted)]">
              来自 <code className="font-mono">extensions/</code> 的 bundled 插件。通道插件提供聊天平台接入，其余是模型 / 工具 / 内存等能力。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => plugins.refetch()}
              disabled={plugins.isFetching}
              title="刷新"
            >
              <RefreshCw
                className={`h-4 w-4 ${plugins.isFetching ? "animate-spin" : ""}`}
              />
            </Button>
          </div>
        </motion.header>

        {!connected && (
          <Card className="mb-5 border-[color:var(--color-warning)]/40 bg-[color:var(--color-warning)]/5 p-4 text-sm text-[color:var(--color-warning)]">
            Gateway 未连接 —— 仍能列出清单，但无法反映每个插件的启停状态。去{" "}
            <Link to="/settings" className="underline">
              设置
            </Link>{" "}
            建连。
          </Card>
        )}

        {plugins.data?.configError && (
          <Card className="mb-5 border-[color:var(--color-warning)]/40 bg-[color:var(--color-warning)]/5 p-4 text-xs text-[color:var(--color-warning)]">
            config.get 失败：{plugins.data.configError}（启停状态按默认值显示）
          </Card>
        )}

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard label="总数" value={stats.total} />
          <StatCard label="已启用" value={stats.enabled} tone="success" />
          <StatCard label="通道" value={stats.channels} tone="brand" />
          <StatCard label="已配置" value={stats.configured} tone="info" />
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
            <Input
              placeholder="搜索插件 id / 名称 / 描述"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <FilterChips
            value={category}
            onChange={setCategory}
            options={[
              ["all", "全部"],
              ["channel", "通道"],
              ["tool", "其他"],
            ]}
          />
          <FilterChips
            value={enabledFilter}
            onChange={setEnabledFilter}
            options={[
              ["all", "全部"],
              ["enabled", "启用"],
              ["disabled", "禁用"],
            ]}
          />
        </div>

        {plugins.isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        )}

        {plugins.isError && (
          <Card className="p-6 text-center text-sm text-[color:var(--color-danger)]">
            拉取失败：{plugins.error.message}
          </Card>
        )}

        {plugins.data && shown.length === 0 && (
          <Card className="p-10 text-center text-sm text-[color:var(--color-fg-muted)]">
            没有匹配的插件。
          </Card>
        )}

        {shown.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((plugin, i) => (
              <PluginCard key={plugin.id} plugin={plugin} index={i} />
            ))}
          </div>
        )}

        {plugins.data && (
          <p className="mt-8 text-center font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
            {plugins.data.extensionsDir}
          </p>
        )}
      </div>
    </div>
  );
}

function FilterChips<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: readonly (readonly [T, string])[];
}) {
  return (
    <div className="flex items-center gap-1 rounded-[var(--radius-sm)] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/40 p-1">
      {options.map(([key, label]) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={
            value === key
              ? "rounded-[calc(var(--radius-sm)-2px)] bg-[color:var(--color-brand)]/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[color:var(--color-brand)]"
              : "rounded-[calc(var(--radius-sm)-2px)] px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[color:var(--color-fg-muted)] hover:bg-white/[0.04] hover:text-[color:var(--color-fg)]"
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function PluginCard({
  plugin,
  index,
}: {
  plugin: PluginSummary;
  index: number;
}) {
  const isChannel = plugin.channels.length > 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 12) * 0.02 }}
    >
      <Card className="group relative flex h-full flex-col p-5 transition-all hover:-translate-y-0.5 hover:border-[color:var(--color-border-strong)]">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color:var(--color-brand-2)]/15">
            {isChannel ? (
              <MessageSquare className="h-5 w-5 text-[color:var(--color-brand-2)]" />
            ) : (
              <Package className="h-5 w-5 text-[color:var(--color-brand-2)]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-semibold tracking-tight">
              {plugin.name ?? plugin.id}
            </h3>
            <div className="mt-0.5 truncate font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
              {plugin.id}
            </div>
          </div>
          <Badge tone={plugin.enabled ? "success" : "muted"}>
            {plugin.enabled ? "启用" : "禁用"}
          </Badge>
        </div>

        {plugin.description && (
          <p className="mt-3 line-clamp-3 text-xs text-[color:var(--color-fg-muted)]">
            {plugin.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
          {isChannel && (
            <Badge tone="info">
              <MessageSquare className="h-3 w-3" />
              channel · {plugin.channels.join(", ")}
            </Badge>
          )}
          {plugin.enabledByDefault && <Badge tone="brand">default-on</Badge>}
          {plugin.hasConfigSchema && (
            <Badge tone="muted">
              <Settings2 className="h-3 w-3" />
              schema
            </Badge>
          )}
          {plugin.configured && (
            <Badge tone="warning">已配置</Badge>
          )}
        </div>

        <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[color:var(--color-brand-2)]/10 opacity-0 blur-3xl transition-opacity group-hover:opacity-70" />
      </Card>
    </motion.div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "success" | "brand" | "info";
}) {
  const accent =
    tone === "success"
      ? "text-[color:var(--color-success)]"
      : tone === "brand"
        ? "text-[color:var(--color-brand)]"
        : tone === "info"
          ? "text-[color:var(--color-info)]"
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
