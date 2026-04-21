// Gateway client — placeholder.
//
// This module will proxy RPC calls to the OpenClaw Gateway (default :18789)
// over WebSocket, using a single long-lived token configured via env or
// `~/.openclaw/credentials/`. The admin UI frontend never touches the gateway
// directly; all traffic flows through this BFF.
//
// Real implementation lands in P1 when agents.* / skills.* RPC gets wired up.

export type GatewayConfig = {
  url: string;
  token: string;
};

export function loadGatewayConfig(): GatewayConfig | null {
  const url = process.env.OPENCLAW_GATEWAY_URL;
  const token = process.env.OPENCLAW_GATEWAY_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}
