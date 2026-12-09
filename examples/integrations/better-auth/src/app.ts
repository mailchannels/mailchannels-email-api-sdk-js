import { createServer } from "node:http";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth.ts";

const betterAuthUrl = process.env.BETTER_AUTH_URL!;
const authUrl = new URL(betterAuthUrl);
const host = authUrl.hostname;
const port = Number(authUrl.port);

if (!port) {
  throw new Error("BETTER_AUTH_URL must include an explicit, non-default port such as 3000.");
}

createServer(
  toNodeHandler(auth)
).listen(port, host, () => {
  console.info(`Better Auth is listening at ${betterAuthUrl}/api/auth/ok`);
});
