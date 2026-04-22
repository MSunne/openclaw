import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, KeyRound, PackageCheck, Shield, Terminal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ApiKeyDialog } from "@/components/skills/api-key-dialog";
import type { SkillStatus } from "@/hooks/use-skills";

type SkillCardProps = {
  skill: SkillStatus;
  index?: number;
  onToggle: (nextEnabled: boolean) => void;
  isToggling?: boolean;
};

function joinMissing(skill: SkillStatus): string[] {
  const out: string[] = [];
  const m = skill.missing;
  if (!m) {return out;}
  for (const bin of m.bins ?? []) {out.push(`bin:${bin}`);}
  for (const env of m.env ?? []) {out.push(`env:${env}`);}
  for (const os of m.os ?? []) {out.push(`os:${os}`);}
  for (const cfg of m.config ?? []) {out.push(`config:${cfg}`);}
  return out;
}

export function SkillCard({ skill, index = 0, onToggle, isToggling }: SkillCardProps) {
  const missing = joinMissing(skill);
  const enabled = !skill.disabled;
  const [keyOpen, setKeyOpen] = useState(false);
  const hasKeyAffordance = Boolean(skill.primaryEnv);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 12) * 0.02 }}
    >
      <Card className="group relative flex h-full flex-col p-5 transition-all hover:-translate-y-0.5 hover:border-[color:var(--color-border-strong)]">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color:var(--color-brand-2)]/15 text-xl">
            {skill.emoji ? (
              <span aria-hidden>{skill.emoji}</span>
            ) : (
              <Terminal className="h-5 w-5 text-[color:var(--color-brand-2)]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-semibold tracking-tight">
              {skill.name}
            </h3>
            <div className="mt-0.5 truncate font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
              {skill.skillKey}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {hasKeyAffordance && (
              <button
                type="button"
                onClick={() => setKeyOpen(true)}
                title={`设置 API Key（${skill.primaryEnv}）`}
                className="rounded-[var(--radius-sm)] p-1.5 text-[color:var(--color-fg-muted)] transition-colors hover:bg-white/[0.06] hover:text-[color:var(--color-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-brand)]/60"
                aria-label="设置 API Key"
              >
                <KeyRound className="h-3.5 w-3.5" />
              </button>
            )}
            <Switch
              checked={enabled}
              onCheckedChange={onToggle}
              disabled={isToggling || skill.blockedByAllowlist}
              aria-label={enabled ? "禁用技能" : "启用技能"}
            />
          </div>
        </div>

        {hasKeyAffordance && (
          <ApiKeyDialog
            open={keyOpen}
            onOpenChange={setKeyOpen}
            skillKey={skill.skillKey}
            skillName={skill.name}
            primaryEnv={skill.primaryEnv}
          />
        )}

        {skill.description && (
          <p className="mt-3 line-clamp-3 text-xs text-[color:var(--color-fg-muted)]">
            {skill.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
          {skill.bundled && (
            <Badge tone="info">
              <PackageCheck className="h-3 w-3" />
              bundled
            </Badge>
          )}
          {skill.always && <Badge tone="brand">always</Badge>}
          {skill.blockedByAllowlist && (
            <Badge tone="danger">
              <Shield className="h-3 w-3" />
              blocked
            </Badge>
          )}
          {enabled && skill.eligible && (
            <Badge tone="success">eligible</Badge>
          )}
          {enabled && !skill.eligible && missing.length > 0 && (
            <Badge tone="warning">
              <AlertTriangle className="h-3 w-3" />
              missing · {missing.length}
            </Badge>
          )}
        </div>

        {missing.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1 text-[10px] font-mono text-[color:var(--color-fg-subtle)]">
            {missing.slice(0, 4).map((m) => (
              <span
                key={m}
                className="rounded-full border border-dashed border-[color:var(--color-fg-subtle)]/40 px-2 py-0.5"
              >
                {m}
              </span>
            ))}
            {missing.length > 4 && (
              <span className="rounded-full border border-dashed border-[color:var(--color-fg-subtle)]/40 px-2 py-0.5">
                +{missing.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[color:var(--color-brand-2)]/10 opacity-0 blur-3xl transition-opacity group-hover:opacity-70" />
      </Card>
    </motion.div>
  );
}
