# Activate

Activates a suspended sub-account identified by its handle, restoring its ability to send emails.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { success, error } = await subAccounts.activate('validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.subAccounts.activate('validhandle123')
```

## Params

- `handle` `string` **required**: The handle of the sub-account to be activated.

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccounts.activate()`](../../../src/modules/sub-accounts/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)
