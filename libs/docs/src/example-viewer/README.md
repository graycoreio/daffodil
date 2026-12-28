# Example Viewer

Example viewer provides components and tokens for dynamically rendering live Angular component examples alongside their source files in documentation pages.

## Registering examples

Each example must be registered via `provideDaffDocsExampleContent` from `@daffodil/docs`. Provide an object with:
- `id` — a unique string identifier used to reference the example in the template.
- `component` — a lazy-loaded factory function returning a `Promise` of the component type.

```ts
import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

export const provideMyExampleContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'my-example',
    component: () => import('./my-example.component').then(c => c.MyExampleComponent),
  },
));
```

Register the provider in your route or application config:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideMyExampleContent(),
  ],
};
```

## Rendering an example

Use `DaffDocsExampleViewerComponent` in a template by passing the `example` input set to the registered example `id`:

```html
<daff-docs-example-viewer example="my-example" />
```

The component renders the live preview of the example component. To show its source files below the preview, pass them as `source`, a `DaffDocsExampleViewerSource`:

```html
<daff-docs-example-viewer example="my-example" [source]="mySource" />
```

`DaffDocsDocRendererComponent` does this for the examples in a doc's contents. A doc shows an example with an `example` element in its markdown, such as `<example name="my-example"></example>`, and the renderer replaces each one with a viewer whose `example` is the element's `name`. The `simple` attribute on the element sets `simple` on the viewer. The docs build embeds the source of each example in the doc that shows it, as `exampleSources`, and the renderer takes them with its `exampleSources` input:

```html
<daff-docs-doc-renderer [contents]="doc.contents" [exampleSources]="doc.exampleSources" />
```

## Simple mode

Pass `[simple]="true"` to hide the source file panel and only show the live preview:

```html
<daff-docs-example-viewer example="my-example" [simple]="true" />
```
