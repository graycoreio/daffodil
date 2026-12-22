import { defineConfig, globalIgnores } from 'eslint/config';
import rootConfig from '../../eslint.config';
export default defineConfig([
	globalIgnores([
		'libs/platform-types-shopify/src/generated-shopify-types.ts',
	]),
	...rootConfig,
]);
