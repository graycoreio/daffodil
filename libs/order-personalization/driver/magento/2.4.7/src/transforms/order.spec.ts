import { TestBed } from '@angular/core/testing';

import {
  DaffConfigurableOrderItem,
  DaffOrder,
  DaffOrderItemType,
} from '@daffodil/order';
import {
  MagentoOrderItem,
  MagentoOrderItemType,
} from '@daffodil/order/driver/magento/2.4.1';
import { MagentoOrderItemFactory } from '@daffodil/order/driver/magento/2.4.1/testing';
import {
  DaffConfigurableOrderItemFactory,
  DaffOrderFactory,
  DaffOrderItemFactory,
} from '@daffodil/order/testing';

import {
  magentoOrderPersonalizationTransformItem,
  magentoOrderPersonalizationTransformOrder,
} from './order';

describe('@daffodil/order-personalization/driver/magento | order transforms', () => {
  let magentoItem: MagentoOrderItem;

  beforeEach(() => {
    magentoItem = TestBed.inject(MagentoOrderItemFactory).create({
      product_type: MagentoOrderItemType.Simple,
      // Magento puts text options in selected_options and choice options in entered_options
      selected_options: [{ label: 'Engraving', value: 'Ada' }],
      entered_options: [{ label: 'Font', value: 'Script' }],
    });
  });

  describe('magentoOrderPersonalizationTransformItem', () => {
    it('should build the personalization from both option lists', () => {
      const result = magentoOrderPersonalizationTransformItem(TestBed.inject(DaffOrderItemFactory).create(), magentoItem);

      expect(result.personalization).toEqual([
        { optionId: null, label: 'Engraving', values: [{ id: null, label: 'Ada' }]},
        { optionId: null, label: 'Font', values: [{ id: null, label: 'Script' }]},
      ]);
    });

    it('should set an empty list when there is no matching Magento item', () => {
      expect(magentoOrderPersonalizationTransformItem(TestBed.inject(DaffOrderItemFactory).create(), undefined).personalization).toEqual([]);
    });

    describe('for configurable items', () => {
      let daffItem: DaffConfigurableOrderItem;

      beforeEach(() => {
        daffItem = TestBed.inject(DaffConfigurableOrderItemFactory).create({
          type: DaffOrderItemType.Configurable,
          attributes: [{ attribute_label: 'Engraving', value_label: 'Ada' }],
        });
        magentoItem.product_type = MagentoOrderItemType.Configurable;
      });

      it('should treat both lists as personalization and clear the attributes when there are entered options', () => {
        const result = magentoOrderPersonalizationTransformItem(daffItem, magentoItem);

        expect(result.personalization.length).toEqual(2);
        expect(result.attributes).toEqual([]);
      });

      it('should keep the selected options as attributes when there are no entered options', () => {
        magentoItem.entered_options = [];
        const result = magentoOrderPersonalizationTransformItem(daffItem, magentoItem);

        expect(result.personalization).toEqual([]);
        expect(result.attributes).toEqual(daffItem.attributes);
      });
    });
  });

  describe('magentoOrderPersonalizationTransformOrder', () => {
    it('should match the order items by position', () => {
      const daffOrder: DaffOrder = {
        ...TestBed.inject(DaffOrderFactory).create(),
        items: TestBed.inject(DaffOrderItemFactory).createMany(2),
      };
      const otherItem = { ...magentoItem, selected_options: [], entered_options: []};

      const result = magentoOrderPersonalizationTransformOrder(daffOrder, { items: [otherItem, magentoItem]});

      expect(result.items[0].personalization).toEqual([]);
      expect(result.items[1].personalization.length).toEqual(2);
      expect(result.items[1].id).toEqual(daffOrder.items[1].id);
    });
  });
});
