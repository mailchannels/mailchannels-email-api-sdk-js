# Get Limit

Retrieves the limit of a specified sub-account.

> [!TIP]
> A value of `-1` indicates that the sub-account inherits the parent account's limit, allowing the
> sub-account to utilize any remaining capacity within the parent account's allocation.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { data, error } = await subAccounts.limits.get('validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.subAccounts.limits.get('validhandle123')
```

## Params

- `handle` `string` **required**: The handle of the sub-account to retrieve the limit for.

## Response

- `data` `SubAccountsLimit | null` **nullable**
  - `sends` `number` **guaranteed**

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsLimits.get()`](../../../src/modules/sub-accounts/limits.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Limits type declaration**

- [`SubAccountsLimit`](../../../src/types/sub-accounts/limits.ts)
- [`SubAccountsLimitsGetResponse`](../../../src/types/sub-accounts/limits.ts)
