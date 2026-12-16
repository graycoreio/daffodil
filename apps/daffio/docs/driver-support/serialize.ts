import type {
  DaffioDriverSupportFile,
  DaffioDriverSupportMatrix,
} from './type';

/**
 * Returns what is written for the driver support matrix.
 */
export const serializeDriverSupport = (matrix: DaffioDriverSupportMatrix): DaffioDriverSupportFile => ({
  platforms: matrix.platforms,
  areas: matrix.areas,
  title: 'Driver support',
});
