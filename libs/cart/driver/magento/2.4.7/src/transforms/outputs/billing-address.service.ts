import { Injectable } from '@angular/core';

import { DaffCartAddress } from '@daffodil/cart';
import type { MagentoBillingCartAddress } from '@daffodil/platform-types-magento/auto';

import { DaffMagentoCartAddressTransformer } from './cart-address.service';
import { MagentoCartAddress } from '../../models/public_api';

/**
 * Transforms magento addresses into an object usable by daffodil.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffMagentoBillingAddressTransformer {
  constructor(
    private addressTransformer: DaffMagentoCartAddressTransformer,
  ) {}

  /**
   * Transforms the magento MagentoCart from the magento cart query into a DaffCartAddress.
   *
   * @param address the address from a magento cart query.
   */
  transform(address: MagentoCartAddress<MagentoBillingCartAddress>): DaffCartAddress {
    return address
      ? this.addressTransformer.transform(address)
      : null;
  }
}
