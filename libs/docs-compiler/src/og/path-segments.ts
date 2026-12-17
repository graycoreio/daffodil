/**
 * Splits a path into its segments, ignoring leading, trailing and repeated slashes.
 */
export const pathSegments = (path: string): string[] => path.split('/').filter((segment) => !!segment);
