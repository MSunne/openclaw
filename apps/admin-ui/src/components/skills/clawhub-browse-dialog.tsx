import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Download,
  Loader2,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useClawHubSearch,
  useInstallSkill,
  type ClawHubResult,
} from "@/hooks/use-skills";

type ClawHubBrowseDialogProps = {
  open: boolean;
  onOpenChange: (next: boolean) => void;
};

function useDebounced<T>(value: T, delayMs = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return v;
}

export function ClawHubBrowseDialog({
  open,
  onOpenChange,
}: ClawHubBrowseDialogProps) {
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query, 300);
  const search = useClawHubSearch(debounced);
  const install = useInstallSkill();
  const [installing, setInstalling] = useState<string | null>(null);
  const [installedSlugs, setInstalledSlugs] = useState<Set<string>>(new Set());
  const [installError, setInstallError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setInstalling(null);
      setInstalledSlugs(new Set());
      setInstallError(null);
      install.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const results = useMemo(() => search.data?.results ?? [], [search.data]);

  const onInstall = async (slug: string) => {
    setInstalling(slug);
    setInstallError(null);
    try {
      await install.mutateAsync({ slug });
      setInstalledSlugs((prev) => {
        const next = new Set(prev);
        next.add(slug);
        return next;
      });
    } catch (err) {
      setInstallError(err instanceof Error ? err.message : String(err));
    } finally {
      setInstalling(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-[color:var(--color-brand)]" />
            从 ClawHub 安装技能
          </DialogTitle>
          <DialogDescription>
            搜索并一键拉取远端发布的技能到本机工作空间。
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
          <Input
            autoFocus
            placeholder="搜索技能（至少 2 个字符）"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="mt-4 max-h-[380px] overflow-y-auto pr-1">
          {debounced.trim().length < 2 && (
            <p className="py-8 text-center text-xs text-[color:var(--color-fg-subtle)]">
              输入关键字开始搜索。
            </p>
          )}

          {debounced.trim().length >= 2 && search.isFetching && (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          )}

          {search.isError && (
            <div className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
              <AlertCircle className="mt-0.5 h-4 w-4" />
              <span className="font-mono text-xs">
                搜索失败：{search.error.message}
              </span>
            </div>
          )}

          {!search.isFetching &&
            !search.isError &&
            debounced.trim().length >= 2 &&
            results.length === 0 && (
              <p className="py-8 text-center text-xs text-[color:var(--color-fg-subtle)]">
                没有匹配结果。
              </p>
            )}

          {results.length > 0 && (
            <ul className="space-y-2">
              {results.map((r) => (
                <ClawHubRow
                  key={r.slug}
                  result={r}
                  installing={installing === r.slug}
                  installed={installedSlugs.has(r.slug)}
                  onInstall={() => onInstall(r.slug)}
                />
              ))}
            </ul>
          )}
        </div>

        {installError && (
          <div className="mt-3 flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
            <AlertCircle className="mt-0.5 h-4 w-4" />
            <span className="font-mono text-xs">{installError}</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ClawHubRow({
  result,
  installing,
  installed,
  onInstall,
}: {
  result: ClawHubResult;
  installing: boolean;
  installed: boolean;
  onInstall: () => void;
}) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-[var(--radius-sm)] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/40 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold">
            {result.displayName}
          </span>
          {result.version && (
            <span className="shrink-0 rounded-full border border-[color:var(--color-border)] px-2 font-mono text-[10px] text-[color:var(--color-fg-muted)]">
              v{result.version}
            </span>
          )}
        </div>
        <div className="mt-0.5 truncate font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
          {result.slug}
        </div>
        {result.summary && (
          <p className="mt-1 line-clamp-2 text-xs text-[color:var(--color-fg-muted)]">
            {result.summary}
          </p>
        )}
      </div>
      <Button
        size="sm"
        variant={installed ? "outline" : "primary"}
        onClick={onInstall}
        disabled={installing || installed}
      >
        {installed ? (
          <>
            <CheckCircle2 className="h-3.5 w-3.5" />
            已安装
          </>
        ) : installing ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            安装中
          </>
        ) : (
          <>
            <Download className="h-3.5 w-3.5" />
            安装
          </>
        )}
      </Button>
    </li>
  );
}
