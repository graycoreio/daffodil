import { TestBed } from '@angular/core/testing';
import {
  provideStore,
  Store,
} from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import { provideDaffProductTestingDriver } from '@daffodil/product/driver/testing';
import {
  DaffProductGridLoadSuccess,
  DaffProductPageLoadSuccess,
  getDaffProductEntitiesSelectors,
  provideDaffProductState,
} from '@daffodil/product/state';
import { DaffProductFactory } from '@daffodil/product/testing';
import {
  DaffPersonalizableProduct,
  DaffPersonalizationOption,
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffPersonalizationValidationErrorCode,
  DaffSelectPersonalizationDisplay,
  provideDaffPersonalizationTypes,
} from '@daffodil/product-personalization';

import {
  DaffProductPersonalizationApply,
  DaffProductPersonalizationReset,
} from './actions/public_api';
import { DaffProductPersonalizationFacade } from './facades/public_api';
import { provideDaffProductPersonalizationState } from './provider';

describe('@daffodil/product-personalization/state | provideDaffProductPersonalizationState', () => {
  let store: Store;
  let facade: DaffProductPersonalizationFacade;
  let product: DaffPersonalizableProduct<any>;
  let options: Array<DaffPersonalizationOption | any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideDaffProductTestingDriver(),
        provideDaffProductState(),
        provideDaffProductPersonalizationState(),
        ...provideDaffPersonalizationTypes({
          type: 'number',
          isEmpty: (value) => value === undefined,
          validate: (option, value: number) => value > 10 ? [{ optionId: option.id, code: 'tooBig' }] : [],
          priceAdjustment: (option, value: number) => value,
          toApplied: (option, value) => ({ optionId: option.id, label: option.label, values: [{ id: null, label: String(value) }]}),
        }),
      ],
    });

    store = TestBed.inject(Store);
    facade = TestBed.inject(DaffProductPersonalizationFacade);

    options = [
      {
        id: 'engraving',
        type: DaffPersonalizationOptionType.Text,
        label: 'Engraving',
        required: true,
        sortOrder: 1,
        multiline: false,
        price: { amount: 10, type: DaffPersonalizationPriceType.Percent },
      },
      {
        id: 'font',
        type: DaffPersonalizationOptionType.Select,
        label: 'Font',
        required: false,
        sortOrder: 2,
        display: DaffSelectPersonalizationDisplay.Dropdown,
        values: [{ id: 'script', label: 'Script', sortOrder: 1, price: { amount: 3, type: DaffPersonalizationPriceType.Fixed }}],
      },
      {
        id: 'count',
        type: 'number',
        label: 'Count',
        required: false,
        sortOrder: 3,
      },
    ];
    product = {
      ...TestBed.inject(DaffProductFactory).create({ price: 120, discount: { amount: 20, percent: 0 }}),
      personalization: options,
    };
    store.dispatch(new DaffProductPageLoadSuccess({ id: product.id, products: [product]}));
  });

  it('should keep the personalization options when a preview without them is loaded', async () => {
    store.dispatch(new DaffProductGridLoadSuccess([{ ...product, personalization: []}]));

    const stored = <DaffPersonalizableProduct<any>>await firstValueFrom(store.select(getDaffProductEntitiesSelectors().selectProduct(product.id)));
    expect(stored.personalization).toEqual(options);
  });

  it('should report a missing required value', async () => {
    expect(await firstValueFrom(facade.getErrors(product.id))).toEqual([{ optionId: 'engraving', code: DaffPersonalizationValidationErrorCode.Required }]);
    expect(await firstValueFrom(facade.isValid(product.id))).toBeFalse();
  });

  describe('when values are applied', () => {
    beforeEach(() => {
      store.dispatch(new DaffProductPersonalizationApply(product.id, 'engraving', 'Ada'));
      store.dispatch(new DaffProductPersonalizationApply(product.id, 'font', 'script'));
      store.dispatch(new DaffProductPersonalizationApply(product.id, 'count', 4));
    });

    it('should build the inputs', async () => {
      expect(await firstValueFrom(facade.getInput(product.id))).toEqual([
        { optionId: 'engraving', type: DaffPersonalizationOptionType.Text, value: 'Ada' },
        { optionId: 'font', type: DaffPersonalizationOptionType.Select, value: 'script' },
        { optionId: 'count', type: 'number', value: 4 },
      ]);
    });

    it('should be valid', async () => {
      expect(await firstValueFrom(facade.isValid(product.id))).toBeTrue();
    });

    it('should validate custom types with their registered definition', async () => {
      store.dispatch(new DaffProductPersonalizationApply(product.id, 'count', 11));

      expect(await firstValueFrom(facade.getErrors(product.id))).toEqual([{ optionId: 'count', code: 'tooBig' }]);
    });

    it('should compute the surcharge and the price from the discounted price', async () => {
      // 10% of (120 - 20) + 3 + 4
      expect(await firstValueFrom(facade.getPriceAdjustment(product.id))).toEqual(17);
      expect(await firstValueFrom(facade.getPrice(product.id))).toEqual(117);
    });

    it('should clear the values on reset', async () => {
      store.dispatch(new DaffProductPersonalizationReset(product.id));

      expect(await firstValueFrom(facade.getValues(product.id))).toEqual({});
    });
  });
});
