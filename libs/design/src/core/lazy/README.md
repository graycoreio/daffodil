# Lazy

Lazy defines a component that loads only when it's needed.

## Overview

`DaffLazyComponent` is an object with an `import` function that returns a promise of a component. Use it to pass a component around without loading its code until it's rendered, so the component isn't included in the initial bundle.

## Defining a lazy component

The following example uses a dynamic `import()` in `lazy-panel-content.ts` to load the file and return the component:

```ts
import { DaffLazyComponent } from '@daffodil/design';

export const lazyPanelContent: DaffLazyComponent = {
  import: () => import('./panel-content.component').then((m) => m.PanelContentComponent),
};
```

## Usage

The following example accepts a `DaffLazyComponent` as an input, loads it, and renders it with `NgComponentOutlet`:

```ts
import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  input,
  resource,
} from '@angular/core';

import { DaffLazyComponent } from '@daffodil/design';

@Component({
  selector: 'custom-panel',
  template: `<ng-container *ngComponentOutlet="component.value() ?? null"></ng-container>`,
  imports: [NgComponentOutlet],
})
export class CustomPanelComponent {
  content = input.required<DaffLazyComponent>();

  component = resource({
    params: () => this.content(),
    loader: ({ params }) => params.import(),
  });
}
```

The following example passes the lazy component to `custom-panel` from a parent component:

```ts
import { Component } from '@angular/core';

import { CustomPanelComponent } from './custom-panel.component';
import { lazyPanelContent } from './lazy-panel-content';

@Component({
  selector: 'custom-page',
  template: `<custom-panel [content]="panelContent"></custom-panel>`,
  imports: [CustomPanelComponent],
})
export class CustomPageComponent {
  panelContent = lazyPanelContent;
}
```
