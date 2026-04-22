import { useQuery } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api-client";

export type ModelChoice = {
  id: string;
  name: string;
  provider: string;
  alias?: string;
  contextWindow?: number;
  reasoning?: boolean;
};

export type ModelsList = {
  models: ModelChoice[];
};

export function useModels(enabled = true) {
  return useQuery<ModelsList, ApiError>({
    queryKey: ["models", "list"],
    queryFn: () => api.get<ModelsList>("/models"),
    retry: false,
    enabled,
  });
}
