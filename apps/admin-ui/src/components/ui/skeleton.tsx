import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-sm)] bg-[color:var(--color-bg-elevated)]/50",
        className,
      )}
      {...props}
    >
      <div className="shimmer absolute inset-0" />
    </div>
  );
}
