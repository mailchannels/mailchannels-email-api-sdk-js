# Get Usage

Retrieves usage statistics for the specified sub-account during the current billing period.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { data, error } = await subAccounts.getUsage('validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.subAccounts.getUsage('validhandle123')
```

## Params

- `handle` `string` **required**: The handle of the sub-account to query usage stats for.

## Response

- `data` `SubAccountsUsage | null` **nullable**
  - `endDate` `string` **optional**: The end date of the current billing period (ISO 8601 format).
  - `startDate` `string` **optional**: The start date of the current billing period (ISO 8601
    format).
  - `total` `number` **guaranteed**: The total usage for the current billing period.
  - `monthlyLimit` `number` **guaranteed**: The effective monthly limit for the current billing
    period. A limit of zero means the account cannot send any messages. For sub-accounts with no
    explicit limit set (i.e., -1), the monthly limit for the parent account is returned.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccounts.getUsage()`](../../../src/modules/sub-accounts/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Usage type declarations**

- [`SubAccountsUsage`](../../../src/types/sub-accounts/usage.ts)
- [`SubAccountsUsageResponse`](../../../src/types/sub-accounts/usage.ts)
