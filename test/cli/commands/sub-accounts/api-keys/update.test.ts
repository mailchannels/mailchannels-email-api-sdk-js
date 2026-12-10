import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { runCommand } from "citty";
import subAccounts from "~/cli/commands/sub-accounts";
import type { SuccessResponse } from "~/types/responses";

const fake = {
  args: [
    "api-keys", "update",
    "--api-key", "test-api-key",
    "--handle", "acme"
  ],
  handle: "acme",
  id: 123,
  response: {
    success: true,
    error: null
  } satisfies SuccessResponse
};

const mockUpdate = vi.fn().mockResolvedValue(fake.response);

vi.mock("~/mailchannels", async () => ({
  ...(await vi.importActual("~/mailchannels")),
  SubAccounts: class { apiKeys = { update: mockUpdate }; }
}));

describe("api-keys update", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  beforeAll(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { value: "true", enabled: true, status: "enabled" },
    { value: "false", enabled: false, status: "disabled" }
  ])("should update the API key to $status", async ({ value, enabled, status }) => {
    await runCommand(subAccounts, {
      rawArgs: [...fake.args, "--id", String(fake.id), "--enabled", value]
    });

    expect(mockUpdate).toHaveBeenCalledWith(fake.handle, fake.id, enabled);
    expect(console.info).toHaveBeenCalledWith(
      `[Sub-Accounts] Sub-account API key ${status} successfully.`
    );
  });

  it("should require an explicit enabled value", async () => {
    await expect(runCommand(subAccounts, {
      rawArgs: [...fake.args, "--id", String(fake.id)]
    })).rejects.toThrow("Missing required argument: --enabled");

    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("should reject an invalid enabled value", async () => {
    await expect(runCommand(subAccounts, {
      rawArgs: [...fake.args, "--id", String(fake.id), "--enabled", "yes"]
    })).rejects.toThrow();

    expect(console.error).toHaveBeenCalledWith(
      "[Sub-Accounts] '--enabled' must be 'true' or 'false'."
    );
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("should reject invalid API key ID", async () => {
    await expect(runCommand(subAccounts, {
      rawArgs: [...fake.args, "--id", "1.5", "--enabled", "false"]
    })).rejects.toThrow();

    expect(console.error).toHaveBeenCalledWith(
      "[Sub-Accounts] '--id' must be a valid integer API key ID."
    );
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("should exit with error when updating an API key fails", async () => {
    mockUpdate.mockResolvedValueOnce({ success: false, error: { message: "API Error" } });

    await expect(
      runCommand(subAccounts, {
        rawArgs: [...fake.args, "--id", String(fake.id), "--enabled", "false"]
      })
    ).rejects.toThrow();
  });

  it("should write command response as JSON with --json", async ({ onTestFinished }) => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    onTestFinished(() => write.mockRestore());

    const args = [...fake.args, "--id", String(fake.id), "--enabled", "true", "--json"];
    await runCommand(subAccounts, { rawArgs: args });

    expect(write).toHaveBeenCalledExactlyOnceWith(
      `${JSON.stringify({ success: fake.response.success }, null, 2)}\n`
    );
  });
});
