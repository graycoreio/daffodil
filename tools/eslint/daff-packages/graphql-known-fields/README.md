# graphql-known-fields

> [!CAUTION]
> This rule is for the maintainers of Daffodil. It is not exposed for public use.

Requires a GraphQL document of a platform's driver to select only the fields and types that the platform has.

## This rule

The rule reads each `gql` template of a file from source and looks up every field and every fragment type in the generated types of the platform, in `libs/platform-types-<platform>`.

What it checks a document against depends on the platform:

- Shopify has the types of one version of its API. Every document of a Shopify driver is checked against them.
- Magento has the types of each version in a directory that is named for it. A file of a driver that is named for a version, such as `libs/order/driver/magento/2.4.1`, is checked against the versions that the driver serves. Any other file is checked against every version that has types.

In this example from Magento, `total_quantitty` is misspelled, and `new_field` stands for a field that only Magento 2.4.8 and later have:

```ts
export const getCart = gql`
  query GetCart($cartId: String!) {
    cart(cart_id: $cartId) {
      id
      total_quantitty
      new_field
    }
  }
`;
```

The rule names the versions that don't have each field:

```text
`Cart.total_quantitty` is not a field of magento 2.4.7, 2.4.8, 2.4.9.
`Cart.new_field` is not a field of magento 2.4.7.
```

It also reports a fragment on a type that a version doesn't have:

```text
`SimpelProduct` is not a type of magento 2.4.7, 2.4.8, 2.4.9.
```

A message for a platform without versions names only the platform:

```text
`Product.priceRangee` is not a field of shopify.
```

## Configuration

### Options

| Option     | Required | Default     | Description                                                                                             |
| ---------- | -------- | ----------- | ------------------------------------------------------------------------------------------------------- |
| `platform` | No       | `magento`   | The platform of the drivers: `magento` or `shopify`.                                                    |
| `packages` | No       | `libs`      | The path of the directory that has the packages, from the directory that ESLint runs in.                |
| `scope`    | No       | `@daffodil` | The npm scope of the packages. The rule uses it to follow an import of a fragment from another package. |

ESLint rejects a configuration with a `platform` that the rule doesn't know.

### Example configurations

Check the drivers of a platform. The rule takes one platform, so the files of the block are the drivers of that platform:

<!-- eslint-skip -->
```ts
{
  files: ['libs/*/driver/magento/**/*.ts'],
  ignores: ['**/*.spec.ts'],
  plugins: {
    'daff-packages': { rules },
  },
  rules: {
    'daff-packages/graphql-known-fields': ['error', { platform: 'magento' }],
  },
},
```

Check the drivers of a second platform with a second block:

<!-- eslint-skip -->
```ts
{
  files: ['libs/*/driver/shopify/**/*.ts'],
  ignores: ['**/*.spec.ts'],
  plugins: {
    'daff-packages': { rules },
  },
  rules: {
    'daff-packages/graphql-known-fields': ['error', { platform: 'shopify' }],
  },
},
```

Report a field as a warning:

<!-- eslint-skip -->
```ts
'daff-packages/graphql-known-fields': ['warn', { platform: 'magento' }],
```

Read the packages from another directory, with another npm scope:

<!-- eslint-skip -->
```ts
'daff-packages/graphql-known-fields': ['error', {
  platform: 'magento',
  packages: 'packages',
  scope: '@my-org',
}],
```

Turn the rule off for a driver that the rule can't check, such as a driver of an extension of the platform. Put the block after the one that turns the rule on:

<!-- eslint-skip -->
```ts
{
  files: ['libs/my-extension/driver/magento/**/*.ts'],
  rules: {
    'daff-packages/graphql-known-fields': 'off',
  },
},
```

Skip one field or type that a module of the platform adds, such as a Magento module that a driver requires. Put a comment that disables the rule for the next line above it, inside the document, with the module as the reason:

```ts
export const cartAddressFragment = gql`
  fragment cartAddress on CartAddressInterface {
    # eslint-disable-next-line daff-packages/graphql-known-fields -- graycore/magento2-quote-graphql-aux
    customer_address_id
    city
  }
`;
```

ESLint doesn't read a comment inside a template, so the rule reads this one itself. It is a GraphQL comment, so it starts with `#`, and it needs a reason after `--`. It covers only the next line. The rest of the document is still checked. What a skipped field or a fragment on a skipped type selects is not checked, because the types don't have it.

Turn the rule off for one document, when the rest of the file can be checked:

<!-- eslint-skip -->
<!-- eslint-skip -->
```ts
/* eslint-disable daff-packages/graphql-known-fields -- store credit is an extension of Magento */
export const getStoreCredit = gql`
  ...
`;
/* eslint-enable daff-packages/graphql-known-fields */
```
