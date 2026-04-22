import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api-client";

export type SkillMissing = {
  bins?: string[];
  anyBins?: string[];
  env?: string[];
  config?: string[];
  os?: string[];
};

export type SkillStatus = {
  name: string;
  description?: string;
  source?: string;
  bundled?: boolean;
  filePath?: string;
  baseDir?: string;
  skillKey: string;
  primaryEnv?: string;
  emoji?: string;
  homepage?: string;
  always?: boolean;
  disabled: boolean;
  blockedByAllowlist: boolean;
  eligible: boolean;
  requirements?: Record<string, unknown>;
  missing?: SkillMissing;
  configChecks?: unknown;
  install?: unknown;
};

export type SkillsReport = {
  workspaceDir: string;
  managedSkillsDir: string;
  skills: SkillStatus[];
};

export function useSkills(agentId?: string, enabled = true) {
  return useQuery<SkillsReport, ApiError>({
    queryKey: ["skills", "status", agentId ?? null],
    queryFn: () =>
      api.get<SkillsReport>(
        agentId
          ? `/skills?agentId=${encodeURIComponent(agentId)}`
          : "/skills",
      ),
    retry: false,
    enabled,
  });
}

export type SkillUpdateInput = {
  enabled?: boolean;
  apiKey?: string;
  env?: Record<string, string>;
};

export type SkillUpdateResult = {
  ok: boolean;
  skillKey: string;
  config?: unknown;
};

export function useUpdateSkill() {
  const qc = useQueryClient();
  return useMutation<
    SkillUpdateResult,
    ApiError,
    { skillKey: string } & SkillUpdateInput
  >({
    mutationFn: ({ skillKey, ...rest }) =>
      api.patch<SkillUpdateResult>(
        `/skills/${encodeURIComponent(skillKey)}`,
        rest,
      ),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["skills", "status"] });
    },
  });
}
