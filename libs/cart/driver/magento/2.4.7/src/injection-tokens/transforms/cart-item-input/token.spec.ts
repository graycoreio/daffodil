import { TestBed } from '@angular/core/testing';

import {
  MAGENTO_CART_ITEM_INPUT_TRANSFORMS,
  provideMagentoCartItemInputTransformFactories,
  provideMagentoCartItemInputTransforms,
} from './token';
import { MagentoCartItemInputTransform } from '../../../interfaces/public_api';

describe('@daffodil/cart/driver/magento | MAGENTO_CART_ITEM_INPUT_TRANSFORMS', () => {
  let transforms: Array<MagentoCartItemInputTransform>;
  let factoryTransform: MagentoCartItemInputTransform;
  let result: Array<MagentoCartItemInputTransform>;

  beforeEach(() => {
    transforms = [
      (input) => input,
      (input) => input,
    ];
    factoryTransform = (input) => input;

    TestBed.configureTestingModule({
      providers: [
        ...provideMagentoCartItemInputTransforms(...transforms),
        ...provideMagentoCartItemInputTransformFactories(() => factoryTransform),
      ],
    });

    result = TestBed.inject(MAGENTO_CART_ITEM_INPUT_TRANSFORMS);
  });

  it('should provide the transforms to the token', () => {
    transforms.forEach(transform => {
      expect(result).toContain(transform);
    });
  });

  it('should provide the factory transforms to the token', () => {
    expect(result).toContain(factoryTransform);
  });
});

describe('@daffodil/cart/driver/magento | MAGENTO_CART_ITEM_INPUT_TRANSFORMS default', () => {
  it('should be an empty array', () => {
    expect(TestBed.inject(MAGENTO_CART_ITEM_INPUT_TRANSFORMS)).toEqual([]);
  });
});
