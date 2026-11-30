# Create

Creates suppression entries for the specified account. Parent accounts can create suppression
entries for all associated sub-accounts. If `types` is not provided, it defaults to
`non-transactional`. The operation is atomic, meaning all entries are successfully added or none are
added if an error occurs.

## Usage

### Modular

```ts
import { MailChannelsClient, Suppressions } from '@mailchannels/sdk'

const mailchannels = new MailChannelsClient('your-api-key')
const suppressions = new Suppressions(mailchannels)

const { success, error } = await suppressions.create(
  [
    {
      notes: 'test',
      recipient: 'name@example.com',
      types: ['transactional']
    }
  ],
  { addToSubAccounts: false }
)
```

### Full

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')

const { success, error } = await mailchannels.suppressions.create(
  [
    {
      notes: 'test',
      recipient: 'name@example.com',
      types: ['transactional']
    }
  ],
  { addToSubAccounts: false }
)
```

## Params

- `entries` `SuppressionsCreateEntry[]` **required**: The total number of suppression entries to
  create, for the parent and/or its sub-accounts, must not exceed `1000`.
  - `notes` `string` **optional**: Must be less than `1024` characters.
  - `recipient` `string` **required**: The email address to suppress. Must be a valid email address
    format and less than `255` characters.
  - `types` `("transactional" | "non-transactional")[]` **optional**: An array of types of
    suppression to apply to the recipient. If not provided, it defaults to `["non-transactional"]`.
    > [!NOTE]
    > Possible type values are: `transactional`, `non-transactional`.
- `options` `Omit<SuppressionsCreateOptions, "entries">` **optional**: The options of the
  suppression entries to create.
  - `addToSubAccounts` `boolean` **optional**: If `true`, the parent account creates suppression
    entries for all associated sub-accounts. This field is only applicable to parent accounts.
    Sub-accounts cannot create entries for other sub-accounts.

## Response

- `success` `boolean` **guaranteed**: Whether the operation was successful.

[Error response](../_parts/error-response.md)

## Type declarations

**Signature**

- [`Suppressions.create()`](../../../src/modules/suppressions/index.ts)

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)

**Create type declarations**

- [`SuppressionsTypes`](../../../src/types/suppressions/create.ts)
- [`SuppressionsCreateOptions`](../../../src/types/suppressions/create.ts)
- [`SuppressionsCreateEntry`](../../../src/types/suppressions/create.ts)
