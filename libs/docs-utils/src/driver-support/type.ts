/**
 * A platform that Daffodil packages can have drivers for.
 */
export interface DaffDocsDriverSupportPlatform {
  /**
   * The platform's identifier, such as `magento`.
   */
  id: string;
  /**
   * The platform's display name, such as `Magento`.
   */
  label: string;
  /**
   * Whether the platform is selected before the reader changes anything.
   */
  selected: boolean;
}

/**
 * A package and the platforms it has drivers for.
 */
export interface DaffDocsDriverSupportPackage {
  /**
   * The package's name, such as `@daffodil/cart`.
   */
  name: string;
  /**
   * The URL of the package's docs, such as `/docs/packages/cart`.
   */
  path: string;
  /**
   * The ids of the platforms the package has drivers for.
   */
  platforms: string[];
}

/**
 * A group of related packages, such as the catalog packages.
 */
export interface DaffDocsDriverSupportArea {
  /**
   * The area's display name.
   */
  label: string;
  /**
   * The packages in the area.
   */
  packages: DaffDocsDriverSupportPackage[];
}

/**
 * The platforms each Daffodil package has drivers for, grouped by area.
 * Generated from the packages' driver folders when the docs are built.
 */
export interface DaffDocsDriverSupportMatrix {
  /**
   * The platforms, in display order.
   */
  platforms: DaffDocsDriverSupportPlatform[];
  /**
   * The areas, in display order.
   */
  areas: DaffDocsDriverSupportArea[];
}
