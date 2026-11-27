# List SMTP Passwords

Retrieves details of all SMTP passwords associated with the specified sub-account. For security, the
full SMTP password is not returned; only the password ID and a partially redacted version are
provided.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { data, error } = await subAccounts.smtpPasswords.list('validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.subAccounts.smtpPasswords.list('validhandle123')
```

## Params

- `handle` `string` **required**: The handle of the sub-account to retrieve the SMTP passwords for.

## Response

- `data` `SubAccountsSmtpPassword[] | null` **nullable**
  - `enabled` `boolean` **guaranteed**: Whether the SMTP password is enabled.
  - `id` `number` **guaranteed**: The SMTP password ID for the sub-account.
  - `smtpPassword` `string` **guaranteed**: SMTP password for the sub-account.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsSmtpPasswords.list()`](../../../src/modules/sub-accounts/smtp-passwords.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**SMTP Passwords type declarations**

- [`SubAccountsSmtpPassword`](../../../src/types/sub-accounts/smtp-passwords.ts)
- [`SubAccountsListSmtpPasswordResponse`](../../../src/types/sub-accounts/smtp-passwords.ts)
