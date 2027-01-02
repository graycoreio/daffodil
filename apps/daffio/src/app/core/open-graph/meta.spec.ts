import { DaffDocType } from '@daffodil/docs-compiler/contract';

import {
  daffioGetOgImageMeta,
  daffioGetOgTitleMeta,
} from './meta';

describe('daffioGetOgImageMeta', () => {
  it('should point at the image of a page', () => {
    const meta = daffioGetOgImageMeta('https://www.daff.io', {
      id: '/docs/guides/essentials/drivers',
      title: 'Drivers',
      type: DaffDocType.ARTICLE,
      path: '/docs/guides/essentials/drivers',
      sourcePath: '/docs/guides/essentials/drivers.md',
      breadcrumbs: [],
      og: { image: 'og/docs/guides/essentials/drivers.webp' },
    });

    expect(meta).toEqual({
      property: 'og:image',
      content: 'https://www.daff.io/assets/og/docs/guides/essentials/drivers.webp',
    });
  });

  it('should point at the default image for a page without an image of its own', () => {
    const meta = daffioGetOgImageMeta('https://www.daff.io', {
      id: '/docs/api/cart/DaffCart',
      title: 'DaffCart',
      type: DaffDocType.API,
      path: '/docs/api/cart/DaffCart',
      sourcePath: '/libs/cart/src/models/cart.ts',
      breadcrumbs: [],
    });

    expect(meta).toEqual({
      property: 'og:image',
      content: 'https://www.daff.io/assets/og/default.webp',
    });
  });

  it('should point at the default image for a page without a doc', () => {
    expect(daffioGetOgImageMeta('https://next.daff.io', undefined)).toEqual({
      property: 'og:image',
      content: 'https://next.daff.io/assets/og/default.webp',
    });
  });
});

describe('daffioGetOgTitleMeta', () => {
  it('should use the title of a guide', () => {
    const meta = daffioGetOgTitleMeta({
      id: '/docs/guides/essentials/drivers',
      title: 'Drivers',
      type: DaffDocType.ARTICLE,
      path: '/docs/guides/essentials/drivers',
      sourcePath: '/docs/guides/essentials/drivers.md',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Guides', path: '/docs/guides' },
        { label: 'Drivers', path: '/docs/guides/essentials/drivers' },
      ],
    });

    expect(meta).toEqual({ property: 'og:title', content: 'Drivers' });
  });

  it('should use the meta title of a guide that has one', () => {
    const meta = daffioGetOgTitleMeta({
      id: '/docs/guides/platforms/magento',
      title: 'Magento',
      type: DaffDocType.ARTICLE,
      path: '/docs/guides/platforms/magento',
      sourcePath: '/docs/guides/platforms/magento.md',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Guides', path: '/docs/guides' },
        { label: 'Magento', path: '/docs/guides/platforms/magento' },
      ],
      meta: { title: 'Magento driver for Angular storefronts' },
    });

    expect(meta).toEqual({ property: 'og:title', content: 'Magento driver for Angular storefronts' });
  });

  it('should not add the package to the meta title of a package guide', () => {
    const meta = daffioGetOgTitleMeta({
      id: '/docs/packages/product/drivers',
      title: 'Drivers',
      type: DaffDocType.ARTICLE,
      path: '/docs/packages/product/drivers',
      sourcePath: '/libs/product/guides/drivers.md',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/product', path: '/docs/packages/product' },
        { label: 'Drivers', path: '/docs/packages/product/drivers' },
      ],
      meta: { title: 'Product drivers for Magento and Shopify' },
    });

    expect(meta).toEqual({ property: 'og:title', content: 'Product drivers for Magento and Shopify' });
  });

  it('should add the package to the title of a package guide', () => {
    const meta = daffioGetOgTitleMeta({
      id: '/docs/packages/product/drivers',
      title: 'Drivers',
      type: DaffDocType.ARTICLE,
      path: '/docs/packages/product/drivers',
      sourcePath: '/libs/product/guides/drivers.md',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/product', path: '/docs/packages/product' },
        { label: 'Drivers', path: '/docs/packages/product/drivers' },
      ],
    });

    expect(meta).toEqual({ property: 'og:title', content: 'Drivers | @daffodil/product' });
  });

  it('should not repeat the package in the title of a subpackage', () => {
    const meta = daffioGetOgTitleMeta({
      id: '/docs/packages/order/driver/magento/2.4.1',
      title: '@daffodil/order/driver/magento/2.4.1',
      type: DaffDocType.ARTICLE,
      path: '/docs/packages/order/driver/magento/2.4.1',
      sourcePath: '/libs/order/driver/magento/2.4.1/README.md',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/order', path: '/docs/packages/order' },
        { label: 'driver/magento/2.4.1', path: '/docs/packages/order/driver/magento/2.4.1' },
      ],
    });

    expect(meta).toEqual({ property: 'og:title', content: '@daffodil/order/driver/magento/2.4.1' });
  });

  it('should use the title of an API symbol, followed by its package', () => {
    const meta = daffioGetOgTitleMeta(<any>{
      id: '/docs/api/cart/DaffCartErrorCodes',
      symbolId: 'cart/src/DaffCartErrorCodes',
      title: 'DaffCartErrorCodes',
      name: 'DaffCartErrorCodes',
      type: DaffDocType.API,
      path: '/docs/api/cart/DaffCartErrorCodes',
      sourcePath: '/libs/cart/src/errors/codes.enum.ts',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'API', path: '/docs/api' },
        { label: '@daffodil/cart', path: '/docs/api/cart' },
        { label: 'DaffCartErrorCodes', path: '/docs/api/cart/DaffCartErrorCodes' },
      ],
    });

    expect(meta).toEqual({ property: 'og:title', content: 'DaffCartErrorCodes | @daffodil/cart' });
  });

  it('should return undefined for a page without a doc', () => {
    expect(daffioGetOgTitleMeta(undefined)).toBeUndefined();
  });
});
