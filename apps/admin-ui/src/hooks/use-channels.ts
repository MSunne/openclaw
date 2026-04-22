import { useQuery } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api-client";

export type ChannelAccount = {
  accountId: string;
  name?: string;
  enabled?: boolean;
  configured?: boolean;
  linked?: boolean;
  running?: boolean;
  connected?: boolean;
  reconnectAttempts?: number;
  lastConnectedAt?: number;
  lastError?: string;
  healthState?: string;
  lastStartAt?: number;
  lastStopAt?: number;
  lastInboundAt?: number;
  lastOutboundAt?: number;
  busy?: boolean;
  mode?: string;
  dmPolicy?: string;
  allowFrom?: string[];
  baseUrl?: string;
  [extra: string]: unknown;
};

export type ChannelUiMeta = {
  id: string;
  label: string;
  detailLabel: string;
  systemImage?: string;
};

export type ChannelsStatusResponse = {
  ts: number;
  channelOrder: string[];
  channelLabels: Record<string, string>;
  channelDetailLabels?: Record<string, string>;
  channelSystemImages?: Record<string, string>;
  channelMeta?: ChannelUiMeta[];
  channels: Record<string, unknown>;
  channelAccounts: Record<string, ChannelAccount[]>;
  channelDefaultAccountId: Record<string, string>;
};

export function useChannels(enabled = true) {
  return useQuery<ChannelsStatusResponse, ApiError>({
    queryKey: ["channels", "status"],
    queryFn: () => api.get<ChannelsStatusResponse>("/channels"),
    retry: false,
    enabled,
    refetchInterval: 15_000,
  });
}
