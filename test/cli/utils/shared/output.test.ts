import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { writeJsonOutput } from "~/cli/utils/shared/output";
import type { ErrorResponse } from "~/types/responses";

const fake = {
  data: { key: "value" },
  error: {
    message: "Permission denied",
    statusCode: 403,
    type: "permission_error",
    response: { key: "value" }
  } satisfies ErrorResponse
};

describe("writeJsonOutput", () => {
  const originalExitCode = process.exitCode;

  beforeEach(() => {
    process.exitCode = 0;
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
    vi.restoreAllMocks();
  });

  it("should write JSON data to stdout", () => {
    writeJsonOutput({ data: fake.data, error: null });

    expect(process.stdout.write).toHaveBeenCalledExactlyOnceWith(
      `${JSON.stringify({ data: fake.data }, null, 2)}\n`
    );
    expect(process.stderr.write).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(0);
  });

  it.each([true, false])("should write success %s to stdout when there is no error", (success) => {
    writeJsonOutput({ success, error: null });

    expect(process.stdout.write).toHaveBeenCalledExactlyOnceWith(
      `${JSON.stringify({ success }, null, 2)}\n`
    );
    expect(process.stderr.write).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(0);
  });

  it.each([
    { name: "data", output: { data: null, error: fake.error } },
    { name: "success", output: { success: false, error: fake.error } }
  ])("should write a $name response error to stderr and set exit code 1", ({ output }) => {
    writeJsonOutput(output);

    expect(process.stdout.write).not.toHaveBeenCalled();
    expect(process.stderr.write).toHaveBeenCalledExactlyOnceWith(
      `${JSON.stringify({ error: fake.error }, null, 2)}\n`
    );
    expect(process.exitCode).toBe(1);
  });
});
