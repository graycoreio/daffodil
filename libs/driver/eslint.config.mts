import { defineConfig, globalIgnores } from 'eslint/config';
import rootConfig from '../../eslint.config';
export default defineConfig([
	globalIgnores([
		'libs/driver/magento/*/types/src/codegen/generated-magento-types.ts',
		'libs/driver/shopify/types/src/codegen/generated-shopify-types.ts',
	]),
	...rootConfig,
]);
