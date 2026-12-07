import * as React from "react";
import { Settings } from "lucide-react";

import { AgentRawLog } from "@/components/agent/AgentRawLog";
import { AgentSidebar } from "@/components/agent/AgentSidebar";
import { getAgentMeta } from "@/services/agentService";
import { useAuthStore } from "@/stores/authStore";
import type { AgentEngineMeta } from "@/types/agent";

export type AgentMetaState =
  | { status: "probing" }
  | { status: "online"; meta: AgentEngineMeta }
  | { status: "offline"; message: string };

// 进入对话页时读取引擎配置中的模型名。
function useAgentMeta(): AgentMetaState {
  const [state, setState] = React.useState<AgentMetaState>({ status: "probing" });

  React.useEffect(() => {
    let alive = true;
    getAgentMeta()
      .then((meta) => {
        if (alive) setState({ status: "online", meta });
      })
      .catch((error) => {
        if (alive) {
          setState({ status: "offline", message: (error as Error).message || "连接失败" });
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  return state;
}

interface AgentHeaderProps {
  meta: AgentMetaState;
  rawOpen: boolean;
  onToggleRaw: () => void;
}

function AgentHeader({ meta, rawOpen, onToggleRaw }: AgentHeaderProps) {
  const isAdmin = useAuthStore((state) => state.user?.role === "admin");
  const modelLabel =
    meta.status === "online" ? meta.meta.model || "未配模型" : meta.status === "probing" ? "读取模型中" : "连接失败";

  return (
    <header className="agent-header">
      <span
        className="agent-badge-model"
        data-status={meta.status}
        title={meta.status === "offline" ? meta.message : modelLabel}
        role="status"
      >
        {modelLabel}
      </span>

      <div className="agent-brand">
        <span className="agent-brand-logo">
          <img src={`${import.meta.env.BASE_URL}robo-advisor-logo.png`} width={32} height={32} alt="" />
        </span>
        <span className="agent-wordmark">智机顾问</span>
      </div>

      <div className="agent-header-right">
        {isAdmin && (
          <a className="agent-head-btn agent-admin-link" href="/admin" target="_blank" rel="noopener noreferrer">
            <Settings size={14} aria-hidden="true" />
            管理后台
          </a>
        )}
        <button
          type="button"
          className="agent-head-btn"
          data-on={rawOpen}
          onClick={onToggleRaw}
          aria-pressed={rawOpen}
        >
          <span className="agent-btn-glyph">{"{ }"}</span> 原始帧
        </button>
      </div>
    </header>
  );
}

interface AgentLayoutProps {
  children: React.ReactNode;
}

export function AgentLayout({ children }: AgentLayoutProps) {
  const [rawOpen, setRawOpen] = React.useState(false);
  const meta = useAgentMeta();

  return (
    <div className="agent-app">
      <AgentHeader meta={meta} rawOpen={rawOpen} onToggleRaw={() => setRawOpen((v) => !v)} />
      <div className="agent-body">
        <AgentSidebar />
        <main className="agent-main">{children}</main>
        {rawOpen ? <AgentRawLog onClose={() => setRawOpen(false)} /> : null}
      </div>
    </div>
  );
}
