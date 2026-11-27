# Volume

Retrieve volume metrics for messages sent from your account, including counts of processed,
delivered and dropped events. Supports optional filters for time range and campaign ID.

## Usage

### Modular

```ts
import { MailChannelsClient, Metrics } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const metrics = new Metrics(mailchannels)

const { data, error } = await metrics.volume()
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.metrics.volume()
```

## Params

- `options` `MetricsOptions` **optional**: Optional filter options.
  - `startTime` `string | Date` **optional**: The beginning of the time range for retrieving message
    volume metrics (inclusive). Formats: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date` object.
    Defaults to one month ago if not provided.
  - `endTime` `string | Date` **optional**: The end of the time range for retrieving message volume
    metrics (exclusive). Formats: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date` object.
    Defaults to the current time if not provided.
  - `campaignId` `string` **optional**: The ID of the campaign to filter metrics by. If not
    provided, metrics for all campaigns will be returned.
  - `interval` `"hour" | "day" | "week" | "month"` **optional**: The interval for aggregating
    metrics data. Defaults to `day`.

## Response

- `data` `MetricsVolume | null` **nullable**
  - `buckets` `object` **guaranteed**: A series of metrics aggregations bucketed by time interval
    (e.g. hour, day).
    - `delivered` `MetricsBucket[]` **guaranteed**
      - `count` `number` **guaranteed**: The number of events or occurrences aggregated within this
        time period.
      - `periodStart` `string` **guaranteed**: The starting date and time of the time period this
        bucket represents.
    - `dropped` `MetricsBucket[]` **guaranteed**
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
  - `dropped` `number` **guaranteed**: Count of messages dropped during the specified time range.
  - `endTime` `string` **guaranteed**: The end of the time range for retrieving message volume
    metrics (exclusive).
  - `processed` `number` **guaranteed**: Count of messages processed during the specified time
    range.
  - `startTime` `string` **guaranteed**: The beginning of the time range for retrieving message
    volume metrics (inclusive).

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Metrics.volume()`](../../../src/modules/metrics/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Shared metrics type declarations**

- [`MetricsOptions`](../../../src/types/metrics/index.ts)
- [`MetricsBucket`](../../../src/types/metrics/index.ts)

**Volume type declarations**

- [`MetricsVolume`](../../../src/types/metrics/volume.ts)
- [`MetricsVolumeResponse`](../../../src/types/metrics/volume.ts)
