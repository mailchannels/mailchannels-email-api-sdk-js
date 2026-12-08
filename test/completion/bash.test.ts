import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import * as os from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { install } from "~/cli/utils/completion/install";

vi.mock("node:os", async importOriginal => ({
  ...await importOriginal<typeof os>(),
  homedir: vi.fn()
}));

let home: string;

beforeEach(async () => {
  home = await mkdtemp(join(os.tmpdir(), "mailchannels-completion-"));
  vi.stubEnv("HOME", home);
});

afterEach(async () => {
  vi.restoreAllMocks();
  vi.mocked(os.homedir).mockReset();
  vi.unstubAllEnvs();
  await rm(home, { recursive: true, force: true });
});

describe("Bash completion installation", () => {
  it("adds login completion after an earlier .bashrc-only install", async () => {
    vi.stubEnv("SHELL", "/bin/zsh");
    const rc = join(home, ".bashrc");
    const loginProfile = join(home, ".bash_profile");
    const fallback = join(home, ".profile");
    const existingBlock = "# MailChannels-CLI completion\n";
    const existingLogin = "# existing login profile";

    await writeFile(rc, existingBlock);
    await writeFile(loginProfile, existingLogin);
    await writeFile(fallback, existingLogin);

    await expect(install("bash")).resolves.toEqual([
      { path: rc, added: false },
      { path: loginProfile, added: true }
    ]);
    const contents = await readFile(loginProfile, "utf8");
    expect(contents).toContain(existingLogin + "\n\n# MailChannels-CLI completion");
    expect(contents).toContain("mailchannels completion bash");
    expect(await readFile(rc, "utf8")).toBe(existingBlock);
    expect(await readFile(fallback, "utf8")).toBe(existingLogin);

    await expect(install("bash")).resolves.toEqual([
      { path: rc, added: false },
      { path: loginProfile, added: false }
    ]);
    expect(await readFile(loginProfile, "utf8")).toBe(contents);
  });

  it("creates .profile and .bashrc on Linux when there is no login profile", async () => {
    vi.spyOn(process, "platform", "get").mockReturnValue("linux");
    const rc = join(home, ".bashrc");
    const loginProfile = join(home, ".profile");

    await expect(install("bash")).resolves.toEqual([
      { path: rc, added: true },
      { path: loginProfile, added: true }
    ]);
    expect(await readFile(loginProfile, "utf8")).toContain("mailchannels completion bash");
    expect((await readdir(home)).sort()).toEqual([".bashrc", ".profile"]);
  });

  it("creates .bash_profile and .bashrc on macOS when there is no login profile", async () => {
    vi.spyOn(process, "platform", "get").mockReturnValue("darwin");
    const rc = join(home, ".bashrc");
    const loginProfile = join(home, ".bash_profile");

    await expect(install("bash")).resolves.toEqual([
      { path: rc, added: true },
      { path: loginProfile, added: true }
    ]);
    expect(await readFile(rc, "utf8")).toContain("mailchannels completion bash");
    expect(await readFile(loginProfile, "utf8")).toContain("mailchannels completion bash");
  });

  it("uses .bash_login before .profile when .bash_profile is a directory", async () => {
    const rc = join(home, ".bashrc");
    const loginProfile = join(home, ".bash_login");
    const fallback = join(home, ".profile");
    const existing = "# existing profile\n";

    await mkdir(join(home, ".bash_profile"));
    await writeFile(loginProfile, existing);
    await writeFile(fallback, existing);

    await expect(install("bash")).resolves.toEqual([
      { path: rc, added: true },
      { path: loginProfile, added: true }
    ]);
    expect(await readFile(loginProfile, "utf8")).toContain("mailchannels completion bash");
    expect(await readFile(fallback, "utf8")).toBe(existing);
  });

  it("propagates an invalid home path error before writing profiles", async () => {
    vi.stubEnv("HOME", undefined);
    vi.mocked(os.homedir).mockReturnValue(join(home, "invalid\0path"));

    await expect(install("bash")).rejects.toMatchObject({ code: "ERR_INVALID_ARG_VALUE" });
    expect(await readdir(home)).toEqual([]);
  });
});
