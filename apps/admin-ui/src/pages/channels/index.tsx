import { useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  Plug,
  PlugZap,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGatewayStatus } from "@/hooks/use-gateway";
import { useChannels, type ChannelAccount } from "@/hooks/use-channels";

export function ChannelsPage() {
  const status = useGatewayStatus();
  const connected = status.data?.status === "connected";
  const channels = useChannels(connected);

  const rows = useMemo(() => {
    const data = channels.data;
    if (!data) {return [];}
    return data.channelOrder.map((id) => ({
      id,
      label: data.channelLabels[id] ?? id,
      detailLabel: data.channelDetailLabels?.[id],
      accounts: data.channelAccounts[id] ?? [],
      defaultAccountId: data.channelDefaultAccountId[id],
    }));
  }, [channels.data]);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div className="relative mx-auto max-w-7xl px-8 py-10">
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-8 flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[color:var(--color-fg-muted)]">
              <MessageSquare className="h-3.5 w-3.5" />
              Channels
              {channels.data && (
                <span className="font-mono text-[color:var(--color-brand)]">
                  · {channels.data.channelOrder.length}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              <span className="gradient-brand-text">通道</span>
            </h1>
            <p className="mt-2 max-w-2xl text-[color:var(--color-fg-muted)]">
              智能体通过"通道"接进外部聊天平台。每个通道可以挂一个或多个账号；启动/登出在 P3 后续接入。
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => channels.refetch()}
              disabled={!connected || channels.isFetching}
              title="刷新"
            >
              <RefreshCw
                className={`h-4 w-4 ${channels.isFetching ? "animate-spin" : ""}`}
              />
            </Button>
          </div>
        </motion.header>

        {!connected && <GatewayNotConnectedCard />}

        {connected && channels.isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-44" />
            ))}
          </div>
        )}

        {connected && channels.isError && (
          <Card className="p-6 text-center text-sm text-[color:var(--color-danger)]">
            拉取失败：{channels.error.message}
          </Card>
        )}

        {connected && channels.data && rows.length === 0 && (
          <Card className="p-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--color-info)]/10">
              <PlugZap className="h-7 w-7 text-[color:var(--color-info)]" />
            </div>
            <h3 className="text-xl font-semibold">还没有通道</h3>
            <p className="mx-auto mt-2 max-w-md text-[color:var(--color-fg-muted)]">
              先去{" "}
              <Link to="/plugins" className="underline">
                插件
              </Link>{" "}
              启用想接入的通道（Discord / Telegram / Slack …），账号和登录流程会在这里出现。
            </p>
          </Card>
        )}

        {connected && rows.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {rows.map((row) => (
              <ChannelCard
                key={row.id}
                id={row.id}
                label={row.label}
                detailLabel={row.detailLabel}
                accounts={row.accounts}
                defaultAccountId={row.defaultAccountId}
              />
            ))}
          </div>
        )}

        {connected && channels.data && (
          <p className="mt-6 text-center font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
            快照时间 {new Date(channels.data.ts).toLocaleTimeString()}
          </p>
        )}
      </div>
    </div>
  );
}

function ChannelCard({
  id,
  label,
  detailLabel,
  accounts,
  defaultAccountId,
}: {
  id: string;
  label: string;
  detailLabel?: string;
  accounts: ChannelAccount[];
  defaultAccountId?: string;
}) {
  const connectedCount = accounts.filter((a) => a.connected).length;
  const tone =
    connectedCount > 0
      ? "success"
      : accounts.some((a) => a.configured)
        ? "warning"
        : "muted";
  return (
    <Card className="group relative p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color:var(--color-brand-2)]/15">
          <MessageSquare className="h-5 w-5 text-[color:var(--color-brand-2)]" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold tracking-tight">
            {detailLabel ?? label}
          </h3>
          <div className="mt-0.5 truncate font-mono text-[11px] text-[color:var(--color-fg-subtle)]">
            {id}
          </div>
        </div>
        <Badge tone={tone}>
          {connectedCount > 0
            ? `${connectedCount}/${accounts.length} 在线`
            : accounts.length === 0
              ? "无账号"
              : "离线"}
        </Badge>
      </div>

      {accounts.length === 0 && (
        <div className="mt-4 rounded-[var(--radius-sm)] border border-dashed border-[color:var(--color-border)] p-4 text-center text-xs text-[color:var(--color-fg-subtle)]">
          还没有账号。
        </div>
      )}

      {accounts.length > 0 && (
        <ul className="mt-4 divide-y divide-[color:var(--color-border)]">
          {accounts.map((account) => (
            <AccountRow
              key={account.accountId}
              account={account}
              isDefault={account.accountId === defaultAccountId}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}

function AccountRow({
  account,
  isDefault,
}: {
  account: ChannelAccount;
  isDefault: boolean;
}) {
  const Icon = account.connected ? Wifi : account.configured ? Plug : WifiOff;
  const iconTone = account.connected
    ? "text-[color:var(--color-success)]"
    : account.lastError
      ? "text-[color:var(--color-danger)]"
      : "text-[color:var(--color-fg-subtle)]";
  return (
    <li className="flex items-start gap-3 py-3 text-sm">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconTone}`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate font-mono text-xs">
            {account.name ?? account.accountId}
          </span>
          {isDefault && <Badge tone="brand">default</Badge>}
          {account.running && (
            <Badge tone="info">
              <CheckCircle2 className="h-3 w-3" />
              running
            </Badge>
          )}
          {account.configured === false && (
            <Badge tone="warning">未配置</Badge>
          )}
        </div>
        {account.lastError && (
          <div className="mt-1 flex items-start gap-1.5 text-xs text-[color:var(--color-danger)]">
            <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
            <span className="font-mono">{account.lastError}</span>
          </div>
        )}
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[10px] text-[color:var(--color-fg-subtle)]">
          {account.healthState && <span>state: {account.healthState}</span>}
          {typeof account.reconnectAttempts === "number" &&
            account.reconnectAttempts > 0 && (
              <span>reconnects: {account.reconnectAttempts}</span>
            )}
          {account.lastConnectedAt && (
            <span>
              last ok: {new Date(account.lastConnectedAt).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

function GatewayNotConnectedCard() {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--color-warning)]/10">
        <Plug className="h-7 w-7 text-[color:var(--color-warning)]" />
      </div>
      <h3 className="text-xl font-semibold">Gateway 未连接</h3>
      <p className="mx-auto mt-2 max-w-md text-[color:var(--color-fg-muted)]">
        需要连 Gateway 才能读取通道状态。
      </p>
      <Link to="/settings" className="mt-5 inline-block">
        <Button>前往设置</Button>
      </Link>
    </Card>
  );
}
