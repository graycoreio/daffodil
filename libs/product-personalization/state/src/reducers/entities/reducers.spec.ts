import { daffProductPersonalizationEntitiesAdapter } from './adapter';
import {
  daffProductPersonalizationApplyReducer,
  daffProductPersonalizationRemoveReducer,
  daffProductPersonalizationResetReducer,
} from './reducers';
import {
  DaffProductPersonalizationApply,
  DaffProductPersonalizationRemove,
  DaffProductPersonalizationReset,
} from '../../actions/public_api';

describe('@daffodil/product-personalization/state | entity reducers', () => {
  const initial = () => daffProductPersonalizationEntitiesAdapter().getInitialState();

  describe('daffProductPersonalizationApplyReducer', () => {
    it('should set the option value for the product', () => {
      let state = daffProductPersonalizationApplyReducer(initial(), new DaffProductPersonalizationApply('product', 'engraving', 'abc'));
      state = daffProductPersonalizationApplyReducer(state, new DaffProductPersonalizationApply('product', 'font', 'serif'));

      expect(state.entities['product'].values).toEqual({ engraving: 'abc', font: 'serif' });
    });

    it('should ignore other actions', () => {
      const state = initial();

      expect(daffProductPersonalizationApplyReducer(state, new DaffProductPersonalizationReset('product'))).toBe(state);
    });
  });

  describe('daffProductPersonalizationRemoveReducer', () => {
    it('should clear the option value', () => {
      const applied = daffProductPersonalizationApplyReducer(initial(), new DaffProductPersonalizationApply('product', 'engraving', 'abc'));
      const state = daffProductPersonalizationRemoveReducer(applied, new DaffProductPersonalizationRemove('product', 'engraving'));

      expect(state.entities['product'].values).toEqual({});
    });

    it('should do nothing for a product without values', () => {
      const state = initial();

      expect(daffProductPersonalizationRemoveReducer(state, new DaffProductPersonalizationRemove('product', 'engraving'))).toBe(state);
    });
  });

  describe('daffProductPersonalizationResetReducer', () => {
    it('should clear all values for the product', () => {
      const applied = daffProductPersonalizationApplyReducer(initial(), new DaffProductPersonalizationApply('product', 'engraving', 'abc'));
      const state = daffProductPersonalizationResetReducer(applied, new DaffProductPersonalizationReset('product'));

      expect(state.entities['product']).toBeUndefined();
    });
  });
});
