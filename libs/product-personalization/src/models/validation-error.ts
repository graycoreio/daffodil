import { ID } from '@daffodil/core';

/**
 * The error codes used by the built-in personalization types.
 * Custom types can use their own codes.
 */
export enum DaffPersonalizationValidationErrorCode {
  Required = 'required',
  InvalidValue = 'invalidValue',
  MaxLength = 'maxLength',
  MinSelections = 'minSelections',
  MaxSelections = 'maxSelections',
  OutOfRange = 'outOfRange',
}

/**
 * A problem with the value submitted for a personalization option.
 */
export interface DaffPersonalizationValidationError {
  optionId: ID;
  /**
   * One of {@link DaffPersonalizationValidationErrorCode} or a custom type's own code.
   */
  code: string;
  message?: string;
}
