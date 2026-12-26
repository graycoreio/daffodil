import * as parser from '@typescript-eslint/parser';
import { RuleTester } from 'eslint';
import { join } from 'node:path';
import { describe } from 'vitest';

import { rule } from './index';

/**
 * The fixtures are workspaces: the types of a platform, the type policies of its driver, and the files that a linted file imports.
 * The options take absolute paths because the rule tester does not run ESLint in the workspace.
 */
const packages = (workspace: string): string => join(import.meta.dirname, '..', 'test', 'fixtures', 'graphql-key-fields', workspace, 'packages');
const typePolicies = (workspace: string): string => join(packages(workspace), 'driver', 'magento', 'src', 'apollo', 'type-policies.ts');
const driverFile = (workspace: string, file: string): string => join(packages(workspace), 'product', 'driver', 'magento', '2.4.7', 'src', file);

const ruleTester = new RuleTester({
  languageOptions: {
    parser,
  },
});

describe('graphql-key-fields', () => {
  ruleTester.run('graphql-key-fields', rule, {
    valid: [
      {
        name: 'a document that gets its key fields from fragments of other files, and has an extension point',
        filename: driverFile('selected', 'get-product.ts'),
        options: [{ packages: packages('selected'), typePolicies: typePolicies('selected') }],
        code: `
          import { gql } from 'apollo-angular';
          import { DocumentNode } from 'graphql';

          import { daffBuildFragmentNameSpread } from '@daffodil/core/graphql';
          import { magentoImageFragment } from '@daffodil/driver/magento';

          import { productFragment } from './product-fragment';

          export const GET_PRODUCT_QUERY_NAME = 'GetProduct';

          export const getProduct = (extraFragments: Array<DocumentNode> = []) => gql\`
            query \${GET_PRODUCT_QUERY_NAME} {
              products {
                items {
                  ...product
                  image {
                    ...image
                  }
                  \${daffBuildFragmentNameSpread(...extraFragments)}
                }
              }
            }
            \${productFragment}
            \${magentoImageFragment}
          \`;
        `,
      },
      {
        name: 'a fragment that leaves the key fields of its own type to where it is spread',
        filename: driverFile('selected', 'product-extras.ts'),
        options: [{ packages: packages('selected'), typePolicies: typePolicies('selected') }],
        code: `
          import { gql } from 'apollo-angular';

          export const productExtras = gql\`
            fragment productExtras on ProductInterface {
              sku
            }
          \`;
        `,
      },
      {
        name: 'a file that has no document',
        filename: driverFile('selected', 'transform.ts'),
        options: [{ packages: packages('selected'), typePolicies: typePolicies('selected') }],
        code: 'export const sku = (product: { sku: string }): string => product.sku;',
      },
      {
        name: 'a document that cannot be verified',
        filename: driverFile('unreadable', 'get-product.ts'),
        options: [{ packages: packages('unreadable'), typePolicies: typePolicies('unreadable') }],
        code: `
          import { gql } from 'apollo-angular';

          import { productFragment } from './product-fragment';

          export const getProduct = gql\`
            query GetProduct {
              products {
                items {
                  ...product
                }
              }
            }
            \${productFragment}
          \`;
        `,
      },
    ],
    invalid: [
      {
        name: 'a document that leaves out the key fields of an object, in every version that the driver serves',
        filename: driverFile('missing', 'get-product.ts'),
        options: [{ packages: packages('missing'), typePolicies: typePolicies('missing') }],
        code: `
import { gql } from 'apollo-angular';

export const getProduct = gql\`
  query GetProduct {
    products {
      items {
        sku
        image {
          label
        }
      }
    }
  }
\`;
        `,
        errors: [
          {
            message: '`Query.products.items` does not select uid. The cache needs it to identify SimpleProduct in magento 2.4.7, 2.4.8.',
            line: 7,
            column: 7,
          },
          {
            message: '`Query.products.items.image` does not select url. The cache needs it to identify ProductImage in magento 2.4.7, 2.4.8.',
            line: 9,
            column: 9,
          },
        ],
      },
      {
        name: 'a fragment that leaves out the key fields of an object that it nests',
        filename: driverFile('selected', 'product-extras.ts'),
        options: [{ packages: packages('selected'), typePolicies: typePolicies('selected') }],
        code: `
import { gql } from 'apollo-angular';

export const productExtras = gql\`
  fragment productExtras on ProductInterface {
    image {
      label
    }
  }
\`;
        `,
        errors: [
          {
            message: '`ProductInterface.image` does not select url. The cache needs it to identify ProductImage in magento 2.4.7.',
            line: 6,
            column: 5,
          },
        ],
      },
      {
        name: 'a document that cannot be verified, when that is reported',
        filename: driverFile('unreadable', 'get-product.ts'),
        options: [{ packages: packages('unreadable'), typePolicies: typePolicies('unreadable'), reportUnverified: true }],
        code: `
import { gql } from 'apollo-angular';

import { productFragment } from './product-fragment';

export const getProduct = gql\`
  query GetProduct {
    products {
      items {
        ...product
      }
    }
    reviews {
      items {
        sku
      }
    }
  }
  \${productFragment}
\`;
        `,
        errors: [
          {
            message: 'The key fields of this document are not verified: the types do not have Query.reviews.',
            line: 6,
            column: 31,
          },
          {
            message: 'The key fields of this document are not verified: the fragment product could not be read.',
            line: 6,
            column: 31,
          },
        ],
      },
      {
        name: 'a document of a platform that has no types',
        filename: driverFile('selected', 'get-product.ts'),
        options: [{ packages: join(packages('selected'), 'product'), typePolicies: typePolicies('selected') }],
        code: `
import { gql } from 'apollo-angular';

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
        errors: [
          {
            messageId: 'configuration',
            line: 1,
          },
        ],
      },
    ],
  });
});
