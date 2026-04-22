import { randomBytes } from "node:crypto";
import type { GatewayCredentials } from "./config.js";

export type GatewayStatus = "disconnected" | "connecting" | "connected" | "error";

export type GatewayStatusInfo = {
  status: GatewayStatus;
  detail?: string;
  lastOkMs?: number;
};

type Pending = {
  resolve: (payload: unknown) => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
};

type StatusListener = (info: GatewayStatusInfo) => void;
type EventListener = (name: string, payload: unknown) => void;

const PROTOCOL = 3;
const CONNECT_TIMEOUT_MS = 10_000;
const RECONNECT_DELAY_MS = 5_000;

export class GatewayClient {
  private ws: WebSocket | null = null;
  private info: GatewayStatusInfo = { status: "disconnected" };
  private pending = new Map<string, Pending>();
  private statusListeners = new Set<StatusListener>();
  private eventListeners = new Set<EventListener>();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private stopped = true;

  constructor(private cfgLoader: () => GatewayCredentials | null) {}

  getStatus(): GatewayStatusInfo {
    return { ...this.info };
  }

  start(): void {
    if (!this.stopped) {return;}
    this.stopped = false;
    void this.connect();
  }

  stop(): void {
    this.stopped = true;
    if (this.reconnectTimer) {clearTimeout(this.reconnectTimer);}
    this.reconnectTimer = null;
    this.rejectAllPending(new Error("gateway client stopped"));
    try {
      this.ws?.close();
    } catch {
      /* noop */
    }
    this.ws = null;
    this.setStatus({ status: "disconnected" });
  }

  restart(): void {
    this.stop();
    setTimeout(() => this.start(), 100);
  }

  async request<T = unknown>(
    method: string,
    params: unknown = {},
    timeoutMs = 20_000,
  ): Promise<T> {
    if (this.info.status !== "connected" || !this.ws) {
      throw new Error(`gateway not connected (status=${this.info.status})`);
    }
    return this.sendRpc<T>(method, params, timeoutMs);
  }

  onStatus(fn: StatusListener): () => void {
    this.statusListeners.add(fn);
    return () => this.statusListeners.delete(fn);
  }

  onEvent(fn: EventListener): () => void {
    this.eventListeners.add(fn);
    return () => this.eventListeners.delete(fn);
  }

  private sendRpc<T>(
    method: string,
    params: unknown,
    timeoutMs: number,
  ): Promise<T> {
    const id = randomBytes(8).toString("hex");
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`gateway RPC timeout: ${method}`));
      }, timeoutMs);
      this.pending.set(id, {
        resolve: resolve as (p: unknown) => void,
        reject,
        timer,
      });
      try {
        this.ws!.send(JSON.stringify({ type: "req", id, method, params }));
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    });
  }

  private setStatus(info: GatewayStatusInfo): void {
    this.info = info;
    for (const fn of this.statusListeners) {
      try {
        fn({ ...info });
      } catch {
        /* noop */
      }
    }
  }

  private async connect(): Promise<void> {
    if (this.stopped) {return;}
    const cfg = this.cfgLoader();
    if (!cfg?.url || !cfg?.token) {
      this.setStatus({
        status: "error",
        detail: "Gateway URL or token not configured",
      });
      return;
    }
    this.setStatus({ status: "connecting" });
    try {
      const wsUrl = this.httpToWs(cfg.url);
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.addEventListener("message", (ev: MessageEvent) =>
        void this.handleMessage(ev, cfg.token),
      );
      ws.addEventListener("close", () => this.handleClose());
      ws.addEventListener("error", () => {
        if (this.info.status === "connecting") {
          this.setStatus({ status: "error", detail: "connection failed" });
        }
      });
    } catch (err) {
      this.setStatus({
        status: "error",
        detail: err instanceof Error ? err.message : String(err),
      });
      this.scheduleReconnect();
    }
  }

  private httpToWs(url: string): string {
    const trimmed = url.trim().replace(/\/+$/, "");
    if (trimmed.startsWith("ws://") || trimmed.startsWith("wss://")) {return trimmed;}
    if (trimmed.startsWith("https://")) {return "wss://" + trimmed.slice(8);}
    if (trimmed.startsWith("http://")) {return "ws://" + trimmed.slice(7);}
    return trimmed;
  }

  private async handleMessage(
    ev: MessageEvent,
    token: string,
  ): Promise<void> {
    let frame: {
      type?: string;
      event?: string;
      id?: string;
      ok?: boolean;
      payload?: unknown;
      error?: { message?: string };
    };
    try {
      const raw = typeof ev.data === "string" ? ev.data : String(ev.data);
      frame = JSON.parse(raw);
    } catch {
      return;
    }

    if (frame.type === "event") {
      if (frame.event === "connect.challenge") {
        await this.performHandshake(token);
        return;
      }
      for (const fn of this.eventListeners) {
        try {
          fn(frame.event!, frame.payload);
        } catch {
          /* noop */
        }
      }
      return;
    }

    if (frame.type === "res" && frame.id) {
      const p = this.pending.get(frame.id);
      if (!p) {return;}
      clearTimeout(p.timer);
      this.pending.delete(frame.id);
      if (frame.ok) {p.resolve(frame.payload);}
      else {p.reject(new Error(frame.error?.message ?? `gateway RPC failed`));}
    }
  }

  private async performHandshake(token: string): Promise<void> {
    try {
      const payload = await this.sendRpc<{ type?: string }>(
        "connect",
        {
          minProtocol: PROTOCOL,
          maxProtocol: PROTOCOL,
          client: {
            id: "gateway-client",
            displayName: "OpenClaw Admin UI BFF",
            version: "0.1.0",
            platform: process.platform,
            mode: "backend",
          },
          scopes: [
            "operator.read",
            "operator.write",
            "operator.admin",
            "operator.approvals",
            "operator.pairing",
          ],
          auth: { token },
          locale: "en",
        },
        CONNECT_TIMEOUT_MS,
      );
      if (payload && typeof payload === "object" && payload.type === "hello-ok") {
        this.setStatus({ status: "connected", lastOkMs: Date.now() });
      } else {
        this.setStatus({ status: "error", detail: "unexpected handshake payload" });
        this.closeSocket();
      }
    } catch (err) {
      this.setStatus({
        status: "error",
        detail: err instanceof Error ? err.message : String(err),
      });
      this.closeSocket();
    }
  }

  private handleClose(): void {
    this.ws = null;
    if (this.info.status === "connected") {
      this.setStatus({ status: "disconnected" });
    }
    this.rejectAllPending(new Error("gateway connection closed"));
    if (!this.stopped) {this.scheduleReconnect();}
  }

  private rejectAllPending(err: Error): void {
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(err);
    }
    this.pending.clear();
  }

  private closeSocket(): void {
    try {
      this.ws?.close();
    } catch {
      /* noop */
    }
  }

  private scheduleReconnect(): void {
    if (this.stopped || this.reconnectTimer) {return;}
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      void this.connect();
    }, RECONNECT_DELAY_MS);
  }
}

let singleton: GatewayClient | null = null;

export function getGatewayClient(
  loader: () => GatewayCredentials | null,
): GatewayClient {
  if (!singleton) {singleton = new GatewayClient(loader);}
  return singleton;
}
