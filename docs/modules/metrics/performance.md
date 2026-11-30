# Performance

Retrieve performance metrics for messages sent from your account, including counts of processed,
delivered, hard-bounced, and complained events. Supports optional filters for time range, and
campaign ID.

## Usage

### Modular

```ts
import { MailChannelsClient, Metrics } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const metrics = new Metrics(mailchannels)

const { data, error } = await metrics.performance()
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.metrics.performance()
```

## Params

- `options` `MetricsOptions` **optional**: Optional filter options.
  - `startTime` `string | Date` **optional**: The beginning of the time range for retrieving message
    performance metrics (inclusive). Formats: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date`
    object. Defaults to one month ago if not provided.
  - `endTime` `string | Date` **optional**: The end of the time range for retrieving message
    performance metrics (exclusive). Formats: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date`
    object. Defaults to the current time if not provided.
  - `campaignId` `string` **optional**: The ID of the campaign to filter metrics by. If not
    provided, metrics for all campaigns will be returned.
  - `interval` `"hour" | "day" | "week" | "month"` **optional**: The interval for aggregating
    metrics data. Defaults to `day`.

## Response

- `data` `MetricsPerformance | null` **nullable**
  - `bounced` `number` **guaranteed**: Count of messages hard-bounced during the specified time
    range.
  - `complained` `number` **guaranteed**: Count of messages complained during the specified time
    range.
  - `buckets` `object` **guaranteed**: A series of metrics aggregations bucketed by time interval
    (e.g. hour, day).
    - `bounced` `MetricsBucket[]` **guaranteed**
      - `count` `number` **guaranteed**: The number of events or occurrences aggregated within this
        time period.
      - `periodStart` `string` **guaranteed**: The starting date and time of the time period this
        bucket represents.
    - `complained` `MetricsBucket[]` **guaranteed**
      - `count` `number` **guaranteed**: The number of events or occurrences aggregated within this
        time period.
      - `periodStart` `string` **guaranteed**: The starting date and time of the time period this
        bucket represents.
    - `delivered` `MetricsBucket[]` **guaranteed**
      - `count` `number` **guaranteed**: The number of events or occurrences aggregated within this
        time period.
      - `periodStart` `string` **guaranteed**: The starting date and time of the time period this
        bucket represents.
    - `processed` `MetricsBucket[]` **guaranteed**
      - `count` `number` **guaranteed**: The number of events or occurrences aggregated within this
        time period.
      - `periodStart` `string` **guaranteed**: The starting date and time of the time period this
        bucket represents.
  - `delivered` `number` **guaranteed**: Count of messages delivered during the specified time
    range.
  - `endTime` `string` **guaranteed**: The end of the time range for retrieving message performance
    metrics (exclusive).
  - `processed` `number` **guaranteed**: Count of messages processed during the specified time
    range.
  - `startTime` `string` **guaranteed**: The beginning of the time range for retrieving message
    performance metrics (inclusive).

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Metrics.performance()`](../../../src/modules/metrics/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Shared metrics type declarations**

- [`MetricsOptions`](../../../src/types/metrics/index.ts)
- [`MetricsBucket`](../../../src/types/metrics/index.ts)

**Performance type declarations**

- [`MetricsPerformance`](../../../src/types/metrics/performance.ts)
- [`MetricsPerformanceResponse`](../../../src/types/metrics/performance.ts)
