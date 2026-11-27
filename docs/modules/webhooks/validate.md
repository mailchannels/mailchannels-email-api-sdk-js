# Validate

Validates whether your enrolled webhook(s) respond with an HTTP `2xx` status code. Sends a test
request to each webhook containing your customer handle, a hardcoded event type (`test`), a
hardcoded sender email (`test@mailchannels.com`), a timestamp, a request ID (provided or generated),
and an SMTP ID. The response includes the HTTP status code and body returned by each webhook.

## Usage

### Modular

```ts
import { MailChannelsClient, Webhooks } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const webhooks = new Webhooks(mailchannels)

const { data, error } = await webhooks.validate('optional-request-id')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.webhooks.validate('optional-request-id')
```

## Params

- `requestId` `string` **optional**: Optional identifier in the webhook payload. If not provided, a
  value will be automatically generated.
  > [!NOTE]
  > The request id must not exceed 28 characters.

## Response

- `data` `object | null` **nullable**
  - `allPassed` `boolean` **guaranteed**: Indicates whether all webhook validations passed
  - `results` `object[]` **guaranteed**: Detailed results for each tested webhook, including whether
    it returned a 2xx status code, along with its response status code and body.
    - `result` `"passed" | "failed"` **guaranteed**: Indicates whether the webhook responded with a
      2xx HTTP status code.
    - `webhook` `string` **guaranteed**: The webhook that was validated.
    - `response` `object | null` **nullable**: The HTTP response returned by the webhook, including
      status code and response body. A null value indicates no response was received. Possible
      reasons include timeouts, connection failures, or other network-related issues.
      - `body` `string` **optional**: Response body from webhook. Returns an error if unprocessable
        or too large.
      - `status` `number` **guaranteed**: HTTP status code returned by the webhook.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Webhooks.validate()`](../../../src/modules/webhooks/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**Validate type declarations**

- [`WebhooksValidateResponse`](../../../src/types/webhooks/validate.ts)
