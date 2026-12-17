import { TestBed } from '@angular/core/testing';

import { DaffAppliedPersonalizationFactory } from './applied.factory';
import { DaffTextPersonalizationInputFactory } from './input.factory';

describe('@daffodil/product-personalization/testing | DaffAppliedPersonalizationFactory', () => {
  it('should create applied personalizations', () => {
    const applied = TestBed.inject(DaffAppliedPersonalizationFactory).create();

    expect(applied.optionId).toBeDefined();
    expect(applied.label).toBeDefined();
    expect(applied.values.length).toBeGreaterThan(0);
  });

  it('should create text inputs', () => {
    const input = TestBed.inject(DaffTextPersonalizationInputFactory).create();

    expect(input.optionId).toBeDefined();
    expect(input.value).toBeDefined();
  });
});
