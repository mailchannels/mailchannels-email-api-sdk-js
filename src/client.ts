import { $fetch } from "./internal/fetch";
import type { MailChannelsClientOptions } from "./types/client";
import type { MailChannelsFetchOptions } from "./types/fetch";
import { version } from "../package.json";

export class MailChannelsClient {
  private static readonly DEFAULT_BASE_URL = "https://api.mailchannels.net";
  private static readonly DEFAULT_TIMEOUT = 120000; // 120 seconds (2 minutes)
  private readonly options: MailChannelsClientOptions;
  #headers: Record<string, string>;

  constructor (key: string, options: MailChannelsClientOptions = {}) {
    if (!key) {
      throw new Error("Missing MailChannels API key.");
    }

    this.options = {
      baseUrl: options.baseUrl || MailChannelsClient.DEFAULT_BASE_URL,
      retry: options.retry ?? false,
      retryOnTimeout: options.retryOnTimeout ?? false,
      signal: options.signal,
      timeout: options.timeout ?? MailChannelsClient.DEFAULT_TIMEOUT
    };

    this.#headers = {
      "X-API-Key": key,
      "Accept": "application/json",
      "Content-Type": "application/json",
      "User-Agent": `mailchannels-node/${version}`
    };
  }

  protected async _fetch<T> (path: string, options: MailChannelsFetchOptions) {
    const { headers, signal = this.options.signal, ...fetchOptions } = options;

    return $fetch<T>(path, {
      baseURL: this.options.baseUrl,
      retry: this.options.retry,
      retryOnTimeout: this.options.retryOnTimeout,
      signal,
      timeout: this.options.timeout === false ? undefined : this.options.timeout,
      ...fetchOptions,
      headers: {
        ...this.#headers,
        ...headers
      }
    });
  }

  /** @internal */
  async post<T> (path: string, options?: Omit<MailChannelsFetchOptions, "method">) {
    return this._fetch<T>(path, { method: "POST", ...options });
  }

  /** @internal */
  async get<T> (path: string, options?: Omit<MailChannelsFetchOptions, "method">) {
    return this._fetch<T>(path, { method: "GET", ...options });
  }

  /** @internal */
  async delete<T> (path: string, options?: Omit<MailChannelsFetchOptions, "method">) {
    return this._fetch<T>(path, { method: "DELETE", ...options });
  }

  /** @internal */
  async put<T> (path: string, options?: Omit<MailChannelsFetchOptions, "method">) {
    return this._fetch<T>(path, { method: "PUT", ...options });
  }

  /** @internal */
  async patch<T> (path: string, options?: Omit<MailChannelsFetchOptions, "method">) {
    return this._fetch<T>(path, { method: "PATCH", ...options });
  }
}
