# Update Custom Tracking Domain

Update an existing custom tracking domain by its hostname and scope. Supports updating the custom
tracking domain's name or toggling its active status.

## Usage

### Modular

```ts
import { MailChannelsClient, Domains } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const domains = new Domains(mailchannels)

const { data, error } = await domains.customTracking.update('click.example.com', 'click', {
  name: 'newclickname',
  status: 'active'
})

if (error) {
  throw new Error(error.message)
}

if (data.dnsSetupRequired) {
  // DNS setup required fields available here
} else {
  // Domain fields available here
}
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.domains.customTracking.update(
  'click.example.com',
  'click',
  {
    name: 'newclickname',
    status: 'active'
  }
)

if (error) {
  throw new Error(error.message)
}

if (data.dnsSetupRequired) {
  // DNS setup required fields available here
} else {
  // Domain fields available here
}
```

## Params

- `hostname` `string` **required**: The hostname of the custom tracking domain to update.
- `scope` `DomainsCustomTrackingScope` **required**: The scope of the custom tracking domain to
  update (`click`, `open`, `unsubscribe`).
- `options` `DomainsCustomTrackingUpdateOptions` **required**: The options for updating the custom
  tracking domain.
  - `name` `string` **optional**: New label for this custom tracking domain.
    > [!IMPORTANT]
    > Maximum length is `64` characters. Must match the pattern `^[a-z0-9-]+$`.
  - `status` `"active" | "disabled"` **optional**: New status. Re-activation requires DNS
    verification — add the TXT record and CNAME record described in the response body, then retry.

## Response

- `data` `DomainsCustomTrackingWithDnsSetupRequired | null` **nullable**: The updated domain or DNS
  verification info when pending.
  - When DNS setup is complete:
    - `dnsSetupRequired` `false` **guaranteed**: Whether DNS setup is required for this domain.
    - `name` `string` **guaranteed**: The label for this custom tracking domain.
    - `hostname` `string` **guaranteed**: The registered domain hostname.
    - `scope` `DomainsCustomTrackingScope` **guaranteed**: The event type this domain handles
      (`click`, `open`, `unsubscribe`).
    - `status` `"active" | "disabled"` **guaranteed**: Current status of the custom tracking domain.
    - `createdAt` `string` **guaranteed**: ISO 8601 timestamp when the domain was registered.
  - When DNS setup is required:
    - `dnsSetupRequired` `true` **guaranteed**: Whether DNS setup is required for this domain.
    - `token` `string` **optional**: UUID v4 nonce; also the TXT record value to set. Present only
      when TXT ownership verification is pending.
    - `txtRecordName` `string` **optional**: Fully-qualified DNS TXT record name to add. Present
      only when TXT ownership verification is pending.
    - `txtRecordValue` `string` **optional**: Value for the DNS TXT record. Present only when TXT
      ownership verification is pending.
    - `instructions` `string` **optional**: Human-readable guidance for the DNS records that must be
      in place before retrying.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`DomainsCustomTracking.update()`](../../../src/modules/domains/custom-tracking.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Custom Tracking Domain type declarations**

- [`DomainsCustomTrackingScope`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingDomain`](../../../src/types/domains/custom-tracking-create.ts)

**Update Custom Tracking Domain type declarations**

- [`DomainsCustomTrackingUpdateOptions`](../../../src/types/domains/custom-tracking-update.ts)
- [`DomainsCustomTrackingDnsSetupRequired`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingWithDnsSetupRequired`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingUpdateResponse`](../../../src/types/domains/custom-tracking-update.ts)
