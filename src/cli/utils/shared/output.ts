import type { ErrorResponse, SuccessResponse } from "../../../types/responses";

type Output =
  | { data: object | null, error: ErrorResponse | null }
  | SuccessResponse;

const toJson = (json: object) => {
  return JSON.stringify(json, null, 2);
};

export const writeJsonOutput = (output: Output) => {
  if (output.error) {
    process.stderr.write(`${toJson({ error: output.error })}\n`);
    process.exitCode = 1;
    return;
  }

  if ("success" in output) {
    const outputJson = toJson({ success: output.success });
    process.stdout.write(`${outputJson}\n`);
    return;
  }

  const outputJson = toJson({ data: output.data });
  process.stdout.write(`${outputJson}\n`);
};
