import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  ChevronRight,
  Folder,
  Loader2,
  Sparkles,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModelPicker } from "@/components/agents/model-picker";
import { useGatewayStatus } from "@/hooks/use-gateway";
import { useCreateAgent } from "@/hooks/use-agents";

const AGENT_ID_RE = /^[a-z][a-z0-9_-]{0,31}$/i;

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "必填")
    .max(32, "最多 32 个字符")
    .regex(AGENT_ID_RE, "只能用字母/数字/下划线/中划线，且以字母开头"),
  workspace: z.string().trim().min(1, "必填"),
  model: z.string().trim(),
  emoji: z.string().trim().max(8, "Emoji 过长"),
});
type FormValues = z.infer<typeof schema>;

const WORKSPACE_PREFIX = "~/.openclaw/workspaces/";

export function AgentNewPage() {
  const navigate = useNavigate();
  const status = useGatewayStatus();
  const connected = status.data?.status === "connected";
  const create = useCreateAgent();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      workspace: WORKSPACE_PREFIX,
      model: "",
      emoji: "",
    },
  });

  const watchedName = form.watch("name");
  const watchedWorkspace = form.watch("workspace");
  const dirty = form.formState.dirtyFields.workspace;

  useEffect(() => {
    if (dirty) {return;}
    const slug = watchedName.trim().toLowerCase();
    if (!slug) {return;}
    const suggested = `${WORKSPACE_PREFIX}${slug}`;
    if (suggested !== watchedWorkspace) {
      form.setValue("workspace", suggested, { shouldDirty: false });
    }
  }, [watchedName, watchedWorkspace, dirty, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await create.mutateAsync({
      name: values.name,
      workspace: values.workspace,
      model: values.model || undefined,
      emoji: values.emoji || undefined,
    });
    void navigate(`/agents/${encodeURIComponent(result.agentId)}`);
  });

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div className="relative mx-auto max-w-3xl px-8 py-10">
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-6"
        >
          <nav className="mb-4 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
            <Link
              to="/agents"
              className="inline-flex items-center gap-1 hover:text-[color:var(--color-fg)]"
            >
              <ArrowLeft className="h-3 w-3" />
              智能体
            </Link>
            <ChevronRight className="h-3 w-3 opacity-60" />
            <span>新建</span>
          </nav>
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
            <Sparkles className="h-3.5 w-3.5" />
            New Agent
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            <span className="gradient-brand-text">创建</span>
            <span className="ml-1 text-[color:var(--color-fg)]">智能体</span>
          </h1>
          <p className="mt-2 max-w-2xl text-[color:var(--color-fg-muted)]">
            每个智能体独立拥有自己的工作空间、模型和 Skill 组合。创建后可以在详情页继续完善。
          </p>
        </motion.header>

        {!connected && (
          <Card className="mb-5 border-[color:var(--color-warning)]/40 bg-[color:var(--color-warning)]/5 p-4 text-sm text-[color:var(--color-warning)]">
            Gateway 未连接，无法创建。先到{" "}
            <Link to="/settings" className="underline">
              设置
            </Link>{" "}
            建连。
          </Card>
        )}

        <Card className="overflow-hidden">
          <form onSubmit={onSubmit} className="space-y-5 p-6">
            <div className="space-y-2">
              <Label htmlFor="name">
                名称 / ID <span className="text-[color:var(--color-danger)]">*</span>
              </Label>
              <div className="relative">
                <Bot className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
                <Input
                  id="name"
                  className="pl-10 font-mono"
                  placeholder="scout"
                  autoComplete="off"
                  autoFocus
                  {...form.register("name")}
                />
              </div>
              {form.formState.errors.name && (
                <p className="text-xs text-[color:var(--color-danger)]">
                  {form.formState.errors.name.message}
                </p>
              )}
              <p className="text-xs text-[color:var(--color-fg-subtle)]">
                这个字符串既作为智能体 ID（路由、CLI 用），也是默认显示名；之后可以在详情页改显示名。
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workspace">
                工作空间 <span className="text-[color:var(--color-danger)]">*</span>
              </Label>
              <div className="relative">
                <Folder className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-fg-subtle)]" />
                <Input
                  id="workspace"
                  className="pl-10 font-mono"
                  placeholder="~/.openclaw/workspaces/scout"
                  autoComplete="off"
                  {...form.register("workspace")}
                />
              </div>
              {form.formState.errors.workspace && (
                <p className="text-xs text-[color:var(--color-danger)]">
                  {form.formState.errors.workspace.message}
                </p>
              )}
              <p className="text-xs text-[color:var(--color-fg-subtle)]">
                不存在会自动创建；默认会带上 <code className="font-mono">BOOTSTRAP.md</code> 等基础文件。
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">主模型（可选）</Label>
              <Controller
                control={form.control}
                name="model"
                render={({ field }) => (
                  <ModelPicker
                    id="model"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={!connected}
                  />
                )}
              />
              <p className="text-xs text-[color:var(--color-fg-subtle)]">
                留空则沿用全局默认；来源是 gateway 的 <code className="font-mono">models.list</code>。
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="emoji">Emoji（可选）</Label>
              <Input
                id="emoji"
                className="w-40 text-center text-xl"
                placeholder="🦞"
                autoComplete="off"
                maxLength={8}
                {...form.register("emoji")}
              />
            </div>

            {create.isError && (
              <div className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
                <AlertCircle className="mt-0.5 h-4 w-4" />
                <span className="font-mono text-xs">
                  {create.error.message}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <Button
                type="submit"
                disabled={create.isPending || !connected}
              >
                {create.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                创建
              </Button>
              <Link to="/agents">
                <Button type="button" variant="ghost">
                  取消
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
