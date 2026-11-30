# Delete

Deletes suppression entry associated with the account based on the specified recipient and source.

## Usage

### Modular

```ts
import { MailChannelsClient, Suppressions } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const suppressions = new Suppressions(mailchannels)

const { success, error } = await suppressions.delete('name@example.com', 'api')
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.suppressions.delete('name@example.com', 'api')
```

## Params

- `recipient` `string` **required**: The email address of the suppression entry to delete.
- `source`
  `"api" | "unsubscribe_link" | "list_unsubscribe" | "hard_bounce" | "spam_complaint" | "all"`
  **optional**: Optional. The source of the suppression entry to be deleted. If source is not
  provided, it defaults to `api`. If source is set to `all`, all suppression entries related to the
  specified recipient will be deleted.
  > [!NOTE]
  > Possible values are: `api`, `unsubscribe_link`, `list_unsubscribe`, `hard_bounce`,
  > `spam_complaint`, `all`

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Suppressions.delete()`](../../../src/modules/suppressions/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)

**Delete type declarations**

- [`SuppressionsSource`](../../../src/types/suppressions/list.ts)
