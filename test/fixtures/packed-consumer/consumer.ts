import { Emails, MailChannels, MailChannelsClient } from "@mailchannels/sdk";

const sdk = new MailChannels("fixture-only-key");

void sdk.emails.queue({
  from: "sender@example.test",
  to: "recipient@example.test",
  subject: "Fixture",
  text: "Fixture"
});

void sdk.emails.send({
  from: "sender@example.test",
  to: "recipient@example.test",
  subject: "Fixture",
  text: "Fixture"
}, true);

const client = new MailChannelsClient("fixture-only-key");
const emails = new Emails(client);

void emails.send({
  from: "sender@example.test",
  to: "recipient@example.test",
  subject: "Fixture",
  text: "Fixture"
  // @ts-expect-error dryRun is boolean, not a string.
}, "true");
