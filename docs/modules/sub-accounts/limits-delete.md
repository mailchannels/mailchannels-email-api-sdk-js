# Delete Limit

Deletes the limit for the specified sub-account. After a successful deletion, the specified
sub-account will be limited to the parent account's limit.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { success, error } = await subAccounts.limits.delete('validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.subAccounts.limits.delete('validhandle123')
```

## Params

- `handle` `string` **required**: The handle of the sub-account to delete the limit for.

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsLimits.delete()`](../../../src/modules/sub-accounts/limits.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)
