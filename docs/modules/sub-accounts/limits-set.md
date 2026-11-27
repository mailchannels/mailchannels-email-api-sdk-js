# Set Limit

Sets the limit for the specified sub-account.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { success, error } = await subAccounts.limits.set('validhandle123', { sends: 1000 })
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.subAccounts.limits.set('validhandle123', {
  sends: 1000
})
```

## Params

- `handle` `string` **required**: The handle of the sub-account to set the limit for.
- `limits` `object` **required**: The limits to set for the sub-account.
  - `sends` `number` **required**
  > [!TIP]
  > The minimum allowed sends is `0`.

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsLimits.set()`](../../../src/modules/sub-accounts/limits.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)

**Limits type declaration**

- [`SubAccountsLimit`](../../../src/types/sub-accounts/limits.ts)
- [`SubAccountsLimitsSetOptions`](../../../src/types/sub-accounts/limits.ts)
