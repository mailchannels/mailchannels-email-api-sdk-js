# Create SMTP Password

Creates a new SMTP password for the specified sub-account.

## Usage

### Modular

```ts
import { MailChannelsClient, SubAccounts } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const subAccounts = new SubAccounts(mailchannels)

const { data, error } = await subAccounts.smtpPasswords.create('validhandle123')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.subAccounts.smtpPasswords.create('validhandle123')
```

## Params

- `handle` `string` **required**: The handle of the sub-account to create SMTP password for.

## Response

- `data` `SubAccountsSmtpPassword | null` **nullable**
  - `enabled` `boolean` **guaranteed**: Whether the SMTP password is enabled.
  - `id` `number` **guaranteed**: The SMTP password ID for the sub-account.
  - `smtpPassword` `string` **guaranteed**: SMTP password for the sub-account.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`SubAccountsSmtpPasswords.create()`](../../../src/modules/sub-accounts/smtp-passwords.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**SMTP Passwords type declarations**

- [`SubAccountsSmtpPassword`](../../../src/types/sub-accounts/smtp-passwords.ts)
- [`SubAccountsCreateSmtpPasswordResponse`](../../../src/types/sub-accounts/smtp-passwords.ts)
