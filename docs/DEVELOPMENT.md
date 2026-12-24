# Development

Use Node.js 22 or newer and pnpm. From the repository root, install dependencies and run checks:

```sh
pnpm install
pnpm lint
pnpm test:types
pnpm test
pnpm build
```

## TypeScript and Code Style

- Preserve strict TypeScript settings.
- Use `camelCase` for object properties, variables, and methods.
- Use `PascalCase` for classes, interfaces, and types.
- Keep functions focused and composable.
- Avoid using the `any` type. Use `unknown` when the type is genuinely unknown and narrow it before
  use.
- Use `oxlint` for static analysis and code-style validation.
- Code must follow the repository's configured rules in `oxlint.config.ts`.
- Use `pnpm lint:fix` only for safe automatic fixes, then review all changes.

## Validation and Error Handling

- Validate inputs before network requests.
- Use `createValidationError(...)` for invalid inputs.
- Use `getStatusError(...)` for API status mapping.
- Use `getResultError(...)` for caught runtime errors.
- Call `clean(...)` before returning mapped response objects to recursively remove `undefined`
  fields.

## Method parameter rules

- Pass required method parameters directly as positional arguments.
- Group optional and configurable parameters in an options object.
- Avoid changing established parameter shapes without treating the change as a potential breaking
  API change.
- If a method needs a signature change, treat it as a potential breaking change, support both the
  old and new signatures if possible, add a `@deprecated` JSDoc tag to the old signature.

## Testing

- Use Vitest (config file `vitest.config.ts`).
- Add or update tests for every behavior change in `src/`.
- Maintain 100% coverage (statements, branches, functions, lines).
- Do not exclude production code solely to avoid coverage failures.
- Follow existing fixture and transport-mocking patterns.
- Run one test with `pnpm exec vitest run test/client.test.ts`, or use `pnpm test:watch` while
  developing.

## Build and Packaging

- Build tool: `obuild` (config file `build.config.ts`).
- Build with the build script (`pnpm build`).
- When adding a new `package.json` export entry, ensure the build generates the matching files
  inside dist.
- The export's `default` path must point to the generated `.mjs` file in dist.
- The export's `types` path must point to the generated `.d.mts` declaration file in dist.
- Main SDK build entry: `src/mailchannels.ts`.
- Main package export: `@mailchannels/sdk` (`.`).
- CLI binary names: `mailchannels`, `@mailchannels/sdk`.
- Published files are: `dist`, `LICENSE`, `package.json`, `.agents/skills/mailchannels-js`,
  `.agents/skills/mailchannels-cli`.

## CI

Bitbucket Pipelines are configured in [bitbucket-pipelines.yml](../bitbucket-pipelines.yml). The
default pipeline runs lint, type checks, tests, and CLI installer tests. The `main` pipeline also
tests on Node.js 20, 22, 24, and 26, then runs the auto-tag step. Pipelines for `v*` tags rerun the
checks and CLI installer tests.

## Release and Versioning

Prefer a separate release PR for version bumps instead of including them in feature or fix PRs.

Run `pnpm release` on the release branch runs checks and builds the package, generates the changelog
from commits, bumps the version, and updates example dependencies. Commit the changes with a message
such as `chore(release): vX.Y.Z`, then merge the release PR to `main`.

After the earlier `main` pipeline steps pass, the final step requires an `X.Y.Z` version and checks
that the checkout is the current head of remote `main`. If the version is already the latest
release, it does nothing; otherwise, the version must be higher than every remote `vX.Y.Z` tag.

Bitbucket creates and pushes release tags. Publishing the npm package is automatically handled from
the [GitHub mirror](https://github.com/mailchannels/mailchannels-email-api-sdk-js) for OIDC Trusted
Publishing.

- Run `pnpm release` to bump the version, generate the changelog, and update the SDK version in
  example dependencies.
- Run `pnpm parity:fixtures` to check for Email API drift, it also updates the Email API version in
  `README.md`.
- Create a release branch for every release: `chore/release`.
- Do not create a tag in pull requests; the release tag is created and pushed automatically by
  Bitbucket after merging the release PR.
- Use fast-forward merges for release branches to avoid merge commits in the main branch.

## Documentation, Playground, and Examples

- Update documentation whenever public behavior changes.
- When adding or changing a public SDK method, consider updating or adding the corresponding
  `playground/**/*.ts` example.
- Skill snippets can be type-checked with `python scripts/check_skill_snippets.py`.
- Examples are TypeScript examples.
- Update simulator documentation when simulator behavior changes.
- Update Nodemailer documentation when transport behavior or supported mappings change.

## Contribution Workflow

- Run checks before committing: `pnpm lint`, `pnpm test:types`, `pnpm test`, `pnpm build`.
- Never commit while the test suite is failing.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for all changes.
- After an SDK change, review the affected areas and update them as needed to keep them consistent.
  Depending on the change, this may include `src/`, `src/types/`, `docs/`, `.agents/`, `test/`,
  `src/simulator/`, `src/plugins/`, `src/cli/`, and `playground/`.
- When making releases follow the release process:
  1. Create a release branch named `chore/release`.
  2. Update all dependencies (optional).
  3. Check parity fixtures with `pnpm parity:fixtures`.
  4. Run `pnpm release` to bump the version, generate the changelog, and update example
     dependencies.
  5. Create a commit with the following message format: `chore(release): vX.Y.Z`.
  6. Push the release branch and create a pull request to merge it into `main`.
  7. After the pull request is approved and merged, Bitbucket will automatically create and push the
     release tag.
