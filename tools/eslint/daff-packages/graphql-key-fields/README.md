# graphql-key-fields

> [!CAUTION]
> This rule is for the maintainers of Daffodil. It is not exposed for public use.

Requires a GraphQL document of a platform's driver to select the key fields of every object that it selects.

## The problem

Drivers of platforms that use GraphQl can give Apollo's cache a set of type policies. The `keyFields` of a type say which fields the cache builds the identity of an object from:

For example, [see the Magento type policies](https://github.com/graycoreio/daffodil/blob/develop/libs/driver/magento/src/apollo/type-policies.ts), specifically these contain object properties like:

<!-- eslint-skip -->

```ts
AvailablePaymentMethod: {
  keyFields: ['code'],
},
```

Apollo's cache throws when a response has an `AvailablePaymentMethod` without `code`. As a result, every query, mutation, and fragment of every driver has to select `code` wherever it selects an `AvailablePaymentMethod`.

## This rule

The rule finds these documents when you lint. It reads each `gql` template of a file from source and checks that every selection of an object has the key fields of the object's type.

In this example from Magento, `AvailablePaymentMethod` has the key field `code`, and `CartItemInterface` has the key field `uid`:

```ts
export const getCart = gql`
  query GetCart($cartId: String!) {
    cart(cart_id: $cartId) {
      available_payment_methods {
        title
      }
      items {
        quantity
        ... on SimpleCartItem {
          uid
        }
      }
    }
  }
`;
```

The rule reports both selections:

```text
`Query.cart.available_payment_methods` does not select code. The cache needs it to identify AvailablePaymentMethod in magento 2.4.7, 2.4.8, 2.4.9.
`Query.cart.items` does not select uid. The cache needs it to identify BundleCartItem, ConfigurableCartItem, DownloadableCartItem, VirtualCartItem in magento 2.4.7, 2.4.8, 2.4.9.
```

`items` selects `uid` only for a `SimpleCartItem`, so the rule names the other types that an item can be.

The rule reads the schema of the platform from its generated types, in `libs/platform-types-<platform>`. A platform with versions, such as Magento, has the types of each version in a directory that is named for it. A document of such a platform is checked against every version that its driver serves, because a version can add a type to an interface.

## When the rule reports a document

Add the key fields that the message names to the selection that it names.

- If the selection spreads a fragment, add the fields to the fragment, so that every document that spreads it gets them.
- If the fields are inside an inline fragment, such as `... on SimpleCartItem`, move them out of it, so that every type gets them.
- If you added the fields to a response that a transform reads, add them to the type of the response too.

If you changed `keyFields` in the type policies, lint every driver. The rule reports each document that the change breaks:

```bash
npx nx run-many -t lint
```

## Configuration

The rule is turned on in `tools/eslint/daff-packages/index.ts`, for the drivers of each platform that has type policies. Today that is Magento:

<!-- eslint-skip -->

```ts
{
  files: ['libs/*/driver/magento/**/*.ts', 'libs/*/magento/**/*.ts'],
  ignores: ['**/*.spec.ts', '**/testing/**'],
  plugins: {
    'daff-packages': { rules },
  },
  rules: {
    'daff-packages/graphql-key-fields': ['error', {
      platform: 'magento',
      typePolicies: 'libs/driver/magento/src/apollo/type-policies.ts',
    }],
  },
},
```

### Options

| Option             | Required | Default     | Description                                                                                                            |
| ------------------ | -------- | ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| `typePolicies`     | Yes      |             | The path of the file that defines the type policies of the driver, from the workspace root.                            |
| `platform`         | No       | `magento`   | The platform of the drivers: `magento` or `shopify`.                                                                   |
| `packages`         | No       | `libs`      | The path of the directory that has the packages, from the workspace root.                                              |
| `scope`            | No       | `@daffodil` | The npm scope of the packages. The rule uses it to follow an import of a fragment from another package.                |
| `reportUnverified` | No       | `false`     | Whether to report what the rule could not verify. See [what the rule does not verify](#what-the-rule-does-not-verify). |

ESLint rejects a configuration that has no `typePolicies`, or a `platform` that the rule doesn't know.

The Shopify driver has no type policies, so the rule is not turned on for it. Its cache gives an object an identity only when the object has an `id`.

### Example configurations

If the type policies of a driver move, name the new file:

<!-- eslint-skip -->

```ts
'daff-packages/graphql-key-fields': ['error', {
  platform: 'magento',
  typePolicies: 'libs/driver/magento/src/cache/type-policies.ts',
}],
```

To see what the rule skips, also report what it could not verify. This is useful when you change the rule, or when you look for documents that it can't cover:

<!-- eslint-skip -->

```ts
'daff-packages/graphql-key-fields': ['error', {
  platform: 'magento',
  typePolicies: 'libs/driver/magento/src/apollo/type-policies.ts',
  reportUnverified: true,
}],
```

## Key fields that are functions

The rule reads a `keyFields` function without running it:

| Function                                       | Key fields                                            |
| ---------------------------------------------- | ----------------------------------------------------- |
| `() => 'Cart'`                                 | None. Every object of the type has the same identity. |
| `({ id }) => ...`                              | The fields that the parameter names.                  |
| `fields => fields.a ? ['a', 'b'] : ['c', 'd']` | Every field of one of the arrays in the function.     |

The rule does not check the selections of a type with any other `keyFields` function. If you write one, give it one of these shapes, or the type loses its check.

## What the rule does not verify

The rule skips what it can't read without running the code. It says nothing about these unless `reportUnverified` is on:

- A template with an interpolation that is not a document, such as a string that is built when the driver runs.
- A selection that spreads a fragment that the rule can't find.
- What a document selects inside a field that the generated types don't have, such as a field of an extension of the platform.
- A selection of a type with a `keyFields` function that the rule can't read.

The rule also leaves out:

- An extension point of a document, such as `daffBuildFragmentNameSpread`. A fragment of an app can only add fields, so a selection that has its key fields without the extension point has them with it.
- The top level of a fragment. The rule checks it wherever the fragment is spread.
- The type policies that an app passes to the driver in place of the default ones. Those are the app's to check.