import { daffSingleChoicePersonalizationType } from './select-like';
import {
  DaffPersonalizationOptionType,
  DaffSelectPersonalizationOption,
} from '../models/public_api';

/**
 * The built-in definition for {@link DaffPersonalizationOptionType.Select}.
 */
export const daffSelectPersonalizationType = daffSingleChoicePersonalizationType<DaffPersonalizationOptionType.Select, DaffSelectPersonalizationOption>(DaffPersonalizationOptionType.Select);
