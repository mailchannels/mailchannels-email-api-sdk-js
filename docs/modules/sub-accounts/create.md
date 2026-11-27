# Create

Creates a new sub-account under the parent account.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { data, error } = await subAccounts.create('My Company', 'validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.subAccounts.create('My Company', 'validhandle123')
```

## Params

- `companyName` `string` **required**: The name of the company associated with the sub-account.
  > [!TIP]
  > This name is used for display purposes only and does not affect the functionality of the
  > sub-account. The length must be between 3 and 128 characters.
- `handle` `string` **optional**: The handle of the sub-account to create.
  > [!TIP]
  > The length must be between 3 and 128 characters, and it may contain only lowercase letters and
  > numbers.
  >
  > If no handle is provided, a random handle will be generated.

## Response

- `data` `SubAccount | null` **nullable**
  - `companyName` `string` **guaranteed**: The name of the company associated with the sub-account.
  - `enabled` `boolean` **guaranteed**: If the sub-account is enabled.
  - `handle` `string` **guaranteed**: The handle for the sub-account.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccounts.create()`](../../../src/modules/sub-accounts/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Sub-Accounts type declarations**

- [`SubAccount`](../../../src/types/sub-accounts/create.ts)
- [`SubAccountsCreateResponse`](../../../src/types/sub-accounts/create.ts)
