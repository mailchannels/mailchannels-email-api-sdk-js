import { afterEach, describe, expect, it, vi } from "vitest";
import { generateKeyPairSync, subtle } from "node:crypto";
import { Buffer } from "node:buffer";
import type { MailChannelsClient } from "~/client";
import { Webhooks } from "~/modules/webhooks";
import { stripPemHeaders } from "~/internal/strip-pem-headers";
import { DEFAULT_MAX_AGE, ED25519, HMAC_SHA256, encoder } from "~/internal/webhook-validator";
import type { WebhooksVerifyOptions, WebhooksVerifyResponse } from "~/types/webhooks/verify";
import type { WebhookEventReceived } from "~/types/webhooks/internal";

const generateTestingKeys = () => {
  const ed25519Keys = generateKeyPairSync("ed25519", {
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" }
  });

  return { ed25519Keys };
};

const body = [
  {
    customer_handle: "test_handle",
    email: "test@mailchannels.com",
    timestamp: 1779218950,
    smtp_id: "<test_id=@tx.mailchannels.net>",
    event: "test",
    request_id: "test_id"
  },
  {
    email: "test@mailchannels.com",
    event: "processed",
    customer_handle: "test_handle",
    campaign_id: "test_campaign",
    recipients: ["recipient@test.com"],
    timestamp: 1778959788
  },
  {
    email: "test@mailchannels.com",
    event: "open",
    customer_handle: "test_handle",
    timestamp: 1778959788,
    user_agent: "Test User Agent",
    ip: "0.0.0.0"
  },
  {
    email: "test@mailchannels.com",
    event: "click",
    customer_handle: "test_handle",
    timestamp: 1778959788,
    user_agent: "Test User Agent",
    ip: "0.0.0.0",
    url: "https://example.com"
  },
  {
    email: "test@mailchannels.com",
    event: "hard-bounced",
    customer_handle: "test_handle",
    timestamp: 1778959788,
    status: "5.1.1",
    reason: "User does not exist"
  }
] satisfies WebhookEventReceived[];

const rawBody = JSON.stringify(body);
const { ed25519Keys } = generateTestingKeys();

const privateKeyBuffer = Buffer.from(stripPemHeaders(ed25519Keys.privateKey), "base64");
const privateKey = await subtle.importKey("pkcs8", privateKeyBuffer, ED25519, false, ["sign"]);
const timestamp = Math.floor(Date.now() / 1000);

const getHeaders = async (body: string, created = timestamp) => {
  const bodyBuffer = await subtle.digest(HMAC_SHA256.hash, Buffer.from(body));
  const bodyHash = Buffer.from(bodyBuffer).toString("base64");
  const contentDigest = `sha-256=:${bodyHash}:`;

  const signatureInputValues = `("content-digest");created=${created};alg="ed25519";keyid="mckey"`;
  const signatureInput = `sig_123456=${signatureInputValues}`;
  const signingString = `"content-digest": ${contentDigest}
"@signature-params": ${signatureInputValues}`;

  const signatureBuffer = await subtle.sign(
    ED25519.name,
    privateKey,
    encoder.encode(signingString)
  );
  const signature = `sig_123456=:${Buffer.from(signatureBuffer).toString("base64")}:`;

  return { contentDigest, signature, signatureInput };
};

const headers = await getHeaders(rawBody);

const fake = {
  options: {
    payload: rawBody,
    headers: {
      "content-digest": headers.contentDigest,
      "signature": headers.signature,
      "signature-input": headers.signatureInput
    },
    publicKey: ed25519Keys.publicKey
  } satisfies WebhooksVerifyOptions,
  expectedResponse: {
    data: [
      {
        customerHandle: "test_handle",
        email: "test@mailchannels.com",
        timestamp: 1779218950,
        smtpId: "<test_id=@tx.mailchannels.net>",
        event: "test",
        requestId: "test_id"
      },
      {
        customerHandle: "test_handle",
        email: "test@mailchannels.com",
        event: "processed",
        timestamp: 1778959788,
        campaignId: "test_campaign",
        recipients: ["recipient@test.com"]
      },
      {
        customerHandle: "test_handle",
        email: "test@mailchannels.com",
        event: "open",
        timestamp: 1778959788,
        ip: "0.0.0.0",
        userAgent: "Test User Agent"
      },
      {
        customerHandle: "test_handle",
        email: "test@mailchannels.com",
        event: "click",
        timestamp: 1778959788,
        ip: "0.0.0.0",
        userAgent: "Test User Agent",
        url: "https://example.com"
      },
      {
        customerHandle: "test_handle",
        email: "test@mailchannels.com",
        event: "hard-bounced",
        timestamp: 1778959788,
        status: "5.1.1",
        reason: "User does not exist"
      }
    ] satisfies WebhooksVerifyResponse["data"],
    error: null
  }
};

const $fetch = vi.hoisted(() => vi.fn());
vi.mock("~/internal/fetch", () => ({ $fetch }));

describe("verify", () => {
  afterEach(() => vi.restoreAllMocks());

  it("should successfully verify the webhook and return event types for valid webhook request", async () => {
    const mockClient = {} as MailChannelsClient;

    const webhooks = new Webhooks(mockClient);

    const { data: dataFromClient } = await webhooks.verify(fake.options);
    const { data: dataFromStatic } = await Webhooks.verify(fake.options);

    expect(dataFromStatic).toStrictEqual(fake.expectedResponse.data);
    expect(dataFromClient).toStrictEqual(fake.expectedResponse.data);
  });

  it("should contain error on invalid content digest", async () => {
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: {
        ...fake.options.headers,
        "content-digest": "invalid-content-digest"
      }
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("should contain error on missing content digest", async () => {
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: {
        ...fake.options.headers,
        "content-digest": "sha-256=::"
      }
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("should contain error on unsupported digest algorithm", async () => {
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: {
        ...fake.options.headers,
        "content-digest": "sha-512=:hash:"
      }
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("should contain error on invalid signature", async () => {
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: {
        ...fake.options.headers,
        signature: "invalid-signature"
      }
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it.each([
    { signature: fake.options.headers.signature.replace("sig_123456=", "sig_654321=") },
    {
      "signature-input": fake.options.headers["signature-input"].replace(
        "\"content-digest\"",
        "\"x-other\""
      )
    },
    { "signature-input": fake.options.headers["signature-input"].replace("created=", "created=0") }
  ])("rejects modified signature metadata: %j", async (changed) => {
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: { ...fake.options.headers, ...changed }
    });
    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("selects the signature entry matching the input label", async () => {
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: {
        ...fake.options.headers,
        signature: `sig_999=:AAAA:, ${fake.options.headers.signature}`
      }
    });
    expect(error).toBeNull();
    expect(data).toEqual(fake.expectedResponse.data);
  });

  it("should contain error on missing signature input", async () => {
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: {
        ...fake.options.headers,
        "signature-input": "invalid-signature-input"
      }
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("should contain error on expired timestamp", async () => {
    const pastTimestamp = timestamp - (DEFAULT_MAX_AGE + 1);
    const expiredSignatureInputValues = `("content-digest");created=${pastTimestamp};alg="ed25519";keyid="mckey"`;
    const expiredSignatureInput = `sig_123456=${expiredSignatureInputValues}`;
    const expiredSigningString = `"content-digest": ${headers.contentDigest}
"@signature-params": ${expiredSignatureInputValues}`;
    const expiredSignatureBuffer = await subtle.sign(
      ED25519.name,
      privateKey,
      encoder.encode(expiredSigningString)
    );
    const expiredSignature = `sig_123456=:${Buffer.from(expiredSignatureBuffer).toString("base64")}:`;

    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: {
        ...fake.options.headers,
        "signature-input": expiredSignatureInput,
        "signature": expiredSignature
      }
    });

    expect(data).toBeNull();
    expect(error).toMatchObject({
      message: "Invalid webhook signature.",
      type: "validation_error"
    });
  });

  it("should allow future timestamps when maxSkewSeconds is omitted", async () => {
    const now = Math.floor(Date.now() / 1000);
    const acceptedHeaders = await getHeaders(rawBody, now + 60);
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      headers: {
        ...fake.options.headers,
        "signature": acceptedHeaders.signature,
        "signature-input": acceptedHeaders.signatureInput
      }
    });

    expect(data).toStrictEqual(fake.expectedResponse.data);
    expect(error).toBeNull();
  });

  it("should apply maxSkewSeconds at custom and zero-skew boundaries", async () => {
    const now = Math.floor(Date.now() / 1000);
    vi.spyOn(Date, "now").mockReturnValue(now * 1000);

    for (const { maxSkewSeconds, skewSeconds } of [
      { maxSkewSeconds: 30, skewSeconds: 30 },
      { maxSkewSeconds: 30, skewSeconds: 31 },
      { maxSkewSeconds: 0, skewSeconds: 0 },
      { maxSkewSeconds: 0, skewSeconds: 1 }
    ]) {
      const skewHeaders = await getHeaders(rawBody, now + skewSeconds);
      const { data, error } = await Webhooks.verify({
        ...fake.options,
        maxSkewSeconds,
        headers: {
          ...fake.options.headers,
          "signature": skewHeaders.signature,
          "signature-input": skewHeaders.signatureInput
        }
      });

      const isValid = skewSeconds <= maxSkewSeconds;

      if (isValid) {
        expect(data).toStrictEqual(fake.expectedResponse.data);
        expect(error).toBeNull();
      }
      else {
        expect(data).toBeNull();
        expect(error).toMatchObject({
          message: "Invalid webhook signature.",
          type: "validation_error"
        });
      }
    }
  });

  it("should honor a custom maximum age", async () => {
    const now = Math.floor(Date.now() / 1000);
    const ageHeaders = await getHeaders(rawBody, now - (DEFAULT_MAX_AGE + 30));
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      maxAgeSeconds: DEFAULT_MAX_AGE + 60,
      headers: {
        ...fake.options.headers,
        "signature": ageHeaders.signature,
        "signature-input": ageHeaders.signatureInput
      }
    });

    expect(data).toStrictEqual(fake.expectedResponse.data);
    expect(error).toBeNull();
  });

  it("should apply maxAgeSeconds at custom and zero-age boundaries", async () => {
    const now = Math.floor(Date.now() / 1000);
    vi.spyOn(Date, "now").mockReturnValue(now * 1000);

    for (const { maxAgeSeconds, ageSeconds } of [
      { maxAgeSeconds: 30, ageSeconds: 31 },
      { maxAgeSeconds: 30, ageSeconds: 30 },
      { maxAgeSeconds: 0, ageSeconds: 0 },
      { maxAgeSeconds: 0, ageSeconds: 1 }
    ]) {
      const ageHeaders = await getHeaders(rawBody, now - ageSeconds);
      const { data, error } = await Webhooks.verify({
        ...fake.options,
        maxAgeSeconds,
        headers: {
          ...fake.options.headers,
          "signature": ageHeaders.signature,
          "signature-input": ageHeaders.signatureInput
        }
      });

      const isValid = ageSeconds <= maxAgeSeconds;

      if (isValid) {
        expect(data).toStrictEqual(fake.expectedResponse.data);
        expect(error).toBeNull();
      }
      else {
        expect(data).toBeNull();
        expect(error).toMatchObject({
          message: "Invalid webhook signature.",
          type: "validation_error"
        });
      }
    }
  });

  it("should honor a custom maximum clock skew", async () => {
    const now = Math.floor(Date.now() / 1000);
    const maxSkewSeconds = 90;
    const skewHeaders = await getHeaders(rawBody, now + 60);
    const { data, error } = await Webhooks.verify({
      ...fake.options,
      maxSkewSeconds,
      headers: {
        ...fake.options.headers,
        "signature": skewHeaders.signature,
        "signature-input": skewHeaders.signatureInput
      }
    });

    expect(data).toStrictEqual(fake.expectedResponse.data);
    expect(error).toBeNull();
  });

  it.each([
    "maxAgeSeconds",
    "maxSkewSeconds"
  ])("should contain error for invalid %s limit", async (key) => {
    const now = Math.floor(Date.now() / 1000);
    const signedHeaders = await getHeaders(rawBody, now);

    for (const value of [-1, 0.5]) {
      const { data, error } = await Webhooks.verify({
        ...fake.options,
        [key]: value,
        headers: {
          ...fake.options.headers,
          "signature": signedHeaders.signature,
          "signature-input": signedHeaders.signatureInput
        }
      });

      expect(data).toBeNull();
      expect(error).toMatchObject({
        message: `${key} must be a non-negative integer.`,
        type: "validation_error"
      });
    }
  });

  it("should return events for valid webhook request with public key fetch", async () => {
    $fetch.mockResolvedValueOnce({
      id: "mckey",
      key: fake.options.publicKey
    });

    const { data, error } = await Webhooks.verify({
      ...fake.options,
      publicKey: undefined,
      cache: false
    });

    expect(data).toStrictEqual(fake.expectedResponse.data);
    expect(error).toBeNull();
    expect($fetch).toHaveBeenCalled();
  });

  it("should contain error when public key fetch fails", async () => {
    $fetch.mockRejectedValueOnce(new Error("Failed to fetch public key"));

    const { data, error } = await Webhooks.verify({
      ...fake.options,
      publicKey: undefined,
      cache: false
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("should cache signing key by default", async () => {
    vi.clearAllMocks();
    $fetch.mockResolvedValue({
      id: "mckey",
      key: fake.options.publicKey
    });

    const { data: firstData } = await Webhooks.verify({
      ...fake.options,
      publicKey: undefined
    });

    const { data: secondData } = await Webhooks.verify({
      ...fake.options,
      publicKey: undefined
    });

    expect(firstData).toStrictEqual(fake.expectedResponse.data);
    expect(secondData).toStrictEqual(fake.expectedResponse.data);
    expect($fetch).toHaveBeenCalledTimes(1);
  });

  it("should not use cache when cache is disabled", async () => {
    vi.resetAllMocks();
    $fetch.mockResolvedValue({
      id: "mckey",
      key: fake.options.publicKey
    });

    const { data: firstData } = await Webhooks.verify({
      ...fake.options,
      publicKey: undefined,
      cache: false
    });

    const { data: secondData } = await Webhooks.verify({
      ...fake.options,
      publicKey: undefined,
      cache: false
    });

    expect(firstData).toStrictEqual(fake.expectedResponse.data);
    expect(secondData).toStrictEqual(fake.expectedResponse.data);
    expect($fetch).toHaveBeenCalledTimes(2);
  });

  it("should contain error when public key is not found", async () => {
    $fetch.mockResolvedValueOnce({} as never);

    const { data, error } = await Webhooks.verify({
      ...fake.options,
      publicKey: undefined,
      cache: false
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("should contain error when signature verification throws an error", async () => {
    vi.spyOn(subtle, "verify").mockRejectedValueOnce(new Error("Verification error"));

    const { data, error } = await Webhooks.verify(fake.options);

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("should contain error when payload is malformed json", async () => {
    const malformedRawBody = "{invalid-json";
    const malformedHeaders = await getHeaders(malformedRawBody);

    const { data, error } = await Webhooks.verify({
      payload: malformedRawBody,
      headers: {
        "content-digest": malformedHeaders.contentDigest,
        "signature": malformedHeaders.signature,
        "signature-input": malformedHeaders.signatureInput
      },
      publicKey: ed25519Keys.publicKey
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });

  it("should contain error when payload is not an array", async () => {
    const objectRawBody = JSON.stringify(body[0]);
    const objectHeaders = await getHeaders(objectRawBody);

    const { data, error } = await Webhooks.verify({
      payload: objectRawBody,
      headers: {
        "content-digest": objectHeaders.contentDigest,
        "signature": objectHeaders.signature,
        "signature-input": objectHeaders.signatureInput
      },
      publicKey: ed25519Keys.publicKey
    });

    expect(data).toBeNull();
    expect(error).toBeTruthy();
  });
});
