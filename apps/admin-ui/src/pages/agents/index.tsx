import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Bot,
  Plug,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AgentCard } from "@/components/agents/agent-card";
import { useAgents } from "@/hooks/use-agents";
import { useGatewayStatus } from "@/hooks/use-gateway";

export function AgentsPage() {
  const status = useGatewayStatus();
  const connected = status.data?.status === "connected";
  const agents = useAgents(connected);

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
              <Bot className="h-3.5 w-3.5" />
              Agents
              {agents.data && (
                <span className="font-mono text-[color:var(--color-brand)]">
                  · {agents.data.agents.length}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              <span className="gradient-brand-text">智能体</span>
            </h1>
            <p className="mt-2 max-w-2xl text-[color:var(--color-fg-muted)]">
              每个智能体独立拥有模型、工作空间与 Skill 组合。数据实时来自 OpenClaw Gateway。
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => agents.refetch()}
              disabled={!connected || agents.isFetching}
              title="刷新"
            >
              <RefreshCw
                className={`h-4 w-4 ${agents.isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            <Link to="/agents/new">
              <Button>
                <Plus className="h-4 w-4" />
                新建
              </Button>
            </Link>
          </div>
        </motion.header>

        {!connected && <GatewayNotConnectedCard />}

        {connected && agents.isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        )}

        {connected && agents.isError && (
          <FetchErrorCard
            message={agents.error.message}
            onRetry={() => agents.refetch()}
          />
        )}

        {connected &&
          agents.data &&
          agents.data.agents.length === 0 && <EmptyAgentsCard />}

        {connected && agents.data && agents.data.agents.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {agents.data.agents.map((agent, i) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                index={i}
                isDefault={agent.id === agents.data.defaultId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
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
        先在"设置"里填入 Gateway URL 和 Token，Admin UI 才能读取你的智能体列表。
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
        <AlertCircle className="h-6 w-6 text-[color:var(--color-danger)]" />
      </div>
      <h3 className="text-lg font-semibold">拉取智能体失败</h3>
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

function EmptyAgentsCard() {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--color-brand)]/10">
        <Sparkles className="h-7 w-7 text-[color:var(--color-brand)]" />
      </div>
      <h3 className="text-xl font-semibold">还没有智能体</h3>
      <p className="mx-auto mt-2 max-w-md text-[color:var(--color-fg-muted)]">
        用 CLI <code className="font-mono text-xs">openclaw agent create</code>{" "}
        建第一个；可视化创建表单会在 P1 的后续里加进来。
      </p>
    </Card>
  );
}
