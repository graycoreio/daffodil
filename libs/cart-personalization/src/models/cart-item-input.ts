import { DaffCartItemInput } from '@daffodil/cart';
import {
  DaffPersonalizationInput,
  DaffPersonalizationInputBase,
} from '@daffodil/product-personalization';

/**
 * A cart item input with the shopper's personalization.
 * Personalization is independent of the item's kind, so this can be combined with other inputs,
 * such as `DaffConfigurableCartItemInput & DaffPersonalizedCartItemInput`.
 */
export interface DaffPersonalizedCartItemInput<P extends DaffPersonalizationInputBase = DaffPersonalizationInput> extends DaffCartItemInput {
  personalization: Array<P>;
}
