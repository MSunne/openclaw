import { motion } from "framer-motion";
import { Rocket, Sparkles } from "lucide-react";

export function ComingSoonPage({
  title,
  subtitle,
  phase,
}: {
  title: string;
  subtitle: string;
  phase: string;
}) {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative max-w-md px-6 text-center"
      >
        <div className="float-slow mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl gradient-brand-bg shadow-[0_0_48px_rgba(0,229,255,0.35)]">
          <Rocket className="h-10 w-10 text-[#05070f]" />
        </div>
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[color:var(--color-border-strong)] bg-[color:var(--color-bg-elevated)]/60 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-[color:var(--color-brand)]">
          <Sparkles className="h-3 w-3" />
          {phase}
        </div>
        <h1 className="mb-2 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-[color:var(--color-fg-muted)]">{subtitle}</p>
      </motion.div>
    </div>
  );
}
