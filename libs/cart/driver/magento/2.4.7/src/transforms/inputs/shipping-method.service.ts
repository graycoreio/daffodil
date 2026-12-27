import { Injectable } from '@angular/core';

import { DaffCartShippingRate } from '@daffodil/cart';
import type { MagentoShippingMethodInput } from '@daffodil/platform-types-magento/auto';

@Injectable({
  providedIn: 'root',
})
export class DaffMagentoShippingMethodInputTransformer {
  transform(method: Partial<DaffCartShippingRate>): MagentoShippingMethodInput {
    return {
      carrier_code: method.carrier,
      method_code: method.method_code,
    };
  }
}
