import type {
  MagentoProductInterface,
  MagentoRoutableInterface,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoProductRoute extends
  Pick<MagentoRoutableInterface, 'relative_url' | 'redirect_code'>,
  Pick<
    MagentoProductInterface,
    | 'uid'
    | 'canonical_url'
    | 'meta_description'
    | 'name'
    | 'meta_title'
    | 'sku'
    | 'review_count'
    | 'rating_summary'
    | 'image'
    | 'price_range'
    | 'stock_status'
  > {
  /**
   * The type of route, typically PRODUCT, CATEGORY or CMS_PAGE
   */
  type: 'PRODUCT';
  /**
   * The type of route.
   */
  __typename: string;
}
