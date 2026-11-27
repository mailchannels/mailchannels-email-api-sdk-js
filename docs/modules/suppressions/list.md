# List

Retrieve suppression entries associated with the specified account. Supports filtering by recipient,
source and creation date range. The response is paginated, with a default limit of `1000` entries
per page and an offset of `0`.

## Usage

### Modular

```ts
import { MailChannelsClient, Suppressions } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const suppressions = new Suppressions(mailchannels)

const { data, error } = await suppressions.list()
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { data, error } = await mailchannels.suppressions.list()
```

## Params

- `options` `SuppressionsListOptions` **optional**: Optional filter options.
  - `recipient` `string` **optional**: The email address of the suppression entry to search for. If
    provided, the search will return the suppression entry associated with this recipient. If not
    provided, the search will return all suppression entries for the account.
  - `source` `"api" | "unsubscribe_link" | "list_unsubscribe" | "hard_bounce" | "spam_complaint"`
    **optional**: The source of the suppression entries to filter by. If not provided, suppression
    entries from all sources will be returned.
    > [!NOTE]
    > Possible values are: `api`, `unsubscribe_link`, `list_unsubscribe`, `hard_bounce`,
    > `spam_complaint`.
  - `createdBefore` `string | Date` **optional**: The date and/or time before which the suppression
    entries were created. Format: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date` object.
  - `createdAfter` `string | Date` **optional**: The date and/or time after which the suppression
    entries were created. Format: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SSZ` or a `Date` object.
  - `limit` `number` **optional**: The maximum number of suppression entries to return. Must be
    between `1` and `1000`. Defaults to `1000`.
  - `offset` `number` **optional**: The number of suppression entries to skip before returning
    results. Defaults to `0`.

## Response

- `data` `SuppressionsListEntry[] | null` **nullable**
  - `createdAt` `string` **guaranteed**
  - `notes` `string` **optional**
  - `recipient` `string` **guaranteed**: The email address that is suppressed.
  - `sender` `string` **optional**
  - `source` `"api" | "unsubscribe_link" | "list_unsubscribe" | "hard_bounce" | "spam_complaint"`
    **guaranteed**
  - `types` `("transactional" | "non-transactional")[]` **guaranteed**

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Suppressions.list()`](../../../src/modules/suppressions/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)

**List type declarations**

- [`SuppressionsSource`](../../../src/types/suppressions/list.ts)
- [`SuppressionsListOptions`](../../../src/types/suppressions/list.ts)
- [`SuppressionsTypes`](../../../src/types/suppressions/create.ts)
- [`SuppressionsListEntry`](../../../src/types/suppressions/list.ts)
- [`SuppressionsListResponse`](../../../src/types/suppressions/list.ts)
