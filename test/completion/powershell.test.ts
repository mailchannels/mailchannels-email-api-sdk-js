import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type MockInstance, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { install } from "~/cli/utils/completion/install";

const mockExecFileSync = vi.hoisted(() => vi.fn());
vi.mock("node:child_process", () => ({ execFileSync: mockExecFileSync }));

const windowsPowerShell = "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe";
let home: string;
let mockPlatform: MockInstance<() => NodeJS.Platform>;

beforeEach(async () => {
  home = await mkdtemp(join(tmpdir(), "mailchannels-completion-"));
  vi.stubEnv("HOME", home);
  vi.stubEnv("SystemRoot", "C:\\Windows");
  mockExecFileSync.mockReset();
  mockPlatform = vi.spyOn(process, "platform", "get").mockReturnValue("win32");
});

afterEach(async () => {
  mockPlatform.mockRestore();
  vi.unstubAllEnvs();
  await rm(home, { recursive: true, force: true });
});

describe("PowerShell completion installation", () => {
  it.for([false, true])("preserves UTF-16 (big endian: %s)", async (bigEndian) => {
    mockPlatform.mockReturnValue("linux");
    const profile = join(home, "profile.ps1");
    const original = "\uFEFF# Existing profile\r\n";
    const bytes = Buffer.from(original, "utf16le");
    await writeFile(profile, bigEndian ? bytes.swap16() : bytes);
    mockExecFileSync.mockReturnValueOnce(profile);

    await expect(install("powershell")).resolves.toEqual([{ path: profile, added: true }]);
    expect(mockExecFileSync).toHaveBeenCalledExactlyOnceWith(
      "pwsh",
      expect.arrayContaining([expect.stringContaining("$PROFILE.CurrentUserCurrentHost")]),
      expect.anything()
    );
    const updated = await readFile(profile);
    const contents = (bigEndian ? updated.swap16() : updated).toString("utf16le");
    const loader = "mailchannels completion powershell | Out-String | Invoke-Expression";
    expect(contents.startsWith(original + "\r\n# MailChannels-CLI completion\r\n")).toBe(true);
    expect(contents).toContain(loader);
  });

  it.for([
    ["little-endian", "fffe0000230000000a000000"],
    ["big-endian", "0000feff000000230000000a"]
  ] as const)("rejects a %s UTF-32 profile before writing", async ([, encodedProfile]) => {
    mockPlatform.mockReturnValue("linux");
    const profile = join(home, "profile.ps1");
    const original = Buffer.from(encodedProfile, "hex");
    await writeFile(profile, original);
    mockExecFileSync.mockReturnValueOnce(profile);

    await expect(install("powershell")).rejects.toThrow(
      "UTF-32 profile is not supported to install completions."
    );
    expect(await readFile(profile)).toEqual(original);
  });

  it("finds PowerShell 7 through launchers before looking on PATH", async () => {
    vi.stubEnv("PATH", "");
    const executable = join(home, "Portable PowerShell", "pwsh.exe");
    const profile = join(home, "PowerShell", "profile.ps1");
    mockExecFileSync.mockReturnValueOnce(executable).mockReturnValueOnce(profile);

    await expect(install("powershell")).resolves.toEqual([{ path: profile, added: true }]);
    expect(await readdir(home)).toEqual(["PowerShell"]);
    expect(mockExecFileSync).toHaveBeenNthCalledWith(
      1,
      windowsPowerShell,
      expect.arrayContaining([
        expect.stringMatching(/Get-CimInstance.*\$callerId.*ParentProcessId.*Get-Command pwsh/s)
      ]),
      expect.anything()
    );
    expect(mockExecFileSync).toHaveBeenNthCalledWith(
      2,
      executable,
      expect.arrayContaining([expect.stringContaining("$PROFILE.CurrentUserCurrentHost")]),
      expect.anything()
    );
  });

  it("uses the Windows PowerShell profile through launcher processes", async () => {
    const profile = join(home, "WindowsPowerShell", "profile.ps1");
    mockExecFileSync.mockReturnValueOnce(windowsPowerShell).mockReturnValueOnce(profile);

    await expect(install("powershell")).resolves.toEqual([{ path: profile, added: true }]);
    expect(mockExecFileSync.mock.calls.map(([command]) => command)).toEqual([
      windowsPowerShell, windowsPowerShell
    ]);
  });

  it("uses Windows PowerShell when pwsh is unavailable", async () => {
    const profile = join(home, "WindowsPowerShell", "profile.ps1");
    mockExecFileSync.mockReturnValueOnce("").mockReturnValueOnce(profile);

    await expect(install("powershell")).resolves.toEqual([{ path: profile, added: true }]);
    expect(mockExecFileSync).toHaveBeenNthCalledWith(
      2,
      windowsPowerShell,
      expect.arrayContaining([expect.stringContaining("$PROFILE.CurrentUserCurrentHost")]),
      expect.anything()
    );
  });

  it("offers manual setup when querying PowerShell fails", async () => {
    mockExecFileSync.mockImplementationOnce(() => { throw new Error("Access denied"); });

    await expect(install("powershell")).rejects.toThrow("manual setup");
    expect(await readdir(home)).toEqual([]);
  });

  it.for([undefined, "relative-windows"])("rejects invalid SystemRoot %j", async (root) => {
    vi.stubEnv("SystemRoot", root);

    await expect(install("powershell")).rejects.toThrow("manual setup");
    expect(mockExecFileSync).not.toHaveBeenCalled();
    expect(await readdir(home)).toEqual([]);
  });

  it("requires an absolute PowerShell profile path before writing", async () => {
    mockExecFileSync.mockReturnValueOnce(join(home, "pwsh.exe")).mockReturnValueOnce("profile.ps1");

    await expect(install("powershell")).rejects.toThrow("manual setup");
    expect(await readdir(home)).toEqual([]);
  });
});
