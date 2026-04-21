import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <div className="gradient-brand-text font-mono text-8xl font-bold tracking-tight">
          404
        </div>
        <h1 className="mt-4 text-xl font-semibold">页面未找到</h1>
        <p className="mt-2 text-[color:var(--color-fg-muted)]">
          你访问的页面不存在
        </p>
        <Link to="/overview" className="mt-6 inline-block">
          <Button>返回 Overview</Button>
        </Link>
      </div>
    </div>
  );
}
