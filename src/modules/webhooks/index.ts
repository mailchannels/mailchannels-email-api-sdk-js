import type { MailChannelsClient } from "../../client";
import {
  ErrorCode,
  createValidationError,
  getResultError,
  getStatusError,
  validatePagination
} from "../../internal/errors";
import { clean } from "../../internal/clean";
import { isValidWebhook } from "../../internal/webhook-validator";
import { parseDateInputs } from "../../internal/parse-date-inputs";
import { quoteValues } from "../../internal/quote-values";
import type { ErrorResponse, SuccessResponse } from "../../types/responses";
import type { WebhooksCreateOptions } from "../../types/webhooks/create";
import type { WebhooksListResponse } from "../../types/webhooks/list";
import type { WebhooksSigningKeyResponse } from "../../types/webhooks/signing-key";
import type { WebhooksValidateResponse } from "../../types/webhooks/validate";
import type { WebhooksVerifyOptions, WebhooksVerifyResponse } from "../../types/webhooks/verify";
import type {
  WebhooksBatchStatus,
  WebhooksBatchesOptions,
  WebhooksBatchesResponse
} from "../../types/webhooks/batches";
import type { WebhooksResendBatchResponse } from "../../types/webhooks/resend-batch";
import type {
  WebhookEventReceived,
  WebhooksBatchesApiResponse,
  WebhooksListApiResponse,
  WebhooksResendBatchApiResponse,
  WebhooksValidateApiResponse
} from "../../types/webhooks/internal";

export class Webhooks {
  private static readonly STATUS_VALUES = new Set<WebhooksBatchStatus>([
    "1xx",
    "2xx",
    "3xx",
    "4xx",
    "5xx",
    "no_response"
  ]);

  constructor (protected mailchannels: MailChannelsClient) {}

  /**
   * Enrolls the customer to receive event notifications via webhooks.
   * @param endpoint - The URL to receive event notifications. Must be no longer than `8000` characters.
   * @param options - The options for webhook creation.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { success, error } = await mailchannels.webhooks.create('https://example.com/api/webhooks/mailchannels')
   * ```
   */
  async create (endpoint: string, options?: WebhooksCreateOptions): Promise<SuccessResponse> {
    let error: ErrorResponse | null = null;

    if (!endpoint) {
      error = createValidationError("No endpoint provided.");
      return { success: false, error };
    }

    if (endpoint.length > 8000) {
      error = createValidationError("The endpoint exceeds the maximum length of 8000 characters.");
      return { success: false, error };
    }

    if (
      options?.failureThreshold != null
      && (!Number.isInteger(options?.failureThreshold) || options?.failureThreshold < 0)
    ) {
      error = createValidationError("Failure threshold must be a non-negative integer.");
      return { success: false, error };
    }

    await this.mailchannels.post<void>("/tx/v1/webhook", {
      query: {
        endpoint
      },
      body: {
        failure_threshold: options?.failureThreshold
      },
      onResponseError: async ({ response }) => {
        error = getStatusError(response, {
          [ErrorCode.Conflict]: "There is already an endpoint enrolled to receive notifications."
        });
      }
    }).catch((e) => {
      error ||= getResultError(e, "Failed to create webhook.");
    });

    return { success: !error, error };
  }

  /**
   * Retrieves all registered webhook endpoints associated with the customer.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { data, error } = await mailchannels.webhooks.list()
   * ```
   */
  async list (): Promise<WebhooksListResponse> {
    let error: ErrorResponse | null = null;

    const response = await this.mailchannels.get<WebhooksListApiResponse>("/tx/v1/webhook", {
      onResponseError: async ({ response }) => {
        error = getStatusError(response);
      }
    }).catch((e) => {
      error ||= getResultError(e, "Failed to fetch webhooks.");
      return null;
    });

    if (!response) return { data: null, error: error! };

    const data = clean(response.map(webhooks => ({
      webhook: webhooks.webhook,
      failureThreshold: webhooks.failure_threshold
    })));

    return { data, error: null };
  }

  /**
   * Deletes all registered webhook endpoints for the customer.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { success, error } = await mailchannels.webhooks.deleteAll()
   * ```
   */
  async deleteAll (): Promise<SuccessResponse> {
    let error: ErrorResponse | null = null;

    await this.mailchannels.delete<void>("/tx/v1/webhook", {
      onResponseError: async ({ response }) => {
        error = getStatusError(response);
      }
    }).catch((e) => {
      error ||= getResultError(e, "Failed to delete webhooks.");
    });

    return { success: !error, error };
  }

  /**
   * Updates settings on an enrolled webhook.
   * To remove the threshold and disable failure alerts, use `webhooks.deleteFailureThreshold(endpoint)`.
   * @param endpoint - The URL of the webhook endpoint to update.
   * @param failureThreshold - The new failure threshold for the webhook.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { success, error } = await mailchannels.webhooks.update('https://example.com/webhook', 2)
   * ```
   */
  async update (endpoint: string, failureThreshold: number): Promise<SuccessResponse> {
    let error: ErrorResponse | null = null;

    if (!endpoint) {
      error = createValidationError("No endpoint provided.");
      return { success: false, error };
    }

    if (endpoint.length > 8000) {
      error = createValidationError("The endpoint exceeds the maximum length of 8000 characters.");
      return { success: false, error };
    }

    if (!Number.isInteger(failureThreshold) || failureThreshold < 1) {
      error = createValidationError("Failure threshold must be 1 or greater.");
      return { success: false, error };
    }

    await this.mailchannels.patch<void>("/tx/v1/webhook", {
      query: {
        endpoint
      },
      body: {
        failure_threshold: failureThreshold
      },
      onResponseError: async ({ response }) => {
        error = getStatusError(response, {
          [ErrorCode.NotFound]: `Endpoint '${endpoint}' is not enrolled.`
        });
      }
    }).catch((e) => {
      error ||= getResultError(e, "Failed to update webhook.");
    });

    return { success: !error, error };
  }

  /**
   * Removes the `failureThreshold` from an enrolled webhook, disabling failure alerts for that webhook.
   * The webhook itself remains enrolled and continues to receive events.
   * @param endpoint - The URL of the webhook endpoint to remove the failure threshold from.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { success, error } = await mailchannels.webhooks.deleteFailureThreshold('https://example.com/webhook')
   * ```
   */
  async deleteFailureThreshold (endpoint: string): Promise<SuccessResponse> {
    let error: ErrorResponse | null = null;

    if (!endpoint) {
      error = createValidationError("No endpoint provided.");
      return { success: false, error };
    }

    if (endpoint.length > 8000) {
      error = createValidationError("The endpoint exceeds the maximum length of 8000 characters.");
      return { success: false, error };
    }

    await this.mailchannels.delete<void>("/tx/v1/webhook/failure-threshold", {
      query: { endpoint },
      onResponseError: async ({ response }) => {
        error = getStatusError(response, {
          [ErrorCode.NotFound]: `Endpoint '${endpoint}' is not enrolled.`
        });
      }
    }).catch((e) => {
      error ||= getResultError(e, "Failed to delete webhook failure threshold.");
    });

    return { success: !error, error };
  }

  /**
   * Retrieves the public key used to verify signatures on incoming webhook payloads.
   * @param id - The ID of the key.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { data, error } = await mailchannels.webhooks.getSigningKey('key-id')
   * ```
   */
  async getSigningKey (id: string): Promise<WebhooksSigningKeyResponse> {
    let error: ErrorResponse | null = null;

    const response = await this.mailchannels.get<{ id: string, key: string }>(
      "/tx/v1/webhook/public-key",
      {
        query: {
          id
        },
        onResponseError: async ({ response }) => {
          error = getStatusError(response, {
            [ErrorCode.NotFound]: `The key '${id}' is not found.`
          });
        }
      }
    ).catch((e) => {
      error ||= getResultError(e, "Failed to get signing key.");
      return null;
    });

    if (!response) return { data: null, error: error! };

    const data = clean({
      id: response.id,
      key: response.key
    });

    return { data, error: null };
  }

  /**
   * Validates whether your enrolled webhook(s) respond with an HTTP `2xx` status code. Sends a test request to each webhook containing your customer handle, a hardcoded event type (`test`), a hardcoded sender email (`test@mailchannels.com`), a timestamp, a request ID (provided or generated), and an SMTP ID. The response includes the HTTP status code and body returned by each webhook.
   * @param requestId - Optional identifier in the webhook payload. If not provided, a value will be automatically generated. Must not exceed 28 characters.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { data, error } = await mailchannels.webhooks.validate('optional-request-id')
   * ```
   */
  async validate (requestId?: string): Promise<WebhooksValidateResponse> {
    let error: ErrorResponse | null = null;

    if (requestId && requestId.length > 28) {
      error = createValidationError("The request id should not exceed 28 characters.");
      return { data: null, error };
    }

    const response = await this.mailchannels.post<WebhooksValidateApiResponse>(
      "/tx/v1/webhook/validate",
      {
        body: {
          request_id: requestId
        },
        onResponseError: async ({ response }) => {
          error = getStatusError(response, {
            [ErrorCode.NotFound]: "No webhooks found for the account."
          });
        }
      }
    ).catch((e) => {
      error ||= getResultError(e, "Failed to validate webhooks.");
      return null;
    });

    if (!response) return { data: null, error: error! };

    const data = clean({
      allPassed: response.all_passed,
      results: response.results
    });

    return { data, error: null };
  }

  /**
   * Verifies the authenticity of incoming webhook requests by validating their signatures using the provided options.
   * @param options - The options for verifying the webhook.
   * @example
   * ```ts
   * const { data, error } = await Webhooks.verify({ payload: rawBody, headers })
   * ```
   */
  static async verify (options: WebhooksVerifyOptions): Promise<WebhooksVerifyResponse> {
    let error: ErrorResponse | null = null;

    if (options?.maxAgeSeconds !== undefined
      && (!Number.isInteger(options.maxAgeSeconds) || options.maxAgeSeconds < 0)
    ) {
      error = createValidationError("maxAgeSeconds must be a non-negative integer.");
      return { data: null, error };
    }

    if (options?.maxSkewSeconds !== undefined
      && (!Number.isInteger(options.maxSkewSeconds) || options.maxSkewSeconds < 0)
    ) {
      error = createValidationError("maxSkewSeconds must be a non-negative integer.");
      return { data: null, error };
    }

    const isValid = await isValidWebhook(options).catch(() => false);

    if (!isValid) {
      error = createValidationError("Invalid webhook signature.");
      return { data: null, error };
    }

    try {
      const payload: WebhookEventReceived[] = JSON.parse(options.payload);

      if (!Array.isArray(payload)) {
        error = createValidationError("Invalid webhook payload.");
        return { data: null, error };
      }

      const data = clean(payload.map(event => ({
        email: event.email,
        customerHandle: event.customer_handle,
        timestamp: event.timestamp,
        smtpId: event.smtp_id,
        event: event.event,
        requestId: event.request_id,
        campaignId: "campaign_id" in event ? event.campaign_id : undefined,
        recipients: "recipients" in event ? event.recipients : undefined,
        userAgent: "user_agent" in event ? event.user_agent : undefined,
        ip: "ip" in event ? event.ip : undefined,
        url: "url" in event ? event.url : undefined,
        status: "status" in event ? event.status : undefined,
        reason: "reason" in event ? event.reason : undefined
      })));

      return { data, error: null };
    }
    catch {
      error = createValidationError("Invalid webhook payload.");
      return { data: null, error };
    }
  }

  /**
   * Verifies the authenticity of incoming webhook requests by validating their signatures using the provided options.
   * @param options - The options for verifying the webhook.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { data, error } = await mailchannels.webhooks.verify({ payload: rawBody, headers })
   * ```
   */
  async verify (options: WebhooksVerifyOptions): Promise<WebhooksVerifyResponse> {
    return Webhooks.verify(options);
  }

  /**
   * Retrieves paged webhook batches associated with the customer. The time range specified by `createdAfter` and `createdBefore` must not exceed 31 days. If neither is specified, the default time range is the last 3 days.
   * @param options - The options for listing webhook batches.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { data, error } = await mailchannels.webhooks.batches()
   * ```
   */
  async batches (options?: WebhooksBatchesOptions): Promise<WebhooksBatchesResponse> {
    let error: ErrorResponse | null = null;

    error = validatePagination({ ...options, max: 500 });
    if (error) return { data: null, error };

    if (options?.statuses !== undefined) {
      if (!Array.isArray(options.statuses)) {
        return { data: null, error: createValidationError("Status filters must be an array.") };
      }

      if (options.statuses.length > 6) {
        return {
          data: null,
          error: createValidationError("A maximum of 6 status filters can be provided.")
        };
      }

      if (new Set(options.statuses).size !== options.statuses.length) {
        return { data: null, error: createValidationError("Status filters must be unique.") };
      }

      if (!options.statuses.every(status => Webhooks.STATUS_VALUES.has(status))) {
        const validValues = quoteValues(Webhooks.STATUS_VALUES);
        return {
          data: null,
          error: createValidationError(
            `Invalid status filter provided. Valid values are: ${validValues}.`
          )
        };
      }
    }

    const { dates, error: dateError } = parseDateInputs({
      createdAfter: options?.createdAfter,
      createdBefore: options?.createdBefore
    });

    if (!dates || dateError) return { data: null, error: dateError };

    if (dates.createdAfter && dates.createdBefore) {
      const createdAfter = Date.parse(dates.createdAfter);
      const createdBefore = Date.parse(dates.createdBefore);
      const maxRangeMs = 31 * 24 * 60 * 60 * 1000;

      if (createdBefore <= createdAfter) {
        return {
          data: null,
          error: createValidationError("createdBefore must be later than createdAfter.")
        };
      }

      if ((createdBefore - createdAfter) > maxRangeMs) {
        return {
          data: null,
          error: createValidationError(
            "The time range between createdAfter and createdBefore must not exceed 31 days."
          )
        };
      }
    }

    const response = await this.mailchannels.get<WebhooksBatchesApiResponse>(
      "/tx/v1/webhook-batch",
      {
        query: {
          created_after: dates.createdAfter,
          created_before: dates.createdBefore,
          statuses: options?.statuses?.join(","),
          webhook: options?.webhook,
          limit: options?.limit,
          offset: options?.offset
        },
        onResponseError: async ({ response }) => {
          error = getStatusError(response);
        }
      }
    ).catch((e) => {
      error ||= getResultError(e, "Failed to fetch webhook batches.");
      return null;
    });

    if (!response) return { data: null, error: error! };

    const data = clean(response.webhook_batches.map(batch => ({
      batchId: batch.batch_id,
      createdAt: batch.created_at,
      customerHandle: batch.customer_handle,
      duration: batch.duration,
      eventCount: batch.event_count,
      status: batch.status,
      statusCode: batch.status_code,
      webhook: batch.webhook
    })));

    return { data, error: null };
  }

  /**
   * Synchronously resends the webhook batch with the provided `batchId` for the customer. The result is returned in the response.
   * @param batchId - The ID of the batch to resend.
   * @example
   * ```ts
   * const mailchannels = new MailChannels('your-api-key')
   * const { data, error } = await mailchannels.webhooks.resendBatch(123)
   * ```
   */
  async resendBatch (batchId: number): Promise<WebhooksResendBatchResponse> {
    let error: ErrorResponse | null = null;

    const response = await this.mailchannels.post<WebhooksResendBatchApiResponse>(
      `/tx/v1/webhook-batch/${encodeURIComponent(batchId)}/resend`,
      {
        onResponseError: async ({ response }) => {
          error = getStatusError(response, {
            [ErrorCode.BadRequest]: "The batch ID is invalid.",
            [ErrorCode.NotFound]: `The batch '${batchId}' is not found for the customer.`
          });
        }
      }
    ).catch((e) => {
      error ||= getResultError(e, "Failed to resend webhook batch.");
      return null;
    });

    if (!response) return { data: null, error: error! };

    const data = clean({
      batchId: response.batch_id,
      customerHandle: response.customer_handle,
      webhook: response.webhook,
      createdAt: response.created_at,
      eventCount: response.event_count,
      duration: response.duration_in_ms,
      statusCode: response.status_code
    });

    return { data, error: null };
  }
}
