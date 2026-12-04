import type { Server } from "node:http";

export interface SimulatorOptions {
  /**
   * Host to bind the simulator to.
   * @default "127.0.0.1"
   */
  host?: string;
  /**
   * Port to bind the simulator to. Use `0` to let the OS select a free port.
   * @default 8787
   */
  port?: number;
  /**
   * Suppress request and startup logs.
   * @default false
   */
  silent?: boolean;
}

export type SimulatorApiKeyScope =
  | { account: Record<string, unknown>, handle: null, type: "parent" }
  | { account: Record<string, unknown>, handle: string, type: "sub-account" };

export interface SimulatorResponse {
  /**
   * The underlying HTTP server instance for the simulator.
   */
  server: Server;
  /**
   * The current state of the simulator, including email API state.
   */
  state: {
    emailApi: {
      accounts: Map<string, Record<string, unknown>>;
      apiKeyScopes: Map<string, SimulatorApiKeyScope>;
    };
  };
  /**
   * The base URL after `listen()` resolves, or `null` before the simulator starts.
   */
  readonly url: string | null;
  /**
   * Closes the HTTP server and its open connections.
   */
  close(): Promise<void>;
  /**
   * Starts the HTTP server and returns its base URL.
   * @param listenOptions - Optional host and port overrides for this call.
   * @example
   * const url = await simulator.listen({ port: 0 });
   */
  listen(listenOptions?: Pick<SimulatorOptions, "host" | "port">): Promise<string>;
}
