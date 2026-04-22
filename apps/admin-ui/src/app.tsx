import { Routes, Route, Navigate } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { LoginPage } from "@/pages/login";
import { OverviewPage } from "@/pages/overview";
import { ComingSoonPage } from "@/pages/coming-soon";
import { NotFoundPage } from "@/pages/not-found";
import { AgentsPage } from "@/pages/agents";
import { AgentNewPage } from "@/pages/agents/new";
import { AgentDetailPage } from "@/pages/agents/[id]";
import { SkillsPage } from "@/pages/skills";
import { PluginsPage } from "@/pages/plugins";
import { ChannelsPage } from "@/pages/channels";
import { SettingsPage } from "@/pages/settings";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="agents" element={<AgentsPage />} />
          <Route path="agents/new" element={<AgentNewPage />} />
          <Route path="agents/:id" element={<AgentDetailPage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="plugins" element={<PluginsPage />} />
          <Route path="channels" element={<ChannelsPage />} />
          <Route path="workflows" element={<ComingSoonPage title="编排" subtitle="可视化工作流画布，让多个智能体按顺序协作" phase="P4" />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
