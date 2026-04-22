import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export type GatewayConfigInfo = {
  configured: boolean;
  fromEnv: boolean;
  url: string;
  hasToken: boolean;
};

export type GatewayStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

export type GatewayStatusInfo = {
  status: GatewayStatus;
  detail?: string;
  lastOkMs?: number;
};

export function useGatewayConfig() {
  return useQuery({
    queryKey: ["gateway", "config"],
    queryFn: () => api.get<GatewayConfigInfo>("/gateway/config"),
  });
}

export function useGatewayStatus(pollMs = 4000) {
  return useQuery({
    queryKey: ["gateway", "status"],
    queryFn: () => api.get<GatewayStatusInfo>("/gateway/status"),
    refetchInterval: pollMs,
    refetchOnWindowFocus: true,
  });
}

export function useSaveGatewayConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { url: string; token: string }) =>
      api.put<{ ok: true }>("/gateway/config", data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["gateway"] });
      void qc.invalidateQueries({ queryKey: ["agents"] });
    },
  });
}

export function useTestGateway() {
  return useMutation({
    mutationFn: (data: { url: string; token: string }) =>
      api.post<{ ok: boolean; detail?: string }>("/gateway/test", data),
  });
}
