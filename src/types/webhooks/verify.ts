import type { DataResponse } from "../responses";
import type { WebhookEvent } from "./events";

export interface WebhooksVerifyOptions {
  /**
   * The raw body of the incoming webhook request as a string. This should be the exact payload received from the webhook, without any modifications or parsing, to ensure accurate signature verification.
   */
  payload: string;
  /**
   * The headers of the incoming webhook request as a record of key-value pairs. These headers should include `content-digest`, `signature`, and `signature-input` required for validating the authenticity of the webhook request.
   */
  headers: Record<string, string> | {
    "content-digest": string;
    "signature": string;
    "signature-input": string;
  };
  /**
   * The public key used to verify the webhook signature. If not provided, the SDK will attempt to retrieve the appropriate public key based on the `keyId` specified in the `signature-input` header.
   */
  publicKey?: string;
  /**
   * Whether to cache signing keys fetched from the API by their `keyId`. Defaults to `true`.
   * @default true
   */
  cache?: boolean;
  /**
   * Maximum age of the signed `created` timestamp in seconds.
   * @default 300
   */
  maxAgeSeconds?: number;
  /**
   * Maximum number of seconds the signed `created` timestamp may be in the future. Future
   * timestamps are not limited when this option is omitted.
   */
  maxSkewSeconds?: number;
}

export type WebhooksVerifyResponse = DataResponse<WebhookEvent[]>;
