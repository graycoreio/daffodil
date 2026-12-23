# @daffodil/tools-drivers

> [!CAUTION]
> This is a private tool and is not exposed for public use.

## The problem

In Daffodil, we name sub-versioned drivers (like Magento's drivers) based upon the first version of a platform that we wrote compatability with. Our `auto` drivers make apps newer versions that have no specific driver of their own gets the closest older driver version. For example, `@daffodil/external-router/driver/magento/2.4.3` is the newest driver of `@daffodil/external-router`, so every app on Magento 2.4.7, 2.4.8, or 2.4.9 uses it.

This allows us to prevent having to re-define drivers as platform upgrade. It prevents a tremendous of code churn.

However, by design, nothing checks that this is safe against newer platform versions as they're released:

- A driver is written against one version of the platform. Its build and its specs only prove that it works with the types that it was written against.
- The platform changes between versions. A field that a driver reads can be removed, renamed, or become nullable in a newer version.
- A driver that no longer matches a newer version still builds and still gets selected for it. The app fails when it runs, in a store, with no error at build time.

So each new version of a platform is a risk for every older driver, and the only way to find a broken one is to read the schema changes by hand.

## This tool

The `verify` target compiles each driver once for every supported version of the platform that the driver serves. Each time, it uses the generated types of that version. A driver that reads something that a version doesn't have fails with a TypeScript error that names the version.

When a driver fails, you have two options:

- If one driver can work with both versions, change the driver so that it compiles with the types of each of them.
- If it can't, add a driver that is named for the version that changed. The older driver then stops serving that version and the versions after it.

The tool can only check a driver that takes the types of its requests and responses from the `auto` entry point of the platform's types, such as `@daffodil/platform-types-magento/auto`. It reports any other driver as `not verified` and passes it without a check.

## Usage

Verify the drivers:

```bash
npx nx run @daffodil/tools-drivers:verify
```

The target first builds every package that has automatically versioned drivers, because the tool reads the packages that a driver imports from `dist`. The plugin in `plugin.ts` makes `@daffodil/tools-drivers` depend on those packages, so a new one needs no configuration.

### Options

| Option     | Default   | Description                                                               |
| ---------- | --------- | ------------------------------------------------------------------------- |
| `platform` | `magento` | The platform of the drivers.                                              |
| `packages` | `libs`    | The path of the directory that has the packages, from the workspace root. |

## Structure

| Path                        | Contents                                                        |
| --------------------------- | --------------------------------------------------------------- |
| `verify/executor.ts`        | The nx executor behind the `verify` target.                     |
| `verify/served-versions.ts` | The rule that gives each version of a platform to a driver.     |
| `verify/test-data`          | The workspaces that the spec of the executor runs against.      |
| `plugin.ts`                 | The nx plugin that finds the packages to build before `verify`. |
| `test-data`                 | The packages that the spec of the plugin runs against.          |
