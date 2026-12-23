import type { MagentoCmsPage } from '@daffodil/platform-types-magento/auto';

export interface MagentoCmsPageRoute extends Pick<
  MagentoCmsPage,
  | 'relative_url'
  | 'redirect_code'
  | 'content'
  | 'content_heading'
  | 'identifier'
  | 'meta_description'
  | 'meta_keywords'
  | 'meta_title'
  | 'page_layout'
  | 'title'
  | 'url_key'
> {
  /**
   * The type of route, typically PRODUCT, CATEGORY or CMS_PAGE
   */
  type: 'CMS_PAGE';
}
