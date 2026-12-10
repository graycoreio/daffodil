# Checkbox
A checkbox lets users turn an option on or off, either on its own or as part of a group of related options.

## Overview
Users can select zero, one, or any number of checkboxes. They can be used standalone for single selections or grouped within a checkbox set for multiple related options.

<daff-docs-example-viewer example="basic-checkbox"></daff-docs-example-viewer>

## Best practices

### When to use
- Use a single checkbox when users need to confirm or opt in to something.
- Use a checkbox group when users can choose zero, one, or several options from a list.

### When not to use
- Don't use checkboxes when users can only choose one option (of several choices). Use [radio](/libs/design/radio/README.md) instead.
- Don't use a checkbox for a setting that takes effect immediately. Use [switch](/libs/design/switch/README.md) instead.

## Usage
Import `DAFF_CHECKBOX_COMPONENTS` into your component:

```ts
import { DAFF_CHECKBOX_COMPONENTS } from '@daffodil/design/checkbox';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [
    DAFF_CHECKBOX_COMPONENTS,
  ],
})
export class CustomComponent {}
```

> **Deprecation notice:**
>
> `DaffCheckboxSetComponent` (`<daff-checkbox-set>`) is deprecated and will be removed in version 0.99.0. Use `<daff-checkbox-group>` instead. Importing through `DaffCheckboxModule` is also deprecated.

## Anatomy
A checkbox can be used on its own. Place the label text inside of it:

```html
<daff-checkbox [formControl]="termsControl">Accept terms and conditions</daff-checkbox>
```

A checkbox group contains a label and one or more checkboxes:

```html
<daff-checkbox-group [formControl]="notificationsControl">
  <daff-checkbox-group-label>Notifications</daff-checkbox-group-label>
  <daff-checkbox value="email">Email</daff-checkbox>
  <daff-checkbox value="sms">SMS</daff-checkbox>
  <daff-hint>Choose how you want to hear about your orders.</daff-hint>
</daff-checkbox-group>
```

- **`<daff-checkbox>`**: A single checkbox and its label.
- **`<daff-checkbox-group>`**: Groups related checkboxes and holds their combined value.
- **`<daff-checkbox-group-label>`**: The label that describes the group.
- **`<daff-hint>`**: Optional helper text for a checkbox or a group.
- **`<daff-error-message>`**: Optional validation error for a checkbox or a group.

## Features

### Checkbox group
A checkbox group collects the `value` of each checked checkbox into an array. Give every checkbox in the group a unique `value`.

<daff-docs-example-viewer example="checkbox-group"></daff-docs-example-viewer>

### Values
On its own, a checkbox's value is `true` when it's checked and `false` when it isn't. Its `value` property is only set on the native input.

In a group, the group's value is an array that contains the `value` of each checked checkbox, in the order that they were checked. A `value` can be any type, including objects. Checkboxes are matched to the group's value with `===`, so use the same object references in the group's value and on the checkboxes.

```ts
import { FormControl } from '@angular/forms';

interface Size {
  id: number;
  label: string;
}

export class CustomComponent {
  sizes: Size[] = [
    { id: 1, label: 'Small' },
    { id: 2, label: 'Medium' },
  ];

  sizesControl = new FormControl<Size[]>([this.sizes[1]]);
}
```

```html
<daff-checkbox-group [formControl]="sizesControl">
  <daff-checkbox-group-label>Sizes</daff-checkbox-group-label>
  @for (size of sizes; track size.id) {
    <daff-checkbox [value]="size">{{ size.label }}</daff-checkbox>
  }
</daff-checkbox-group>
```

### Forms
A single checkbox works with `formControl`, `formControlName`, and `ngModel`.

A checkbox group is a single form control, no matter how many checkboxes it contains. Bind the control to `<daff-checkbox-group>` instead of binding a control to each checkbox. The control's value only contains the checked values, so you don't need a control, or a `false` entry, for each unchecked checkbox. Values in the control that don't match a checkbox are kept.

Without a form, use `[(value)]` on the group:

```html
<daff-checkbox-group [(value)]="notifications">
  <daff-checkbox-group-label>Notifications</daff-checkbox-group-label>
  <daff-checkbox value="email">Email</daff-checkbox>
  <daff-checkbox value="sms">Text message</daff-checkbox>
</daff-checkbox-group>
```

A checkbox group also works with signal forms through `formField`:

<daff-docs-example-viewer example="checkbox-group-with-signal-forms"></daff-docs-example-viewer>

### Orientation
Use the `orientation` property on a checkbox group to stack its checkboxes in a `vertical` (default) or `horizontal` direction.

<daff-docs-example-viewer example="checkbox-group-orientations"></daff-docs-example-viewer>

### Required
Use the `required` property to show a required indicator next to the label of a checkbox or a group. The property only shows the indicator. Validate the value with your form.

With reactive forms, the indicator is shown automatically when the control of a checkbox has `Validators.required` or `Validators.requiredTrue`, or when the control of a group has `Validators.required`.

<daff-docs-example-viewer example="required-checkbox"></daff-docs-example-viewer>

### Disabled
Use the `disabled` property to disable a checkbox, or disable its form control. Disabling a checkbox group disables every checkbox in it.

<daff-docs-example-viewer example="disabled-checkbox"></daff-docs-example-viewer>

### Hints
Use `<daff-hint>` to show helper text below a checkbox or a group.

<daff-docs-example-viewer example="checkbox-with-hint"></daff-docs-example-viewer>

<daff-docs-example-viewer example="checkbox-group-with-hint"></daff-docs-example-viewer>

Hints and error messages inside of a checkbox aren't shown when the checkbox is in a group. Place them in the group instead.

### Errors
Use `<daff-error-message>` to show a validation error below a checkbox or a group.

<daff-docs-example-viewer example="checkbox-with-error"></daff-docs-example-viewer>

<daff-docs-example-viewer example="checkbox-group-with-error"></daff-docs-example-viewer>

## Accessibility
Checkbox follows the [Checkbox WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/).

### Built-in behavior
- Each checkbox uses a native `<input type="checkbox">` that's linked to its label.
- A checkbox group has `role="group"` and is labelled by its `<daff-checkbox-group-label>` through `aria-labelledby`.
- `<daff-hint>` and `<daff-error-message>` are linked to the checkbox or the group through `aria-describedby`. When both are shown, the error message is used.
- A disabled group sets `aria-disabled="true"` and disables each of its checkboxes.

### Developer responsibilities
- Place descriptive label text inside of every `<daff-checkbox>`.
- Label every checkbox group with `<daff-checkbox-group-label>`. If you leave it out, set `aria-label` on `<daff-checkbox-group>`.
- If you set a custom `id` on a checkbox or a group, make sure that it's unique.

### Keyboard interactions
| Key | Action |
| --- | ------ |
| `Space` | Checks or unchecks the focused checkbox. |
| `Tab` | Moves focus to the next checkbox or focusable element. |
| `Shift` + `Tab` | Moves focus to the previous checkbox or focusable element. |
