/**
 * A page in a {@link DaffSeoBreadcrumbListSchema}.
 *
 * @see https://schema.org/ListItem
 */
export interface DaffSeoBreadcrumbListItemSchema {
  '@type': 'ListItem';
  /**
   * Where the page sits in the trail, starting at 1.
   */
  position: number;
  /**
   * The name of the page that search engines show.
   */
  name: string;
  /**
   * The absolute URL of the page.
   */
  item: string;
}

/**
 * The trail of pages that leads to a page, which search engines show in place of the page's URL.
 *
 * @see https://schema.org/BreadcrumbList
 *
 * @example Adding breadcrumbs to a route
 * ```ts
 * import { DaffSeoBreadcrumbListSchema } from '@daffodil/seo';
 * import { DaffRouteWithSeoData } from '@daffodil/seo/router';
 *
 * export const route: DaffRouteWithSeoData<DaffSeoBreadcrumbListSchema> = {
 *   path: 'shirts/polo',
 *   data: {
 *     daffSeoData: {
 *       schema: {
 *         '@context': 'https://schema.org',
 *         '@type': 'BreadcrumbList',
 *         itemListElement: [
 *           { '@type': 'ListItem', position: 1, name: 'Shirts', item: 'https://www.example.com/shirts' },
 *           { '@type': 'ListItem', position: 2, name: 'Polo', item: 'https://www.example.com/shirts/polo' },
 *         ],
 *       },
 *     },
 *   },
 * };
 * ```
 */
export interface DaffSeoBreadcrumbListSchema {
  '@context': 'https://schema.org';
  '@type': 'BreadcrumbList';
  /**
   * The pages of the trail, from the top of the site down to the page itself.
   */
  itemListElement: Array<DaffSeoBreadcrumbListItemSchema>;
}
