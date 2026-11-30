import assert from "node:assert/strict";

let attempts = 0;
globalThis.fetch = async (url, options) => {
  attempts++;
  assert.equal(new URL(url).pathname, "/tx/v1/send-async");
  assert.equal(new Headers(options.headers).get("X-API-Key"), "fixture-only-key");
  return new Response(
    JSON.stringify({ request_id: "fixture-request", queued_at: "2026-10-07T00:00:00Z" }),
    { status: 202, headers: { "Content-Type": "application/json" } }
  );
};

const { MailChannels } = await import("@mailchannels/sdk");
const client = new MailChannels("fixture-only-key");
const result = await client.emails.queue({
  from: "sender@example.test",
  to: "recipient@example.test",
  subject: "Fixture",
  text: "Fixture"
});

assert.equal(result.error, null);
assert.equal(result.data.requestId, "fixture-request");
assert.equal(attempts, 1);
