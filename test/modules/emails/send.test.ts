import { describe, expect, it, vi } from "vitest";
import type { MailChannelsClient } from "~/client";
import { Emails } from "~/modules/emails";
import type { EmailsSendOptions, EmailsSendResponse } from "~/types/emails/send";
import { ErrorCode } from "~/internal/errors";
import type { EmailsSendApiResponse } from "~/types/emails/internal";
import { buildSendPayload } from "~/internal/build-send-payload";

const fake = {
  options: {
    to: "recipient@example.com",
    from: "sender@example.com",
    subject: "Test Subject",
    html: "<p>Test content</p>",
    text: "Test content",
    tracking: {
      click: {
        enable: true
      },
      open: {
        enable: true
      }
    }
  } satisfies EmailsSendOptions,
  query: { "dry-run": false },
  apiResponse: {
    request_id: "test-request-id",
    results: [{
      index: 0,
      message_id: "test-message-id",
      status: "sent"
    }]
  } satisfies EmailsSendApiResponse,
  expectedResponse: {
    data: {
      requestId: "test-request-id",
      results: [{
        index: 0,
        messageId: "test-message-id",
        status: "sent"
      }]
    },
    error: null
  } satisfies EmailsSendResponse

};

describe("send", () => {
  it("should successfully send an email", async () => {
    const mockClient = {
      post: vi.fn().mockResolvedValueOnce(fake.apiResponse)
    } as unknown as MailChannelsClient;

    const emails = new Emails(mockClient);
    const { data, error } = await emails.send(fake.options);

    expect(error).toBeNull();
    expect(data).toStrictEqual(fake.expectedResponse.data);
    expect(mockClient.post).toHaveBeenCalledWith("/tx/v1/send",
      expect.objectContaining({
        query: fake.query,
        body: await buildSendPayload(fake.options)
      })
    );
  });

  it("should return an error when a dry run has no rendered message", async () => {
    const mockClient = {
      post: vi.fn().mockResolvedValueOnce({ data: [""] } satisfies EmailsSendApiResponse)
    } as unknown as MailChannelsClient;

    const emails = new Emails(mockClient);
    const { data, error } = await emails.send(fake.options, true);

    expect(data).toBeNull();
    expect(error).toMatchObject({
      message: "Dry run did not return all rendered messages.",
      type: "application_error"
    });
  });

  it("should contain error when payload is invalid", async () => {
    const mockClient = {
      post: vi.fn()
    } as unknown as MailChannelsClient;

    const emails = new Emails(mockClient);
    const options = { ...fake.options };
    // @ts-expect-error Testing missing from
    delete options.from;

    const { data, error } = await emails.send(options);

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.post).not.toHaveBeenCalled();
  });

  it.each([
    { reject: "file read failed", type: "string" },
    { reject: { message: "object error" }, type: "object" },
    { reject: true, type: "boolean" },
    { reject: null, type: "null" },
    { reject: [], type: "array" }
  ])("should not send email when an attachment promise rejects ($type)", async ({ reject }) => {
    const mockClient = {
      post: vi.fn().mockResolvedValueOnce(fake.apiResponse)
    } as unknown as MailChannelsClient;

    const emails = new Emails(mockClient);
    const { data, error } = await emails.send({
      ...fake.options,
      attachments: [Promise.reject(reject)]
    });

    const errorMessage = typeof reject === "string"
      ? reject
      : typeof reject === "object" && reject !== null && !Array.isArray(reject)
        ? reject.message
        : "An attachment failed to resolve.";

    expect(data).toBeNull();
    expect(error).toMatchObject({
      message: errorMessage,
      type: "validation_error"
    });
    expect(mockClient.post).not.toHaveBeenCalled();
  });

  it("should return success false when an error occurs", async () => {
    const mockClient = {
      post: vi.fn().mockImplementationOnce(async (url, { onResponseError }) => {
        onResponseError({ response: { status: ErrorCode.Forbidden } });
      })
    } as unknown as MailChannelsClient;

    const emails = new Emails(mockClient);
    const { data, error } = await emails.send(fake.options);

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.post).toHaveBeenCalled();
  });

  it("should contain error on api response error", async () => {
    const mockClient = {
      post: vi.fn().mockImplementationOnce(
        async (url, { onResponseError }) => new Promise((_, reject) => {
          onResponseError({ response: { status: ErrorCode.Forbidden } });
          reject();
        }))
    } as unknown as MailChannelsClient;

    const emails = new Emails(mockClient);
    const { data, error } = await emails.send(fake.options);

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.post).toHaveBeenCalled();
  });

  it("should handle catch block errors", async () => {
    const mockClient = {
      post: vi.fn().mockRejectedValueOnce(new Error("failure"))
    } as unknown as MailChannelsClient;

    const emails = new Emails(mockClient);
    const { data, error } = await emails.send(fake.options);

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.post).toHaveBeenCalled();
  });

  it("should handle catch block with non-Error rejections", async () => {
    const mockClient = {
      post: vi.fn().mockRejectedValueOnce("error")
    } as unknown as MailChannelsClient;

    const emails = new Emails(mockClient);
    const { data, error } = await emails.send(fake.options);

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.post).toHaveBeenCalled();
  });
});
