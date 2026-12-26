import { magentoFindSupportedVersion } from './find-supported.ts';
import type { MagentoVersionString } from './type.ts';

/**
 * The versions of Magento that each driver of a package serves.
 */
export interface MagentoServedVersions {
  /**
   * The versions of Magento that each driver serves, by the version of the driver.
   * A driver that serves no version has an empty list.
   */
  served: Record<string, Array<MagentoVersionString>>;
  /**
   * The versions of Magento that no driver serves.
   */
  unserved: Array<MagentoVersionString>;
}

/**
 * Finds the versions of Magento that each driver of a package serves.
 * A version of Magento gets the driver that {@link magentoFindSupportedVersion} picks for an app on that version:
 * the closest driver that is not newer than it.
 *
 * @param drivers - The versions of the drivers of a package.
 * @param versions - The versions of Magento.
 */
export const magentoServedVersions = (drivers: Array<MagentoVersionString>, versions: Array<MagentoVersionString>): MagentoServedVersions => {
  const result: MagentoServedVersions = {
    served: Object.fromEntries(drivers.map((driver) => [driver, []])),
    unserved: [],
  };

  versions.forEach((version) => {
    const driver = magentoFindSupportedVersion(drivers, version);
    if (driver) {
      result.served[driver].push(version);
    } else {
      result.unserved.push(version);
    }
  });

  return result;
};
