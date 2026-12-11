import type { ArgsDef } from "citty";

export const sharedArgs = {
  "api-key": { type: "string", alias: "k", valueHint: "key" },
  "json": { type: "boolean", default: false }
} satisfies ArgsDef;
