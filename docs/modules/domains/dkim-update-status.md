# Update DKIM Key Status

Update fields of an existing DKIM key pair for the specified domain and selector, for the current
customer. Currently, only the `status` field can be updated.

## Usage

### Modular

```ts
import { MailChannelsClient, Domains } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const domains = new Domains(mailchannels)

const { success, error } = await domains.dkim.updateStatus('example.com', {
  selector: 'mailchannels',
  status: 'retired'
})
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.domains.dkim.updateStatus('example.com', {
  selector: 'mailchannels',
  status: 'retired'
})
```

## Params

- `domain` `string` **required**: The domain of the DKIM key to update.
- `options` `DomainsDkimUpdateStatusOptions` **required**: Update DKIM key options.
  - `selector` `string` **required**: Selector of the DKIM key to update. Must be a maximum of 63
    characters.
  - `status` `"revoked" | "retired" | "rotated"` **required**: New status of the DKIM key pair.
    > [!TIP]
    > Possible values: `revoked`, `retired`, `rotated`.
    >
    > - `revoked`: Indicates that the key is compromised and should not be used.
    > - `retired`: Indicates that the key has been rotated and is no longer in use.
    > - `rotated`: Indicates that the key is going through the rotation process. Only active key
    >   pairs can be updated to this status, and no new key pair is created. The rotated key can be
    >   used to sign emails for 3 days after the status update, and will automatically change to
    >   `retired` 2 weeks after update. For a smooth key transition, it is recommended to create and
    >   publish a new key pair before signing is disabled for the rotated key.

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`DomainsDkim.updateStatus()`](../../../src/modules/domains/dkim.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)

**DKIM key type declarations**

- [`DomainsDkimKeyStatus`](../../../src/types/domains/dkim-create.ts)

**Update DKIM Key type declarations**

- [`DomainsDkimUpdateStatusOptions`](../../../src/types/domains/dkim-update-status.ts)
