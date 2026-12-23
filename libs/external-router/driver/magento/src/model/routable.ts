import type { MagentoRoutableInterface } from '@daffodil/platform-types-magento/auto';

export interface MagentoRoutable extends Pick<MagentoRoutableInterface, 'relative_url' | 'redirect_code'> {
  /**
   * The type of route, typically PRODUCT, CATEGORY or CMS_PAGE
   */
  type: 'UNKNOWN' | null;
}
