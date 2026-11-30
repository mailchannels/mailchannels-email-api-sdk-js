# Senders

Retrieves a list of senders, either sub-accounts or campaigns, with their associated message
metrics. Sorted by total # of sent messages (processed + dropped). Supports optional filter for time
range, and optional settings for limit, offset, and sort order. Note: senders without any messages
in the given time range will not be included in the results. The default time range is from one
month ago to now, and the default sort order is descending.

## Usage

### Modular

```ts
import { MailChannelsClient, Metrics } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const metrics = new Metrics(mailchannels)

const { data, error } = await metrics.senders('campaigns')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.metrics.senders('campaigns')
```

## Params

- `type` `MetricsSendersType` **required**: The type of senders to retrieve metrics for. Can be
  either `sub-accounts` or `campaigns`.
- `options` `MetricsSendersOptions` **optional**: Optional filter options.
  - `startTime` `string | Date` **optional**: The beginning of the time range for retrieving top
    senders metrics (inclusive). Formats: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date` object.
    Defaults to one month ago if not provided.
  - `endTime` `string | Date` **optional**: The end of the time range for retrieving top senders
    metrics (exclusive). Formats: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date` object.
    Defaults to the current time if not provided.
  - `limit` `number` **optional**: The maximum number of senders to return. Possible values are 1
    to 1000. Defaults to 10 if not provided.
  - `offset` `number` **optional**: The number of senders to skip before returning results. Defaults
    to 0 if not provided.
  - `sortOrder` `"asc" | "desc"` **optional**: The order in which to sort the results, based on
    total messages (processed + dropped). Defaults to `desc` if not provided.

## Response

- `data` `MetricsSenders | null` **nullable**
  - `endTime` `string` **guaranteed**
  - `limit` `number` **guaranteed**
  - `offset` `number` **guaranteed**
  - `senders` `object[]` **guaranteed**
    - `bounced` `number` **guaranteed**
    - `delivered` `number` **guaranteed**
    - `dropped` `number` **guaranteed**
    - `name` `string` **guaranteed**
    - `processed` `number` **guaranteed**
  - `startTime` `string` **guaranteed**
  - `total` `number` **guaranteed**: The total number of senders in this category that sent messages
    in the given time range.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Metrics.senders()`](../../../src/modules/metrics/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Shared metrics type declarations**

- [`MetricsOptions`](../../../src/types/metrics/index.ts)

**Senders type declarations**

- [`MetricsSendersType`](../../../src/types/metrics/senders.ts)
- [`MetricsSendersOptions`](../../../src/types/metrics/senders.ts)
- [`MetricsSenders`](../../../src/types/metrics/senders.ts)
- [`MetricsSendersResponse`](../../../src/types/metrics/senders.ts)
