/*
 * Tag the checked-out head of `origin/main` as `v<version>` using the root
 * `package.json` version. The version must be newer than existing `vX.Y.Z`
 * release tags. See docs/DEVELOPMENT.md for more details.
 */

import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pkg from "../package.json" with { type: "json" };

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MAIN_BRANCH = "main";
const REMOTE = "origin";
const VERSION = pkg.version;
const TAG = `v${VERSION}`;
const RE_RELEASE_VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

const git = (...args: string[]) => {
  return execFileSync("git", args, {
    cwd: ROOT_DIR,
    encoding: "utf8",
    stdio: ["inherit", "pipe", "inherit"],
    timeout: 120_000
  })?.trim();
};

const isMainHead = () => {
  git("fetch", "--no-tags", REMOTE, MAIN_BRANCH);

  const head = git("rev-parse", "HEAD");
  const mainHead = git("rev-parse", "FETCH_HEAD");

  if (head !== mainHead) {
    console.info(
      `Skipping tag: checked-out commit ${head.slice(0, 12)} is no longer the head of ` +
      `${REMOTE}/${MAIN_BRANCH} (${mainHead.slice(0, 12)}).`
    );
    return false;
  }

  return true;
};

const compareVersions = (a: string, b: string) => {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);

  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff) return diff;
  }

  return 0;
};

const shouldCreateTag = (version: string) => {
  if (!RE_RELEASE_VERSION.test(version)) {
    throw new Error(
      `Package version ${JSON.stringify(version)} must be a stable X.Y.Z release version.`
    );
  }

  const listing = git("ls-remote", "--refs", "--tags", REMOTE, "refs/tags/v*");
  const remoteTagRef = `refs/tags/${TAG}`;

  if (listing.split("\n").some(line => line.endsWith(`\t${remoteTagRef}`))) {
    console.info(`Tag v${version} already exists on ${REMOTE}. Nothing to do.`);
    return false;
  }

  const names = listing
    .split("\n")
    .map(line => line.split("refs/tags/v").pop() ?? "");

  const released = names.filter(name => RE_RELEASE_VERSION.test(name));
  if (!released.length) return true;

  const latest = released.reduce((a, b) => compareVersions(a, b) > 0 ? a : b);

  if (compareVersions(version, latest) <= 0) {
    throw new Error(
      `v${version} is not higher than v${latest}, the latest release tag on ${REMOTE}; bump version to release again.`
    );
  }

  return true;
};

try {
  if (isMainHead() && shouldCreateTag(VERSION)) {
    console.info(`No tag for current version ${VERSION}. Tagging ${TAG}.`);
    git("tag", "-a", TAG, "-m", `Release ${TAG}`);
    git("push", REMOTE, `refs/tags/${TAG}`);
    console.info(`Pushed ${TAG}.`);
  }
}
catch (error) {
  console.error(`Failed to push tag ${TAG}:`, error);
  process.exit(1);
}
