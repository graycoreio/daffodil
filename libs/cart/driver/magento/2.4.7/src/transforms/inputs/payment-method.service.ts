import { Injectable } from '@angular/core';

import { DaffCartPaymentMethod } from '@daffodil/cart';
import type { MagentoPaymentMethodInput } from '@daffodil/platform-types-magento/auto';

@Injectable({
  providedIn: 'root',
})
export class DaffMagentoPaymentMethodInputTransformer {
  transform(payment: Partial<DaffCartPaymentMethod>): MagentoPaymentMethodInput {
    return {
      ...payment.payment_info,
    };
  }
}
