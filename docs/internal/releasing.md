# Versioning and releases

This guide explains how Daffodil gets its version numbers and how a release gets to npm. For the versioning policy, see the public [versioning and releases guide](/docs/guides/prologue/versioning-and-releases.md).

## Overview

All `@daffodil/*` packages are released together at the same version. [Release Please](https://github.com/googleapis/release-please) works out the next version from the commits on `develop` and keeps a release pull request open. Merging that pull request tags the release, and the tag starts the publish workflows.

## Versioning

### Where the version lives

Release Please updates these in the release pull request. Don't edit them by hand.

| File                                            | Purpose                                      |
| ----------------------------------------------- | -------------------------------------------- |
| `package.json`                                  | The version every published package gets.    |
| `.release-please-manifest.json`                 | The last released version.                   |
| `tools/schematics/ng-add/generators/version.ts` | The version the `ng add` schematic installs. |

### Version bumps

The bump comes from the [commit messages](/CONTRIBUTING.md#commit) on `develop` since the last release. Below `1.0.0`:

| Commit                                               | Bump                        |
| ---------------------------------------------------- | --------------------------- |
| Breaking (`!` or a `BREAKING CHANGE:` footer)        | Minor: `0.95.1` to `0.96.0` |
| `feat` or `fix`                                      | Patch: `0.96.0` to `0.96.1` |
| Anything else (`docs`, `build`, `chore`, `refactor`) | None                        |

Commits that only touch the `exclude-paths` of `release-please-config.json` are ignored. Those are the paths that aren't published to npm, such as `apps/daffio` and `.github`.

The subject of a `feat` or `fix` commit and the text of a `BREAKING CHANGE:` footer are copied into `docs/CHANGELOG.md` and the GitHub release as written.

### Placeholder versions

Packages under `libs/` and `tools/` use `0.0.0-PLACEHOLDER` for their own version and for every dependency:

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

At publish time, [`set-versions-from-root`](https://github.com/graycoreio/github-actions/tree/main/set-versions-from-root) rewrites the built packages in `dist/`:

- `version` becomes the root version.
- Third-party dependencies get the range from the root `package.json`.
- Peer dependencies on other `@daffodil/*` packages are pinned to the release version.
- The publish fails if a placeholder is left.

New dependencies go in as `0.0.0-PLACEHOLDER`, with the real range in the root `package.json`.

## Creating a release

1. Every push to `develop` runs the [Create Release workflow](https://github.com/graycoreio/daffodil/actions/workflows/release-please.yml), which opens or updates a draft pull request named `chore: release <version>`.
2. Review it. It has the version bump, the new `docs/CHANGELOG.md` section, the package table in `README.md`, and the removal versions added to new `@deprecated` tags.
3. The Check for Removals job fails if a symbol due for removal in this version still exists. Remove it on `develop`.
4. Mark the pull request ready and merge it.

Release Please then creates the `v<version>` tag and the GitHub release.

Everything after this, such as publishing the packages to npm, is automated by GitHub Actions workflows.

## Release candidates

### Creating one

1. Run the [Create Release workflow](https://github.com/graycoreio/daffodil/actions/workflows/release-please.yml) with `release-mode` set to `rc`.
2. Go to the release pull request from step 1, double-checking that the version has an `-rc` suffix.
3. Merge the release pull request.

`rc` mode uses `release-please-config.rc.json`. Pushes to `develop` use `release-please-config.json`, so run `rc` mode again if a later push changes the version of the open release pull request.

### Graduating to stable

1. Run the [Create Release workflow](https://github.com/graycoreio/daffodil/actions/workflows/release-please.yml) with `release-mode` set to `stable`.
2. Merge the `chore: graduate <rc version> → <stable version>` pull request it opens.
3. Merge the release pull request that follows.
