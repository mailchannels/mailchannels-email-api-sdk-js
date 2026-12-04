import { type ExecFileSyncOptionsWithStringEncoding, execFileSync } from "node:child_process";
import { appendFile, mkdir, readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, isAbsolute, resolve, win32 } from "node:path";

type CompletionShell = "bash" | "zsh" | "fish" | "powershell";

interface ProfileInstallation {
  path: string;
  added: boolean;
}

const loaders: Record<CompletionShell, string[]> = {
  bash: [
    "case $- in",
    "  *i*)",
    "    if [ -n \"${BASH_VERSION:-}\" ] && command -v mailchannels >/dev/null 2>&1 &&",
    "        ! declare -F _mailchannels >/dev/null; then",
    "      eval \"$(mailchannels completion bash)\"",
    "    fi",
    "    ;;",
    "esac"
  ],
  zsh: [
    "if command -v mailchannels >/dev/null 2>&1; then",
    "  if (( ! $+functions[compdef] )); then",
    "    autoload -Uz compinit && compinit",
    "  fi",
    "  if (( $+functions[compdef] )); then",
    "    source <(mailchannels completion zsh)",
    "  fi",
    "fi"
  ],
  fish: [
    "if command -q mailchannels",
    "    command mailchannels completion fish | source",
    "end"
  ],
  powershell: [
    "if (Get-Command mailchannels -ErrorAction SilentlyContinue) {",
    "  mailchannels completion powershell | Out-String | Invoke-Expression",
    "}"
  ]
};

const getBashLoginProfile = async (home: string) => {
  for (const name of [".bash_profile", ".bash_login", ".profile"]) {
    const path = resolve(home, name);
    try {
      if ((await stat(path)).isFile()) return path;
    }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  return resolve(home, process.platform === "darwin" ? ".bash_profile" : ".profile");
};

const execOptions: ExecFileSyncOptionsWithStringEncoding = {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
  timeout: 5000,
  windowsHide: true
};

const zshProfileQuery = [
  "mailchannels_profile=\"${ZDOTDIR-$HOME}/.zshrc\"",
  "builtin print -rNC1 -- \"\" \"${mailchannels_profile:a}\""
].join("\n");

const getZshProfile = (): string => {
  const message = "Could not determine the Zsh profile.";
  let output: string;

  try {
    output = execFileSync("zsh", ["-c", zshProfileQuery], execOptions);
  }
  catch (error) {
    throw new Error(message, { cause: error });
  }

  const [, profile, trailingOutput] = output.split("\0").slice(-3);
  if (profile && trailingOutput === "" && isAbsolute(profile)) return profile;

  throw new Error(message);
};

const powerShellArgs = ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command"];
const utf8Output = "[Console]::OutputEncoding = [Text.Encoding]::UTF8";
const writeProfile = "[Console]::Write($PROFILE.CurrentUserCurrentHost)";
const profileQuery = [utf8Output, writeProfile].join("\n");

const callerQuery = [
  utf8Output,
  `$callerId = ${process.ppid}`,
  "for ($depth = 0; $callerId -gt 0 -and $depth -lt 16; $depth++) {",
  "  $caller = Get-Process -Id $callerId -ErrorAction SilentlyContinue",
  "  if ($caller.ProcessName -in 'powershell', 'pwsh' -and $caller.Path) {",
  "    [Console]::Write([string]$caller.Path)",
  "    return",
  "  }",
  "  $processInfo = Get-CimInstance Win32_Process -Filter \"ProcessId = $callerId\" -ErrorAction SilentlyContinue",
  "  $callerId = $processInfo.ParentProcessId",
  "}",
  "$pwsh = Get-Command pwsh.exe -CommandType Application -ErrorAction SilentlyContinue |",
  "  Select-Object -First 1",
  "[Console]::Write([string]$pwsh.Source)"
].join("\n");

const queryPowerShell = (executable: string, query: string) =>
  execFileSync(executable, [...powerShellArgs, query], execOptions);

const getWindowsPowerShellProfile = () => {
  const systemRoot = process.env.SystemRoot;
  if (!systemRoot || !win32.isAbsolute(systemRoot)) return;

  const powershell = win32.join(systemRoot, "System32/WindowsPowerShell/v1.0/powershell.exe");
  const caller = queryPowerShell(powershell, callerQuery);
  return queryPowerShell(win32.isAbsolute(caller) ? caller : powershell, profileQuery);
};

const getPowerShellProfile = () => {
  const isWindows = process.platform === "win32";
  const manualSetup = isWindows
    ? "See Shell completion in the CLI docs for manual setup."
    : "Make sure pwsh is on PATH.";
  const message = `Could not find the PowerShell profile. ${manualSetup}`;

  try {
    const profile = isWindows
      ? getWindowsPowerShellProfile()
      : queryPowerShell("pwsh", profileQuery);
    if (profile && isAbsolute(profile)) return profile;
  }
  catch (error) {
    throw new Error(message, { cause: error });
  }

  throw new Error(message);
};

const appendProfile = async (path: string, shell: CompletionShell) => {
  const bytes = await readFile(path).catch((error: unknown) => {
    if (!((error as NodeJS.ErrnoException).code === "ENOENT")) throw error;
    return Buffer.alloc(0);
  });

  const prefix = bytes.length >= 4 ? bytes.readUInt32BE(0) : undefined;
  if (prefix === 0xfffe0000 || prefix === 0x0000feff) {
    throw new Error("UTF-32 profile is not supported to install completions.");
  }

  const bigEndian = bytes[0] === 0xfe && bytes[1] === 0xff;
  const littleEndian = bytes[0] === 0xff && bytes[1] === 0xfe;
  const encoding = bigEndian || littleEndian ? "utf16le" : "utf8";
  const content = (bigEndian ? bytes.swap16() : bytes).toString(encoding).replace(/^\uFEFF/, "");

  const marker = "# MailChannels-CLI completion";
  if (content.split(/\r?\n/).includes(marker)) return { path, added: false };

  const newline = shell === "powershell" && content.includes("\r\n") ? "\r\n" : "\n";
  const separator = content.length === 0 || content.endsWith("\n") ? "" : newline;
  const block = Buffer.from(
    [separator + newline + marker, ...loaders[shell], ""].join(newline),
    encoding
  );

  await mkdir(dirname(path), { recursive: true });
  await appendFile(path, bigEndian ? block.swap16() : block);
  return { path, added: true };
};

export const install = async (shell: CompletionShell) => {
  const home = process.env.HOME || homedir();
  let paths: string[];
  switch (shell) {
    case "bash": {
      const loginProfile = await getBashLoginProfile(home);
      paths = [resolve(home, ".bashrc"), loginProfile];
      break;
    }
    case "zsh":
      paths = [getZshProfile()];
      break;
    case "fish": {
      const configHome = process.env.XDG_CONFIG_HOME ?? "";
      const configDirectory = isAbsolute(configHome) ? configHome : resolve(home, ".config");
      paths = [resolve(configDirectory, "fish", "completions", "mailchannels.fish")];
      break;
    }
    case "powershell":
      paths = [getPowerShellProfile()];
      break;
  }

  const profiles: ProfileInstallation[] = [];
  for (const path of paths) {
    profiles.push(await appendProfile(path, shell));
  }
  return profiles;
};
