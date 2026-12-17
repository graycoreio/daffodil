import { DaffProduct } from '@daffodil/product';

import {
  DaffPersonalizationOption,
  DaffPersonalizationOptionBase,
} from './option';

/**
 * A product that the shopper can personalize.
 * Personalization is independent of the product's kind,
 * so this can be combined with other product models, such as `DaffConfigurableProduct & DaffPersonalizableProduct`.
 * A product with no personalization options has an empty `personalization` array.
 */
export interface DaffPersonalizableProduct<O extends DaffPersonalizationOptionBase = DaffPersonalizationOption> extends DaffProduct {
  personalization: Array<O>;
}
