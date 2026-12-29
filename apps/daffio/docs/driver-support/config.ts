/**
 * A platform column of the driver support matrix.
 */
export interface DaffDriverSupportPlatformConfig {
  id: string;
  label: string;
  /**
   * Whether the platform is selected before the reader changes anything.
   */
  selected: boolean;
  /**
   * The name of the driver folder, `libs/<package>/driver/<driver>`, that serves this platform.
   */
  driver: string;
}

/**
 * A group of packages in the driver support matrix.
 */
export interface DaffDriverSupportAreaConfig {
  label: string;
  /**
   * Package folder names under `libs`.
   */
  packages: string[];
}

export interface DaffDriverSupportConfig {
  platforms: DaffDriverSupportPlatformConfig[];
  areas: DaffDriverSupportAreaConfig[];
  /**
   * The area for packages with drivers that no area lists.
   */
  fallbackArea: string;
}

/**
 * The platforms and areas of the driver support matrix.
 * Which packages have which drivers is read from the file system.
 * Add new packages to an area here, or they're listed under the fallback area.
 */
export const DAFF_DRIVER_SUPPORT_CONFIG: DaffDriverSupportConfig = {
  platforms: [
    { id: 'magento', label: 'Magento', selected: true, driver: 'magento' },
    { id: 'shopify', label: 'Shopify', selected: true, driver: 'shopify' },
    // Mage-OS uses the Magento drivers.
    { id: 'mage-os', label: 'Mage-OS', selected: false, driver: 'magento' },
    { id: 'hubspot', label: 'HubSpot', selected: false, driver: 'hubspot' },
    { id: 'in-memory', label: 'In-memory', selected: false, driver: 'in-memory' },
  ],
  areas: [
    {
      label: 'Catalog',
      packages: ['category', 'product', 'product-composite', 'product-configurable', 'related-products', 'reviews', 'upsell-products'],
    },
    {
      label: 'Search',
      packages: ['search', 'search-category', 'search-product'],
    },
    {
      label: 'Cart and checkout',
      packages: ['cart', 'cart-customer', 'cart-store-credit', 'checkout', 'cross-sell-products', 'geography'],
    },
    {
      label: 'Payments',
      packages: ['authorizenet', 'payment', 'paypal'],
    },
    {
      label: 'Customer',
      packages: ['auth', 'customer', 'customer-order', 'customer-payment', 'customer-payment-authorizenet', 'customer-store-credit', 'order'],
    },
    {
      label: 'Content and navigation',
      packages: ['contact', 'content', 'external-router', 'navigation', 'newsletter'],
    },
  ],
  fallbackArea: 'Other',
};
