import { isDevMode } from '@angular/core';

import { DaffProduct } from '@daffodil/product';
import {
  DaffPersonalizableProduct,
  DaffPersonalizationOptionBase,
} from '@daffodil/product-personalization';

import { MagentoProductPersonalizationOptionTransform } from '../interfaces/public_api';
import { MagentoPersonalizableProduct } from '../models/public_api';

/**
 * Builds the product transform that adds personalization options to a product.
 * Options whose `__typename` has no transform are left out.
 * When several transforms handle the same `__typename`, the last one wins.
 */
export const magentoProductPersonalizationProductTransform = (
  optionTransforms: Array<MagentoProductPersonalizationOptionTransform<any, any>>,
) => {
  const transformsByTypename = optionTransforms.reduce<Record<string, MagentoProductPersonalizationOptionTransform<any, any>>>(
    (acc, transform) => {
      acc[transform.typename] = transform;
      return acc;
    },
    {},
  );

  return <T extends DaffProduct>(daffProduct: T, magentoProduct: MagentoPersonalizableProduct): T & DaffPersonalizableProduct<DaffPersonalizationOptionBase> => ({
    ...daffProduct,
    personalization: (magentoProduct.options ?? [])
      .filter((option) => {
        if (!option) {
          return false;
        }
        if (!transformsByTypename[option.__typename]) {
          if (isDevMode()) {
            console.warn(`@daffodil/product-personalization: no transform is registered for the Magento customizable option type "${option.__typename}". The option was left out.`);
          }
          return false;
        }
        return true;
      })
      .map((option) => transformsByTypename[option.__typename].transform(option))
      .sort((a, b) => a.sortOrder - b.sortOrder),
  });
};
