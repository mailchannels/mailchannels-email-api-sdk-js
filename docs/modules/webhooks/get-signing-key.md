# Get Signing Key

Retrieves the public key used to verify signatures on incoming webhook payloads.

## Usage

### Modular

```ts
import { MailChannelsClient, Webhooks } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const webhooks = new Webhooks(mailchannels)

const { data, error } = await webhooks.getSigningKey('key-id')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.webhooks.getSigningKey('key-id')
```

## Params

- `id` `string` **required**: The ID of the key.
  > [!TIP]
  > The `id` can be found in the `signature-input` request header of the webhook notification as
  > `keyid`.

## Response

- `data` `object | null` **nullable**
  - `id` `string` **guaranteed**: The ID of the key.
  - `key` `string` **guaranteed**: The public key used to verify webhook signatures.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Webhooks.getSigningKey()`](../../../src/modules/webhooks/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Signing Key type declarations**

- [`WebhooksSigningKeyResponse`](../../../src/types/webhooks/signing-key.ts)
