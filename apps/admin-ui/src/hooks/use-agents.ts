import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

export type AgentDetail = {
  agent: Agent;
  isDefault: boolean;
  mainKey: string;
  scope: "per-sender" | "global";
};

export type AgentFileEntry = {
  name: string;
  path: string;
  missing: boolean;
  size?: number;
  updatedAtMs?: number;
  content?: string;
};

export type AgentFilesList = {
  agentId: string;
  workspace: string;
  files: AgentFileEntry[];
};

export type AgentFileDetail = {
  agentId: string;
  workspace: string;
  file: AgentFileEntry;
};

export function useAgents(enabled = true) {
  return useQuery<AgentsList, ApiError>({
    queryKey: ["agents", "list"],
    queryFn: () => api.get<AgentsList>("/agents"),
    retry: false,
    enabled,
  });
}

export function useAgent(id: string | undefined, enabled = true) {
  return useQuery<AgentDetail, ApiError>({
    queryKey: ["agents", "detail", id],
    queryFn: () => api.get<AgentDetail>(`/agents/${encodeURIComponent(id!)}`),
    retry: false,
    enabled: enabled && !!id,
  });
}

export function useAgentFiles(id: string | undefined, enabled = true) {
  return useQuery<AgentFilesList, ApiError>({
    queryKey: ["agents", "files", id],
    queryFn: () =>
      api.get<AgentFilesList>(`/agents/${encodeURIComponent(id!)}/files`),
    retry: false,
    enabled: enabled && !!id,
  });
}

export function useAgentFile(
  id: string | undefined,
  name: string | undefined,
  enabled = true,
) {
  return useQuery<AgentFileDetail, ApiError>({
    queryKey: ["agents", "file", id, name],
    queryFn: () =>
      api.get<AgentFileDetail>(
        `/agents/${encodeURIComponent(id!)}/files/${encodeURIComponent(name!)}`,
      ),
    retry: false,
    enabled: enabled && !!id && !!name,
  });
}

export type AgentUpdateInput = {
  name?: string;
  model?: string;
  emoji?: string;
  avatar?: string;
  workspace?: string;
};

export type AgentUpdateResult = {
  ok: true;
  agentId: string;
};

export type AgentCreateInput = {
  name: string;
  workspace: string;
  model?: string;
  emoji?: string;
  avatar?: string;
};

export type AgentCreateResult = {
  ok: true;
  agentId: string;
  name: string;
  workspace: string;
  model?: string;
};

export function useCreateAgent() {
  const qc = useQueryClient();
  return useMutation<AgentCreateResult, ApiError, AgentCreateInput>({
    mutationFn: (input) => api.post<AgentCreateResult>("/agents", input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["agents", "list"] });
    },
  });
}

export type AgentDeleteResult = {
  ok: true;
  agentId: string;
  removedBindings: number;
};

export function useDeleteAgent() {
  const qc = useQueryClient();
  return useMutation<
    AgentDeleteResult,
    ApiError,
    { id: string; deleteFiles?: boolean }
  >({
    mutationFn: ({ id, deleteFiles }) =>
      api.delete<AgentDeleteResult>(
        `/agents/${encodeURIComponent(id)}${deleteFiles ? "?deleteFiles=1" : ""}`,
      ),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: ["agents", "list"] });
      void qc.invalidateQueries({
        queryKey: ["agents", "detail", variables.id],
      });
    },
  });
}

export function useUpdateAgent(id: string | undefined) {
  const qc = useQueryClient();
  return useMutation<AgentUpdateResult, ApiError, AgentUpdateInput>({
    mutationFn: (input) =>
      api.patch<AgentUpdateResult>(
        `/agents/${encodeURIComponent(id!)}`,
        input,
      ),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["agents", "list"] });
      void qc.invalidateQueries({ queryKey: ["agents", "detail", id] });
    },
  });
}

export function useSaveAgentFile(
  id: string | undefined,
  name: string | undefined,
) {
  const qc = useQueryClient();
  return useMutation<AgentFileDetail, ApiError, { content: string }>({
    mutationFn: ({ content }) =>
      api.put<AgentFileDetail>(
        `/agents/${encodeURIComponent(id!)}/files/${encodeURIComponent(name!)}`,
        { content },
      ),
    onSuccess: (data) => {
      qc.setQueryData(["agents", "file", id, name], data);
      void qc.invalidateQueries({ queryKey: ["agents", "files", id] });
    },
  });
}
