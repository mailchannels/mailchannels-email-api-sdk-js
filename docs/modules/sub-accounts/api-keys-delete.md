# Delete API Key

Deletes the API key identified by its ID for the specified sub-account.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { success, error } = await subAccounts.apiKeys.delete('validhandle123', 1)
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.subAccounts.apiKeys.delete('validhandle123', 1)
```

## Params

- `handle` `string` **required**: The handle of the sub-account for which the API key should be
  deleted.
- `id` `number` **required**: The ID of the API key to delete.

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsApiKeys.delete()`](../../../src/modules/sub-accounts/api-keys.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)
