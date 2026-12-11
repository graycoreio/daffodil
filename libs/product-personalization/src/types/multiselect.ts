import { daffMultipleChoicePersonalizationType } from './select-like';
import {
  DaffMultiselectPersonalizationOption,
  DaffPersonalizationOptionType,
} from '../models/public_api';

/**
 * The built-in definition for {@link DaffPersonalizationOptionType.Multiselect}.
 */
export const daffMultiselectPersonalizationType = daffMultipleChoicePersonalizationType<DaffPersonalizationOptionType.Multiselect, DaffMultiselectPersonalizationOption>(DaffPersonalizationOptionType.Multiselect);
