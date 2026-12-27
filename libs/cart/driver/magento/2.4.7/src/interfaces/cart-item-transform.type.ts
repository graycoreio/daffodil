import { DaffCartItem } from '@daffodil/cart';
import type { MagentoCartItemInterface } from '@daffodil/platform-types-magento/auto';

export type DaffCartMagentoCartItemTransform<T extends MagentoCartItemInterface = MagentoCartItemInterface, V extends DaffCartItem = DaffCartItem> =
  (daffCartItem: DaffCartItem, magentoCartItem: T) => V;
