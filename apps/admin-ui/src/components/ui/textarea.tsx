import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "block w-full rounded-[var(--radius-sm)] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/60 px-4 py-3 text-sm text-[color:var(--color-fg)] placeholder:text-[color:var(--color-fg-subtle)] outline-none transition-all",
      "focus:border-[color:var(--color-brand)]/60 focus:bg-[color:var(--color-bg-elevated)]/90 focus:shadow-[0_0_0_3px_rgba(0,229,255,0.15)]",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "font-mono",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
