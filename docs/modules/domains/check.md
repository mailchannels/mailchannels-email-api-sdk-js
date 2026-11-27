# Check Domain

_DKIM, SPF & Domain Lockdown Check_

Validates a domain's email authentication setup by retrieving its DKIM, SPF, and Domain Lockdown
status. This method checks whether the domain is properly configured for secure email delivery.

## Usage

### Modular

```ts
import { MailChannelsClient, Domains } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const domains = new Domains(mailchannels)

const { data, error } = await domains.check('example.com', {
  dkim: {
    domain: 'example.com',
    selector: 'your-dkim-selector',
    privateKey: 'your-dkim-private-key'
  },
  senderId: 'your-sender-id'
})
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.domains.check('example.com', {
  dkim: {
    domain: 'example.com',
    selector: 'your-dkim-selector',
    privateKey: 'your-dkim-private-key'
  },
  senderId: 'your-sender-id'
})
```

## Params

- `domain` `string` **required**: Domain used for sending emails. If `dkim` settings are not
  provided, or `dkim` settings are provided with no `domain`, the stored dkim settings for this
  domain will be used.
- `options` `DomainsCheckOptions` **optional**: Check domain options.
  - `dkim` `DomainsCheckDkim[] | DomainsCheckDkim` **optional**: The DKIM settings for the domain.
    - `domain` `string` **optional**: The DKIM domain to sign the email with.
    - `privateKey` `string` **optional**: The DKIM private key to sign the email with. Encoded in
      Base64.
    - `selector` `string` **optional**: The DKIM selector to use.
    > [!TIP]
    > The absence or presence of these fields affects how DKIM settings are validated:
    >
    > 1. If `domain`, `selector`, and `privateKey` are all present, verify using the provided
    >    domain, selector, and key.
    > 2. If `domain` and `selector` are present, use the stored private key for the given domain and
    >    selector.
    > 3. If only `domain` is present, use all stored keys for the given domain.
    > 4. If none are present, use all stored keys for the `domain` provided in the domain field of
    >    the request.
    > 5. If `privateKey` is present, `selector` must be present.
    > 6. If `selector` is present and `domain` is not, the domain will be taken from the domain
    >    field of the request.
  - `envelopeFromDomain` `string` **optional**: Optional envelope-from domain. During message
    delivery, SPF and Domain Lockdown verification are evaluated against the envelope sender domain.
    If your envelope-from domain differs from the domain used for sending messages, provide it here
    to ensure both checks are run against the correct domain. Otherwise, SPF or Domain Lockdown
    failures may cause message delivery to fail.
  - `senderId` `string` **optional**: Used exclusively for
    [Domain Lockdown](https://docs.mailchannels.com/email-api/domain-lockdown) verification. If
    you're not using senderid to associate your domain with your account, you can disregard this
    field.
    > [!NOTE]
    > Your `senderId` is the `X-MailChannels-Sender-Id` header value in emails sent via
    > MailChannels.

## Response

- `data` `object | null` **nullable**: The results of the domain checks.
  - `dkim` `object[]` **guaranteed**
    - `domain` `string` **guaranteed**
    - `keyStatus` `"active" | "revoked" | "retired" | "provided" | "rotated"` **guaranteed**: The
      human readable status of the DKIM key used for verification.
    - `selector` `string` **guaranteed**
    - `reason` `string` **optional**: A human-readable explanation of DKIM check.
    - `verdict` `"passed" | "failed"` **guaranteed**
  - `domainLockdown` `object` **guaranteed**
    - `reason` `string` **optional**: A human-readable explanation of Domain Lockdown check.
    - `verdict` `"passed" | "failed"` **guaranteed**
  - `senderDomain` `object` **guaranteed**: These results are here to help avoid
    [SDNF](https://docs.mailchannels.com/email-api/troubleshooting#550-5-1-2-sdnf-sender-domain-not-found)
    (Sender Domain Not Found) blocks. For messages not to get blocked by SDNF, we require either an
    MX or A record to exist for the sender domain.
    - `a` `object` **guaranteed**
      - `reason` `string` **optional**: A human-readable explanation of A record check.
      - `verdict` `"passed" | "failed"` **guaranteed**
    - `mx` `object` **guaranteed**
      - `reason` `string` **optional**: A human-readable explanation of MX record check.
      - `verdict` `"passed" | "failed"` **guaranteed**
  - `spf` `object` **guaranteed**
    - `reason` `string` **optional**: A human-readable explanation of SPF check.
    - `spfRecord` `string` **optional**: The SPF record that was used for the check.
    - `spfRecordError` `string` **optional**: Error message if the SPF record lookup failed.
    - `verdict`
      `"passed" | "failed" | "soft failed" | "temporary error" | "permanent error" | "neutral" | "none" | "unknown"`
      **guaranteed**
  - `references` `string[]` **optional**

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Domains.check()`](../../../src/modules/domains/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**DKIM key type declarations**

- [`DomainsDkimKeyStatus`](../../../src/types/domains/dkim-create.ts)
- [`DomainsDkimKey`](../../../src/types/domains/dkim-create.ts)

**Check Domain type declarations**

- [`DomainsCheckDkim`](../../../src/types/domains/check.ts)
- [`DomainsCheckOptions`](../../../src/types/domains/check.ts)
- [`DomainsCheckVerdict`](../../../src/types/domains/check.ts)
- [`DomainsCheckResponse`](../../../src/types/domains/check.ts)
