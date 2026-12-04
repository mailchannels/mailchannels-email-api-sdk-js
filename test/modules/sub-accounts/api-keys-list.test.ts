import { describe, expect, it, vi } from "vitest";
import type { MailChannelsClient } from "~/client";
import { SubAccounts } from "~/modules/sub-accounts";
import type {
  SubAccountsApiKeysListOptions,
  SubAccountsApiKeysListResponse
} from "~/types/sub-accounts/api-keys";
import type { SubAccountsApiKeysListApiResponse } from "~/types/sub-accounts/internal";
import { ErrorCode } from "~/internal/errors";

const fake = {
  validHandle: "validhandle123",
  options: { limit: 10, offset: 0 } satisfies SubAccountsApiKeysListOptions,
  apiResponse: [
    { id: 1, key: "api-key-1", enabled: true },
    { id: 2, key: "api-key-2", enabled: false }
  ] satisfies SubAccountsApiKeysListApiResponse,
  expectedResponse: {
    data: [
      { id: 1, key: "api-key-1", enabled: true },
      { id: 2, key: "api-key-2", enabled: false }
    ],
    error: null
  } satisfies SubAccountsApiKeysListResponse
};

describe("apiKeys.list", () => {
  it("should retrieve a list of api keys for a handle", async () => {
    const mockClient = {
      get: vi.fn().mockResolvedValueOnce(fake.apiResponse)
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { data, error } = await subAccounts.apiKeys.list(fake.validHandle, fake.options);

    expect(data).toStrictEqual(fake.expectedResponse.data);
    expect(error).toBeNull();
    expect(mockClient.get).toHaveBeenCalledWith(
      `/tx/v1/sub-account/${encodeURIComponent(fake.validHandle)}/api-key`,
      expect.objectContaining({
        query: fake.options
      })
    );
  });

  it("should contain error when handle is not provided", async () => {
    const mockClient = {
      get: vi.fn()
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { data, error } = await subAccounts.apiKeys.list("");

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.get).not.toHaveBeenCalled();
  });

  it("should contain error for invalid limit", async () => {
    const mockClient = {
      get: vi.fn()
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { data, error } = await subAccounts.apiKeys.list(fake.validHandle, { limit: 1001 });

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.get).not.toHaveBeenCalled();
  });

  it("should contain error for invalid offset", async () => {
    const mockClient = {
      get: vi.fn()
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { data, error } = await subAccounts.apiKeys.list(fake.validHandle, { offset: -1 });

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.get).not.toHaveBeenCalled();
  });

  it("should contain error on api response error", async () => {
    const mockClient = {
      get: vi.fn().mockImplementationOnce(async (url, { onResponseError }) => {
        onResponseError({ response: { status: ErrorCode.NotFound } });
        throw new Error();
      })
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { data, error } = await subAccounts.apiKeys.list(fake.validHandle);

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.get).toHaveBeenCalled();
  });

  it("should handle catch block errors", async () => {
    const mockClient = {
      get: vi.fn().mockRejectedValueOnce(new Error("failure"))
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { data, error } = await subAccounts.apiKeys.list(fake.validHandle);

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.get).toHaveBeenCalled();
  });

  it("should handle catch block with non-Error rejections", async () => {
    const mockClient = {
      get: vi.fn().mockRejectedValueOnce("error")
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const { data, error } = await subAccounts.apiKeys.list(fake.validHandle);

    expect(error).toBeTruthy();
    expect(data).toBeNull();
    expect(mockClient.get).toHaveBeenCalled();
  });

  it("should do the same thing as listApiKeys", async () => {
    const mockClient = {
      get: vi.fn().mockResolvedValue(fake.apiResponse)
    } as unknown as MailChannelsClient;

    const subAccounts = new SubAccounts(mockClient);
    const result = await subAccounts.apiKeys.list(fake.validHandle);
    const deprecatedResult = await subAccounts.listApiKeys(fake.validHandle);

    expect(result).toStrictEqual(deprecatedResult);
    expect(mockClient.get).toHaveBeenCalledTimes(2);
  });
});
