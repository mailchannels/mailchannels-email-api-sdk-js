# Update

Updates settings on an enrolled webhook.

Currently, `failureThreshold` is the only setting, and it must be included in the request body. To
remove the threshold and disable failure alerts, use `webhooks.deleteFailureThreshold()`.

## Usage

### Modular

```ts
import { MailChannelsClient, Webhooks } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const webhooks = new Webhooks(mailchannels)

const { success, error } = await webhooks.update('https://example.com/webhook', 2)
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.webhooks.update('https://example.com/webhook', 2)
```

## Params

- `endpoint` `string` **required**: The URL of the webhook endpoint to update.
- `failureThreshold` `number` **required**: The new failure threshold for the webhook.

## Response

- `success` `boolean` **guaranteed** indicates whether the update succeeded.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Webhooks.update()`](../../../src/modules/webhooks/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)
