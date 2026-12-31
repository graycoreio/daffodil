---
description: Daffodil versioning and supported-version policy, with explanations of how deprecations and breaking changes are handled.
---

# Versioning and releases

Ecommerce isn't something that you can just break at a moment's notice. **Merchants need stability, reliability, and agility, especially-so in the AI era**. Simply stated, downtime has clear and direct impact on the bottom line. However, at the same time, it's critical to maintain a healthy technical ecosystem which allows growth, exploration, and experimentation. Honoring both of these concerns is the tight-rope that we walk with our versioning policy.

This guide explains what Daffodil's version numbers mean, which versions get fixes, and we deprecate and remove parts of Daffodil's API in order to safely walk this tight-rope.

## Versioning scheme

Daffodil follows [semantic versioning](https://semver.org/). A version has three parts, `major.minor.patch`, such as `0.96.1`.

Currently, Daffodil is below `1.0.0`. We call this "Pre-release". Until `1.0.0`, the major version stays at `0` and the other two parts mean the following:

| Release | Example              | What it contains                                         | What you need to do                                            |
| ------- | -------------------- | -------------------------------------------------------- | -------------------------------------------------------------- |
| Minor   | `0.95.1` to `0.96.0` | Breaking changes, along with new features and bug fixes. | Read the release notes and update your code where they say to. |
| Patch   | `0.96.0` to `0.96.1` | New features and bug fixes. Backward compatible.         | Nothing.                                                       |

The default version range of npm, such as `^0.96.0`, only accepts patch releases of a `0.x` version. If you choose to use this version range, an install never brings in a breaking change.

From `1.0.0` on, breaking changes only come in major releases (like `2.0.0`, `3.0.0`, etc), new features in minor releases, and bug fixes in patch releases.

### One version for every package

Every `@daffodil/*` package is released at the same time with the same version. Each package requires exactly that version of the other Daffodil packages it depends on.

> [!IMPORTANT]
> Keep all of the `@daffodil/*` packages in your project on the same version. When you update one, update all of them.

### Release candidates

Some releases are published as a release candidate (RC) first, so that you can try them before they are final. Internally, the Daffodil team uses these versions to validate a release ahead of public-use. It's a handy tool that we (and you) can use to inform how a release is expected to perform in the broader ecosystem. These release candidate versions end in `-rc` and a number, such as `0.94.1-rc.0`.

By default, `npm` and various other Node ecosystem package managers will never gives you a release candidate when you install. We publish our `npm` release candidates under the `next` tag, and final releases under `latest`. To try the most recent release candidate, use the `next` version.

Install with npm:

```bash
npm install @daffodil/commerce@next --save
```

Install with yarn:

```bash
yarn add @daffodil/commerce@next
```

Don't run a release candidate in production. It can, and likely will, change before the final release.

## Release frequency

Currently, Daffodil has no fixed release schedule. A release ships when its changes are ready, so some weeks have several releases and some have none.

> [!NOTE]
> This policy is planned to change when Daffodil reaches `1.0.0`. From then on, Daffodil will follow a more regular release schedule, please watch this guide for further updates.

Each release is listed on the [releases page of the Daffodil repository](https://github.com/graycoreio/daffodil/releases) with its new features, bug fixes, and breaking changes.

## Support policy

Only the latest release of Daffodil is supported. Bug fixes and security fixes ship in a new release and are not added to older versions. To get a fix, update to the latest release.

## Angular compatibility

Each release of Daffodil supports one major version of Angular.

When Daffodil moves to a new major version of Angular, that release is a breaking change. Update Angular and Daffodil together.

> [!NOTE]
> This policy is planned to change when Daffodil reaches `1.0.0`. From then on, Daffodil may support a wider Angular range, please watch this guide for further updates.

## Deprecation policy

Generally, Daffodil doesn't remove or rename a part of its public API without warning. We typically deprecate first with clear plans on eventual removal.

| Stage              | Details                                                                                                                                                                                            |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Announcement       | The symbol gets a `@deprecated` note in its API documentation. The note says what to use in its place, which version deprecated it, and which version removes it. Your editor shows the same note. |
| Deprecation period | Until `1.0.0`, a deprecated symbol stays for three minor releases. A symbol deprecated in `0.93` is removed in `0.96`.                                                                             |
| Removal            | The release that removes the symbol lists the removal as a breaking change in its release notes.                                                                                                   |

Replace a deprecated symbol when you first see the note. The removal is then not a breaking change for you. We try to provide guidance in two places:

1. The associated documented deprecation will contain what other aspects of the API replace that capability, if any.
2. The associated commit for the breaking change

> [!IMPORTANT]
> This policy is planned to change when Daffodil reaches `1.0.0`.

## Breaking changes and update paths

Simply stated, to us, a breaking change is a change thatr requires you to change your code.

Removing a public symbol, changing its type, and requiring a new major version of Angular are all breaking changes.

The release notes of a release list its breaking changes first, under **BREAKING CHANGES**. Each entry says what changed and what to use in its place.

To update to a release with breaking changes:

1. Replace the deprecated symbols that your editor reports in your current version.
2. Read the **BREAKING CHANGES** of each minor release between your version and the one you want, on the [releases page](https://github.com/graycoreio/daffodil/releases).
3. Update every `@daffodil/*` package in your `package.json` to the new version, then install.
4. Update your code where the release notes say to, then build and test your storefront.

If you are several minor releases behind, update one minor release at a time. Each step is smaller, and the deprecation notes of each version tell you what the next ones remove.

> [!TIP]
> If your storefront started from the [starter storefront](https://github.com/graycoreio/create-ecommerce-app), compare its tags for your version and the new one. The starter has one commit for each release of Daffodil, so the difference between two tags shows what the update changes in a storefront.

## Public API

These policies cover Daffodil's public API: the symbols that you can import from a package or one of its entry points, such as `@daffodil/cart` and `@daffodil/cart/state`. The API reference of each package lists them.

Anything else can change in any release. Please do not rely on symbols or aspects of the API that we intentionally demarcate with `@docs-private` or are not visible in our documentation, these can change at any time with any release.
