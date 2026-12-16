# Manage Container Layout

Manage container layout passes a component's layout styles down to a nested container.

## Overview

[DaffContainerComponent](/libs/design/container/README.md) restricts content to a maximum width. Where you place it affects your layout.

If you wrap a component in a container, the container may limit the width of elements that should span the full page, like a hero's background:

```html
<daff-container size="lg">
  <daff-hero></daff-hero>
</daff-container>
```

If you place the container inside the component instead, the container sits between the component and its content. Layout styles set on the component, like `display: grid` or `display: flex`, apply to the container instead of the content:

```html
<daff-hero>
  <daff-container size="lg"></daff-container>
</daff-hero>
```

`DaffManageContainerLayoutDirective` solves this by passing the component's layout styles down to the container, so the content is laid out as if the container wasn't there.

## Usage

Use `daffManageContainerLayout` as an attribute selector:

```ts
import { DaffManageContainerLayoutDirective } from '@daffodil/design';
import { DAFF_CONTAINER_COMPONENTS } from '@daffodil/design/container';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [DaffManageContainerLayoutDirective, DAFF_CONTAINER_COMPONENTS],
})
export class CustomComponent {}
```

```html
<div class="custom-layout" daffManageContainerLayout>
  <daff-container size="lg">
    <div>Column one</div>
    <div>Column two</div>
  </daff-container>
</div>
```

Or as an Angular host directive:

```ts
import { DaffManageContainerLayoutDirective } from '@daffodil/design';
import { DAFF_CONTAINER_COMPONENTS } from '@daffodil/design/container';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [DAFF_CONTAINER_COMPONENTS],
  hostDirectives: [
    {
      directive: DaffManageContainerLayoutDirective,
    },
  ],
})
export class CustomComponent {}
```

```html
<daff-container size="lg">
  <div>Column one</div>
  <div>Column two</div>
</daff-container>
```

> [!NOTE]
> The container must be a direct child of the element with the directive.

## Styling

Set layout styles on the element with the directive. The following example creates a two-column grid. The container passes it down, so each `div` becomes a column:

```scss
.custom-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}
```

The container passes down these styles:

| Category  | Properties                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Display   | `display`                                                                                                                                              |
| Flex      | `flex`, `flex-flow`, `flex-direction`, `flex-wrap`                                                                                                     |
| Grid      | `grid`, `grid-template`, `grid-template-areas`, `grid-template-columns`, `grid-template-rows`, `grid-auto-columns`, `grid-auto-rows`, `grid-auto-flow` |
| Alignment | `place-items`, `place-content`, `justify-content`, `justify-items`, `align-items`, `align-content`                                                     |
| Spacing   | `gap`                                                                                                                                                  |
