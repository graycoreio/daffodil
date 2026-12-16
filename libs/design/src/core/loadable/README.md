# Loadable

Loadable shows that a component is processing a user action.

## Overview

`DaffLoadableDirective` applies the `daff-loading` CSS class when `loading` is `true`.

## Usage

Use `daffLoadable` as an attribute selector:

```html
<div daffLoadable [loading]="true">Content</div>
```

Or as an Angular host directive:

```ts
import { DaffLoadableDirective } from '@daffodil/design';

@Component({
  selector: 'custom-component',
  template: 'custom-component.html',
  hostDirectives: [
    {
      directive: DaffLoadableDirective,
      inputs: ['loading'],
    },
  ],
})
export class CustomComponent {}
```

## Styling

Use the applied CSS class to style the loading state. For example, show a spinner and prevent interaction while the component is loading:

```scss
.custom-component {
  .spinner {
    display: none;
  }

  &.daff-loading {
    pointer-events: none;

    .spinner {
      display: block;
    }
  }
}
```
