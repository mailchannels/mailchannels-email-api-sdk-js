# List

Retrieves all sub-accounts associated with the parent account.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { data, error } = await subAccounts.list()
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.subAccounts.list()
```

## Params

- `options` `SubAccountsListOptions` **optional**: List sub-accounts options.
  - `limit` `number` **optional**: The number of sub-accounts to return. Possible values are 1
    to 1000.
  - `offset` `number` **optional**: The offset number to start returning sub-accounts from.
  > [!TIP]
  > If no options are provided, the default limit is `1000` and the offset is `0`.

## Response

- `data` `SubAccount[] | null` **nullable**
  - `companyName` `string` **guaranteed**: The name of the company associated with the sub-account.
  - `enabled` `boolean` **guaranteed**: If the sub-account is enabled.
  - `handle` `string` **guaranteed**: The handle for the sub-account.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccounts.list()`](../../../src/modules/sub-accounts/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Sub-Accounts type declarations**

- [`SubAccount`](../../../src/types/sub-accounts/create.ts)
- [`SubAccountsListOptions`](../../../src/types/sub-accounts/list.ts)
- [`SubAccountsListResponse`](../../../src/types/sub-accounts/list.ts)
