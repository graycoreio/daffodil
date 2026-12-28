# Focus

Focus provides utilities for moving keyboard focus into an element and returning it when the element closes.

## Overview

When a component like a modal or sidebar opens, focus should move into it. When it closes, focus should return to the element that opened it. Without this, keyboard and screen reader users lose their place on the page.

Focus provides two utilities to handle this:

- `DaffFocusStackService` keeps a stack of previously focused elements so focus can be returned in the right order, even when components open on top of each other.
- `daffFocusableElementsSelector` is a CSS selector that matches elements that can receive keyboard focus.

## Focus stack

`DaffFocusStackService` is provided in root, so all components share one stack. Call `push()` to save the focused element before you move focus, and `pop()` to return focus to it.

## Focusable elements

`daffFocusableElementsSelector` matches links, buttons, form fields, `<details>` elements, and elements with a `tabindex` other than `-1`. Use it with `querySelector` to find the first element that can receive focus inside a container.

## Usage

The following example pushes the focused element onto the stack when a panel opens, moves focus to the first focusable element inside the panel, and returns focus when the panel closes:

```ts
import {
  Component,
  ElementRef,
  inject,
} from '@angular/core';

import {
  DaffFocusStackService,
  daffFocusableElementsSelector,
} from '@daffodil/design';

@Component({
  selector: 'custom-panel',
  templateUrl: './custom-panel.component.html',
})
export class CustomPanelComponent {
  private focusStack = inject(DaffFocusStackService);
  private elementRef = inject(ElementRef<HTMLElement>);

  open() {
    // Save the element that had focus before the panel opened.
    this.focusStack.push();

    const focusableChild = this.elementRef.nativeElement.querySelector<HTMLElement>(daffFocusableElementsSelector);
    focusableChild?.focus();
  }

  close() {
    // Return focus to the element that opened the panel.
    this.focusStack.pop();
  }
}
```

> [!NOTE]
> Call `push()` before you move focus into the new element. Otherwise, the stack saves the wrong element.

Daffodil's [modal](/libs/design/modal/README.md), [sidebar](/libs/design/sidebar/README.md), and [toast](/libs/design/toast/README.md) components already use the focus stack. You don't need to manage focus for them.
