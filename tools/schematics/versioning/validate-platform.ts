import type { DaffVersioningPlatform } from './platform.type.ts';
import { DAFF_VERSIONING_PLATFORMS } from './platforms.const.ts';

/**
 * Asserts that the passed platform is supported by the auto versioning feature.
 */
export const daffVersioningIsSupportedPlatform = (driver?: string): driver is DaffVersioningPlatform =>
  !!(driver && DAFF_VERSIONING_PLATFORMS.find((e) => e === driver));
