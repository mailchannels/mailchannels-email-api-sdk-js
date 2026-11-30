# List DKIM Keys

Search for DKIM keys by domain, with optional filters. If selector is provided, at most one key will
be returned.

## Usage

### Modular

```ts
import { MailChannelsClient, Domains } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const domains = new Domains(mailchannels)

const { data, error } = await domains.dkim.list('example.com', {
  includeDnsRecord: true
})
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.domains.dkim.list('example.com', {
  includeDnsRecord: true
})
```

## Params

- `domain` `string` **required**: The domain to get the DKIM keys for.
- `options` `DomainsDkimListOptions` **optional**: Optional filter options.
  - `selector` `string` **optional**: Selector to filter keys by. Must be a maximum of 63
    characters.
  - `status` `"active" | "revoked" | "retired" | "rotated"` **optional**: Status to filter keys by.
    > [!TIP]
    > Possible values: `active`, `revoked`, `retired`, `rotated`.
  - `offset` `number` **optional**: Number of results to skip from the start. Must be a positive
    integer. Defaults to `0`.
  - `limit` `number` **optional**: Maximum number of keys to return. Maximum is `100` and minimum is
    `1`. Defaults to `10`.
  - `includeDnsRecord` `boolean` **optional**: If `true`, includes the suggested DKIM DNS record for
    each returned key. Defaults to `false`.

## Response

- `data` `Optional<DomainsDkimKey, "dnsRecords">[] | null` **nullable**: List of keys matching the
  filter. Empty if no keys match the filter.
  - `algorithm` `string` **guaranteed**: Algorithm used for the key pair.
  - `createdAt` `string` **optional**: Timestamp when the key pair was created.
  - `dnsRecords` `object[]` **optional**: Suggested DNS records for the DKIM key. Only included if
    `includeDnsRecord` is `true`.
    - `name` `string` **guaranteed**
    - `type` `string` **guaranteed**
    - `value` `string` **guaranteed**
  - `domain` `string` **guaranteed**: Domain associated with the key pair.
  - `gracePeriodExpiresAt` `string` **optional**: UTC timestamp after which you can no longer use
    the rotated key for signing.
  - `length` `1024 | 2048 | 3072 | 4096` **guaranteed**: Key length in bits.
  - `publicKey` `string` **guaranteed**
  - `retiresAt` `string` **optional**: UTC timestamp when a rotated key pair is retired.
  - `selector` `string` **guaranteed**: Selector assigned to the key pair.
  - `status` `"active" | "revoked" | "retired" | "rotated"` **guaranteed**: Status of the key.
  - `statusModifiedAt` `string` **optional**: Timestamp when the key was last modified.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`DomainsDkim.list()`](../../../src/modules/domains/dkim.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**DKIM key type declarations**

- [`DomainsDkimKeyStatus`](../../../src/types/domains/dkim-create.ts)
- [`DomainsDkimKey`](../../../src/types/domains/dkim-create.ts)

**List DKIM Keys type declarations**

- [`DomainsDkimListOptions`](../../../src/types/domains/dkim-list.ts)
- [`Optional`](../../../src/types/domains/dkim-list.ts)
- [`DomainsDkimListResponse`](../../../src/types/domains/dkim-list.ts)
