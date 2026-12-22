import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  MagentoCustomerOrders,
  MagentoCustomerOrder,
} from '@daffodil/customer-order/driver/magento/2.4.6';
import { MagentoSearchResultPageInfoFactory } from '@daffodil/driver/magento/2.4.7/testing';
import { MagentoSearchResultPageInfo } from '@daffodil/driver/magento/2.4.7/types';

import { MagentoCustomerOrderFactory } from './order.factory';

export class MockMagentoCustomerOrders implements MagentoCustomerOrders {
  items = this.createReviews();
  page_info = this.createPageInfo();
  total_count = this.items.length;

  constructor(
    protected orderFactory: MagentoCustomerOrderFactory,
    protected pageInfoFactory: MagentoSearchResultPageInfoFactory,
  ) {}

  private createReviews(): MagentoCustomerOrder[] {
    return this.orderFactory.createMany(faker.number.int({ min: 3, max: 5 }));
  }

  private createPageInfo(): MagentoSearchResultPageInfo {
    return this.pageInfoFactory.create();
  }
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomerOrdersFactory extends DaffModelFactory<MagentoCustomerOrders> {
  constructor(
    orderFactory: MagentoCustomerOrderFactory,
    pageInfoFactory: MagentoSearchResultPageInfoFactory,
  ) {
    super(MockMagentoCustomerOrders, orderFactory, pageInfoFactory);
  }
}
