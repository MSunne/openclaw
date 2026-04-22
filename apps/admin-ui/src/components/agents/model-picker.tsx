import { useMemo } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useModels, type ModelChoice } from "@/hooks/use-models";

type ModelPickerProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
};

export function ModelPicker({
  id,
  value,
  onChange,
  disabled,
  className,
  placeholder = "选择模型",
}: ModelPickerProps) {
  const models = useModels();

  const grouped = useMemo(() => {
    if (!models.data) {return [];}
    const byProvider = new Map<string, ModelChoice[]>();
    for (const m of models.data.models) {
      const list = byProvider.get(m.provider) ?? [];
      list.push(m);
      byProvider.set(m.provider, list);
    }
    return [...byProvider.entries()]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([provider, list]) => ({
        provider,
        list: list.toSorted((a, b) => a.name.localeCompare(b.name)),
      }));
  }, [models.data]);

  if (models.isLoading) {
    return (
      <div className="flex h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/60 px-4 text-xs text-[color:var(--color-fg-muted)]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        加载模型目录…
      </div>
    );
  }

  if (models.isError) {
    return (
      <div className="rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-xs text-[color:var(--color-danger)]">
        模型目录加载失败：{models.error.message}
      </div>
    );
  }

  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={cn(
        "h-11 w-full rounded-[var(--radius-sm)] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/60 px-3 font-mono text-sm text-[color:var(--color-fg)] outline-none transition-all",
        "focus:border-[color:var(--color-brand)]/60 focus:bg-[color:var(--color-bg-elevated)]/90 focus:shadow-[0_0_0_3px_rgba(0,229,255,0.15)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      <option value="">{placeholder}</option>
      {grouped.map((g) => (
        <optgroup key={g.provider} label={g.provider}>
          {g.list.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
              {m.alias ? ` · ${m.alias}` : ""}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
