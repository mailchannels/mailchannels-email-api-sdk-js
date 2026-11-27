# Recipient Behaviour

Retrieve recipient behaviour metrics for messages sent from your account, including counts of
unsubscribed events. Supports optional filters for time range, and campaign ID.

## Usage

### Modular

```ts
import { MailChannelsClient, Metrics } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const metrics = new Metrics(mailchannels)

const { data, error } = await metrics.recipientBehaviour()
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.metrics.recipientBehaviour()
```

## Params

- `options` `MetricsOptions` **optional**: Optional filter options.
  - `startTime` `string | Date` **optional**: The beginning of the time range for retrieving
    recipient behaviour metrics (inclusive). Formats: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a
    `Date` object. Defaults to one month ago if not provided.
  - `endTime` `string | Date` **optional**: The end of the time range for retrieving recipient
    behaviour metrics (exclusive). Formats: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date`
    object. Defaults to the current time if not provided.
  - `campaignId` `string` **optional**: The ID of the campaign to filter metrics by. If not
    provided, metrics for all campaigns will be returned.
  - `interval` `"hour" | "day" | "week" | "month"` **optional**: The interval for aggregating
    metrics data. Defaults to `day`.

## Response

- `data` `MetricsRecipientBehaviour | null` **nullable**
  - `buckets` `object` **guaranteed**: A series of metrics aggregations bucketed by time interval
    (e.g. hour, day).
    - `unsubscribeDelivered` `MetricsBucket[]` **guaranteed**
      - `count` `number` **guaranteed**: The number of events or occurrences aggregated within this
        time period.
      - `periodStart` `string` **guaranteed**: The starting date and time of the time period this
        bucket represents.
    - `unsubscribed` `MetricsBucket[]` **guaranteed**
      - `count` `number` **guaranteed**: The number of events or occurrences aggregated within this
        time period.
      - `periodStart` `string` **guaranteed**: The starting date and time of the time period this
        bucket represents.
  - `endTime` `string` **guaranteed**: The end of the time range for retrieving recipient behaviour
    metrics (exclusive).
  - `startTime` `string` **guaranteed**: The beginning of the time range for retrieving recipient
    behaviour metrics (inclusive).
  - `unsubscribeDelivered` `number` **guaranteed**: Count of recipients of delivered messages that
    include at least one of the unsubscribe link or unsubscribe headers. Since the unsubscribe
    feature requires exactly one recipient per message, this count also represents the total number
    of delivered messages.
  - `unsubscribed` `number` **guaranteed**: Count of unsubscribed events by recipients.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Metrics.recipientBehaviour()`](../../../src/modules/metrics/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Shared metrics type declarations**

- [`MetricsOptions`](../../../src/types/metrics/index.ts)
- [`MetricsBucket`](../../../src/types/metrics/index.ts)

**Recipient Behaviour type declarations**

- [`MetricsRecipientBehaviour`](../../../src/types/metrics/recipient-behaviour.ts)
- [`MetricsRecipientBehaviourResponse`](../../../src/types/metrics/recipient-behaviour.ts)
