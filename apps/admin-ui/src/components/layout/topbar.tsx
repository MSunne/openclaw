import { Search, Bell, User } from "lucide-react";
import { useAuth } from "@/lib/auth-store";

export function Topbar() {
  const user = useAuth((s) => s.user);
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-[color:var(--color-border)] bg-[color:var(--color-bg-base)]/70 px-6 backdrop-blur-xl">
      <div className="max-w-md flex-1">
        <div className="group relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)] transition-colors group-focus-within:text-[color:var(--color-brand)]" />
          <input
            type="text"
            placeholder="搜索智能体、Skill、工作流..."
            className="h-10 w-full rounded-[var(--radius-sm)] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/40 pl-10 pr-14 text-sm text-[color:var(--color-fg)] placeholder:text-[color:var(--color-fg-subtle)] outline-none transition-all focus:border-[color:var(--color-brand)]/40 focus:bg-[color:var(--color-bg-elevated)]/80"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-[color:var(--color-border)] bg-[color:var(--color-bg-base)] px-1.5 py-0.5 font-mono text-[10px] text-[color:var(--color-fg-subtle)]">
            ⌘K
          </kbd>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="relative flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-[color:var(--color-fg-muted)] transition-colors hover:bg-white/[0.04] hover:text-[color:var(--color-fg)]"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[color:var(--color-hot)] shadow-[0_0_8px_rgba(255,46,154,0.8)]" />
        </button>
        <div className="ml-2 flex items-center gap-3 rounded-[var(--radius-sm)] px-2 py-1.5 transition-colors hover:bg-white/[0.03]">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full gradient-brand-bg text-[#05070f]">
            <User className="h-4 w-4" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[color:var(--color-success)] ring-2 ring-[color:var(--color-bg-base)]" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-medium">{user?.displayName ?? "Admin"}</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-fg-muted)]">
              {user?.role ?? "admin"}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
