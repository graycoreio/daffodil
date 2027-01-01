import type { MagentoVersionString } from './magento/public_api.ts';
import type { SemanticVersionString } from './semantic/public_api.ts';

type PackageName = string;

/**
 * Represents the available drivers and their supported versions.
 */
export interface DaffPackagePlatformVersions {
  magento?: Record<PackageName, Array<MagentoVersionString>>;
  shopify?: Record<PackageName, Array<SemanticVersionString>>;
};
