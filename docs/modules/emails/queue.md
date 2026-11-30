# Queue Email

Queues an email message for asynchronous processing and returns immediately with a request ID.

The email will be processed in the background, and you'll receive webhook events for all delivery
status updates (e.g. `dropped`, `processed`, `delivered`, `hard-bounced`). These webhook events are
identical to those sent for the synchronous /send endpoint.

Use this endpoint when you need to send emails without waiting for processing to complete. This can
improve your application's response time, especially when sending to multiple recipients.

## Usage

### Modular

```ts
import { MailChannelsClient, Emails } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const emails = new Emails(mailchannels)

const { data, error } = await emails.queue({
  from: 'from@example.com',
  to: 'to@example.com',
  subject: 'Your subject',
  html: '<p>Your email content</p>',
  text: 'Your email content'
})
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.emails.queue({
  from: 'from@example.com',
  to: 'to@example.com',
  subject: 'Your subject',
  html: '<p>Your email content</p>',
  text: 'Your email content'
})
```

Every supplied email address is validated before sending. If any address in a list is invalid, the
entire send is rejected.

## Params

[Email options](../_parts/emails-send-params.md#options)

## Response

- `data` `object | null` **nullable**
  - `queuedAt` `string` **guaranteed**: ISO 8601 timestamp when the request was queued for
    processing.
  - `requestId` `string` **guaranteed**: Unique identifier for tracking this async request. Will be
    included in all webhook events for this request.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Emails.queue()`](../../../src/modules/emails/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Send type declarations**

- [`EmailsSendRecipient`](../../../src/types/emails/send.ts)
- [`EmailsSendRecipientInput`](../../../src/types/emails/send.ts)
- [`EmailsSendDkim`](../../../src/types/emails/send.ts)
- [`EmailsSendPersonalization`](../../../src/types/emails/send.ts)
- [`EmailsSendAttachment`](../../../src/types/emails/send.ts)
- [`EmailsSendTracking`](../../../src/types/emails/send.ts)
- [`EmailsSendOptionsBase`](../../../src/types/emails/send.ts)
- [`EmailsSendTargetOptions`](../../../src/types/emails/send.ts)
- [`EmailsSendContent`](../../../src/types/emails/send.ts)
- [`EmailsSendOptions`](../../../src/types/emails/send.ts)
- [`EmailsQueueResponse`](../../../src/types/emails/queue.ts)
