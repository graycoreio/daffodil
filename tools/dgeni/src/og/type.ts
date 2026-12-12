/**
 * The line above the title of an Open Graph image.
 * It says where a doc lives, because titles like "Drivers" or "Usage" repeat across packages.
 */
export interface DaffOgImageContext {
  text: string;
  /**
   * Whether the context is a package name, such as `@daffodil/cart`.
   * Package names keep their case. Other contexts are set in uppercase.
   */
  isPackage: boolean;
}

/**
 * What an Open Graph image shows.
 */
export interface DaffOgImageCard {
  title: string;
  context: DaffOgImageContext;
}
