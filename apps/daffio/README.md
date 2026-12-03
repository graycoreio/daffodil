## Daff.io

### Getting Started
1. Create a `.env` in your working directory with the absolute path to your daffodil project root set to `DAFF_ROOT`. For example:
```bash
echo "DAFF_ROOT=/workspace/daffodil" >> .env
```
2. Build the daffio app:
```bash 
npx nx run @daffodil/daffio:build
```
3. Serve app:
```bash 
npx nx serve @daffodil/daffio
```

If you're using a dev container, you'll need to run:
```bash
npx nx serve @daffodil/daffio --host 0.0.0.0
```

4. Navigate to `localhost:4200` in your browser of choice

### Project Overview
Daff.io is the web application that explains the features of `@daffodil` and house the documentation of `@daffodil`.

### Contributing to daff.io
Generally speaking, you don't want to depend directly on the source of a dependency when developing, as that can cause unexpected issues at build and deployment time, as well as downstream effects for the developers that depend on your libraries. Yet, there are instances when quick development cycles that don't require a full rebuild can drastically improve development efficiency. E.g. changing styles in a component library.

For this reason, the `serve` target has a `dev-libs` configuration which depends directly on the `@daffodil` libraries source. This can be utilized for rapid feature prototyping, but should be used sparingly.

> `dev-libs` does not support `lint`ing or `build`ing, it only serves the purposes of the internal `@daffodil` development team.

You can run this project via:

```bash
npx nx run @daffodil/daffio:serve:dev-libs
```