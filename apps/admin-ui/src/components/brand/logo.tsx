export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-lg gradient-brand-bg shadow-[0_0_24px_rgba(0,229,255,0.35)]">
        <svg viewBox="0 0 32 32" className="h-[18px] w-[18px]" aria-hidden>
          <path
            d="M10 7 L22 7 L22 11 L14 11 L14 14 L20 14 L20 18 L14 18 L14 25 L10 25 Z"
            fill="#05070f"
          />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span className="text-[15px] font-semibold tracking-tight">OpenClaw</span>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
            Admin Console
          </span>
        </div>
      )}
    </div>
  );
}
