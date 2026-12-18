import { defineConfig } from 'eslint/config';
import rootConfig, { restrictedImports } from '../../eslint.config';
export default defineConfig([
	...rootConfig,
	{
		// the docs config and the local builders run in Node.js, where the Angular package can't load
		files: ['**/apps/daffio/docs.config.ts', '**/apps/daffio/docs/**/*.ts'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: [
						...restrictedImports.paths,
						{
							name: '@daffodil/docs',
							message: 'Code that runs in Node.js imports from @daffodil/docs-compiler or @daffodil/docs-compiler/contract.',
						},
					],
					patterns: [
						...restrictedImports.patterns,
						{
							group: ['@daffodil/docs/*'],
							message: 'Code that runs in Node.js imports from @daffodil/docs-compiler or @daffodil/docs-compiler/contract.',
						},
					],
				},
			],
		},
	},
	{
		files: ['**/*.component.ts', '**/*.container.ts', '**/*.directive.ts'],
		rules: {
			'@angular-eslint/component-class-suffix': [
				'error',
				{
					suffixes: [
						'Component',
						'Container',
					]
				}
			],
			'@angular-eslint/component-selector': [
				'error',
				{
					type: 'element',
					prefix: 'daffio',
					style: 'kebab-case'
				}
			],
			'@angular-eslint/directive-selector': [
				'error',
				{
					type: 'attribute',
					prefix: 'daffio',
					style: 'camelCase'
				}
			],
		}
	},
	{
		files: [
			'**/*.spec.ts'
		],
		rules: {
			'@angular-eslint/prefer-on-push-component-change-detection': [
				0
			],
			'@angular-eslint/component-selector': [
				'error',
				{
					type: 'element',
					prefix: 'daffio',
					style: 'kebab-case'
				}
			],
			'@angular-eslint/directive-selector': [
				'error',
				{
					type: 'attribute',
					prefix: 'daffio',
					style: 'camelCase'
				}
			],
		}
	},
]);
