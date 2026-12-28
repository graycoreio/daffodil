# Openable

Openable opens and closes a component.

## Overview

`DaffOpenableDirective` applies the `daff-open` CSS class when `open` is `true`. Use it for components that show and hide content, like accordions, sidebars, and modals.

The directive has two modes. Choose one based on where the open state should live:

| Mode                | Use when                                                         | Example                  |
| ------------------- | ---------------------------------------------------------------- | ------------------------ |
| Stateless (default) | Something outside the component decides when it opens or closes. | Sidebar                  |
| Stateful            | The component opens and closes itself on user interaction.       | Accordion, modal, select |

Only use one mode in a component.

## Usage

Use `DaffOpenableDirective` as an Angular host directive, and inject it to open or close the component:

```ts
import {
  Component,
  inject,
} from '@angular/core';

import { DaffOpenableDirective } from '@daffodil/design';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  hostDirectives: [
    {
      directive: DaffOpenableDirective,
      inputs: ['open'],
      outputs: ['toggled'],
    },
  ],
})
export class CustomComponent {
  private openable = inject(DaffOpenableDirective);

  toggle() {
    this.openable.toggle();
  }
}
```

### Stateless

In stateless mode, `reveal`, `hide`, and `toggle` don't change `open`. They emit `toggled` with `true` to open or `false` to close, and the parent component sets `open` to that value.

The following example controls `custom-component` from a parent component:

```html
<custom-component [open]="isOpen()" (toggled)="isOpen.set($event)"></custom-component>
```

### Stateful

In stateful mode, `reveal`, `hide`, and `toggle` change `open` directly and emit `toggled`. Set `stateless` to `false`, and leave `open` out of the host directive's `inputs`:

```ts
import {
  Component,
  inject,
} from '@angular/core';

import { DaffOpenableDirective } from '@daffodil/design';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  hostDirectives: [
    {
      directive: DaffOpenableDirective,
      outputs: ['toggled'],
    },
  ],
})
export class CustomComponent {
  private openable = inject(DaffOpenableDirective);

  constructor() {
    this.openable.stateless = false;
  }

  toggle() {
    this.openable.toggle();
  }
}
```

> [!WARNING]
> Setting `open` from a parent on a stateful component throws an error in development mode. Call `reveal`, `hide`, or `toggle` instead.

## Styling

Use the applied CSS class to style the open state. For example, show hidden content when the component is open:

```scss
:host {
  .custom-content {
    display: none;
  }

  &.daff-open {
    .custom-content {
      display: block;
    }
  }
}
```
