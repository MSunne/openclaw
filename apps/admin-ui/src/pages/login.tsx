import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Lock, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GridBackground } from "@/components/background/grid-background";
import { Logo } from "@/components/brand/logo";
import { api, ApiError } from "@/lib/api-client";
import { useAuth, type AuthUser } from "@/lib/auth-store";

const schema = z.object({
  username: z.string().min(1, "请输入账号"),
  password: z.string().min(1, "请输入密码"),
});
type FormValues = z.infer<typeof schema>;

type LocationState = { from?: { pathname: string } } | null;

export function LoginPage() {
  const nav = useNavigate();
  const loc = useLocation();
  const setSession = useAuth((s) => s.setSession);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "" },
  });
  const loading = form.formState.isSubmitting;

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      const res = await api.post<{ user: AuthUser; token: string }>(
        "/auth/login",
        values,
      );
      setSession(res.user, res.token);
      const from = (loc.state as LocationState)?.from?.pathname ?? "/overview";
      nav(from, { replace: true });
    } catch (e) {
      if (e instanceof ApiError) setError(e.message || "登录失败");
      else setError("无法连接到服务端");
    }
  }

  return (
    <div className="relative flex min-h-screen overflow-hidden">
      <div className="relative hidden flex-1 items-center justify-center overflow-hidden grid-bg md:flex">
        <GridBackground />
        <div className="relative z-10 max-w-md px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8 inline-flex"
          >
            <Logo />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-4 text-4xl font-bold leading-tight tracking-tight lg:text-5xl"
          >
            <span className="gradient-brand-text">让智能体</span>
            <br />
            <span className="text-[color:var(--color-fg)]">按你的节奏工作</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base text-[color:var(--color-fg-muted)]"
          >
            OpenClaw 企业级管理控制台 · 统一管理 智能体 / Skills / 插件 / 通道 / 工作流
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 flex items-center justify-center gap-4 text-xs text-[color:var(--color-fg-subtle)]"
          >
            <span className="flex items-center gap-1.5 text-[color:var(--color-success)]">
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--color-success)]" />
              Gateway connected
            </span>
            <span className="text-[color:var(--color-fg-subtle)]">·</span>
            <span className="font-mono">v0.1.0</span>
          </motion.div>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-strong gradient-border relative w-full max-w-sm overflow-hidden rounded-[var(--radius-xl)] p-8"
        >
          <div className="mb-8">
            <div className="mb-4 md:hidden">
              <Logo />
            </div>
            <h2 className="text-2xl font-semibold">欢迎回来</h2>
            <p className="mt-1 text-sm text-[color:var(--color-fg-muted)]">
              登录 Admin Console 以继续
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username">账号</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
                <Input
                  id="username"
                  className="pl-10"
                  placeholder="admin"
                  autoComplete="username"
                  autoFocus
                  {...form.register("username")}
                />
              </div>
              {form.formState.errors.username && (
                <p className="text-xs text-[color:var(--color-danger)]">
                  {form.formState.errors.username.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
                <Input
                  id="password"
                  type="password"
                  className="pl-10"
                  autoComplete="current-password"
                  {...form.register("password")}
                />
              </div>
              {form.formState.errors.password && (
                <p className="text-xs text-[color:var(--color-danger)]">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  进入控制台
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-xs text-[color:var(--color-fg-subtle)]">
            初次使用？首次登录会自动引导你创建管理员账号
          </p>
        </motion.div>
      </div>
    </div>
  );
}
