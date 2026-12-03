import { describe, expect, it, vi } from "vitest";
import type { MailChannelsClient } from "~/client";
import { SubAccounts } from "~/modules/sub-accounts";
import { ErrorCode } from "~/internal/errors";

const fake = {
  validHandle: "validhandle123",
  id: 1
};

describe("apiKeys.update", () => {
  it.each([
    true, false
  ])("should successfully %s an API key for a valid sub-account handle", async (enabled) => {
    const mockClient = {
      patch: vi.fn().mockResolvedValueOnce(void 0)
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { success, error } = await subAccounts.apiKeys.update(fake.validHandle, fake.id, enabled);

    expect(success).toBe(true);
    expect(error).toBeNull();
    expect(mockClient.patch).toHaveBeenCalledWith(
      `/tx/v1/sub-account/${encodeURIComponent(fake.validHandle)}/api-key/${fake.id}`,
      expect.any(Object)
    );
  });

  it("should contain error when handle is not provided", async () => {
    const mockClient = {
      patch: vi.fn()
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { success, error } = await subAccounts.apiKeys.update("", fake.id, false);

    expect(error).toMatchObject({
      message: "No handle provided.",
      type: "validation_error"
    });
    expect(success).toBe(false);
    expect(mockClient.patch).not.toHaveBeenCalled();
  });

  it("should contain error on api response error", async () => {
    const mockClient = {
      patch: vi.fn().mockImplementationOnce(async (url, { onResponseError }) => {
        onResponseError({ response: { status: ErrorCode.BadRequest } });
      })
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { success, error } = await subAccounts.apiKeys.update(fake.validHandle, fake.id, false);

    expect(error).toMatchObject({
      message: "Missing or invalid API key ID, or invalid request.",
      type: "invalid_request_error"
    });
    expect(success).toBe(false);
    expect(mockClient.patch).toHaveBeenCalled();
  });

  it("should handle catch block errors", async () => {
    const mockClient = {
      patch: vi.fn().mockRejectedValueOnce(new Error("failure"))
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { success, error } = await subAccounts.apiKeys.update(fake.validHandle, fake.id, false);

    expect(error).toMatchObject({
      message: "failure",
      type: "application_error"
    });
    expect(success).toBe(false);
    expect(mockClient.patch).toHaveBeenCalled();
  });

  it("should handle catch block with non-Error rejections", async () => {
    const mockClient = {
      patch: vi.fn().mockRejectedValueOnce("error")
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { success, error } = await subAccounts.apiKeys.update(fake.validHandle, fake.id, false);

    expect(error).toMatchObject({
      message: "Failed to update sub-account API key.",
      type: "application_error"
    });
    expect(success).toBe(false);
    expect(mockClient.patch).toHaveBeenCalled();
  });
});
