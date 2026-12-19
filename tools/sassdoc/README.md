# @daffodil/tools-sassdoc

Writes the color palettes of `@daffodil/design` to `dist/docs-assets/sassdoc/color-palettes.json`, which the color palettes page of daff.io reads.

The script reads the palettes with the [color palettes builder](/libs/docs-compiler/guides/builders/color-palettes.md) of `@daffodil/docs-compiler`. daff.io's docs config writes the same file with that builder, but dgeni builds daff.io's docs until the docs compiler does. This tool writes the file until then.

## Build

```bash
npx nx run @daffodil/tools-sassdoc:build
```

To add a palette, refer to [Palettes](/libs/docs-compiler/guides/builders/color-palettes.md#palettes).
