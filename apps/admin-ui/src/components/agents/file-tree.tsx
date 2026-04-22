import { File, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentFileEntry } from "@/hooks/use-agents";

type FileTreeProps = {
  files: AgentFileEntry[];
  selected?: string;
  onSelect: (name: string) => void;
};

function formatSize(size?: number): string {
  if (size === undefined) {return "";}
  if (size < 1024) {return `${size} B`;}
  if (size < 1024 * 1024) {return `${(size / 1024).toFixed(1)} KB`;}
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function iconFor(name: string) {
  if (name.endsWith(".md") || name.endsWith(".mdx")) {return FileText;}
  return File;
}

export function FileTree({ files, selected, onSelect }: FileTreeProps) {
  if (files.length === 0) {
    return (
      <div className="rounded-[var(--radius-sm)] border border-dashed border-[color:var(--color-border)] p-6 text-center text-xs text-[color:var(--color-fg-muted)]">
        该智能体工作空间暂无文件
      </div>
    );
  }
  const sorted = files.toSorted((a, b) => a.name.localeCompare(b.name));
  return (
    <nav className="flex flex-col gap-0.5">
      {sorted.map((f) => {
        const Icon = iconFor(f.name);
        const active = selected === f.name;
        return (
          <button
            key={f.name}
            type="button"
            onClick={() => onSelect(f.name)}
            className={cn(
              "flex w-full items-center justify-between gap-2 rounded-[calc(var(--radius-sm)-2px)] px-3 py-2 text-left text-xs transition-all",
              active
                ? "bg-[color:var(--color-brand)]/10 text-[color:var(--color-brand)] shadow-[0_0_0_1px_var(--color-border-strong)_inset]"
                : "text-[color:var(--color-fg-muted)] hover:bg-white/[0.04] hover:text-[color:var(--color-fg)]",
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate font-mono">{f.name}</span>
              {f.missing && (
                <span className="shrink-0 rounded-full border border-dashed border-[color:var(--color-fg-subtle)]/40 px-1.5 text-[9px] uppercase tracking-widest text-[color:var(--color-fg-subtle)]">
                  missing
                </span>
              )}
            </span>
            {!f.missing && f.size !== undefined && (
              <span className="shrink-0 font-mono text-[10px] text-[color:var(--color-fg-subtle)]">
                {formatSize(f.size)}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
