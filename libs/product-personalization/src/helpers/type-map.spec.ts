import { daffPersonalizationTypeMap } from './type-map';
import { DaffPersonalizationTypeDefinition } from '../models/public_api';

describe('@daffodil/product-personalization | daffPersonalizationTypeMap', () => {
  const def = (type: string): DaffPersonalizationTypeDefinition => ({
    type,
    isEmpty: () => false,
    validate: () => [],
    priceAdjustment: () => 0,
    toApplied: () => null,
  });

  it('should index the definitions by type, letting the last one win', () => {
    const first = def('file');
    const second = def('file');
    const other = def('number');
    const map = daffPersonalizationTypeMap([first, other, second]);

    expect(map['file']).toBe(second);
    expect(map['number']).toBe(other);
  });

  it('should return an empty map for no definitions', () => {
    expect(daffPersonalizationTypeMap([])).toEqual({});
  });
});
