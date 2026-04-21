import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  Sparkles,
  Puzzle,
  Radio,
  GitBranch,
  Settings,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/lib/auth-store";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/overview", icon: LayoutDashboard, label: "Overview" },
  { to: "/agents", icon: Bot, label: "智能体" },
  { to: "/skills", icon: Sparkles, label: "Skills" },
  { to: "/plugins", icon: Puzzle, label: "插件" },
  { to: "/channels", icon: Radio, label: "通道" },
  { to: "/workflows", icon: GitBranch, label: "编排", badge: "New" },
  { to: "/settings", icon: Settings, label: "设置" },
] as const;

export function Sidebar() {
  const clear = useAuth((s) => s.clear);
  return (
    <aside className="flex h-screen w-[248px] shrink-0 flex-col border-r border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/40 backdrop-blur-xl">
      <div className="flex h-16 items-center px-5">
        <Logo />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-fg-subtle)]">
          Workspace
        </div>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "group relative flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm transition-all",
                    isActive
                      ? "bg-white/[0.06] text-[color:var(--color-fg)]"
                      : "text-[color:var(--color-fg-muted)] hover:bg-white/[0.03] hover:text-[color:var(--color-fg)]",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full gradient-brand-bg shadow-[0_0_12px_rgba(0,229,255,0.5)]" />
                    )}
                    <item.icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0 transition-colors",
                        isActive && "text-[color:var(--color-brand)]",
                      )}
                    />
                    <span className="flex-1">{item.label}</span>
                    {"badge" in item && item.badge && (
                      <span className="rounded-full bg-[color:var(--color-hot)]/20 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.15em] text-[color:var(--color-hot)]">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-[color:var(--color-border)] p-3">
        <button
          onClick={() => clear()}
          className="flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm text-[color:var(--color-fg-muted)] transition-colors hover:bg-white/[0.03] hover:text-[color:var(--color-danger)]"
        >
          <LogOut className="h-[18px] w-[18px]" />
          <span>退出登录</span>
        </button>
      </div>
    </aside>
  );
}
