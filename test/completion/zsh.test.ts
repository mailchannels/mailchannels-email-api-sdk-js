import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { install } from "~/cli/utils/completion/install";

const mockExecFileSync = vi.hoisted(() => vi.fn());
vi.mock("node:child_process", () => ({ execFileSync: mockExecFileSync }));

let home: string;

beforeEach(async () => {
  home = await mkdtemp(join(tmpdir(), "mailchannels-completion-"));
  vi.stubEnv("HOME", home);
  vi.stubEnv("ZDOTDIR", undefined);
  mockExecFileSync.mockReset();
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(home, { recursive: true, force: true });
});

describe("Zsh completion installation", () => {
  it("writes to the profile Zsh reports when ZDOTDIR is unset in the environment", async () => {
    const path = join(home, "zsh config", ".zshrc");
    mockExecFileSync.mockReturnValueOnce(`startup output\n\0${path}\0`);

    await expect(install("zsh")).resolves.toEqual([{ path, added: true }]);
    expect(mockExecFileSync).toHaveBeenCalledExactlyOnceWith(
      "zsh",
      ["-c", expect.stringContaining("ZDOTDIR")],
      expect.objectContaining({ timeout: 5000 })
    );
    const contents = await readFile(path, "utf8");
    expect(contents).toContain("autoload -Uz compinit && compinit");
    expect(contents).toContain("source <(mailchannels completion zsh)");
    await expect(readFile(join(home, ".zshrc"), "utf8")).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("reports a collision at the profile Zsh returns", async () => {
    const path = join(home, ".zshrc");
    mockExecFileSync.mockReturnValueOnce(`\0${path}\0`);
    await mkdir(path);

    await expect(install("zsh")).rejects.toMatchObject({ code: "EISDIR" });
  });

  it.for(["", "startup output\n", "\0.zshrc\0"])("rejects invalid output %j", async (output) => {
    mockExecFileSync.mockReturnValueOnce(output);

    await expect(install("zsh")).rejects.toThrow("Could not determine the Zsh profile.");
    await expect(readFile(join(home, ".zshrc"), "utf8")).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("offers manual setup when Zsh cannot be started", async () => {
    const cause = Object.assign(new Error("spawnSync zsh ENOENT"), { code: "ENOENT" });
    mockExecFileSync.mockImplementationOnce(() => { throw cause; });

    await expect(install("zsh")).rejects.toMatchObject({
      message: "Could not determine the Zsh profile.",
      cause
    });
    await expect(readFile(join(home, ".zshrc"), "utf8")).rejects.toMatchObject({ code: "ENOENT" });
  });
});
