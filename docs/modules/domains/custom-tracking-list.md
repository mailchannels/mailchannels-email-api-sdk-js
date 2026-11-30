# List Custom Tracking Domains

Retrieve all custom tracking domains registered under your account. Optional filters include domain
name, status, scope, limit and offset.

## Usage

### Modular

```ts
import { MailChannelsClient, Domains } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const domains = new Domains(mailchannels)

const { data, error } = await domains.customTracking.list({
  status: 'active'
})
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.domains.customTracking.list({
  status: 'active'
})
```

## Params

- `options` `DomainsCustomTrackingListOptions` **optional**: Optional filter options.
  - `name` `string` **optional**: Filter by custom tracking domain label.
  - `status` `"active" | "disabled"` **optional**: Filter by status.
  - `scope` `DomainsCustomTrackingScope` **optional**: Filter by scope (`click`, `open`,
    `unsubscribe`).
  - `limit` `number` **optional**: Maximum number of domains to return (1–1000). Default: 100.
  - `offset` `number` **optional**: Number of domains to skip before returning results. Default: 0.

## Response

- `data` `object | null` **nullable**: List of custom tracking domains matching the filter. Empty if
  no domains match the filter.
  - `customTrackingDomains` `DomainsCustomTrackingDomain[]` **guaranteed**: List of custom tracking
    domains matching the filter criteria.
    - `name` `string` **guaranteed**: The label for this custom tracking domain.
    - `hostname` `string` **guaranteed**: The registered domain hostname.
    - `scope` `DomainsCustomTrackingScope` **guaranteed**: The event type this domain handles
      (`click`, `open`, `unsubscribe`).
    - `status` `"active" | "disabled"` **guaranteed**: Current status of the custom tracking domain.
    - `createdAt` `string` **guaranteed**: ISO 8601 timestamp when the domain was registered.
  - `total` `number` **guaranteed**: Total number of custom tracking domains.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`DomainsCustomTracking.list()`](../../../src/modules/domains/custom-tracking.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Custom Tracking Domain type declarations**

- [`DomainsCustomTrackingScope`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingDomain`](../../../src/types/domains/custom-tracking-create.ts)

**List Custom Tracking Domains response type declarations**

- [`DomainsCustomTrackingListOptions`](../../../src/types/domains/custom-tracking-list.ts)
- [`DomainsCustomTrackingListResponse`](../../../src/types/domains/custom-tracking-list.ts)
