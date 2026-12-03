# List API Keys

Retrieves details of all API keys associated with the specified sub-account. For security reasons,
the full API key is not returned; only the key ID, a partially redacted version of the key, and
whether the key is enabled are provided.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { data, error } = await subAccounts.apiKeys.list('validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.subAccounts.apiKeys.list('validhandle123')
```

## Params

- `handle` `string` **required**: The handle of the sub-account to retrieve the API keys for.
- `options` `SubAccountsApiKeysListOptions` **optional**: List API keys options.
  - `limit` `number` **optional**: The maximum number of API keys included in the response. Possible
    values are `1` to `1000`.
  - `offset` `number` **optional**: Offset into the list of API keys to return.
  > [!TIP]
  > If no options are provided, the default limit is `100` and the offset is `0`.

## Response

- `data` `SubAccountsApiKey[] | null` **nullable**
  - `id` `number` **guaranteed**: The API key ID for the sub-account.
  - `key` `string` **guaranteed**: Partially redacted API key for the sub-account.
  - `enabled` `boolean` **guaranteed**: Whether the API key is enabled.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsApiKeys.list()`](../../../src/modules/sub-accounts/api-keys.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**API Keys type declarations**

- [`SubAccountsApiKey`](../../../src/types/sub-accounts/api-keys.ts)
- [`SubAccountsApiKeysListResponse`](../../../src/types/sub-accounts/api-keys.ts)
