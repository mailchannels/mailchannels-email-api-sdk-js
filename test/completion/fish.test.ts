import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { install } from "~/cli/utils/completion/install";

let home: string;

beforeEach(async () => {
  home = await mkdtemp(join(tmpdir(), "mailchannels-completion-"));
  vi.stubEnv("HOME", home);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(home, { recursive: true, force: true });
});

describe("Fish completion installation", () => {
  it.for([
    { label: "unset", configHome: undefined },
    { label: "relative", configHome: "relative-config" }
  ])("uses ~/.config when XDG_CONFIG_HOME is $label", async ({ configHome }) => {
    vi.stubEnv("XDG_CONFIG_HOME", configHome);
    const path = join(home, ".config", "fish", "completions", "mailchannels.fish");

    await expect(install("fish")).resolves.toEqual([{ path, added: true }]);
    const contents = await readFile(path, "utf8");
    expect(contents).toContain("if command -q mailchannels");
    expect(contents).toContain("command mailchannels completion fish | source");
  });

  it("preserves existing completions under an absolute XDG_CONFIG_HOME", async () => {
    const configHome = join(home, "custom config");
    vi.stubEnv("XDG_CONFIG_HOME", configHome);
    const directory = join(configHome, "fish", "completions");
    const path = join(directory, "mailchannels.fish");
    const existing = "# existing Fish completions\n";

    await mkdir(directory, { recursive: true });
    await writeFile(path, existing);

    await expect(install("fish")).resolves.toEqual([{ path, added: true }]);
    expect(await readFile(path, "utf8")).toContain(existing + "\n# MailChannels-CLI completion\n");
  });
});
