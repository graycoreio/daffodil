import { Injectable } from '@angular/core';

import { DaffCartAddress } from '@daffodil/cart';

import { MagentoCartAddress } from '../../models/public_api';


/**
 * Transforms magento addresses into an object usable by daffodil.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffMagentoCartAddressTransformer {
  /**
   * Transforms the magento MagentoCart from the magento cart query into a DaffCartAddress.
   *
   * @param address the address from a magento cart query.
   * @param email the email of the cart. Magento has no email on a cart address.
   */
  transform(address: MagentoCartAddress, email?: string): DaffCartAddress {
    return address ? {
      // address
      street: address.street[0],
      street2: address.street[1],
      city: address.city,
      region: String(address.region.region_id),
      region_code: address.region.code,
      country: address.country.label,
      country_id: address.country.code,
      postcode: address.postcode,

      // personal address
      firstname: address.firstname,
      lastname: address.lastname,
      telephone: address.telephone,
      email,
      id: address.customer_address_id ? String(address.customer_address_id) : null,

      // TODO: implement
      suffix: null,
      middlename: null,
      prefix: null,
    } : null;
  }
}
