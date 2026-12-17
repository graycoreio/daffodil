# Magento

The personalization packages extend the Magento drivers of `@daffodil/product`, `@daffodil/cart`, `@daffodil/order`, and `@daffodil/customer-order`. Provide each one after the driver it extends:

```ts
providers: [
  provideDaffProductMagentoDriver(),
  provideDaffProductPersonalizationMagentoDriver(),
  provideDaffCartMagentoDriver(),
  provideDaffCartPersonalizationMagentoDriver(),
  provideDaffOrderMagentoDriver(),
  provideDaffOrderPersonalizationMagentoDriver(),
  // only when using @daffodil/customer-order
  provideDaffCustomerOrderMagentoDriver(),
  provideDaffCustomerOrderPersonalizationMagentoDriver(),
]
```

## How Magento options map to Daffodil types

| Magento option | Daffodil type |
|---|---|
| `CustomizableFieldOption` | `text` with `multiline: false` |
| `CustomizableAreaOption` | `text` with `multiline: true` |
| `CustomizableDropDownOption` | `select` with `display: dropdown` |
| `CustomizableRadioOption` | `select` with `display: radio` |
| `CustomizableCheckboxOption` | `multiselect` with `display: checkbox` |
| `CustomizableMultipleOption` | `multiselect` with `display: list` |
| `CustomizableDateOption` | `date`, with the mode taken from `DATE`, `DATE_TIME`, or `TIME` |
| `CustomizableFileOption` | Not mapped. Magento's cart GraphQL cannot upload files. See the custom types guide. |

Options are only loaded with full products, not with product previews. Previews have an empty `personalization` list, and the product state keeps the options of a fully loaded product when a preview of it loads later.

## Limitations

- **Percentage surcharges in the cart.** Magento reports percentage surcharges of cart items as the percentage, so cart item personalization only includes fixed surcharges.
- **Bundle cart items.** A bundle cart item's personalization is the bundle's own customizable options. Magento only allows them on fixed price bundles, and it does not load the customizable options of a bundle's selections.
- **Orders.** Magento's order GraphQL only reports options as label/value pairs, so order item personalization has `null` option and value IDs. Magento also puts text options in `selected_options` and choice options in `entered_options`, and when a product has customizable options it reports them instead of a configurable item's attributes. For configurable order items, the driver treats both lists as personalization and clears the attributes when `entered_options` has entries. A configurable item whose only options are text options cannot be told apart from its attributes, so its text options are shown as attributes.
