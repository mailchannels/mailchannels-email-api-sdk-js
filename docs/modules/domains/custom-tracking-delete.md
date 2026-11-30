# Delete Custom Tracking Domain

Permanently delete an existing custom tracking domain for the given hostname and scope. The domain
can be re-registered if needed.

> [!WARNING]
> Any tracking links or unsubscribe URLs in previously sent emails using this domain will stop
> working immediately.

## Usage

### Modular

```ts
import { MailChannelsClient, Domains } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const domains = new Domains(mailchannels)

const { success, error } = await domains.customTracking.delete('click.example.com', 'click')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.domains.customTracking.delete(
  'click.example.com',
  'click'
)
```

## Params

- `hostname` `string` **required**: The hostname of the custom tracking domain to delete.
- `scope` `DomainsCustomTrackingScope` **required**: The scope of the custom tracking domain to
  delete (`click`, `open`, `unsubscribe`).

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`DomainsCustomTracking.delete()`](../../../src/modules/domains/custom-tracking.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)

**Custom Tracking Domain type declarations**

- [`DomainsCustomTrackingScope`](../../../src/types/domains/custom-tracking-create.ts)
