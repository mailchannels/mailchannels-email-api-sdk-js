# Delete SMTP Password

Deletes the SMTP password identified by its ID for the specified sub-account.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { success, error } = await subAccounts.smtpPasswords.delete('validhandle123', 1)
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.subAccounts.smtpPasswords.delete('validhandle123', 1)
```

## Params

- `handle` `string` **required**: The handle of the sub-account for which the SMTP password should
  be deleted.
- `id` `number` **required**: The ID of the SMTP password to delete.

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsSmtpPasswords.delete()`](../../../src/modules/sub-accounts/smtp-passwords.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)
