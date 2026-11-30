# Resend Batch

Synchronously resends the webhook batch with the provided `batchId` for the customer. The result is
returned in the response.

## Usage

### Modular

```ts
import { MailChannelsClient, Webhooks } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const webhooks = new Webhooks(mailchannels)

const { data, error } = await webhooks.resendBatch(123)
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.webhooks.resendBatch(123)
```

## Params

- `batchId` `number` **required**: Unique identifier for the webhook batch.

## Response

- `data` `WebhooksResendBatch | null` **nullable**
  - `batchId` `number` **guaranteed**: Unique identifier for the webhook batch.
  - `createdAt` `string` **guaranteed**: Timestamp of when the webhook batch was created.
  - `customerHandle` `string` **guaranteed**: The customer handle associated with the webhook batch.
  - `duration` `number | null` **nullable**: Duration of the webhook batch in milliseconds. `null`
    indicates that no response was returned from the webhook endpoint.
  - `eventCount` `number` **guaranteed**: Number of events in the webhook batch.
  - `statusCode` `number | null` **nullable**: HTTP status code returned by the webhook endpoint.
  - `webhook` `string` **guaranteed**: Webhook endpoint to which events in the batch were posted.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Webhooks.resendBatch()`](../../../src/modules/webhooks/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Resend Batch type declarations**

- [`WebhooksResendBatch`](../../../src/types/webhooks/resend-batch.ts)
- [`WebhooksResendBatchResponse`](../../../src/types/webhooks/resend-batch.ts)
