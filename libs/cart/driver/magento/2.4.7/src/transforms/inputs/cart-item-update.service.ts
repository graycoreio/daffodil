import { Injectable } from '@angular/core';

import { DaffCartItem } from '@daffodil/cart';
import type { MagentoCartItemUpdateInput } from '@daffodil/platform-types-magento/auto';

@Injectable({
  providedIn: 'root',
})
export class DaffMagentoCartItemUpdateInputTransformer {
  transform(item: Partial<DaffCartItem>): MagentoCartItemUpdateInput {
    return {
      quantity: item.qty,
      cart_item_id: Number(item.id),
    };
  }
}
