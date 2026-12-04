import { daffVersioningApplyConditions } from './resolve-conditions';

interface Options {
  browser?: string;
  conditions?: Array<string>;
  optimization?: boolean;
}

describe('@daffodil/commerce/versioning | daffVersioningApplyConditions', () => {
  it('removes the daffodil options', () => {
    const options = daffVersioningApplyConditions<Options>({ browser: 'src/main.ts', drivers: { magento: '2.4.7' }, packages: ['node_modules/@myorg/mypackage']}, ['cart-magento-2.4.7']);

    expect(options).toEqual({ browser: 'src/main.ts', conditions: ['cart-magento-2.4.7', 'module', 'production']});
  });

  it('adds the development default conditions when optimization is disabled', () => {
    const options = daffVersioningApplyConditions<Options>({ optimization: false }, ['cart-magento-2.4.7']);

    expect(options.conditions).toEqual(['cart-magento-2.4.7', 'module', 'development']);
  });

  it('keeps conditions set by the user instead of adding the default conditions', () => {
    const options = daffVersioningApplyConditions<Options>({ conditions: ['my-condition'], optimization: false }, ['cart-magento-2.4.7']);

    expect(options.conditions).toEqual(['cart-magento-2.4.7', 'my-condition']);
  });

  it('drops driver conditions that are already in the options', () => {
    const options = daffVersioningApplyConditions<Options>({ conditions: ['cart-magento-2.4.6', 'module', 'development']}, ['cart-magento-2.4.7']);

    expect(options.conditions).toEqual(['cart-magento-2.4.7', 'module', 'development']);
  });
});
