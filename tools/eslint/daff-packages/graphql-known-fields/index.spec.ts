import * as parser from '@typescript-eslint/parser';
import { RuleTester } from 'eslint';
import { join } from 'node:path';
import { describe } from 'vitest';

import { rule } from './index';

/**
 * The fixture is a workspace: the types of two versions of a platform, and a driver that serves both.
 * The options take absolute paths because the rule tester does not run ESLint in the workspace.
 */
const packages = join(import.meta.dirname, '..', 'test', 'fixtures', 'graphql-known-fields', 'versions', 'packages');
const driverFile = (file: string): string => join(packages, 'product', 'driver', 'magento', '2.4.7', 'src', file);

const shopifyDriverFile = (file: string): string => join(packages, 'product', 'driver', 'shopify', 'src', file);

const ruleTester = new RuleTester({
  languageOptions: {
    parser,
  },
});

describe('graphql-known-fields', () => {
  ruleTester.run('graphql-known-fields', rule, {
    valid: [
      {
        name: 'a document of a platform that has the types of one version',
        filename: shopifyDriverFile('get-product.ts'),
        options: [{ packages, platform: 'shopify' }],
        code: `
          import { gql } from 'apollo-angular';

          export const getProduct = gql\`
            query GetProduct($handle: String!) {
              product(handle: $handle) {
                id
                title
              }
            }
          \`;
        `,
      },
      {
        name: 'a document that selects fields that every version has, with a fragment and an extension point',
        filename: driverFile('get-product.ts'),
        options: [{ packages }],
        code: `
          import { gql } from 'apollo-angular';
          import { DocumentNode } from 'graphql';

          import { daffBuildFragmentNameSpread } from '@daffodil/core/graphql';

          import { productFragment } from './product-fragment';

          export const getProduct = (extraFragments: Array<DocumentNode> = []) => gql\`
            query GetProduct {
              products {
                items {
                  __typename
                  ...product
                  ... on SimpleProduct {
                    weight
                  }
                  \${daffBuildFragmentNameSpread(...extraFragments)}
                }
              }
            }
            \${productFragment}
          \`;
        `,
      },
      {
        name: 'a field and a type that no version has, each after a comment that disables the rule for the next line',
        filename: driverFile('product-fragment.ts'),
        options: [{ packages }],
        code: `
          import { gql } from 'apollo-angular';

          export const productFragment = gql\`
            fragment product on ProductInterface {
              sku
              # eslint-disable-next-line daff-packages/graphql-known-fields -- my-org/module-product-labels
              labels
            }
          \`;

          export const labelFragment = gql\`
            # eslint-disable-next-line daff-packages/graphql-known-fields -- my-org/module-product-labels
            fragment label on ProductLabel {
              text
            }
          \`;
        `,
      },
      {
        name: 'a file that has no document',
        filename: driverFile('transform.ts'),
        options: [{ packages }],
        code: 'export const transform = (product) => product.manufacturer;',
      },
      {
        name: 'a document that cannot be read without running it',
        filename: driverFile('get-product.ts'),
        options: [{ packages }],
        code: `
          import { gql } from 'apollo-angular';

          export const getProduct = (fields: string) => gql\`
            query GetProduct {
              products {
                itemz {
                  \${fields}
                }
              }
            }
          \`;
        `,
      },
    ],
    invalid: [
      {
        name: 'a field that a platform that has the types of one version does not have',
        filename: shopifyDriverFile('get-product.ts'),
        options: [{ packages, platform: 'shopify' }],
        code: `import { gql } from 'apollo-angular';

export const getProduct = gql\`
  query GetProduct($handle: String!) {
    product(handle: $handle) {
      id
      titel
    }
  }
\`;
`,
        errors: [
          {
            message: '`Product.titel` is not a field of shopify.',
            line: 7,
            column: 7,
          },
        ],
      },
      {
        name: 'a field that no version has',
        filename: driverFile('get-product.ts'),
        options: [{ packages }],
        code: `import { gql } from 'apollo-angular';

export const getProduct = gql\`
  query GetProduct {
    products {
      items {
        uid
        skuu
      }
    }
  }
\`;
`,
        errors: [{
          message: '`ProductInterface.skuu` is not a field of magento 2.4.7, 2.4.8.',
          line: 8,
          column: 9,
        }],
      },
      {
        name: 'a field that a version that the driver serves does not have',
        filename: driverFile('get-product.ts'),
        options: [{ packages }],
        code: `import { gql } from 'apollo-angular';

export const getProduct = gql\`
  query GetProduct {
    products {
      items {
        uid
        manufacturer
      }
    }
  }
\`;
`,
        errors: [{
          message: '`ProductInterface.manufacturer` is not a field of magento 2.4.8.',
          line: 8,
          column: 9,
        }],
      },
      {
        name: 'a field at the top level of a fragment, and a fragment on a type that no version has',
        filename: driverFile('product-fragment.ts'),
        options: [{ packages }],
        code: `import { gql } from 'apollo-angular';

export const productFragment = gql\`
  fragment product on ProductInterface {
    uid
    weight
    ... on SimpelProduct {
      weight
    }
  }
\`;
`,
        errors: [
          {
            message: '`ProductInterface.weight` is not a field of magento 2.4.7, 2.4.8.',
            line: 6,
            column: 5,
          },
          {
            message: '`SimpelProduct` is not a type of magento 2.4.7, 2.4.8.',
            line: 7,
            column: 12,
          },
        ],
      },
      {
        name: 'a field that no version has, two lines after a comment that disables the rule for the next line, and one after a comment that has no reason',
        filename: driverFile('product-fragment.ts'),
        options: [{ packages }],
        code: `
          import { gql } from 'apollo-angular';

          export const productFragment = gql\`
            fragment product on ProductInterface {
              # eslint-disable-next-line daff-packages/graphql-known-fields -- my-org/module-product-labels
              labels
              badges
              # eslint-disable-next-line daff-packages/graphql-known-fields
              ribbons
            }
          \`;
        `,
        errors: [
          { message: '`ProductInterface.badges` is not a field of magento 2.4.7, 2.4.8.' },
          { message: '`ProductInterface.ribbons` is not a field of magento 2.4.7, 2.4.8.' },
        ],
      },
      {
        name: 'a platform that has the types of no version',
        filename: driverFile('get-product.ts'),
        options: [{ packages: join(packages, 'product') }],
        code: `import { gql } from 'apollo-angular';

export const getProduct = gql\`
  query GetProduct {
    products {
      items {
        uid
      }
    }
  }
\`;
`,
        errors: [{ messageId: 'configuration' }],
      },
    ],
  });
});
