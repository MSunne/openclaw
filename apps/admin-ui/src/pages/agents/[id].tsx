import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronRight,
  Cpu,
  FileText,
  Folder,
  Loader2,
  Pencil,
  Save,
  Sparkles,
  Terminal,
  Trash2,
  Workflow,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileTree } from "@/components/agents/file-tree";
import { useGatewayStatus } from "@/hooks/use-gateway";
import {
  useAgent,
  useAgentFile,
  useAgentFiles,
  useDeleteAgent,
  useSaveAgentFile,
  useUpdateAgent,
  type Agent,
} from "@/hooks/use-agents";
import type { ApiError } from "@/lib/api-client";

export function AgentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const status = useGatewayStatus();
  const connected = status.data?.status === "connected";
  const detail = useAgent(id, connected);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div className="relative mx-auto max-w-6xl px-8 py-10">
        <motion.div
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
            <span className="font-mono normal-case tracking-normal text-[color:var(--color-fg-subtle)]">
              {id}
            </span>
          </nav>

          {!connected && (
            <Card className="p-6 text-sm text-[color:var(--color-warning)]">
              Gateway 未连接，无法读取详情。先去{" "}
              <Link to="/settings" className="underline">
                设置
              </Link>{" "}
              建连。
            </Card>
          )}

          {connected && detail.isLoading && <IdentityHeaderSkeleton />}
          {connected && detail.isError && (
            <ErrorCard error={detail.error} onRetry={() => detail.refetch()} />
          )}
          {connected && detail.data && (
            <IdentityHeader
              agent={detail.data.agent}
              isDefault={detail.data.isDefault}
              actions={
                <DeleteAgentButton
                  agentId={detail.data.agent.id}
                  displayName={
                    detail.data.agent.identity?.name ??
                    detail.data.agent.name ??
                    detail.data.agent.id
                  }
                  isDefault={detail.data.isDefault}
                />
              }
            />
          )}
        </motion.div>

        {connected && detail.data && (
          <Tabs defaultValue="identity" className="space-y-5">
            <TabsList>
              <TabsTrigger value="identity">
                <Sparkles className="h-3.5 w-3.5" />
                身份
              </TabsTrigger>
              <TabsTrigger value="files">
                <FileText className="h-3.5 w-3.5" />
                文件
              </TabsTrigger>
              <TabsTrigger value="tools" disabled>
                <Workflow className="h-3.5 w-3.5" />
                工具
              </TabsTrigger>
              <TabsTrigger value="sessions" disabled>
                <Terminal className="h-3.5 w-3.5" />
                会话
              </TabsTrigger>
            </TabsList>

            <TabsContent value="identity">
              <IdentityTab agent={detail.data.agent} />
            </TabsContent>
            <TabsContent value="files">
              <FilesTab agentId={detail.data.agent.id} />
            </TabsContent>
            <TabsContent value="tools">
              <ComingSoonTab
                title="工具目录"
                hint="展示该智能体可用的 core / 插件 / 通道工具。P1 后续接入 tools.catalog / tools.effective。"
              />
            </TabsContent>
            <TabsContent value="sessions">
              <ComingSoonTab
                title="会话"
                hint="展示该智能体的会话列表 + 实时日志。P2 / P3 阶段接入。"
              />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}

function IdentityHeaderSkeleton() {
  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <Skeleton className="h-16 w-16 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    </Card>
  );
}

function IdentityHeader({
  agent,
  isDefault,
  actions,
}: {
  agent: Agent;
  isDefault: boolean;
  actions?: React.ReactNode;
}) {
  const emoji = agent.identity?.emoji;
  const avatarUrl = agent.identity?.avatarUrl;
  const displayName = agent.identity?.name ?? agent.name ?? agent.id;
  return (
    <Card className="p-6">
      <div className="flex items-start gap-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[color:var(--color-brand-2)]/15 text-3xl">
          {emoji ? (
            <span aria-hidden>{emoji}</span>
          ) : avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="h-full w-full rounded-2xl object-cover"
            />
          ) : (
            <Bot className="h-8 w-8 text-[color:var(--color-brand-2)]" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              {displayName}
            </h1>
            {isDefault && <Badge tone="brand">default</Badge>}
          </div>
          <div className="mt-1 font-mono text-xs text-[color:var(--color-fg-subtle)]">
            {agent.id}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[color:var(--color-fg-muted)]">
            {agent.model?.primary && (
              <span className="inline-flex items-center gap-2">
                <Cpu className="h-3.5 w-3.5 text-[color:var(--color-brand)]" />
                <span className="font-mono">{agent.model.primary}</span>
              </span>
            )}
            {agent.workspace && (
              <span className="inline-flex items-center gap-2">
                <Folder className="h-3.5 w-3.5 text-[color:var(--color-info)]" />
                <span className="font-mono">{agent.workspace}</span>
              </span>
            )}
          </div>
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
    </Card>
  );
}

type IdentityFormValues = {
  name: string;
  emoji: string;
  model: string;
};

function IdentityTab({ agent }: { agent: Agent }) {
  const [editing, setEditing] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const update = useUpdateAgent(agent.id);

  if (editing) {
    return (
      <IdentityEditForm
        agent={agent}
        isPending={update.isPending}
        errorMessage={update.error?.message}
        onCancel={() => {
          setEditing(false);
          update.reset();
        }}
        onSubmit={async (values) => {
          const input: IdentityFormValues = {
            name: values.name.trim(),
            emoji: values.emoji.trim(),
            model: values.model.trim(),
          };
          await update.mutateAsync(input);
          setSavedAt(Date.now());
          setEditing(false);
        }}
      />
    );
  }

  const entries: { label: string; value: string | undefined; mono?: boolean }[] = [
    { label: "ID", value: agent.id, mono: true },
    { label: "显示名", value: agent.identity?.name ?? agent.name },
    { label: "主模型", value: agent.model?.primary, mono: true },
    {
      label: "备用模型",
      value: agent.model?.fallbacks?.join(", "),
      mono: true,
    },
    { label: "工作空间", value: agent.workspace, mono: true },
    { label: "主题", value: agent.identity?.theme },
    { label: "Emoji", value: agent.identity?.emoji },
    { label: "Avatar", value: agent.identity?.avatarUrl, mono: true },
  ];
  return (
    <Card className="overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b border-[color:var(--color-border)] p-5">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--color-fg-muted)]">
            身份信息
          </h2>
          <p className="mt-1 text-xs text-[color:var(--color-fg-subtle)]">
            显示名、Emoji、主模型可直接编辑；工作空间和 Avatar 暂不在此修改。
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedAt && (
            <Badge tone="success">
              <CheckCircle2 className="h-3 w-3" />
              已保存
            </Badge>
          )}
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil className="h-3.5 w-3.5" />
            编辑
          </Button>
        </div>
      </div>
      <dl className="divide-y divide-[color:var(--color-border)] text-sm">
        {entries.map((e) => (
          <div
            key={e.label}
            className="grid grid-cols-[140px_1fr] items-start gap-4 px-5 py-3"
          >
            <dt className="text-xs uppercase tracking-[0.14em] text-[color:var(--color-fg-subtle)]">
              {e.label}
            </dt>
            <dd
              className={
                e.mono
                  ? "break-all font-mono text-[color:var(--color-fg)]"
                  : "text-[color:var(--color-fg)]"
              }
            >
              {e.value ?? (
                <span className="text-[color:var(--color-fg-subtle)]">—</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function IdentityEditForm({
  agent,
  isPending,
  errorMessage,
  onCancel,
  onSubmit,
}: {
  agent: Agent;
  isPending: boolean;
  errorMessage?: string;
  onCancel: () => void;
  onSubmit: (values: IdentityFormValues) => Promise<void> | void;
}) {
  const form = useForm<IdentityFormValues>({
    defaultValues: {
      name: agent.identity?.name ?? agent.name ?? "",
      emoji: agent.identity?.emoji ?? "",
      model: agent.model?.primary ?? "",
    },
  });
  const submit = form.handleSubmit(onSubmit);
  return (
    <Card className="overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b border-[color:var(--color-border)] p-5">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--color-fg-muted)]">
            编辑身份
          </h2>
          <p className="mt-1 text-xs text-[color:var(--color-fg-subtle)]">
            仅更新下列字段；留空会清除原值。
          </p>
        </div>
      </div>
      <form onSubmit={submit} className="space-y-5 p-5">
        <div className="space-y-2">
          <Label htmlFor="name">显示名</Label>
          <Input
            id="name"
            placeholder="例如：主控"
            autoComplete="off"
            {...form.register("name")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="emoji">Emoji</Label>
          <Input
            id="emoji"
            placeholder="例如：🦞"
            autoComplete="off"
            maxLength={8}
            className="w-40 text-center text-xl"
            {...form.register("emoji")}
          />
          <p className="text-xs text-[color:var(--color-fg-subtle)]">
            支持单个 Emoji 字符；完整的 picker 会在 P1 后续迭代里加进来。
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="model">主模型</Label>
          <Input
            id="model"
            placeholder="例如：omnidrive/claude-opus-4-7"
            autoComplete="off"
            className="font-mono"
            {...form.register("model")}
          />
          <p className="text-xs text-[color:var(--color-fg-subtle)]">
            填 provider/model 字符串；可视化的 model picker 需要 models.list RPC，留给 P1f。
          </p>
        </div>

        {errorMessage && (
          <div className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
            <AlertCircle className="mt-0.5 h-4 w-4" />
            <span className="font-mono text-xs">{errorMessage}</span>
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            保存
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isPending}
          >
            <X className="h-4 w-4" />
            取消
          </Button>
        </div>
      </form>
    </Card>
  );
}

function FilesTab({ agentId }: { agentId: string }) {
  const files = useAgentFiles(agentId);
  const [selected, setSelected] = useState<string | undefined>();

  useEffect(() => {
    if (!selected && files.data && files.data.files.length > 0) {
      const preferred =
        files.data.files.find((f) => /^claude\.md$/i.test(f.name)) ??
        files.data.files.find((f) => !f.missing) ??
        files.data.files[0];
      setSelected(preferred?.name);
    }
  }, [files.data, selected]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
      <Card className="p-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--color-fg-muted)]">
            工作空间
          </span>
          {files.data && (
            <span className="font-mono text-[10px] text-[color:var(--color-fg-subtle)]">
              {files.data.files.length}
            </span>
          )}
        </div>
        {files.isLoading && (
          <div className="space-y-1 p-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-7" />
            ))}
          </div>
        )}
        {files.isError && (
          <div className="p-3 text-xs text-[color:var(--color-danger)]">
            {files.error.message}
          </div>
        )}
        {files.data && (
          <FileTree
            files={files.data.files}
            selected={selected}
            onSelect={setSelected}
          />
        )}
        {files.data && (
          <div className="mt-3 border-t border-[color:var(--color-border)] px-2 pt-2 font-mono text-[10px] text-[color:var(--color-fg-subtle)]">
            {files.data.workspace}
          </div>
        )}
      </Card>

      <FileEditor agentId={agentId} name={selected} />
    </div>
  );
}

function FileEditor({
  agentId,
  name,
}: {
  agentId: string;
  name: string | undefined;
}) {
  const file = useAgentFile(agentId, name);
  const save = useSaveAgentFile(agentId, name);
  const [draft, setDraft] = useState<string>("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDraft(file.data?.file.content ?? "");
    setDirty(false);
    save.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file.data?.file.content, name, agentId]);

  if (!name) {
    return (
      <Card className="flex min-h-[320px] items-center justify-center p-10 text-center text-sm text-[color:var(--color-fg-muted)]">
        选择左侧文件查看或编辑内容。
      </Card>
    );
  }

  const onSave = async () => {
    await save.mutateAsync({ content: draft });
    setDirty(false);
  };

  return (
    <Card className="flex min-h-[320px] flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-[color:var(--color-border)] px-5 py-3">
        <div className="min-w-0">
          <div className="truncate font-mono text-sm text-[color:var(--color-fg)]">
            {name}
          </div>
          {file.data?.file.path && (
            <div className="truncate font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
              {file.data.file.path}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {file.data?.file.missing && <Badge tone="warning">missing</Badge>}
          {dirty && <Badge tone="info">unsaved</Badge>}
          <Button
            size="sm"
            onClick={onSave}
            disabled={!dirty || save.isPending || file.isLoading}
          >
            {save.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            保存
          </Button>
        </div>
      </div>

      {file.isLoading && (
        <div className="p-5">
          <Skeleton className="h-48 w-full" />
        </div>
      )}

      {file.isError && (
        <div className="m-5 flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
          <AlertCircle className="mt-0.5 h-4 w-4" />
          <div className="font-mono text-xs">{file.error.message}</div>
        </div>
      )}

      {file.data && (
        <div className="flex flex-1 flex-col p-5">
          <Textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setDirty(true);
            }}
            spellCheck={false}
            rows={20}
            className="flex-1 resize-y text-xs leading-relaxed"
          />
          {save.isError && (
            <div className="mt-3 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-xs text-[color:var(--color-danger)]">
              {save.error.message}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function ComingSoonTab({ title, hint }: { title: string; hint: string }) {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[color:var(--color-brand-2)]/10">
        <Workflow className="h-6 w-6 text-[color:var(--color-brand-2)]" />
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[color:var(--color-fg-muted)]">
        {hint}
      </p>
    </Card>
  );
}

function DeleteAgentButton({
  agentId,
  displayName,
  isDefault,
}: {
  agentId: string;
  displayName: string;
  isDefault: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [deleteFiles, setDeleteFiles] = useState(false);
  const navigate = useNavigate();
  const del = useDeleteAgent();

  const disabled = isDefault;
  const confirmLabel = deleteFiles ? "彻底删除（含工作空间）" : "删除";

  const onConfirm = async () => {
    await del.mutateAsync({ id: agentId, deleteFiles });
    setOpen(false);
    void navigate("/agents");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {del.reset();}
        setOpen(next);
      }}
    >
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        disabled={disabled}
        title={disabled ? "默认智能体不可通过 UI 删除" : "删除智能体"}
        className="border-[color:var(--color-danger)]/40 text-[color:var(--color-danger)] hover:bg-[color:var(--color-danger)]/10"
      >
        <Trash2 className="h-3.5 w-3.5" />
        删除
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="h-4 w-4 text-[color:var(--color-danger)]" />
            删除智能体
          </DialogTitle>
          <DialogDescription>
            将从 OpenClaw 配置移除{" "}
            <span className="font-mono text-[color:var(--color-fg)]">
              {displayName}
            </span>
            （ID <span className="font-mono">{agentId}</span>）。此操作不可撤销。
          </DialogDescription>
        </DialogHeader>

        <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elevated)]/40 px-4 py-3 text-sm">
          <input
            type="checkbox"
            checked={deleteFiles}
            onChange={(e) => setDeleteFiles(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[color:var(--color-danger)]"
          />
          <span>
            同时删除工作空间目录下的文件
            <span className="mt-0.5 block text-xs text-[color:var(--color-fg-subtle)]">
              不勾选只解绑/清配置，文件留在磁盘。勾选会尝试移到回收站。
            </span>
          </span>
        </label>

        {del.isError && (
          <div className="mt-3 flex items-start gap-2 rounded-[var(--radius-sm)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm text-[color:var(--color-danger)]">
            <AlertCircle className="mt-0.5 h-4 w-4" />
            <span className="font-mono text-xs">{del.error.message}</span>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={del.isPending}
          >
            取消
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            disabled={del.isPending}
          >
            {del.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ErrorCard({
  error,
  onRetry,
}: {
  error: ApiError;
  onRetry: () => void;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 text-[color:var(--color-danger)]" />
        <div className="flex-1">
          <h3 className="text-base font-semibold">拉取智能体详情失败</h3>
          <p className="mt-1 font-mono text-xs text-[color:var(--color-fg-muted)]">
            {error.message}
          </p>
          <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
            重试
          </Button>
        </div>
      </div>
    </Card>
  );
}
