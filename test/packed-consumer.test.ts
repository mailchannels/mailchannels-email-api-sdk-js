import { exec, execFile } from "node:child_process";
import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { it } from "vitest";
import sdkManifest from "../package.json" with { type: "json" };

const run = promisify(exec);
const runNode = promisify(execFile);
const root = fileURLToPath(new URL("../", import.meta.url));
const fixture = new URL("./fixtures/packed-consumer/", import.meta.url);
const timeout = 120_000;

it("type-checks and runs the packed SDK after an offline pnpm install", async () => {
  // Keep the consumer outside the repo so its dev dependencies cannot satisfy fixture imports.
  const sandbox = await mkdtemp(join(tmpdir(), "mailchannels-consumer-"));

  try {
    const shellSandbox = process.platform === "win32"
      ? "%MAILCHANNELS_TEST_SANDBOX%"
      : "$MAILCHANNELS_TEST_SANDBOX";
    const env = { ...process.env, MAILCHANNELS_TEST_SANDBOX: sandbox };
    await run(`pnpm pack --out "${join(shellSandbox, "sdk.tgz")}"`, { cwd: root, env, timeout });

    const cwd = join(sandbox, "consumer");
    await cp(fixture, cwd, { recursive: true });

    const overrides = Object.fromEntries(Object.entries(sdkManifest.dependencies).map(
      ([name, range]) => [
        `${sdkManifest.name}>${name}@${range}`,
        `file:${join(root, "node_modules", name).replaceAll("\\", "/")}`
      ]
    ));
    await writeFile(join(cwd, "pnpm-workspace.yaml"), JSON.stringify({ overrides }));

    const nodeLinker = process.platform === "win32" ? "hoisted" : "isolated";
    await run(
      `pnpm install --offline --store-dir .pnpm-store --node-linker=${nodeLinker} ` +
      "--config.hoist=false --ignore-scripts",
      { cwd, timeout }
    );

    const project = join(shellSandbox, "consumer", "tsconfig.consumer.json");
    await run(`pnpm exec tsc -p "${project}" --typeRoots ./node_modules/@types`, {
      cwd: root,
      env,
      timeout: 30_000
    });
    await runNode(process.execPath, ["smoke.mjs"], { cwd, timeout: 10_000 });
  }
  finally {
    await rm(sandbox, { recursive: true, force: true });
  }
}, 2 * timeout + 45_000);
