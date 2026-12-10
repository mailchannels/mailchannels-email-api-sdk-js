import { afterEach, describe, expect, it, vi } from "vitest";
import { type CommandDef, runCommand, runMain } from "citty";
import { createCompletionCommand } from "~/cli/commands/completion";
import emails from "~/cli/commands/emails";
import subAccounts from "~/cli/commands/sub-accounts";
import { collectEntries } from "~/cli/utils/completion/collect-entries";

const mockInstallCompletion = vi.hoisted(() => vi.fn());

vi.mock("~/cli/utils/completion/install", () => ({ install: mockInstallCompletion }));

const completion = createCompletionCommand(() => fakeRoot);
const fakeRoot: CommandDef = {
  subCommands: {
    emails,
    "sub-accounts": subAccounts,
    completion,
    "test": {},
    "inspect": async () => ({
      meta: { alias: "view" },
      args: {
        format: { type: "string", alias: ["f", "output-format"] },
        mode: { type: "enum", alias: "m", options: ["short", "long"] },
        verbose: { type: "boolean", alias: "v" }
      }
    })
  }
};

describe("completion", () => {
  const exitCode = process.exitCode;

  afterEach(() => {
    process.exitCode = exitCode;
    mockInstallCompletion.mockReset();
    vi.restoreAllMocks();
  });

  it.each([
    ["bash", "complete -o default -F _mailchannels mailchannels"],
    ["zsh", "compdef _mailchannels mailchannels"],
    ["fish", "complete -c mailchannels -n"],
    ["powershell", "Register-ArgumentCompleter -Native -CommandName"]
  ])("prints the %s script for the registered CLI commands", async (shell, registration) => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);

    await runCommand(completion, { rawArgs: [shell] });

    expect(write).toHaveBeenCalledOnce();
    const script = write.mock.calls[0]?.[0];
    expect(script).toContain(registration);
    expect(script).toContain("mailchannels sub-accounts smtp-passwords create");
    expect(script).toContain("mailchannels emails queue");
    expect(script).toContain("--api-key");
    expect(script).toContain(shell === "fish" ? "'no-transactional'" : "--no-transactional");
    expect(script).toContain(shell === "fish" ? "'install'" : "--install");
    expect(script).toContain("mailchannels completion fish");
    expect(script).toContain("mailchannels completion powershell");
    expect(script).toContain("mailchannels test");
    expect(script).toContain("mailchannels inspect");
    expect(mockInstallCompletion).not.toHaveBeenCalled();
  });

  it("registers Fish flags with their argument requirements", async () => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);

    await runCommand(completion, { rawArgs: ["fish"] });

    const script = String(write.mock.calls[0]?.[0]);
    const sendOptions = script.split("\n")
      .filter(line => line.startsWith("complete ") && line.includes("mailchannels emails send"));

    expect(sendOptions).toEqual(expect.arrayContaining([
      expect.stringMatching(/ -l 'text-file' -r$/),
      expect.stringMatching(/ -s 'k' -r$/),
      expect.stringMatching(/ -l 'json'$/),
      expect.stringMatching(/ -l 'no-transactional'$/)
    ]));
  });

  it.each(["inspect", "view"])("collects value flags and their aliases for %s", async (command) => {
    const entries = await collectEntries(fakeRoot);
    const entry = entries.find(({ path }) => path === `mailchannels ${command}`);

    expect(entry?.valueFlags).toEqual(["--format", "-f", "--output-format", "--mode", "-m"]);
  });

  it.each(["bash", "zsh", "fish", "powershell"])("installs for %s", async (shell) => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    vi.spyOn(console, "info").mockImplementation(() => {});
    mockInstallCompletion.mockResolvedValueOnce([]);

    await runCommand(fakeRoot, { rawArgs: ["completion", shell, "--install"] });

    expect(mockInstallCompletion).toHaveBeenCalledExactlyOnceWith(shell);
    expect(write).not.toHaveBeenCalled();
  });

  it.each([
    { label: "without arguments", args: [] },
    { label: "with a bare --install", args: ["--install"] }
  ])("shows usage $label", async ({ args }) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const exit = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);

    await runMain(completion, { rawArgs: args });

    expect(log).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("USAGE completion"));
    expect(log).not.toHaveBeenCalledWith(expect.stringContaining("--install"));
    expect(error).toHaveBeenCalledExactlyOnceWith("No command specified.");
    expect(mockInstallCompletion).not.toHaveBeenCalled();
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });

  it("rejects an unsupported shell", async () => {
    await expect(runCommand(completion, { rawArgs: ["tcsh"] })).rejects.toThrow("Unknown command");
    expect(mockInstallCompletion).not.toHaveBeenCalled();
  });

  it("reports the result for each installed profile", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    mockInstallCompletion.mockResolvedValueOnce([
      { path: ".bashrc", added: false },
      { path: ".bash_profile", added: true }
    ]);

    await runCommand(completion, { rawArgs: ["bash", "--install"] });

    expect(mockInstallCompletion).toHaveBeenCalledExactlyOnceWith("bash");
    expect(info.mock.calls).toEqual([
      ["[Completion] Already installed in .bashrc"],
      ["[Completion] Installed in .bash_profile"],
      ["[Completion] Open a new shell to load completions."]
    ]);
  });

  it.each([new Error("Access denied"), "Access denied"])("reports a failure", async (cause) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    mockInstallCompletion.mockRejectedValueOnce(cause);
    await runCommand(completion, { rawArgs: ["powershell", "--install"] });

    expect(error).toHaveBeenCalledExactlyOnceWith("[Completion] Access denied");
    expect(process.exitCode).toBe(1);
  });
});
