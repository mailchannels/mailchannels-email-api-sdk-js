import type { Awaitable, CommandDef, Resolvable } from "citty";

export interface CompletionEntry {
  path: string;
  subcommands: string[];
  flags: string[];
  valueFlags: string[];
}

const resolve = async <T> (value: Resolvable<T>) => {
  return typeof value === "function" ? (value as Awaitable<T>)() : value;
};

const aliases = (alias: string | string[] = []) => {
  return Array.isArray(alias) ? alias : [alias];
};

export const collectEntries = async (command: CommandDef, path: string = "mailchannels") => {
  const entry: CompletionEntry = {
    path,
    subcommands: [],
    flags: ["--help", "-h"],
    valueFlags: []
  };

  const entries = [entry];

  if (path === "mailchannels") {
    entry.flags.push("--version", "-v");
  }

  for (const [name, arg] of Object.entries(await resolve(command.args ?? {}))) {
    const flag = `--${name}`;
    const flagAliases = aliases("alias" in arg ? arg.alias : undefined)
      .map(alias => `${alias.length === 1 ? "-" : "--"}${alias}`);

    // keep citty's implicit aliases parser-only by using declared flag spellings and aliases.
    const spellings = [flag, ...flagAliases];
    entry.flags.push(...spellings);

    if (arg.type === "string" || arg.type === "enum") {
      entry.valueFlags.push(...spellings);
    }
    else if (arg.type === "boolean" && (arg.default === true || arg.negativeDescription)) {
      entry.flags.push(`--no-${name}`);
    }
  }

  entry.flags = [...new Set(entry.flags)];
  entry.valueFlags = [...new Set(entry.valueFlags)];

  for (const [name, definition] of Object.entries(await resolve(command.subCommands ?? {}))) {
    const child = await resolve(definition);
    const meta = await resolve(child.meta ?? {});

    for (const spelling of [name, ...aliases(meta.alias)]) {
      entry.subcommands.push(spelling);
      const childEntries = await collectEntries(child, `${path} ${spelling}`);
      entries.push(...childEntries);
    }
  }

  return entries;
};
