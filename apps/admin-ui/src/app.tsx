import { Routes, Route, Navigate } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { LoginPage } from "@/pages/login";
import { OverviewPage } from "@/pages/overview";
import { ComingSoonPage } from "@/pages/coming-soon";
import { NotFoundPage } from "@/pages/not-found";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="agents" element={<ComingSoonPage title="智能体" subtitle="可视化管理 OpenClaw 智能体 —— 创建、编辑、绑定 Skill" phase="P1" />} />
          <Route path="skills" element={<ComingSoonPage title="Skills" subtitle="Skill 卡片化管理，支持新建 SKILL.md、启用/禁用、从 ClawHub 安装" phase="P2" />} />
          <Route path="plugins" element={<ComingSoonPage title="插件" subtitle="浏览 extensions/ 中 100+ 插件，配置启停与参数" phase="P3" />} />
          <Route path="channels" element={<ComingSoonPage title="通道" subtitle="Discord / Slack / Telegram / WhatsApp 等消息通道管理" phase="P3" />} />
          <Route path="workflows" element={<ComingSoonPage title="编排" subtitle="可视化工作流画布，让多个智能体按顺序协作" phase="P4" />} />
          <Route path="settings" element={<ComingSoonPage title="设置" subtitle="基础配置、Cron、日志、主题" phase="P5" />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
