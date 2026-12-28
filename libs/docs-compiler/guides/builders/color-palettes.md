---
description: Write the color palettes of a folder of Sass files to a JSON file with the color palettes builder of the Daffodil docs compiler.
---

# Color palettes builder

`@daffodil/docs-compiler/color-palettes` writes the color palettes of a folder of `.scss` files to one JSON file that your site reads, such as for a page that shows the colors of a design system.

## Example

Create a source of this builder with `daffDocsColorPalettes`, and add it to `outputs` with the path of the file:

```ts
import {
  daffDocsColorPalettes,
  daffDocsOutput,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [],
  outputs: [daffDocsOutput('/color-palettes.json', daffDocsColorPalettes({ source: 'libs/design/scss' }))],
});
```

With this output, the palettes in `libs/design/scss` are written to `color-palettes.json` in `outDir`.

The builder has no pages and no navigation index, so use it as an output and not as a source of a tree.

## Palettes

A palette is a Sass map of steps to colors, with a `///` comment that has a `@group color-palettes` annotation:

```scss
/// The blue palette.
/// @group color-palettes
$daff-blue: (
  10: #e6f0ff,
  20: #b3d1ff,
);
```

Only `///` comments count, and `//` comments are left out. A variable of the group that isn't a map, such as a single color, is left out too. The comments are parsed with [SassDoc](http://sassdoc.com/).

The file is an array of palettes, in the order of their files, then of their lines. Each palette has the name of its variable without the `$`, and its shades sorted by step:

```json
[
  {
    "name": "daff-blue",
    "shades": [
      { "step": 10, "color": "#e6f0ff" },
      { "step": 20, "color": "#b3d1ff" }
    ]
  }
]
```

Its types, `DaffDocsColorPalette` and `DaffDocsColorShade`, are in `@daffodil/docs-compiler/color-palettes/contract`, which has no Node.js code. `@daffodil/docs` exports them too.

## Options

| Option                                                       | Type     | Default  | Description                                                        |
| ------------------------------------------------------------ | -------- | -------- | ------------------------------------------------------------------ |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` | Required | The folder of `.scss` files. A folder without one fails the build. |

The output gives it its path.
