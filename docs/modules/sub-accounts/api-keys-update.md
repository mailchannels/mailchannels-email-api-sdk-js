# Update API Key

Enables or disables the API key identified by its ID for the specified sub-account. A disabled API
key cannot be used to authenticate requests until it is enabled again. Currently, `enabled` is the
only field that can be updated.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { success, error } = await subAccounts.apiKeys.update('acme', 1, true)
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.subAccounts.apiKeys.update('acme', 1, true)
```

## Params

- `handle` `string` **required**: Handle of the sub-account for which the API key should be updated.
- `id` `number` **required**: The ID of the API key to update.
- `enabled` `boolean` **required**: Whether the API key is enabled. Set to `false` to disable the
  key, or `true` to enable it again.

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsApiKeys.update()`](../../../src/modules/sub-accounts/api-keys.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)
