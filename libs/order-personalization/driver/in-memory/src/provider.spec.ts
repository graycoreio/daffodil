import { TestBed } from '@angular/core/testing';

import { DaffInMemoryBackendOrderService } from '@daffodil/order/driver/in-memory';
import { DaffPersonalizedOrder } from '@daffodil/order-personalization';

import { provideDaffOrderPersonalizationInMemoryDriver } from './provider';

describe('@daffodil/order-personalization/driver/in-memory | provideDaffOrderPersonalizationInMemoryDriver', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffOrderPersonalizationInMemoryDriver(),
      ],
    });
  });

  it('should give every in-memory order item a personalization list', () => {
    const orders = <Array<DaffPersonalizedOrder>>TestBed.inject(DaffInMemoryBackendOrderService).orders;
    const items = orders.flatMap((order) => order.items);

    items.forEach((item) => {
      expect(Array.isArray(item.personalization)).toBeTrue();
    });
    expect(items.some((item) => item.personalization.length > 0)).toBeTrue();
  });
});
