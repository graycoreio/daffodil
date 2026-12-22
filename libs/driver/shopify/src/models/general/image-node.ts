import { ShopifyImage } from '@daffodil/platform-types-shopify';

export interface ShopifyImageNode extends Omit<ShopifyImage, 'src' | 'transformedSrc' | 'originalSrc'> {}
