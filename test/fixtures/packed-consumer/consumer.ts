import { MailChannels, MailChannelsClient } from "@mailchannels/sdk";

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

void client.post<{ ok: boolean }>("/fixture", {
  query: { test: true },
  onResponse ({ response }) {
    const status: number = response.status;
    void status;
  }
});

void sdk.emails.send({
  from: "sender@example.test",
  to: "recipient@example.test",
  subject: "Fixture",
  text: "Fixture"
  // @ts-expect-error dryRun is boolean, not a string.
}, "true");
