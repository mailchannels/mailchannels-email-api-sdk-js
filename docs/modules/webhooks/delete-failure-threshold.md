# Remove Failure Threshold

Removes the `failureThreshold` from an enrolled webhook, disabling failure alerts for that webhook.
The webhook itself remains enrolled and continues to receive events.

## Usage

### Modular

```ts
import { MailChannelsClient, Webhooks } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const webhooks = new Webhooks(mailchannels)

const endpoint = 'https://example.com/webhook'
const { success, error } = await webhooks.deleteFailureThreshold(endpoint)
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const endpoint = 'https://example.com/webhook'
const { success, error } = await mailchannels.webhooks.deleteFailureThreshold(endpoint)
```

## Params

- `endpoint` `string` **required**: The URL of the webhook endpoint to remove the failure threshold
  from.

## Response

- `success` `boolean` **guaranteed** indicates whether the removal succeeded.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Webhooks.deleteFailureThreshold()`](../../../src/modules/webhooks/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)
