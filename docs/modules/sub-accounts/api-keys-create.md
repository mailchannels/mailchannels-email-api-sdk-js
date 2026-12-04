# Create API Key

Creates a new API key for the specified sub-account.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { data, error } = await subAccounts.apiKeys.create('validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.subAccounts.apiKeys.create('validhandle123')
```

## Params

- `handle` `string` **required**: The handle of the sub-account to create API key for.

## Response

- `data` `SubAccountsApiKey | null` **nullable**
  - `id` `number` **guaranteed**: The API key ID for the sub-account.
  - `key` `string` **guaranteed**: API key for the sub-account.
  - `enabled` `boolean` **guaranteed**: Whether the API key is enabled.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsApiKeys.create()`](../../../src/modules/sub-accounts/api-keys.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**API Keys type declarations**

- [`SubAccountsApiKey`](../../../src/types/sub-accounts/api-keys.ts)
- [`SubAccountsApiKeysCreateResponse`](../../../src/types/sub-accounts/api-keys.ts)
