import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  provideDaffCartInMemoryExtraCartItemInputTransformFactories,
  provideDaffCartInMemoryExtraCartItemMatcherFactories,
} from '@daffodil/cart/driver/in-memory';
import {
  DaffPersonalizedCartItem,
  DaffPersonalizedCartItemInput,
} from '@daffodil/cart-personalization';
import { DaffProduct } from '@daffodil/product';
import { DaffInMemoryBackendProductService } from '@daffodil/product/driver/in-memory';
import {
  DAFF_PERSONALIZATION_BUILT_IN_TYPES,
  DAFF_PERSONALIZATION_TYPES,
  DaffAppliedPersonalization,
  DaffPersonalizableProduct,
  DaffPersonalizationTypeMap,
  daffPersonalizationInputsToApplied,
  daffPersonalizationTypeMap,
  provideDaffPersonalizationTypes,
} from '@daffodil/product-personalization';

import { daffCartPersonalizationAppliedEqual } from './helpers';

const toApplied = (typeMap: DaffPersonalizationTypeMap, product: DaffProduct | undefined, input: DaffPersonalizedCartItemInput): Array<DaffAppliedPersonalization> =>
  daffPersonalizationInputsToApplied(
    typeMap,
    (<DaffPersonalizableProduct>product)?.personalization ?? [],
    input.personalization ?? [],
    (product?.price ?? 0) - (product?.discount?.amount ?? 0),
  );

/**
 * Adds personalization to the in-memory cart backend:
 * - added items get their personalization as applied personalization built from the product's options
 * - adding a product with a different personalization than an existing cart item creates a new cart item
 *
 * It also registers the built-in personalization types.
 * Personalization surcharges are not added to the in-memory cart totals.
 */
export const provideDaffCartPersonalizationInMemoryDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  ...provideDaffPersonalizationTypes(...DAFF_PERSONALIZATION_BUILT_IN_TYPES),
  ...provideDaffCartInMemoryExtraCartItemInputTransformFactories(() => {
    const typeMap = daffPersonalizationTypeMap(inject(DAFF_PERSONALIZATION_TYPES));

    return (item, input, product): DaffPersonalizedCartItem => ({
      ...item,
      personalization: toApplied(typeMap, product, <DaffPersonalizedCartItemInput>input),
    });
  }),
  ...provideDaffCartInMemoryExtraCartItemMatcherFactories(() => {
    const typeMap = daffPersonalizationTypeMap(inject(DAFF_PERSONALIZATION_TYPES));
    const productBackend = inject(DaffInMemoryBackendProductService);

    return (item, input) => daffCartPersonalizationAppliedEqual(
      (<DaffPersonalizedCartItem>item).personalization,
      toApplied(typeMap, productBackend.products.find(({ id }) => id === input.productId), <DaffPersonalizedCartItemInput>input),
    );
  }),
]);
