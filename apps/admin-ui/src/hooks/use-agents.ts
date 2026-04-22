import { useQuery } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api-client";

export type AgentIdentity = {
  name?: string;
  theme?: string;
  emoji?: string;
  avatar?: string;
  avatarUrl?: string;
};

export type Agent = {
  id: string;
  name?: string;
  identity?: AgentIdentity;
  workspace?: string;
  model?: {
    primary?: string;
    fallbacks?: string[];
  };
};

export type AgentsList = {
  defaultId: string;
  mainKey: string;
  scope: "per-sender" | "global";
  agents: Agent[];
};

export function useAgents(enabled = true) {
  return useQuery<AgentsList, ApiError>({
    queryKey: ["agents", "list"],
    queryFn: () => api.get<AgentsList>("/agents"),
    retry: false,
    enabled,
  });
}
