import {
  ActionReducer,
  MetaReducer,
} from '@ngrx/store';

import { DaffCart } from '@daffodil/cart';
import {
  DAFF_CART_STORE_FEATURE_KEY,
  DaffCartItemActions,
  DaffCartItemActionTypes,
  daffCartItemEntitiesAdapter,
  DaffCartStateRootSlice,
} from '@daffodil/cart/state';
import {
  DaffPersonalizedCart,
  DaffPersonalizedCartItem,
  DaffPersonalizedCartItemInput,
  daffCartPersonalizationInputToPendingApplied,
} from '@daffodil/cart-personalization';
import {
  DAFF_PRODUCT_STORE_FEATURE_KEY,
  DaffProductStateRootSlice,
} from '@daffodil/product/state';
import {
  DaffAppliedPersonalization,
  DaffPersonalizableProduct,
  DaffPersonalizationInputBase,
  DaffPersonalizationOptionBase,
  DaffPersonalizationTypeMap,
} from '@daffodil/product-personalization';

/**
 * The root state that the pending add meta reducer reads. The product state is optional.
 */
export type DaffCartPersonalizationPendingAddState =
  DaffCartStateRootSlice<DaffPersonalizedCart>
  & Partial<DaffProductStateRootSlice<DaffPersonalizableProduct<DaffPersonalizationOptionBase>>>;

const toPendingApplied = (
  typeMap: DaffPersonalizationTypeMap,
  product: DaffPersonalizableProduct<DaffPersonalizationOptionBase> | undefined,
  input: DaffPersonalizationInputBase,
): DaffAppliedPersonalization => {
  const option = product?.personalization?.find(({ id }) => id === input.optionId);
  const definition = option ? typeMap[option.type] : undefined;

  return definition
    ? definition.toApplied(option, input.value, (product.price ?? 0) - (product.discount?.amount ?? 0))
    : daffCartPersonalizationInputToPendingApplied(input);
};

/**
 * Builds a root meta reducer that adds the personalization of an item being added to its placeholder cart item,
 * so that every cart item in state has a `personalization` list.
 *
 * It's a root meta reducer rather than a cart reducer because it needs the product's personalization options
 * from the product state. With them, the placeholder is built with the type definitions' `toApplied`, like the
 * applied personalization of a cart item. When the product or an option is not in state, the input alone is used,
 * see {@link daffCartPersonalizationInputToPendingApplied}.
 */
export const daffCartPersonalizationPendingAddMetaReducerFactory = (typeMap: DaffPersonalizationTypeMap): MetaReducer<DaffCartPersonalizationPendingAddState> =>
  (reducer: ActionReducer<DaffCartPersonalizationPendingAddState>): ActionReducer<DaffCartPersonalizationPendingAddState> =>
    (state, action) => {
      const next = reducer(state, action);
      const cartItemAction = <DaffCartItemActions<DaffCart, DaffPersonalizedCartItemInput<DaffPersonalizationInputBase>>>action;

      if (cartItemAction.type !== DaffCartItemActionTypes.CartItemAddAction || !cartItemAction.placeholderId) {
        return next;
      }

      const cartState = next?.[DAFF_CART_STORE_FEATURE_KEY];
      const placeholder = cartState?.cartItems?.entities[cartItemAction.placeholderId];
      if (!placeholder) {
        return next;
      }

      const product = next[DAFF_PRODUCT_STORE_FEATURE_KEY]?.products?.entities[cartItemAction.input.productId];

      return {
        ...next,
        [DAFF_CART_STORE_FEATURE_KEY]: {
          ...cartState,
          cartItems: daffCartItemEntitiesAdapter<DaffPersonalizedCartItem>().preadd(
            {
              ...placeholder,
              personalization: (cartItemAction.input.personalization ?? []).map((personalization) => toPendingApplied(typeMap, product, personalization)),
            },
            cartState.cartItems,
            cartItemAction.placeholderId,
          ),
        },
      };
    };
