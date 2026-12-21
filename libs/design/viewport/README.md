# Viewport

The viewport structures a page using a predefined template based on common layout patterns.

## Overview
The viewport hosts one or more [sidebars](/libs/design/sidebar/README.md), positions a navigation area, and manages content shifting and backdrop interactions as sidebars open and close.

> [!NOTE]
> A viewport represents the entire page, so an app should render it only once. The `DaffViewportService` manages a single viewport's state, so viewports that share a service conflict with each other. If you do need more than one, see the [multiple viewports](#multiple-viewports) section.

## Usage
Import `DAFF_VIEWPORT_COMPONENTS` into your component:

```ts
import { DAFF_SIDEBAR_COMPONENTS } from '@daffodil/design/sidebar';
import { DAFF_VIEWPORT_COMPONENTS } from '@daffodil/design/viewport';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [
    DAFF_VIEWPORT_COMPONENTS,
    DAFF_SIDEBAR_COMPONENTS,
  ],
})
export class CustomComponent {}
```

## Anatomy
A viewport wraps a navigation area, the page content, an optional footer, and any sidebars:

```html
<daff-viewport>
  <nav daff-viewport-nav daff-navbar>
    Nav content
  </nav>
  <daff-sidebar>
    Sidebar content
  </daff-sidebar>
  <div class="page-content">
    Page content
  </div>
  <div daff-viewport-footer>
    Footer content
  </div>
</daff-viewport>
```

- **`<daff-viewport>`**: The container that positions its content and manages content shifting and backdrop interactions. Use it once per page.
- **`[daff-viewport-nav]`**: Optional navigation area, typically a [navbar](/libs/design/navbar/README.md). Its placement is controlled by `navPlacement`.
- **`[daff-viewport-footer]`**: Optional footer anchored to the bottom of the content area.
- **`<daff-sidebar>`**: One or more [sidebars](/libs/design/sidebar/README.md) rendered within the viewport.

## Features

### Visibility
Open and close sidebars with the `DaffViewportService`, passing the `side` you want to control:

```ts
import { DaffViewportService } from '@daffodil/design/viewport';

@Component({ /* ... */ })
export class CustomComponent {
  constructor(private viewportService: DaffViewportService) {}

  openSidebar() {
    this.viewportService.open('left');
  }

  closeSidebar() {
    this.viewportService.close('left');
  }

  toggleSidebar() {
    this.viewportService.toggle('left');
  }
}
```

### Multiple viewports
By default, every viewport in your app shares the same state. If a page has more than one viewport, give each one its own state. Add `provideDaffViewport()` to the `providers` of each component that renders a `<daff-viewport>`:

```ts
import {
  DAFF_VIEWPORT_COMPONENTS,
  provideDaffViewport,
} from '@daffodil/design/viewport';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [
    DAFF_VIEWPORT_COMPONENTS,
  ],
  providers: [
    provideDaffViewport(),
  ],
})
export class CustomComponent {}
```

### Stateless
By default, the viewport opens and closes its sidebars for you. If you keep sidebar state somewhere else, such as a store, set `stateless` to `true` and manage it yourself. A stateless viewport ignores the `DaffViewportService`.

To manage sidebar state yourself:

1. Bind `open` on each `<daff-sidebar>` to your own state.
2. Close the sidebar when `backdropClicked`, `escapePressed`, or `closeSidebar` events is emitted:

The following example keeps the sidebar state in a signal:

```html
<daff-viewport [stateless]="true" (backdropClicked)="close()">
  <daff-sidebar mode="over" [open]="open()" (escapePressed)="close()">
    <daff-sidebar-header [dismissible]="true" (closeSidebar)="close()">
      Sidebar title
    </daff-sidebar-header>
    Sidebar content
  </daff-sidebar>
  <div class="page-content">
    Page content
  </div>
</daff-viewport>
```

```ts
import {
  Component,
  signal,
} from '@angular/core';

import { DAFF_SIDEBAR_COMPONENTS } from '@daffodil/design/sidebar';
import { DAFF_VIEWPORT_COMPONENTS } from '@daffodil/design/viewport';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [
    DAFF_VIEWPORT_COMPONENTS,
    DAFF_SIDEBAR_COMPONENTS,
  ],
})
export class CustomComponent {
  open = signal(false);

  close() {
    this.open.set(false);
  }
}
```

### Navigation placement
Use the `navPlacement` property to control where a `[daff-viewport-nav]` element appears in relation to a `side-fixed` sidebar:

| Placement | Description |
| --------- | ----------- |
| `above` (default) | The nav spans the full width, above the sidebar. |
| `beside` | The nav appears beside the sidebar. |

```html
<daff-viewport navPlacement="beside">
  <nav daff-viewport-nav daff-navbar>
    Nav content
  </nav>
  <daff-sidebar mode="side-fixed" [open]="true">
    Sidebar content
  </daff-sidebar>
  <div class="page-content">
    Page content
  </div>
</daff-viewport>
```