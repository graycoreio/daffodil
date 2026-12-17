/**
 * An entry in a navigation index.
 * Use a type that extends this one for items with more fields.
 */
export interface DaffDocsNavItem {
  /**
   * The slash-separated path of the item in the navigation, e.g. `essentials/overview`.
   */
  id: string;
  title: string;
  /**
   * The URL path of the page, with a leading slash.
   */
  path?: string;
}
