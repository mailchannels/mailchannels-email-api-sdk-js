# Usage

Retrieves usage statistics during the current billing period.

## Usage

### Modular

```ts
import { MailChannelsClient, Metrics } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const metrics = new Metrics(mailchannels)

const { data, error } = await metrics.usage()
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.metrics.usage()
```

## Response

- `data` `MetricsUsageResponse | null` **nullable**
  - `endDate` `string` **optional**: The end date of the current billing period (ISO 8601 format).
  - `startDate` `string` **optional**: The start date of the current billing period (ISO 8601
    format).
  - `total` `number` **guaranteed**: The total usage for the current billing period.
  - `monthlyLimit` `number` **guaranteed**: The effective monthly limit for the current billing
    period. A limit of zero means the account cannot send any messages. For sub-accounts with no
    explicit limit set (i.e., -1), the monthly limit for the parent account is returned.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Metrics.usage()`](../../../src/modules/metrics/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Usage type declarations**

- [`MetricsUsageResponse`](../../../src/types/metrics/usage.ts)
