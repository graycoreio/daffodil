import type { CodegenConfig } from '@graphql-codegen/cli';
import { join } from 'node:path';

/**
 * The version folder of the Magento driver that gets the types, such as `2.4.7`.
 */
const version = process.env.MAGENTO_DRIVER_VERSION;

/**
 * The URL of the GraphQL API of a Magento install of that version.
 */
const url = process.env.MAGENTO_GRAPHQL_URL;

if (!version) {
  throw new Error('Set MAGENTO_DRIVER_VERSION to a version folder of libs/driver/magento, such as 2.4.7');
}

if (!url) {
  throw new Error('Set MAGENTO_GRAPHQL_URL to the URL of the GraphQL API of a Magento install');
}

const config: CodegenConfig = {
  schema: url,
  generates: {
    [join(__dirname, 'magento', version, 'types', 'src', 'codegen', 'generated-magento-types.ts')]: {
      plugins: [
        'typescript',
      ],
      config: {
        typesPrefix: 'Magento',
        declarationKind: 'interface',
      },
    },
  },
};
export default config;
