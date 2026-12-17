import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  DOC_ID_SEGMENTS,
  navOrderId,
  sanitizeId,
} from './ids';

describe('sanitizeId', () => {
  it('should leave out the guides folder and the extension', () => {
    expect(sanitizeId('cart/guides/drivers.md', DOC_ID_SEGMENTS)).toEqual('cart/drivers');
  });

  it('should give a README the id of its folder', () => {
    expect(sanitizeId('order/driver/magento/2.4.0/README.md', DOC_ID_SEGMENTS)).toEqual('order/driver/magento/2.4.0');
  });

  it('should keep a README at the base', () => {
    expect(sanitizeId('README.md', DOC_ID_SEGMENTS)).toEqual('README');
  });

  it('should leave out src folders', () => {
    expect(sanitizeId('src/core/colorable/README.md', DOC_ID_SEGMENTS)).toEqual('core/colorable');
  });

  it('should only remove the last extension', () => {
    expect(sanitizeId('essentials/v2.0.md', DOC_ID_SEGMENTS)).toEqual('essentials/v2.0');
  });
});

describe('navOrderId', () => {
  it('should be empty for the base', () => {
    expect(navOrderId('index.json')).toEqual('');
  });

  it('should be the folder', () => {
    expect(navOrderId('essentials/index.json')).toEqual('essentials');
  });

  it('should leave out the guides folder', () => {
    expect(navOrderId('guides/theming/index.json')).toEqual('theming');
    expect(navOrderId('guides/index.json')).toEqual('');
  });

  it('should be the package for the guides folder of a package', () => {
    expect(navOrderId('cart/guides/index.json')).toEqual('cart');
    expect(navOrderId('cart/guides/drivers/index.json')).toEqual('cart/drivers');
  });
});
