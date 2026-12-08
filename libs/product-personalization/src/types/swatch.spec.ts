import { daffSwatchPersonalizationType } from './swatch';
import { DaffPersonalizationOptionType } from '../models/public_api';

describe('@daffodil/product-personalization | daffSwatchPersonalizationType', () => {
  it('should have the swatch type', () => {
    expect(daffSwatchPersonalizationType.type).toEqual(DaffPersonalizationOptionType.Swatch);
  });
});
