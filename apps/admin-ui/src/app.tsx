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
          <Route path="skills" element={<ComingSoonPage title="Skills" subtitle="Skill 卡片化管理，支持新建 SKILL.md、启用/禁用、从 ClawHub 安装" phase="P2" />} />
          <Route path="plugins" element={<ComingSoonPage title="插件" subtitle="浏览 extensions/ 中 100+ 插件，配置启停与参数" phase="P3" />} />
          <Route path="channels" element={<ComingSoonPage title="通道" subtitle="Discord / Slack / Telegram / WhatsApp 等消息通道管理" phase="P3" />} />
          <Route path="workflows" element={<ComingSoonPage title="编排" subtitle="可视化工作流画布，让多个智能体按顺序协作" phase="P4" />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
