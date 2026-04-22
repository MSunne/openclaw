import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Link2,
  Loader2,
  Plug,
  Save,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  useGatewayConfig,
  useGatewayStatus,
  useSaveGatewayConfig,
  useTestGateway,
  type GatewayStatus,
  type GatewayStatusInfo,
} from "@/hooks/use-gateway";

const schema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "请输入 Gateway 地址")
    .url("URL 格式不正确，示例: http://127.0.0.1:18789"),
  token: z.string().trim().min(1, "请输入访问令牌"),
});
type FormValues = z.infer<typeof schema>;

const STATUS_TONE: Record<
  GatewayStatus,
  { tone: "success" | "warning" | "danger" | "info"; label: string }
> = {
  connected: { tone: "success", label: "已连接" },
  connecting: { tone: "info", label: "连接中" },
  disconnected: { tone: "warning", label: "未连接" },
  error: { tone: "danger", label: "异常" },
};

export function SettingsPage() {
  const cfg = useGatewayConfig();
  const status = useGatewayStatus();
  const save = useSaveGatewayConfig();
  const test = useTestGateway();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { url: "http://127.0.0.1:18789", token: "" },
  });

  useEffect(() => {
    if (cfg.data?.url) {form.setValue("url", cfg.data.url);}
  }, [cfg.data?.url, form]);

  const fromEnv = cfg.data?.fromEnv ?? false;

  const onTest = async () => {
    const ok = await form.trigger();
    if (!ok) {return;}
    const values = form.getValues();
    await test.mutateAsync(values);
  };

  const onSave = form.handleSubmit(async (values) => {
    await save.mutateAsync(values);
    form.reset({ url: values.url, token: "" });
  });

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div className="relative mx-auto max-w-3xl px-8 py-10">
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-8"
        >
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
            <Shield className="h-3.5 w-3.5" />
            Settings
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            <span className="gradient-brand-text">系统</span>
            <span className="ml-1 text-[color:var(--color-fg)]">设置</span>
          </h1>
          <p className="mt-2 text-[color:var(--color-fg-muted)]">
            管理 Admin UI 与 OpenClaw Gateway 的连接。令牌只存放在本地 SQLite，不会下发到浏览器。
          </p>
        </motion.header>

        <Card className="overflow-hidden">
          <div className="flex items-start justify-between gap-6 border-b border-[color:var(--color-border)] p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--color-brand)]/10">
                <Plug className="h-5 w-5 text-[color:var(--color-brand)]" />
              </div>
              <div>
                <h2 className="text-lg font-semibold leading-tight">
                  Gateway 连接
                </h2>
                <p className="mt-0.5 text-sm text-[color:var(--color-fg-muted)]">
                  OpenClaw Gateway 的地址和 Token。Admin UI BFF 会用它去读取智能体、Skill、插件等。
                </p>
              </div>
            </div>
            <GatewayStatusBlock status={status.data} />
          </div>

          {fromEnv && (
            <div className="border-b border-[color:var(--color-border)] bg-[color:var(--color-warning)]/5 px-6 py-3 text-sm text-[color:var(--color-warning)]">
              当前配置来自环境变量（<code className="font-mono">OPENCLAW_GATEWAY_URL</code> /{" "}
              <code className="font-mono">OPENCLAW_GATEWAY_TOKEN</code>），表单只读。
            </div>
          )}

          <form onSubmit={onSave} className="space-y-5 p-6">
            <div className="space-y-2">
              <Label htmlFor="url">Gateway URL</Label>
              <div className="relative">
                <Link2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
                <Input
                  id="url"
                  className="pl-10 font-mono"
                  placeholder="http://127.0.0.1:18789"
                  disabled={fromEnv}
                  {...form.register("url")}
                />
              </div>
              {form.formState.errors.url && (
                <p className="text-xs text-[color:var(--color-danger)]">
                  {form.formState.errors.url.message}
                </p>
              )}
              <p className="text-xs text-[color:var(--color-fg-subtle)]">
                支持 <code className="font-mono">http(s)://</code>，会自动转换为{" "}
                <code className="font-mono">ws(s)://</code> 建连。
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="token">Access Token</Label>
                {cfg.data?.hasToken && !fromEnv && (
                  <Badge tone="muted">已保存（填写后覆盖）</Badge>
                )}
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
                <Input
                  id="token"
                  type="password"
                  className="pl-10 font-mono"
                  autoComplete="new-password"
                  placeholder={fromEnv ? "由环境变量提供" : "粘贴 Gateway 访问令牌"}
                  disabled={fromEnv}
                  {...form.register("token")}
                />
              </div>
              {form.formState.errors.token && (
                <p className="text-xs text-[color:var(--color-danger)]">
                  {form.formState.errors.token.message}
                </p>
              )}
            </div>

            {test.data && (
              <TestResult data={test.data} />
            )}

            {save.isError && (
              <div className="rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
                {(save.error).message}
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={onTest}
                disabled={test.isPending || fromEnv}
              >
                {test.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Shield className="h-4 w-4" />
                )}
                测试连接
              </Button>
              <Button type="submit" disabled={save.isPending || fromEnv}>
                {save.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                保存并连接
              </Button>
            </div>
          </form>
        </Card>

        <p className="mt-6 text-xs text-[color:var(--color-fg-subtle)]">
          提示：Token 可以从 OpenClaw 配置 <code className="font-mono">gateway.auth.token</code> 或
          <code className="font-mono">~/.openclaw/credentials/</code> 里取。
        </p>
      </div>
    </div>
  );
}

function GatewayStatusBlock({ status }: { status?: GatewayStatusInfo }) {
  if (!status) {return <Badge tone="muted">加载中</Badge>;}
  const meta = STATUS_TONE[status.status];
  return (
    <div className="flex flex-col items-end gap-1">
      <Badge tone={meta.tone}>● {meta.label}</Badge>
      {status.detail && status.status !== "connected" && (
        <div className="max-w-[220px] truncate text-right font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
          {status.detail}
        </div>
      )}
    </div>
  );
}

function TestResult({
  data,
}: {
  data: { ok: boolean; detail?: string };
}) {
  return data.ok ? (
    <div className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10 px-3 py-2">
      <CheckCircle2 className="mt-0.5 h-4 w-4 text-[color:var(--color-success)]" />
      <div className="text-sm text-[color:var(--color-success)]">
        <div className="font-medium">连接成功</div>
        <div className="mt-0.5 text-xs opacity-80">
          已完成握手。可以保存配置。
        </div>
      </div>
    </div>
  ) : (
    <div className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2">
      <AlertCircle className="mt-0.5 h-4 w-4 text-[color:var(--color-danger)]" />
      <div className="text-sm text-[color:var(--color-danger)]">
        <div className="font-medium">连接失败</div>
        {data.detail && (
          <div className="mt-0.5 font-mono text-xs opacity-80">{data.detail}</div>
        )}
      </div>
    </div>
  );
}
