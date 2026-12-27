import { TestBed } from '@angular/core/testing';

import { DaffCartAddress } from '@daffodil/cart';
import { DaffMagentoCartAddressInputTransformer } from '@daffodil/cart/driver/magento/2.4.7';
import { MagentoCartAddressInputFactory } from '@daffodil/cart/driver/magento/2.4.7/testing';
import { DaffCartAddressFactory } from '@daffodil/cart/testing';
import type { MagentoShippingAddressInput } from '@daffodil/platform-types-magento/auto';

import { DaffMagentoShippingAddressInputTransformer } from './shipping-address.service';

describe('@daffodil/cart/driver/magento | DaffMagentoShippingAddressInputTransformer', () => {
  let service: DaffMagentoShippingAddressInputTransformer;

  let daffCartAddressFactory: DaffCartAddressFactory;
  let magentoCartAddressInputFactory: MagentoCartAddressInputFactory;

  let mockDaffShippingAddress: DaffCartAddress;
  let mockMagentoCartAddressInput;

  let cartAddressTransformerSpy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DaffMagentoShippingAddressInputTransformer,
        {
          provide: DaffMagentoCartAddressInputTransformer,
          useValue: jasmine.createSpyObj('DaffMagentoCartAddressInputTransformer', ['transform']),
        },
      ],
    });

    service = TestBed.inject(DaffMagentoShippingAddressInputTransformer);

    cartAddressTransformerSpy = TestBed.inject(DaffMagentoCartAddressInputTransformer);

    daffCartAddressFactory = TestBed.inject(DaffCartAddressFactory);
    magentoCartAddressInputFactory = TestBed.inject(MagentoCartAddressInputFactory);

    mockDaffShippingAddress = daffCartAddressFactory.create();
    mockMagentoCartAddressInput = magentoCartAddressInputFactory.create();

    cartAddressTransformerSpy.transform.and.returnValue(mockMagentoCartAddressInput);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('transform | transforming a shipping address input', () => {
    let transformedShippingAddress;

    describe('when id is set', () => {
      let addressId: MagentoShippingAddressInput['customer_address_id'];

      beforeEach(() => {
        addressId = 15;

        mockDaffShippingAddress.id = String(addressId);

        transformedShippingAddress = service.transform(mockDaffShippingAddress);
      });

      it('should return an object with the correct customer_address_id', () => {
        expect(transformedShippingAddress.customer_address_id).toEqual(addressId);
      });

      it('should return an object without the address field set', () => {
        expect(transformedShippingAddress.address).toBeFalsy();
      });
    });

    describe('when id is not set', () => {
      beforeEach(() => {
        mockDaffShippingAddress.id = null;

        transformedShippingAddress = service.transform(mockDaffShippingAddress);
      });

      it('should call the cart address transformer with the address', () => {
        expect(cartAddressTransformerSpy.transform).toHaveBeenCalledWith(mockDaffShippingAddress);
      });

      it('should return an object without the customer_address_id field set', () => {
        expect(transformedShippingAddress.customer_address_id).toBeFalsy();
      });
    });
  });
});
