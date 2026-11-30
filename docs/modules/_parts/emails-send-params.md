# Email send parameters

## Options

- `options` `EmailsSendOptions` **required**: Send options `EmailsSendOptions`.
  - `attachments` `(EmailsSendAttachment | Promise<EmailsSendAttachment>)[]` **optional**: An array
    of attachments to be sent with the email.
    - `content` `string` **required**: The attachment data, encoded in Base64.
    - `filename` `string` **required**: The name of the attachment file.
    - `type` `string` **optional**: The MIME type of the attachment.
    - `contentId` `string` **optional**: A unique identifier for this attachment. When set, the
      attachment is embedded inline in the message body (`Content-Disposition: inline`) instead of
      offered as a downloadable attachment, and can be referenced from HTML content via a `cid:`
      URI, e.g. `<img src="cid:logo123">` refers to an attachment with content_id: `logo123`. (RFC
      2392). Must be unique across all attachments in the request. Max length is 255 characters.
    > [!IMPORTANT]
    > Usage notes:
    >
    > - Multiple attachments can be included in a single email.
    > - Maximum of `1000` attachments per email.
    > - Combined size limit (attachments + email content) is `30MB`.
    > - Base64 encoding is required for all attachment content.
  - `campaignId` `string` **optional**: The campaign identifier. If specified, this ID will be
    included in all relevant webhooks. It can be up to 48 UTF-8 characters long and must not contain
    spaces.
  - `bcc` `EmailsSendRecipient[] | EmailsSendRecipient | string[] | string` **optional**: The BCC
    recipients of the email.
  - `cc` `EmailsSendRecipient[] | EmailsSendRecipient | string[] | string` **optional**: The CC
    recipients of the email.
  - `dkim` `object` **optional**: The DKIM settings for the email.
    - `domain` `string` **required**: The domain to sign the email with.
    - `privateKey` `string` **optional**: The private key to sign the email with. Can be undefined
      if the domain has an active DKIM key.
    - `selector` `string` **required**: The DKIM selector to use.
  - `envelopeFrom` `EmailsSendRecipient | string` **optional**: Optional envelope sender address. If
    not set, the envelope sender defaults to the `from.email` field. Can be overridden
    per-personalization. Only the email portion is used; the name field is ignored.
  - `from` `EmailsSendRecipient | string` **required**: The sender of the email.
  - `headers` `Record<string, string>` **optional**: An object containing key-value pairs, where
    both keys (header names) and values must be strings. These pairs represent custom headers to be
    substituted.
    > [!IMPORTANT]
    > Please note the following restrictions and behavior:
    >
    > - **Reserved headers**: The following headers cannot be modified: `Authentication-Results`,
    >   `BCC`, `CC`, `Content-Transfer-Encoding`, `Content-Type`, `DKIM-Signature`, `From`,
    >   `Message-ID`, `Received`, `Reply-To`, `Subject`, `To`.
    > - **Header precedence**: If a header is defined in both the personalizations object and the
    >   root headers, the value from personalizations will be used.
    > - **Case sensitivity**: Headers are treated as case-insensitive. If multiple headers differ
    >   only by case, only one will be used, with no guarantee of which one.
    > - **Size limit**: The combined size of header names and values, in bytes, must not exceed 5
    >   KB. This applies to the merged headers that actually apply to each personalization (root
    >   headers plus that personalization's own overrides), not to the root and personalization
    >   headers checked independently. Requests exceeding it are rejected.
  - `to` `EmailsSendRecipient[] | EmailsSendRecipient | string[] | string` **required**: The
    recipients of the email.
  - `tracking` `EmailsSendTracking` **optional**: Adjust open and click tracking for the message.
    - `click` `object` **optional**: Click tracking settings.
      - `customDomainName` `string` **optional**: The name of a configured active click tracking
        domain. When specified, click tracking links will use this domain instead of the default
        MailChannels domain. The domain must be registered in your account and have an active
        status.
      - `enable` `boolean` **optional**: Enable click tracking.
    - `open` `object` **optional**: Open tracking settings.
      - `customDomainName` `string` **optional**: The name of a configured active open tracking
        domain. When specified, the open tracking pixel will use this domain instead of the default
        MailChannels domain. The domain must be registered in your account and have an active
        status.
      - `enable` `boolean` **optional**: Enable open tracking.
    > [!NOTE]
    > Tracking for your messages requires a
    > [subscription](https://www.mailchannels.com/pricing/#for_devs) that supports open and click
    > tracking.
    >
    > Only links (`<a>` tags) meeting all of the following conditions are processed for click
    > tracking:
    >
    > - The URL is non-empty.
    > - The URL starts with `http` or `https`.
    > - The link does not have a `clicktracking` attribute set to `off`.
  - `replyTo` `EmailsSendRecipient | string` **optional**: The reply-to address of the email.
  - `subject` `string` **required**: The subject of the email.
  - `html` `string` **optional**: The HTML content of the email.
  - `text` `string` **optional**: The plain text content of the email.
    > [!TIP]
    > Including a plain text version of your email ensures that all recipients can read your
    > message, including those with email clients that lack HTML support.
    >
    > You can use the [`html-to-text`](https://www.npmjs.com/package/html-to-text) package to
    > convert your HTML content to plain text.
  - `content` `EmailsSendContent[]` **optional**: Send the body of your message in multiple
    different formats. The recipient's email client will render the message using the content type
    that best fits their environment.
    - `type` `string` **required**: The MIME type of the content you are including in your email.
    - `value` `string` **required**: The actual content of the specified MIME type that you are
      including in the message.
      > [!WARNING]
      > Cannot contain a `text/html` entry when `html` is set, or a `text/plain` entry when `text`
      > is set.
    > [!NOTE]
    > For more information about sending emails with multiple content parts, see the
    > [MailChannels documentation](https://docs.mailchannels.com/email-api/content-types).
    <!---->
    > [!IMPORTANT]
    > Either `html`, `text`, or `content` must be provided.
  - `template` `EmailsSendTemplate` **optional**: Template configuration for rendering email content
    with a template engine.
    - `type` `EmailsSendTemplateType` **required**: The template type of the content
    - `data` `Record<string, EmailsSendTemplateValue>` **optional**: Template variables, overridable
      per-personalization. An object containing key-value pairs of variables to set for template
      rendering.
    > [!IMPORTANT]
    > Keys must be strings, and values can be one of the following types:
    >
    > - string
    > - number
    > - boolean
    > - list, whose values are all of permitted types
    > - map, whose keys must be strings, and whose values are all of permitted types
  - `personalizations` `EmailsSendPersonalization[]` **optional**: Explicit personalization objects
    for advanced payloads with multiple recipient groups or per-personalization overrides.
  - `transactional` `boolean` **optional**: Mark these messages as transactional or
    non-transactional. In order for a message to be marked as non-transactional, it must have
    exactly one recipient per personalization, and it must be DKIM signed. 400 Bad Request will be
    returned if there are more than one recipient in any personalization for non-transactional
    messages. If a message is marked as non-transactional, it changes the sending process as
    follows: List-Unsubscribe and List-Unsubscribe-Post headers will be added, unless you supply
    your own List-Unsubscribe header, in which case yours is used and neither is added.
  - `unsubscribe` `object` **optional**: Settings to customize the unsubscribe experience for the
    message.
    - `customDomainName` `string` **optional**: The name of a configured active unsubscribe tracking
      domain. When specified, unsubscribe links will use this domain instead of the default
      MailChannels domain. The domain must be registered in your account and have an active status.

## Dry run

- `dryRun` `boolean` **optional**: When set to `true`, the email will not be sent. Instead, the
  fully rendered message will be returned in the `data.rendered` property of the response.
  > [!TIP]
  > Use `dryRun` to test your email message before sending it.
