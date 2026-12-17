import {
  DaffError,
  DaffInheritableError,
} from '@daffodil/core';

import { DaffCartPersonalizationDriverErrorCodes } from './codes.enum';

/**
 * Thrown when a cart item is added with a personalization type that the driver cannot send to the platform.
 */
export class DaffCartPersonalizationUnsupportedTypeError extends DaffInheritableError implements DaffError {
  public readonly code: string = DaffCartPersonalizationDriverErrorCodes.UNSUPPORTED_TYPE;

  constructor(message?: string) {
    super(message);
  }
}
