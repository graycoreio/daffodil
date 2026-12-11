# Radio
A radio group lets users pick one option from a visible list of choices.

## Overview
Use radios when users need to see and compare every option before picking exactly one, like a shipping method or a card type. Only one radio in a group can be selected at a time.

<daff-docs-example-viewer example="basic-radio"></daff-docs-example-viewer>

## Best practices

**When to use**
- Users need to pick exactly one option from a short list
- Users need to see and compare every option before choosing

**When not to use**
- The list of options is long (use [native select](/libs/design/native-select/README.md) instead)
- Users need to make a single on or off choice (use [checkbox](/libs/design/checkbox/README.md) or [switch](/libs/design/switch/README.md) instead)

## Usage
Import `DAFF_RADIO_COMPONENTS` into your component:

```ts
import { DAFF_RADIO_COMPONENTS } from '@daffodil/design/radio';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [
    DAFF_RADIO_COMPONENTS,
  ],
})
export class CustomComponent {}
```

> **Deprecation notice:**
>
> `<daff-radio-set>` is deprecated. Use `<daff-radio-group>` instead.
>
> `DaffRadioModule` is deprecated. Use `DAFF_RADIO_COMPONENTS` instead.

## Anatomy
A radio group contains a label, one or more radios, and an optional hint and error message:

```html
<daff-radio-group [(value)]="cardType">
  <daff-form-label>Card type</daff-form-label>
  <daff-radio value="visa">Visa</daff-radio>
  <daff-radio value="mastercard">MasterCard</daff-radio>
  <daff-hint>You can change this later.</daff-hint>
  <daff-error-message>Please choose a card type.</daff-error-message>
</daff-radio-group>
```

- **`<daff-radio-group>`**: Groups the radios and holds the selected value.
- **`<daff-form-label>`**: The visible label of the radio group.
- **`<daff-radio>`**: A single option. It **cannot** be used outside of `<daff-radio-group>`.
- **`<daff-hint>`**: Optional help text displayed below the radios.
- **`<daff-error-message>`**: An optional error message displayed below the radios.

## Features

### Orientations
Use the `orientation` property on the radio group to change how its radios are laid out. The default orientation is `vertical`.

<daff-docs-example-viewer example="radio-orientations"></daff-docs-example-viewer>

### Hint
Add a `<daff-hint>` to the radio group to give users more context about the options.

<daff-docs-example-viewer example="radio-with-hint"></daff-docs-example-viewer>

### Disabled
Use the `disabled` property on a radio to make that option unavailable. Use it on the radio group to disable every radio in it.

<daff-docs-example-viewer example="disabled-radio"></daff-docs-example-viewer>

### Forms
Radio groups work with Angular forms using `formControl`, `formControlName`, or `ngModel`. Disabling the form control disables the radio group. To show a validation error, add a `<daff-error-message>` to the radio group when the control is invalid.

<daff-docs-example-viewer example="radio-with-forms"></daff-docs-example-viewer>

Radio groups also work with signal forms using `formField`. If you give the field a union type, the selected value is typed as one of the radio values.

<daff-docs-example-viewer example="radio-with-signal-forms"></daff-docs-example-viewer>

## Accessibility
Radio follows the [Radio Group WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/). Each radio uses a native `<input type="radio">`.

### Built-in behavior
- The radio group has a role of `radiogroup`.
- `aria-labelledby` on the radio group points to the `<daff-form-label>`.
- `aria-describedby` on the radio group points to the `<daff-hint>` and the `<daff-error-message>` when they're present.
- `aria-disabled` is set on disabled radio groups.
- Every radio in a group shares the same `name`, so the browser handles keyboard navigation between them.
- Disabled radios are skipped during keyboard navigation.

### Developer responsibilities
- Label the radio group with `<daff-form-label>`. If there's no visible label, use `aria-label` on the radio group.
- Give every radio descriptive text.

### Keyboard interactions
| Key | Action |
| --- | ------ |
| `Tab` / `Shift` + `Tab` | Moves focus into or out of the radio group, landing on the selected radio. |
| `Right Arrow` / `Down Arrow` | Selects the next radio, wrapping to the first. |
| `Left Arrow` / `Up Arrow` | Selects the previous radio, wrapping to the last. |
| `Space` | Selects the focused radio. |

## Troubleshooting

**Error: DaffRadioComponent must be wrapped in a DaffRadioGroupComponent**

This error is thrown when a radio is used without a radio group. Make sure your template looks like this:

```html
<daff-radio-group>
  <daff-form-label>Card type</daff-form-label>
  <daff-radio value="visa">Visa</daff-radio>
</daff-radio-group>
```
