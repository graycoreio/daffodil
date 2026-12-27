import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { Constructable } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import { MagentoDiscountFactory } from '@daffodil/driver/magento/testing';
import type {
  MagentoCartItemPrices,
  MagentoDiscount,
  MagentoProductInterface,
  MagentoSimpleCartItem,
  MagentoSimpleProduct,
} from '@daffodil/platform-types-magento/auto';

import { mockMagentoMoney } from '../money';

/**
 * Creates a mock of the product of a Magento cart item.
 */
export const mockMagentoCartItemProduct = (): MagentoProductInterface => <MagentoSimpleProduct>{
  __typename: 'SimpleProduct',
  id: faker.number.int({ min: 1, max: 1500 }),
  uid: faker.string.uuid(),
  name: faker.lorem.word(),
  url_key: faker.lorem.word(),
  url_suffix: '.html',
  sku: faker.commerce.product(),
  thumbnail: {
    __typename: 'ProductImage',
    label: faker.lorem.word(),
    url: faker.image.url(),
  },
  stock_status: 'IN_STOCK',
};

/**
 * The fields that every type of Magento cart item has.
 * It only has the fields that the driver's queries select.
 */
export class MockMagentoCartItemFields {
  id = faker.string.uuid();
  uid = faker.string.uuid();
  prices = <MagentoCartItemPrices>{
    __typename: 'CartItemPrices',
    price: mockMagentoMoney(),
    row_total: mockMagentoMoney(),
    discounts: <MagentoDiscount[]>(new MagentoDiscountFactory()).createMany(faker.number.int({ min: 0, max: 2 })),
  };
  product = mockMagentoCartItemProduct();
  quantity = faker.number.int({ min: 1, max: 20 });
}

export class MockMagentoCartItem extends MockMagentoCartItemFields implements Partial<MagentoSimpleCartItem> {
  __typename = <const>'SimpleCartItem';
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCartItemFactory extends DaffModelFactory<MagentoSimpleCartItem> {

  constructor(){
    super(<Constructable<MagentoSimpleCartItem>>MockMagentoCartItem);
  }
}
