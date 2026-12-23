import type { MagentoCategoryTree } from '@daffodil/platform-types-magento/auto';

import { MagentoCategoryRouteProduct } from './category-route-product';

export interface MagentoCategoryRoute extends Pick<
  MagentoCategoryTree,
  | 'relative_url'
  | 'redirect_code'
  | 'uid'
  | 'canonical_url'
  | 'meta_description'
  | 'name'
  | 'meta_title'
> {
  /**
   * The type of route, typically PRODUCT, CATEGORY or CMS_PAGE
   */
  type: 'CATEGORY';
  /**
   * The list of items in the category.
   */
  products: {
    items: MagentoCategoryRouteProduct[];
  };
}
