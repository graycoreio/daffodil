# Versioning and releases

This guide explains how Daffodil picks its version numbers and how a release goes from a merged pull request to packages on npm. Read it if you maintain Daffodil or want to know when your change ships. For the policies that users of Daffodil rely on, such as support and deprecations, see the public [versioning and releases guide](/docs/guides/prologue/releases.md).

## Overview

Every `@daffodil/*` package is released together, at the same version. The version follows [semver](https://semver.org/) and comes from the commit messages on `develop`. [Release Please](https://github.com/googleapis/release-please) reads those commits, keeps a release pull request up to date, and tags the release when a maintainer merges that pull request. The tag starts the workflows that publish everything.

```mermaid
flowchart TD
  A[Commit lands on develop] --> B[Release Please updates the release pull request]
  B --> C[Maintainer merges the release pull request]
  C --> D[Release Please creates the tag and the GitHub release]
  D --> E[Daffodil Build Release]
  E --> F[Publish Release: packages on npm]
  E --> G[daff.io production deploy]
  F --> H[Publish Starter: create-ecommerce-app]
```

## How the version is chosen

### One version for the whole repo

The version of Daffodil lives in three files. Release Please updates all of them in the release pull request, so don't edit them by hand.

| File                                            | Purpose                                           |
| ----------------------------------------------- | ------------------------------------------------- |
| `package.json`                                  | The version that every published package gets.    |
| `.release-please-manifest.json`                 | The last version that Release Please released.    |
| `tools/schematics/ng-add/generators/version.ts` | The version that the `ng add` schematic installs. |

### Commit messages decide the next version

Release Please reads the [commit message of each commit](/CONTRIBUTING.md#commit) on `develop` since the last release. While Daffodil is below `1.0.0`, the rules are:

| Commit                                                                          | Example                   | Bump                        |
| ------------------------------------------------------------------------------- | ------------------------- | --------------------------- |
| A breaking change (`!` after the type or scope, or a `BREAKING CHANGE:` footer) | `feat(cart)!: remove ...` | Minor: `0.95.1` to `0.96.0` |
| `feat`                                                                          | `feat(cart): add ...`     | Patch: `0.96.0` to `0.96.1` |
| `fix`                                                                           | `fix(cart): handle ...`   | Patch: `0.96.0` to `0.96.1` |
| Any other type (`docs`, `build`, `chore`, `refactor`, ...)                      | `docs(cart): explain ...` | None                        |

A commit that only changes a path in the `exclude-paths` list of `release-please-config.json` is ignored, whatever its type. That list holds the code that isn't published to npm, such as `apps/daffio`, `apps/demo`, and `.github`.

> [!IMPORTANT]
> The commit message is the changelog entry. The subject of a `feat` or `fix` commit, and the text of a `BREAKING CHANGE:` footer, go into `docs/CHANGELOG.md` and the GitHub release word for word. Write them for someone who uses the package.

### Placeholder versions in packages

The `package.json` of each package under `libs/` and `tools/` doesn't hold real versions. Its `version` and each of its dependencies are set to `0.0.0-PLACEHOLDER`:

```json
{
  "name": "@daffodil/cart",
  "version": "0.0.0-PLACEHOLDER",
  "peerDependencies": {
    "@angular/core": "0.0.0-PLACEHOLDER",
    "@daffodil/core": "0.0.0-PLACEHOLDER"
  }
}
```

The publish workflow replaces the placeholders in the built packages in `dist/`, with the [`set-versions-from-root`](https://github.com/graycoreio/github-actions/tree/main/set-versions-from-root) action:

- `version` becomes the version of the root `package.json`.
- A dependency on a third-party package, such as `@angular/core`, gets the version range that the root `package.json` has for it.
- A peer dependency on another `@daffodil/*` package gets exactly the release version. A storefront must keep all of its `@daffodil/*` packages on the same version.
- The publish fails if a placeholder is left over.

When you add a dependency to a package, add it with `0.0.0-PLACEHOLDER` and make sure the root `package.json` has a version for it.

## Create a release

1. Merge pull requests into `develop`. Each push to `develop` runs the **Create Release** workflow, which opens or updates a draft pull request named `chore: release <version>`.
2. Review the release pull request. It contains the version bump, the new section of `docs/CHANGELOG.md`, the regenerated package table of `README.md`, and the [annotated deprecations](#deprecations).
3. Check that the **Check for Removals** job passes. It fails when the code still has a symbol that was due for removal in this version. Remove those symbols on `develop` first.
4. Mark the pull request as ready for review and merge it.

Everything after the merge is automated. Release Please runs once more on `develop`, sees the merged release pull request, creates the `v<version>` tag, and publishes the GitHub release.

### What the tag starts

| Workflow                   | What it does                                                                                                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Daffodil Build Release** | Builds and tests everything from scratch, then deploys daff.io to production.                                                                                                                                                |
| **Publish Release**        | Runs after a successful **Daffodil Build Release**. Builds the packages, sets their versions, and publishes them to npm.                                                                                                     |
| **Publish Starter**        | Runs after a successful **Publish Release**. Generates the starter storefront from the packages on npm, then commits and tags it in [`graycoreio/create-ecommerce-app`](https://github.com/graycoreio/create-ecommerce-app). |
| **Upload Search Index**    | Updates the search index of daff.io.                                                                                                                                                                                         |
| **Subrepo Split**          | Pushes the tag to [`graycoreio/magento2-cms-ai-builder`](https://github.com/graycoreio/magento2-cms-ai-builder).                                                                                                             |

A stable version is published to npm under the `latest` tag. A version with a prerelease suffix, such as `0.94.1-rc.0`, is published under `next`.

## Release candidates

Use a release candidate (RC) to let people try a release before it becomes `latest` on npm.

### Create a release candidate

1. In the **Actions** tab of GitHub, open the **Create Release** workflow.
2. Select **Run workflow**, and set **release-mode** to `rc`.
3. Merge the release pull request that the run opens or updates. Its version ends in `-rc.0`, and each later RC increases the number.

The `rc` mode uses `release-please-config.rc.json` in place of `release-please-config.json`. Pushes to `develop` always use `release-please-config.json`, so run the workflow in `rc` mode again if a later push changes the version of the open release pull request.

### Graduate a release candidate to a stable release

1. Run the **Create Release** workflow with **release-mode** set to `stable`. The run fails if the current version has no prerelease suffix.
2. Merge the pull request that it opens, named `chore: graduate <rc version> → <stable version>`. Its commit has a `Release-As` footer that tells Release Please which version to release next.
3. Merge the release pull request that Release Please then opens for the stable version.

## Deprecations

Don't remove or rename a public symbol without deprecating it first. Mark it with `@deprecated` and say what to use in its place:

```ts
/**
 * Formats a price for display.
 *
 * @deprecated Use `formatMoney` instead.
 */
export const formatPrice = (price: number): string => price.toFixed(2);
```

The release workflows handle the rest:

- When Release Please opens the release pull request, the [deprecations action](/.github/actions/deprecations/README.md) adds `Deprecated in version X. Will be removed in version Y.` to each new `@deprecated` tag. Don't write these versions yourself.
- Below `1.0.0`, the removal version is three minor versions after the deprecation. From `1.0.0` on, it is the next major version.
- When the removal version arrives, the **Check for Removals** job fails on the release pull request until the symbol is gone. Remove it in a commit that is marked as a breaking change.

Files in `libs/platform-types-*` are generated, so the action skips them.

## When a release fails

- **The release pull request doesn't appear.** There is no `feat`, `fix`, or breaking commit outside of `exclude-paths` since the last release, so there is nothing to release.
- **Check for Removals fails.** Remove the listed symbols on `develop`. The release pull request updates on the next push.
- **Daffodil Build Release or Publish Release fails.** Nothing is on npm until **Publish Release** succeeds. Fix the cause if it is in the workflow's environment, then re-run the failed run from the **Actions** tab. If the fix needs a code change, merge it and release the next patch version. Don't move or reuse a tag.
- **You want to test the publish steps.** Run **Publish Release** by hand from a `v*` tag. A manual run builds the packages and sets their versions, but skips `npm publish`.
- **The starter is missing for a version.** Run **Publish Starter** by hand with the version as its input. It skips a version that already has a tag in the starter repo.
