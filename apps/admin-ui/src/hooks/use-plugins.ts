import { useQuery } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api-client";

export type PluginSummary = {
  id: string;
  name?: string;
  description?: string;
  channels: string[];
  channelEnvVars: Record<string, string[]>;
  enabledByDefault: boolean;
  hasConfigSchema: boolean;
  enabled: boolean;
  configured: boolean;
  manifestPath: string;
};

export type PluginsResponse = {
  extensionsDir: string;
  plugins: PluginSummary[];
  configError?: string | null;
};

export function usePlugins(enabled = true) {
  return useQuery<PluginsResponse, ApiError>({
    queryKey: ["plugins", "list"],
    queryFn: () => api.get<PluginsResponse>("/plugins"),
    retry: false,
    enabled,
  });
}
