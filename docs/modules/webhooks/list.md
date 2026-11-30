# List

Lists all the webhook endpoints that are enrolled to receive event notifications.

## Usage

### Modular

```ts
import { MailChannelsClient, Webhooks } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const webhooks = new Webhooks(mailchannels)

const { data, error } = await webhooks.list()
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.webhooks.list()
```

## Response

- `data` `object[] | null` **nullable**
  - `webhook` `string` **guaranteed**: A customer's webhook that events will be sent to.
  - `failureThreshold` `number | null` **optional**: The number of consecutive failed deliveries to
    this webhook before a failure alert is triggered. No value means failure alerts are disabled for
    this webhook. A value of `1` means an alert is triggered on every failure.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Webhooks.list()`](../../../src/modules/webhooks/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**List type declarations**

- [`WebhooksListResponse`](../../../src/types/webhooks/list.ts)
