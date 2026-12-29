import {
  Inject,
  Injectable,
} from '@angular/core';
import {
  STATUS,
  RequestInfo,
} from 'angular-in-memory-web-api';

import {
  DaffCart,
  DaffCartShippingRate,
} from '@daffodil/cart';
import { DaffInMemorySingleRouteableBackend } from '@daffodil/driver/in-memory';
import { DaffInMemoryBackendProductService } from '@daffodil/product/driver/in-memory';

import { DAFF_CART_IN_MEMORY_CART_SHIPPING_COLLECTION_NAME } from '../../collection-names';
import { daffCartInMemoryComputeCartTotals } from '../../helpers/compute-cart-totals';
import {
  DAFF_CART_IN_MEMORY_CART_TRANSFORMER,
  DaffCartInMemoryCartTransformer,
} from '../../injection-tokens/cart-transformer/token';

/**
 * @inheritdoc
 */
@Injectable({
  providedIn: 'root',
})
export class DaffInMemoryBackendCartShippingInformationService implements DaffInMemorySingleRouteableBackend {
  readonly collectionName = DAFF_CART_IN_MEMORY_CART_SHIPPING_COLLECTION_NAME;

  constructor(
    @Inject(DAFF_CART_IN_MEMORY_CART_TRANSFORMER) private transformCart: DaffCartInMemoryCartTransformer,
    private productBackend: DaffInMemoryBackendProductService,
  ) {}

  get(reqInfo: RequestInfo) {
    return reqInfo.utils.createResponse$(() => ({
      body: this.getShippingInformation(reqInfo),
      status: STATUS.OK,
    }));
  }

  put(reqInfo: RequestInfo) {
    return reqInfo.utils.createResponse$(() => ({
      body: this.updateShippingInformation(reqInfo),
      status: STATUS.OK,
    }));
  }

  delete(reqInfo: RequestInfo) {
    return reqInfo.utils.createResponse$(() => ({
      body: this.removeShippingInformation(reqInfo),
      status: STATUS.OK,
    }));
  }

  private getCart(reqInfo: RequestInfo): DaffCart {
    return reqInfo.utils.findById<DaffCart>(reqInfo.collection, reqInfo.id);
  }

  private getShippingInformation(reqInfo): DaffCartShippingRate {
    return this.getCart(reqInfo).shipping_information;
  }

  private updateShippingInformation(reqInfo: RequestInfo): DaffCart {
    const cart = this.getCart(reqInfo);
    const shippingInformation = reqInfo.utils.getJsonBody(reqInfo.req);

    cart.shipping_information = shippingInformation;

    return this.transformCart(reqInfo, daffCartInMemoryComputeCartTotals(cart, this.productBackend.products), cart);
  }

  private removeShippingInformation(reqInfo: RequestInfo): DaffCart {
    const cart = this.getCart(reqInfo);

    cart.shipping_information = null;

    return this.transformCart(reqInfo, daffCartInMemoryComputeCartTotals(cart, this.productBackend.products), cart);
  }
}
