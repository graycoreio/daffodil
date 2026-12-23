const parts = (version: string): Array<number> => version.split(/[.-]p?/).map(Number);

/**
 * Compares two versions of a platform, such as `2.4.7` and `2.4.7-p1`.
 * Follows the signature of array sorting.
 */
export const compareVersions = (a: string, b: string): number => {
  const [left, right] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] || 0) - (right[i] || 0);
    if (difference !== 0) {
      return difference;
    }
  }
  return 0;
};

/**
 * The versions of a platform that each driver of a package serves.
 */
export interface ServedVersions {
  /**
   * The versions of the platform that each driver serves, by the version of the driver.
   * A driver that serves no version has an empty list.
   */
  served: Record<string, Array<string>>;
  /**
   * The versions of the platform that no driver serves.
   */
  unserved: Array<string>;
}

/**
 * Finds the versions of a platform that each driver of a package serves.
 * A version of the platform gets the closest driver that is not newer than it.
 *
 * @param drivers - The versions of the drivers of a package.
 * @param versions - The versions of the platform.
 */
export const servedVersions = (drivers: Array<string>, versions: Array<string>): ServedVersions => {
  const result: ServedVersions = {
    served: Object.fromEntries(drivers.map((driver) => [driver, []])),
    unserved: [],
  };
  const newestFirst = [...drivers].sort(compareVersions).reverse();

  versions.forEach((version) => {
    const driver = newestFirst.find((candidate) => compareVersions(candidate, version) <= 0);
    if (driver) {
      result.served[driver].push(version);
    } else {
      result.unserved.push(version);
    }
  });

  return result;
};
