import { daffSingleChoicePersonalizationType } from './select-like';
import {
  DaffPersonalizationOptionType,
  DaffSwatchPersonalizationOption,
} from '../models/public_api';

/**
 * The built-in definition for {@link DaffPersonalizationOptionType.Swatch}.
 */
export const daffSwatchPersonalizationType = daffSingleChoicePersonalizationType<DaffPersonalizationOptionType.Swatch, DaffSwatchPersonalizationOption>(DaffPersonalizationOptionType.Swatch);
