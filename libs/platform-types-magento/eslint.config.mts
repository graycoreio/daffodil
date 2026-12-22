import { defineConfig, globalIgnores } from 'eslint/config';
import rootConfig from '../../eslint.config';
export default defineConfig([
	globalIgnores([
		'libs/platform-types-magento/*/src/generated-magento-types.ts',
	]),
	...rootConfig,
]);
