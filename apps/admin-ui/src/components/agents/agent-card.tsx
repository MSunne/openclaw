import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Bot, Cpu, Folder } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Agent } from "@/hooks/use-agents";

type AgentCardProps = {
  agent: Agent;
  isDefault?: boolean;
  index?: number;
};

export function AgentCard({ agent, isDefault, index = 0 }: AgentCardProps) {
  const emoji = agent.identity?.emoji;
  const avatarUrl = agent.identity?.avatarUrl;
  const displayName =
    agent.identity?.name ?? agent.name ?? agent.id;
  const modelPrimary = agent.model?.primary;
  const workspace = agent.workspace;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04 }}
    >
      <Link
        to={`/agents/${encodeURIComponent(agent.id)}`}
        className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-brand)]/60 rounded-[var(--radius-lg)]"
      >
        <Card className="group relative p-5 transition-all hover:-translate-y-0.5 hover:border-[color:var(--color-border-strong)]">
          <div className="flex items-start gap-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[color:var(--color-brand-2)]/15 text-2xl">
              {emoji ? (
                <span aria-hidden>{emoji}</span>
              ) : avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                <Bot className="h-6 w-6 text-[color:var(--color-brand-2)]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-base font-semibold tracking-tight">
                  {displayName}
                </h3>
                {isDefault && <Badge tone="brand">default</Badge>}
              </div>
              <div className="mt-0.5 truncate font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
                {agent.id}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-xs">
            {modelPrimary && (
              <div className="flex items-center gap-2 text-[color:var(--color-fg-muted)]">
                <Cpu className="h-3.5 w-3.5 shrink-0 text-[color:var(--color-brand)]" />
                <span className="truncate font-mono">{modelPrimary}</span>
              </div>
            )}
            {workspace && (
              <div className="flex items-center gap-2 text-[color:var(--color-fg-muted)]">
                <Folder className="h-3.5 w-3.5 shrink-0 text-[color:var(--color-info)]" />
                <span className="truncate font-mono">{workspace}</span>
              </div>
            )}
          </div>

          <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[color:var(--color-brand-2)]/10 opacity-0 blur-3xl transition-opacity group-hover:opacity-70" />
        </Card>
      </Link>
    </motion.div>
  );
}
